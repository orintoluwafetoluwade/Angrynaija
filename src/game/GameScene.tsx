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
  const glRef = useRef<any>(null);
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
      sceneRef.current.azimuth -= g.dx * 0.005;
      sceneRef.current.elevation = Math.max(-0.4, Math.min(1.2, sceneRef.current.elevation - g.dy * 0.005));
    },
  }), []);

  const launcherPan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !pausedRef.current && !completeRef.current && chargesRef.current > 0,
    onMoveShouldSetPanResponder: () => !pausedRef.current && !completeRef.current && chargesRef.current > 0,
    onPanResponderMove: (_e, g) => {
      if (!sceneRef.current) return;
      const pull = Math.min(1.2, Math.max(0, -g.dy / 180 + Math.abs(g.dx) / 220));
      sceneRef.current.pullAmount = pull;
      updateTrajectory(sceneRef.current, pull, g.dx);
      updateCharacterPull(sceneRef.current, pull);
    },
    onPanResponderRelease: (_e, g) => {
      if (!sceneRef.current || pausedRef.current || completeRef.current || chargesRef.current <= 0) return;
      const pull = sceneRef.current.pullAmount;
      if (pull > 0.15) {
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
    const start = new THREE.Vector3(-6, 2.2, 0);
    const power = 8 + pull * 18;
    const angle = Math.PI / 4 + pull * 0.3;
    const dirX = Math.cos(angle) * power;
    const dirY = Math.sin(angle) * power;
    const dirZ = (dx / 200) * power * 0.4;
    for (let t = 0; t < 2.5; t += 0.08) {
      const x = start.x + dirX * t;
      const y = start.y + dirY * t - 0.5 * 9.82 * t * t;
      const z = start.z + dirZ * t;
      if (y < 0.2) break;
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
    if (arm) arm.rotation.z = -0.4 - pull * 1.2;
  }

  function launchProjectile(state: NonNullable<typeof sceneRef.current>, pull: number, dx: number) {
    if (state.launching || !state.projectile) return;
    state.launching = true;
    const power = 8 + pull * 18;
    const angle = Math.PI / 4 + pull * 0.3;
    const vx = Math.cos(angle) * power;
    const vy = Math.sin(angle) * power;
    const vz = (dx / 200) * power * 0.4;
    state.projectile.body.velocity.set(vx, vy, vz);
    state.projectile.body.position.set(-6, 2.2, 0);
    state.projectile.mesh.visible = true;
    setTimeout(() => { state.launching = false; }, 800);
  }

  const onContextCreate = async (gl: any) => {
    const renderer = new Renderer({ gl });
    renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
    renderer.setClearColor(level.sky);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(level.sky);
    scene.fog = new THREE.Fog(level.sky, 25, 60);

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.set(0, 6, 18);

    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(10, 15, 8);
    scene.add(dir);

    const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.allowSleep = true;

    const groundMat = new CANNON.Material();
    const groundBody = new CANNON.Body({ mass: 0, material: groundMat });
    groundBody.addShape(new CANNON.Plane());
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    world.addBody(groundBody);

    const groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshStandardMaterial({ color: 0x5C965B })
    );
    groundMesh.rotation.x = -Math.PI / 2;
    scene.add(groundMesh);

    // Simple hills
    for (let i = 0; i < 3; i++) {
      const hill = new THREE.Mesh(
        new THREE.SphereGeometry(4 + i, 16, 12),
        new THREE.MeshStandardMaterial({ color: 0x6D9B78 })
      );
      hill.position.set(-12 + i * 10, -1, -8);
      scene.add(hill);
    }

    const boxes: { mesh: THREE.Mesh; body: CANNON.Body; index: number; cleared: boolean }[] = [];
    let idx = 0;
    const blockSize = 1.1;
    level.layout.forEach((count, row) => {
      for (let col = 0; col < count; col++) {
        const target = level.targets[idx];
        const color = COLORS[target.kind];
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(blockSize, blockSize, blockSize),
          new THREE.MeshStandardMaterial({ color })
        );
        const x = (col - (count - 1) / 2) * (blockSize + 0.15);
        const y = 0.6 + row * (blockSize + 0.05);
        const z = 0;
        mesh.position.set(x, y, z);
        scene.add(mesh);

        const body = new CANNON.Body({
          mass: target.material === "wood" ? 0.6 : target.material === "steel" ? 2.5 : 1.2,
          shape: new CANNON.Box(new CANNON.Vec3(blockSize / 2, blockSize / 2, blockSize / 2)),
        });
        body.position.set(x, y, z);
        world.addBody(body);
        boxes.push({ mesh, body, index: idx, cleared: false });
        idx++;
      }
    });

    // Catapult
    const catapult = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.3, 0.8), new THREE.MeshStandardMaterial({ color: 0x79502F }));
    base.position.set(-6, 0.2, 0);
    catapult.add(base);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.8, 0.15), new THREE.MeshStandardMaterial({ color: 0x98643A }));
    arm.position.set(-6, 1.1, 0);
    arm.rotation.z = 0.3;
    catapult.add(arm);
    scene.add(catapult);

    // Character
    const character = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 0.4), new THREE.MeshStandardMaterial({ color: 0x2C3E50 }));
    body.position.set(-7.2, 1.2, 0.6);
    character.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28), new THREE.MeshStandardMaterial({ color: 0xE8C39E }));
    head.position.set(-7.2, 1.95, 0.6);
    character.add(head);
    const armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, 0.18), new THREE.MeshStandardMaterial({ color: 0xE8C39E }));
    armMesh.name = "arm";
    armMesh.position.set(-6.7, 1.4, 0.6);
    character.add(armMesh);
    scene.add(character);

    // Projectile
    const projMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.28),
      new THREE.MeshStandardMaterial({ color: 0xF1B642 })
    );
    projMesh.position.set(-6, 2.2, 0);
    projMesh.visible = false;
    scene.add(projMesh);
    const projBody = new CANNON.Body({
      mass: 0.8,
      shape: new CANNON.Sphere(0.28),
    });
    projBody.position.set(-6, 2.2, 0);
    projBody.velocity.set(0, 0, 0);
    world.addBody(projBody);
    const projectile = { mesh: projMesh, body: projBody };

    // Trajectory line
    const trajGeom = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]);
    const trajectory = new THREE.Line(trajGeom, new THREE.LineDashedMaterial({ color: 0xF1B642, dashSize: 0.3, gapSize: 0.15 }));
    trajectory.visible = false;
    scene.add(trajectory);

    sceneRef.current = {
      scene, camera, renderer, world, boxes, projectile, trajectory, character, catapult,
      pullAmount: 0, azimuth: 0, elevation: 0.35, launching: false,
    };

    const animate = () => {
      if (!sceneRef.current) return;
      const st = sceneRef.current;
      if (!pausedRef.current) {
        st.world.step(1 / 60);
        st.boxes.forEach(b => {
          if (!b.cleared) {
            b.mesh.position.copy(b.body.position as any);
            b.mesh.quaternion.copy(b.body.quaternion as any);
            if (b.body.position.y < -2 || b.body.position.y > 20) {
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
          if (st.projectile.body.position.y < -3 || Math.abs(st.projectile.body.position.x) > 30) {
            st.projectile.mesh.visible = false;
            st.projectile.body.velocity.set(0, 0, 0);
            st.projectile.body.position.set(-6, 2.2, 0);
            if (chargesRef.current <= 0 && clearedRef.current < level.targets.length && !completeRef.current) {
              onFail();
            }
          }
        }
      }
      // Camera orbit
      const r = 18;
      const az = st.azimuth;
      const el = st.elevation;
      st.camera.position.x = Math.sin(az) * r * Math.cos(el);
      st.camera.position.z = Math.cos(az) * r * Math.cos(el);
      st.camera.position.y = 6 + Math.sin(el) * 8;
      st.camera.lookAt(0, 2, 0);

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
  launcherZone: { position: "absolute", left: 0, bottom: 0, width: 180, height: 160 },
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
