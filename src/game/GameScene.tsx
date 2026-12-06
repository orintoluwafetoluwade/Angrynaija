import React, { useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, Text, View, PanResponder } from "react-native";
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
  const [sceneSize, setSceneSize] = useState({ width: 1, height: 1 });
  const [charges, setCharges] = useState(level.balls);
  const [clearedCount, setClearedCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const sceneRef = useRef<{
    scene: THREE.Scene; camera: THREE.PerspectiveCamera; renderer: Renderer; world: CANNON.World;
    boxes: { mesh: THREE.Mesh; body: CANNON.Body; index: number; cleared: boolean; activated: boolean }[];
    character: THREE.Group; cameraFocusX: number; cameraZoom: number; cameraZoomTarget: number;
    focusUntil: number; lastActionAt: number; failed: boolean;
  } | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const chargesRef = useRef(level.balls);
  const clearedRef = useRef(0);
  const completeRef = useRef(false);
  const pausedRef = useRef(paused);

  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => () => {
    if (animationFrameRef.current !== null) cancelAnimationFrame(animationFrameRef.current);
    sceneRef.current = null;
  }, []);
  useEffect(() => { chargesRef.current = charges; }, [charges]);

  useEffect(() => {
    setCharges(level.balls);
    setClearedCount(0);
    setIsComplete(false);
    chargesRef.current = level.balls;
    clearedRef.current = 0;
    completeRef.current = false;
  }, [level.id]);

  const scenePan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderRelease: (event, gesture) => {
      if (!sceneRef.current || pausedRef.current || completeRef.current || chargesRef.current <= 0) return;
      if (Math.abs(gesture.dx) > 12 || Math.abs(gesture.dy) > 12) return;
      const state = sceneRef.current;
      const point = new THREE.Vector2(
        (event.nativeEvent.locationX / sceneSize.width) * 2 - 1,
        -(event.nativeEvent.locationY / sceneSize.height) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(point, state.camera);
      const available = state.boxes.filter(box => !box.cleared && !box.activated);
      const hit = raycaster.intersectObjects(available.map(box => box.mesh), false)[0];
      if (!hit) return;
      const selected = available.find(box => box.mesh === hit.object);
      if (selected) activateBlock(state, selected);
    },
  }), [sceneSize, onImpact]);

  function activateBlock(
    state: NonNullable<typeof sceneRef.current>,
    selected: NonNullable<typeof sceneRef.current>["boxes"][number]
  ) {
    if (selected.cleared || selected.activated || pausedRef.current || completeRef.current) return;
    selected.activated = true;
    const origin = selected.body.position;
    const pushDirection = origin.x >= 0 ? 1 : -1;
    selected.body.wakeUp();
    selected.body.applyImpulse(new CANNON.Vec3(pushDirection * 7.5, 5.2, 0.75), selected.body.position);
    selected.body.angularVelocity.set(0, 0, pushDirection * 3.4);
    state.boxes.forEach(box => {
      if (box === selected || box.cleared || box.activated) return;
      const dx = box.body.position.x - origin.x;
      const dy = box.body.position.y - origin.y;
      if (Math.sqrt(dx * dx + dy * dy) > 2.15) return;
      const direction = dx === 0 ? pushDirection : Math.sign(dx);
      box.body.wakeUp();
      box.body.applyImpulse(
        new CANNON.Vec3(direction * 3.8, 3.1, box.index % 2 === 0 ? 0.65 : -0.65),
        box.body.position
      );
      box.body.angularVelocity.set(0, 0, direction * 2.25);
    });
    state.cameraFocusX = origin.x * 0.42;
    state.cameraZoomTarget = 1.2;
    state.focusUntil = Date.now() + 850;
    state.lastActionAt = Date.now();
    chargesRef.current = Math.max(0, chargesRef.current - 1);
    setCharges(chargesRef.current);
    onImpact();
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

    const camera = new THREE.PerspectiveCamera(43, gl.drawingBufferWidth / gl.drawingBufferHeight, 0.1, 120);
    camera.position.set(0, 5.8, 19);
    camera.lookAt(0, 2.1, 0);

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

    const platformBody = new CANNON.Body({ mass: 0, material: groundMat });
    platformBody.addShape(new CANNON.Box(new CANNON.Vec3(4.8, 0.25, 2.15)));
    platformBody.position.set(0, -0.25, 0);
    world.addBody(platformBody);
    const groundBody = new CANNON.Body({ mass: 0, material: groundMat });
    groundBody.addShape(new CANNON.Plane());
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    groundBody.position.set(0, -2.35, 0);
    world.addBody(groundBody);

    const groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(50, 50),
      new THREE.MeshStandardMaterial({ color: 0x6B8E4E, roughness: 0.9, metalness: 0.02 })
    );
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = -2.36;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);
    const platformMesh = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.5, 4.3),
      new THREE.MeshStandardMaterial({ color: 0x76533D, roughness: 0.72, metalness: 0.03 })
    );
    platformMesh.position.set(0, -0.25, 0);
    platformMesh.castShadow = true;
    platformMesh.receiveShadow = true;
    scene.add(platformMesh);
    const platformTop = new THREE.Mesh(
      new THREE.BoxGeometry(9.35, 0.06, 4.08),
      new THREE.MeshStandardMaterial({ color: 0xB58A5B, roughness: 0.82 })
    );
    platformTop.position.set(0, 0.035, 0);
    platformTop.receiveShadow = true;
    scene.add(platformTop);
    const characterStand = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.45, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x76533D, roughness: 0.78 })
    );
    characterStand.position.set(-7.3, -0.15, 0.4);
    characterStand.castShadow = true;
    characterStand.receiveShadow = true;
    scene.add(characterStand);

    const path = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 30),
      new THREE.MeshStandardMaterial({ color: 0xC4A574, roughness: 0.9 })
    );
    path.rotation.x = -Math.PI / 2;
    path.position.y = -2.34;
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

    const boxes: { mesh: THREE.Mesh; body: CANNON.Body; index: number; cleared: boolean; activated: boolean }[] = [];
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
        boxes.push({ mesh, body, index: idx, cleared: false, activated: false });
        idx++;
      }
    });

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

    sceneRef.current = {
      scene, camera, renderer, world, boxes, character,
      cameraFocusX: 0, cameraZoom: 1, cameraZoomTarget: 1,
      focusUntil: 0, lastActionAt: 0, failed: false,
    };

    const animate = () => {
      if (!sceneRef.current) return;
      const st = sceneRef.current;
      const now = Date.now();
      if (!pausedRef.current) {
        st.world.step(1 / 60, 1 / 60, 3);
        st.boxes.forEach(box => {
          if (box.cleared) return;
          box.mesh.position.copy(box.body.position as any);
          box.mesh.quaternion.copy(box.body.quaternion as any);
          const fallen = box.body.position.y < -1.72 ||
            Math.abs(box.body.position.x) > 5.9 ||
            Math.abs(box.body.position.z) > 3.15;
          if (fallen) {
            box.cleared = true;
            box.mesh.visible = false;
            st.world.removeBody(box.body);
            clearedRef.current += 1;
            setClearedCount(clearedRef.current);
            onImpact();
            if (clearedRef.current >= level.targets.length && !completeRef.current) {
              completeRef.current = true;
              setIsComplete(true);
              onClear(chargesRef.current);
            }
          }
        });
        if (now >= st.focusUntil) {
          st.cameraZoomTarget = 1;
          st.cameraFocusX += (0 - st.cameraFocusX) * 0.045;
        }
        st.cameraZoom += (st.cameraZoomTarget - st.cameraZoom) * 0.085;
        st.character.position.y = Math.sin(now * 0.0018) * 0.025;
        const stillMoving = st.boxes.some(box =>
          !box.cleared && (
            box.body.velocity.length() > 0.18 ||
            box.body.angularVelocity.length() > 0.18
          )
        );
        if (
          chargesRef.current <= 0 &&
          clearedRef.current < level.targets.length &&
          !st.failed &&
          now - st.lastActionAt > 2200 &&
          !stillMoving
        ) {
          st.failed = true;
          onFail();
        }
      }
      const zoomDistance = 19 / st.cameraZoom;
      st.camera.position.set(st.cameraFocusX, 5.8, zoomDistance);
      st.camera.lookAt(st.cameraFocusX, 2.05, 0);
      st.renderer.render(st.scene, st.camera);
      gl.endFrameEXP();
      animationFrameRef.current = requestAnimationFrame(animate);
    };
    animate();
  };

  return (
    <View style={styles.root}>
      <GLView
        key={level.id}
        style={StyleSheet.absoluteFill}
        onLayout={event => setSceneSize({
          width: event.nativeEvent.layout.width,
          height: event.nativeEvent.layout.height,
        })}
        onContextCreate={onContextCreate}
        {...scenePan.panHandlers}
      />
      <View style={styles.hud}>
        <View>
          <Text style={styles.hudEyebrow}>TAPS LEFT</Text>
          <Text style={styles.hudValue}>{charges}</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${(clearedCount / level.targets.length) * 100}%` }]} />
        </View>
        <Text style={styles.progressText}>{clearedCount}/{level.targets.length} cleared</Text>
      </View>
      <View style={styles.hint}>
        <Text style={styles.hintText}>TAP A BLOCK TO START A CHAIN REACTION</Text>
      </View>
      {paused && <View pointerEvents="none" style={styles.pauseShade}><Text style={styles.pauseText}>PAUSED</Text></View>}
      {isComplete && <View pointerEvents="none" style={styles.completeTag}><Text style={styles.completeText}>ALL ISSUES CLEARED!</Text></View>}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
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
