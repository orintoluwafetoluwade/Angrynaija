import { daylight } from "./surfaces";
import { drawLength } from "./aiming";
import * as T from "three";
import { street, actors } from "./art";
import type { Level } from "../data/levels";
import { Game, Aim, velocity } from "./physics";

export function renderer(gl: WebGLRenderingContext, level: Level, g: Game) {
  const width = gl.drawingBufferWidth,
    height = gl.drawingBufferHeight;
  const canvas = gl.canvas || {
    width,
    height,
    style: {},
    addEventListener() {},
    removeEventListener() {},
  };
  const engine = new T.WebGLRenderer({
    context: gl,
    canvas: canvas as HTMLCanvasElement,
  });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(20, width / height, 0.12, 90);
  engine.outputColorSpace = T.SRGBColorSpace;
  engine.toneMapping = T.ACESFilmicToneMapping;
  engine.toneMappingExposure = 1.04;
  scene.add(new T.HemisphereLight(0xe3f2ff, 0xffbd92, 0.62));
  const rain = [2, 8].includes(level.id),
    hot = level.id === 7;
  const removeLight = daylight(scene, rain);
  const grip = { x: 0, y: 0, pixels: 0 },
    projected = new T.Vector3();
  const sun = new T.DirectionalLight(
    rain ? 0x99beff : hot ? 0xffcd68 : 0xffdfab,
    rain ? 1.18 : hot ? 3.7 : 3.12,
  );
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -10,
    right: 10,
    bottom: -9,
    top: 9,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.035;
  engine.shadowMap.type = T.PCFSoftShadowMap;
  sun.position.set(-8, 6.2, 4.7);
  scene.add(sun);
  const moving = actors(scene, g);
  let background: ReturnType<typeof street> | undefined,
    last = -1,
    yaw = -0.105,
    pitch = 0.19,
    scale = 1,
    panX = 0,
    panY = 0,
    clock = 0,
    shake = 0;
  // Hold the first impact pose for two display frames at 60 Hz.
  // The game continues stepping and processing input independently.
  let hold = 0,
    impact = false;
  function draw(
    aim: Aim,
    angle: number,
    zoom: number,
    q: number,
    delta: number,
    victory = false,
    tilt = 0.19,
    x = 0,
    yOffset = 0,
    viewHeight = 0,
  ) {
    if (last !== q) {
      engine.shadowMap.enabled = sun.castShadow = q > 0;
      const size = q === 2 ? 1024 : 512;
      if (sun.shadow.mapSize.x !== size) {
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
        sun.shadow.mapSize.set(size, size);
      }
      background?.dispose();
      background = street(scene, level, q);
      last = q;
      hold = 0;
    }
    clock += delta;
    background?.move(clock, panX, yaw);
    hold -= delta;
    if (impact || hold <= 0) {
      moving.frame(aim, clock, delta, q, panX);
      hold = impact ? 0.045 : 0;
      impact = false;
    }
    yaw += ((victory ? 0.46 : angle) - yaw) * (1 - Math.exp(-6 * delta));
    const ease = 1 - Math.exp(-12 * delta);
    pitch += ((victory ? 0.32 : tilt) - pitch) * ease;
    scale +=
      ((victory ? (level.id === 10 ? 1.42 : 1) : zoom) - scale) *
      (victory ? 1 - Math.exp(-2 * delta) : ease);
    panX += ((victory ? 0 : x) - panX) * ease;
    panY += ((victory ? 0 : yOffset) - panY) * ease;
    const follow = g.flying ? Math.max(-4, Math.min(4, g.ball.position.x)) : 0;
    const focus = victory ? 2.8 : follow * 0.1 + panX;
    const rise = Math.max(
      0,
      (g.flying ? g.ball.position.y : 1.1 + velocity(aim).y ** 2 / 20) - 4.55,
    );
    const ratio = width / height;
    // Fit both ends of the shot and leave a band above the tallest gate for the HUD.
    const hud = Math.min(0.26, 54 / (viewHeight || 325));
    const top = Math.max(
      ...g.gates.map((gate) => gate.height + 0.29),
      level.layout.length * 1.074,
    );
    const half =
      Math.max(7.36 / ratio, top / (2 * (0.865 - hud)), 2.61) / scale +
      rise * 0.56;
    cam.fov = T.MathUtils.radToDeg(2 * Math.atan(half / 18));
    cam.updateProjectionMatrix();
    shake *= Math.exp(-11 * delta);
    const y =
      Math.max(2.03, (half - rise * 0.56) * scale * 0.767) -
      (victory && level.id === 10 ? 0.88 * (scale - 1) : 0) +
      panY +
      rise * 0.5 +
      shake * Math.sin(clock * 87);
    const radius = 18 * Math.cos(pitch);
    cam.position.set(
      focus + radius * Math.sin(yaw),
      y + 18 * Math.sin(pitch),
      radius * Math.cos(yaw),
    );
    cam.lookAt(focus, y, 0);
    engine.render(scene, cam);
    const a = (aim.angle * Math.PI) / 180,
      d = drawLength(aim.power);
    projected.set(-5 - d * Math.cos(a), 1.1 - d * Math.sin(a), 0).project(cam);
    grip.x = 0.5 + projected.x * 0.5;
    grip.y = 0.5 - projected.y * 0.5;
    grip.pixels =
      0.5 *
      Math.abs(
        projected
          .set(-5 - d * Math.cos(a), 2.1 - d * Math.sin(a), 0)
          .project(cam).y -
          (1 - 2 * grip.y),
      );
  }
  return {
    draw,
    grip,
    smash(event: NonNullable<Game["gateEvent"]>, q: number) {
      impact = true;
      moving.smash(event, q);
      shake = event.points ? 0.19 : 0.12;
    },
    resist(block: Game["blocks"][number]) {
      impact = true;
      moving.resist(block);
      shake = 0.095;
    },
    burst(block: Game["blocks"][number], q: number) {
      impact = true;
      moving.burst(block, q);
      shake = 0.16;
    },
    dispose() {
      removeLight();
      moving.dispose();
      background?.dispose();
      sun.shadow.dispose();
      engine.dispose();
    },
  };
}
