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
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  scene.add(new T.HemisphereLight(0xfffaff, 0xffc99e, 1.72));
  const rain = [2, 8].includes(level.id),
    hot = level.id === 7;
  const sun = new T.DirectionalLight(
    rain ? 0x99beff : hot ? 0xffcd68 : 0xffedcf,
    rain ? 0.94 : hot ? 3.2 : 2.06,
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
  sun.position.set(-5, 9, 4);
  scene.add(sun);
  const moving = actors(scene, g);
  let background: ReturnType<typeof street> | undefined,
    last = -1,
    yaw = -0.55,
    pitch = 0.19,
    scale = 1,
    panX = 0,
    panY = 0,
    clock = 0,
    shake = 0;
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
  ) {
    if (last !== q) {
      engine.shadowMap.enabled = sun.castShadow = q === 2;
      background?.dispose();
      background = street(scene, level, q);
      last = q;
    }
    clock += delta;
    background?.move(clock);
    moving.frame(aim, clock, delta, q);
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
    const half = Math.max(3.4, 7.1 / ratio) / scale + rise * 0.55;
    cam.top = half;
    cam.bottom = -half;
    cam.left = -half * ratio;
    cam.right = half * ratio;
    cam.updateProjectionMatrix();
    shake *= Math.exp(-11 * delta);
    const y =
      2.28 -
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
  }
  return {
    draw,
    resist(block: Game["blocks"][number]) {
      moving.resist(block);
      shake = 0.095;
    },
    burst(block: Game["blocks"][number], q: number) {
      moving.burst(block, q);
      shake = 0.16;
    },
    dispose() {
      moving.dispose();
      background?.dispose();
      sun.shadow.dispose();
      engine.dispose();
    },
  };
}
