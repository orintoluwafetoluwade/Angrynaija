import React, { useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, Text, View, PanResponder, useWindowDimensions } from "react-native";
import { GLView } from "expo-gl";
import { Renderer } from "expo-three";
import * as THREE from "three";
import * as CANNON from "cannon-es";
import { COLORS, Level } from "../data/levels";

type Props = {
  level: Level;
  paused: boolean;
  onClear: (shotsLeft: number) => void;
  onFail: () => void;
  onImpact: () => void;
};

const GameScene = function GameScene({ level, paused, onClear, onFail, onImpact }: Props) {
  const { width, height } = useWindowDimensions();
  const [charges, setCharges] = useState(level.balls);
  const [clearedCount, setClearedCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: Renderer;
    world: CANNON.World;
    boxes: { mesh: THREE.Mesh; body: CANNON.Body; index: number; cleared: boolean }[];
    projectile: { mesh: THREE.Mesh; body: CANNON.Body } | null;
    trajectory: THREE.Line;
    character: THREE.Group;
    catapult: THREE.Group;
    pullAmount: number;
    azimuth: number;
    elevation: number;
    launching: boolean;
  } | null>(null);
  const chargesRef = useRef(level.balls);
  const clearedRef = useRef(0);
  const completeRef = useRef(false);
  const pausedRef = useRef(paused);

  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { chargesRef.current = charges; }, [charges]);

  useEffect(() => {
    setCharges(level.balls);
    setClearedCount(0);
    setIsComplete(false);
    chargesRef.current = level.balls;
    clearedRef.current = 0;
    completeRef.current = false;
  }, [level.id]);

  const cameraPan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_e, g) => {
      if (!sceneRef.current) return;
      sceneRef.current.azimuth -= g.dx * 0.004;
      sceneRef.current.elevation = Math.max(-0.2, Math.min(0.9, sceneRef.current.elevation - g.dy * 0.004));
    },
  }), []);

  const launcherPan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !pausedRef.current && !completeRef.current && chargesRef.current > 0,
    onMoveShouldSetPanResponder: () => !pausedRef.current && !completeRef.current && chargesRef.current > 0,
    onPanResponderMove: (_e, g) => {
      if (!sceneRef.current) return;
      const pull = Math.min(1.4, Math.max(0, -g.dy / 160 + Math.abs(g.dx) / 200));
      sceneRef.current.pullAmount = pull;
      updateTrajectory(sceneRef.current, pull, g.dx);
      updateCharacterPull(sceneRef.current, pull);
    },
    onPanResponderRelease: (_e, g) => {
      if (!sceneRef.current || pausedRef.current || completeRef.current || chargesRef.current <= 0) return;
      const pull = sceneRef.current.pullAmount;
      if (pull > 0.12) {
        launchProjectile(sceneRef.current, pull, g.dx);
        setCharges(c => Math.max(0, c - 1));
        onImpact();
      }
      sceneRef.current.pullAmount = 0;
      updateTrajectory(sceneRef.current, 0, 0);
      updateCharacterPull(sceneRef.current, 0);
    },
  }), []);

  function updateTrajectory(state: NonNullable<typeof sceneRef.current>, pull: number, dx: number) {
    if (!state.trajectory) return;
    const points: THREE.Vector3[] = [];
    const start = new THREE.Vector3(-6.2, 2.4, 0);
    const power = 7 + pull * 16;
    const angle = Math.PI / 4.2 + pull * 0.25;
    const dirX = Math.cos(angle) * power;
    const dirY = Math.sin(angle) * power;
    const dirZ = (dx / 180) * power * 0.35;
    for (let t = 0; t < 2.8; t += 0.06) {
      const x = start.x + dirX * t;
      const y = start.y + dirY * t - 0.5 * 9.81 * t * t;
      const z = start.z + dirZ * t;
      if (y < 0.15) break;
      points.push(new THREE.Vector3(x, y, z));
    }
    if (points.length > 1) {
      const geom = new THREE.BufferGeometry().setFromPoints(points);
      state.trajectory.geometry.dispose();
      state.trajectory.geometry = geom;
      state.trajectory.visible = true;
    } else {
      state.trajectory.visible = false;
    }
  }

  function updateCharacterPull(state: NonNullable<typeof sceneRef.current>, pull: number) {
    if (!state.character) return;
    const arm = state.character.getObjectByName("arm") as THREE.Mesh | undefined;
    if (arm) arm.rotation.z = -0.3 - pull * 1.1;
  }

  function launchProjectile(state: NonNullable<typeof sceneRef.current>, pull: number, dx: number) {
    if (state.launching || !state.projectile) return;
    state.launching = true;
    const power = 7 + pull * 16;
    const angle = Math.PI / 4.2 + pull * 0.25;
    const vx = Math.cos(angle) * power;
    const vy = Math.sin(angle) * power;
    const vz = (dx / 180) * power * 0.35;
    state.projectile.body.velocity.set(vx, vy, vz);
    state.projectile.body.position.set(-6.2, 2.4, 0);
    state.projectile.body.angularVelocity.set(0, 0, 0);
    state.projectile.mesh.visible = true;
    setTimeout(() => { state.launching = false; }, 700);
  }

  const onContextCreate = async (gl: any) => {
    const renderer = new Renderer({ gl, antialias: true });
    renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
    renderer.setClearColor(level.sky);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(level.sky);
    scene.fog = new THREE.Fog(level.sky, 22, 55);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 120);
    camera.position.set(0, 7, 19);

    const hemi = new THREE.HemisphereLight(0x87CEEB, 0x3A5F3A, 0.55);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xfff5e0, 1.05);
    dir.position.set(12, 18, 6);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 1;
    dir.shadow.camera.far = 40;
    dir.shadow.camera.left = -15;
    dir.shadow.camera.right = 15;
    dir.shadow.camera.top = 15;
    dir.shadow.camera.bottom = -15;
    scene.add(dir);
    const fill = new THREE.DirectionalLight(0xffffff, 0.25);
    fill.position.set(-8, 6, -4);
    scene.add(fill);

    const groundMat = new CANNON.Material("ground");
    const boxMat = new CANNON.Material("box");
    const ballMat = new CANNON.Material("ball");
    const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.81, 0) });
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.allowSleep = true;
    world.defaultContactMaterial.friction = 0.4;
    world.defaultContactMaterial.restitution = 0.15;
    world.addContactMaterial(new CANNON.ContactMaterial(groundMat, boxMat, { friction: 0.6, restitution: 0.05 }));
    world.addContactMaterial(new CANNON.ContactMaterial(boxMat, boxMat, { friction: 0.5, restitution: 0.1 }));
    world.addContactMaterial(new CANNON.ContactMaterial(ballMat, boxMat, { friction: 0.3, restitution: 0.35 }));
    world.addContactMaterial(new CANNON.ContactMaterial(ballMat, groundMat, { friction: 0.4, restitution: 0.2 }));

    const groundBody = new CANNON.Body({ mass: 0, material: groundMat });
    groundBody.addShape(new CANNON.Plane());
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    world.addBody(groundBody);

    const groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(50, 50),
      new THREE.MeshStandardMaterial({ color: 0x6B8E4E, roughness: 0.85, metalness: 0.05 })
    );
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    const path = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 30),
      new THREE.MeshStandardMaterial({ color: 0xC4A574, roughness: 0.9 })
    );
    path.rotation.x = -Math.PI / 2;
    path.position.y = 0.01;
    path.receiveShadow = true;
    scene.add(path);

    for (let i = 0; i < 4; i++) {
      const hill = new THREE.Mesh(
        new THREE.SphereGeometry(5 + i * 0.8, 24, 16),
        new THREE.MeshStandardMaterial({ color: 0x5A8A5A, roughness: 0.8 })
      );
      hill.position.set(-18 + i * 11, -2.5, -12 - i * 2);
      hill.scale.y = 0.6;
      hill.receiveShadow = true;
      scene.add(hill);
    }

    for (let side of [-1, 1]) {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.18, 3.2, 8),
        new THREE.MeshStandardMaterial({ color: 0x6B4F3A, roughness: 0.7 })
      );
      trunk.position.set(side * 9, 1.6, -2);
      trunk.castShadow = true;
      scene.add(trunk);
      const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1.4, 1.6, 6),
        new THREE.MeshStandardMaterial({ color: 0x2E7D32, roughness: 0.6 })
      );
      leaves.position.set(side * 9, 3.6, -2);
      leaves.castShadow = true;
      scene.add(leaves);
    }

    const boxes: { mesh: THREE.Mesh; body: CANNON.Body; index: number; cleared: boolean }[] = [];
    let idx = 0;
    const blockSize = 1.05;
    level.layout.forEach((count, row) => {
      for (let col = 0; col < count; col++) {
        const target = level.targets[idx];
        const baseColor = COLORS[target.kind];
        let roughness = 0.7;
        let metalness = 0.05;
        if (target.material === "wood") { roughness = 0.85; metalness = 0.0; }
        if (target.material === "steel") { roughness = 0.35; metalness = 0.55; }
        if (target.material === "brick") { roughness = 0.75; metalness = 0.02; }

        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(blockSize, blockSize, blockSize),
          new THREE.MeshStandardMaterial({ color: baseColor, roughness, metalness })
        );
        const x = (col - (count - 1) / 2) * (blockSize + 0.08);
        const y = 0.55 + row * (blockSize + 0.02);
        const z = 0;
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);

        const mass = target.material === "wood" ? 0.5 : target.material === "steel" ? 2.8 : 1.1;
        const body = new CANNON.Body({
          mass,
          material: boxMat,
          shape: new CANNON.Box(new CANNON.Vec3(blockSize / 2, blockSize / 2, blockSize / 2)),
          linearDamping: 0.05,
          angularDamping: 0.1,
        });
        body.position.set(x, y, z);
        world.addBody(body);
        boxes.push({ mesh, body, index: idx, cleared: false });
        idx++;
      }
    });

    const catapult = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.28, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x6D4C41, roughness: 0.65 })
    );
    base.position.set(-6.2, 0.18, 0);
    base.castShadow = true;
    catapult.add(base);
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 1.9, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x8D6E63, roughness: 0.6 })
    );
    arm.position.set(-6.2, 1.15, 0);
    arm.rotation.z = 0.25;
    arm.castShadow = true;
    catapult.add(arm);
    scene.add(catapult);

    const character = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 1.05, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x1B4F72, roughness: 0.6 })
    );
    body.position.set(-7.3, 1.15, 0.55);
    body.castShadow = true;
    character.add(body);
    const pants = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.7, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x2C3E50, roughness: 0.7 })
    );
    pants.position.set(-7.3, 0.45, 0.55);
    pants.castShadow = true;
    character.add(pants);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0x6B4423, roughness: 0.55 })
    );
    head.position.set(-7.3, 1.92, 0.55);
    head.castShadow = true;
    character.add(head);
    const armMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.85, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x6B4423, roughness: 0.55 })
    );
    armMesh.name = "arm";
    armMesh.position.set(-6.75, 1.35, 0.55);
    armMesh.castShadow = true;
    character.add(armMesh);
    scene.add(character);

    const projMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0xF4C430, roughness: 0.25, metalness: 0.4 })
    );
    projMesh.position.set(-6.2, 2.4, 0);
    projMesh.visible = false;
    projMesh.castShadow = true;
    scene.add(projMesh);
    const projBody = new CANNON.Body({
      mass: 0.7,
      material: ballMat,
      shape: new CANNON.Sphere(0.26),
      linearDamping: 0.02,
    });
    projBody.position.set(-6.2, 2.4, 0);
    projBody.velocity.set(0, 0, 0);
    world.addBody(projBody);
    const projectile = { mesh: projMesh, body: projBody };

    const trajGeom = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]);
    const trajectory = new THREE.Line(
      trajGeom,
      new THREE.LineDashedMaterial({ color: 0xF4C430, dashSize: 0.25, gapSize: 0.12, linewidth: 2 })
    );
    trajectory.visible = false;
    scene.add(trajectory);

    sceneRef.current = {
      scene, camera, renderer, world, boxes, projectile, trajectory, character, catapult,
      pullAmount: 0, azimuth: 0, elevation: 0.32, launching: false,
    };

    const animate = () => {
      if (!sceneRef.current) return;
      const st = sceneRef.current;
      if (!pausedRef.current) {
        st.world.step(1 / 60, 1 / 60, 3);
        st.boxes.forEach(b => {
          if (!b.cleared) {
            b.mesh.position.copy(b.body.position as any);
            b.mesh.quaternion.copy(b.body.quaternion as any);
            if (b.body.position.y < -1.5 || Math.abs(b.body.position.x) > 25 || Math.abs(b.body.position.z) > 20) {
              b.cleared = true;
              b.mesh.visible = false;
              st.world.removeBody(b.body);
              clearedRef.current += 1;
              setClearedCount(clearedRef.current);
              onImpact();
              if (clearedRef.current >= level.targets.length && !completeRef.current) {
                completeRef.current = true;
                setIsComplete(true);
                onClear(chargesRef.current);
              }
            }
          }
        });
        if (st.projectile) {
          st.projectile.mesh.position.copy(st.projectile.body.position as any);
          st.projectile.mesh.quaternion.copy(st.projectile.body.quaternion as any);
          if (st.projectile.body.position.y < -2.5 || Math.abs(st.projectile.body.position.x) > 28) {
            st.projectile.mesh.visible = false;
            st.projectile.body.velocity.set(0, 0, 0);
            st.projectile.body.position.set(-6.2, 2.4, 0);
            if (chargesRef.current <= 0 && clearedRef.current < level.targets.length && !completeRef.current) {
              onFail();
            }
          }
        }
      }
      const r = 17.5;
      const az = st.azimuth;
      const el = st.elevation;
      st.camera.position.x = Math.sin(az) * r * Math.cos(el);
      st.camera.position.z = Math.cos(az) * r * Math.cos(el);
      st.camera.position.y = 6.5 + Math.sin(el) * 7;
      st.camera.lookAt(0, 2.2, 0);

      st.renderer.render(st.scene, st.camera);
      gl.endFrameEXP();
      requestAnimationFrame(animate);
    };
    animate();
  };

  return (
    <View style={styles.root}>
      <GLView style={StyleSheet.absoluteFill} onContextCreate={onContextCreate} {...cameraPan.panHandlers} />
      <View style={styles.launcherZone} {...launcherPan.panHandlers} />
      <View style={styles.hud}>
        <View>
          <Text style={styles.hudEyebrow}>CATAPULT SHOTS</Text>
          <Text style={styles.hudValue}>{charges}</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${(clearedCount / level.targets.length) * 100}%` }]} />
        </View>
        <Text style={styles.progressText}>{clearedCount}/{level.targets.length} cleared</Text>
      </View>
      <View style={styles.hint}>
        <Text style={styles.hintText}>SWIPE TO LOOK AROUND • DRAG CATAPULT TO AIM & LAUNCH</Text>
      </View>
      {paused && <View pointerEvents="none" style={styles.pauseShade}><Text style={styles.pauseText}>PAUSED</Text></View>}
      {isComplete && <View pointerEvents="none" style={styles.completeTag}><Text style={styles.completeText}>ALL ISSUES CLEARED!</Text></View>}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  launcherZone: { position: "absolute", left: 0, bottom: 0, width: 190, height: 170 },
  hud: { position: "absolute", top: 12, left: 14, right: 14, flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#142538D9", borderRadius: 12, paddingHorizontal: 13, paddingVertical: 8 },
  hudEyebrow: { color: "#F1B642", fontSize: 8, fontWeight: "900", letterSpacing: 1 },
  hudValue: { color: "#FFFFFF", fontSize: 21, fontWeight: "900", lineHeight: 23 },
  progressTrack: { flex: 1, height: 7, borderRadius: 8, backgroundColor: "#FFFFFF35", overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: "#F1B642", borderRadius: 8 },
  progressText: { color: "#FFFFFF", fontSize: 9, fontWeight: "800" },
  hint: { position: "absolute", bottom: 12, left: 0, right: 0, alignItems: "center" },
  hintText: { color: "#FFFFFF", fontSize: 9, fontWeight: "900", letterSpacing: 1, backgroundColor: "#142538B8", paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12 },
  pauseShade: { ...StyleSheet.absoluteFillObject, backgroundColor: "#0C172677", alignItems: "center", justifyContent: "center" },
  pauseText: { color: "#FFFFFF", fontSize: 32, fontWeight: "900", letterSpacing: 3 },
  completeTag: { position: "absolute", top: "42%", alignSelf: "center", backgroundColor: "#142538E8", borderRadius: 12, paddingHorizontal: 18, paddingVertical: 11 },
  completeText: { color: "#F1B642", fontSize: 15, fontWeight: "900", letterSpacing: 1.2 },
});

export default GameScene;
