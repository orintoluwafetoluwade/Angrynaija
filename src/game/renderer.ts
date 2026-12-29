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
  const sun = new T.DirectionalLight(0xffedcf, 2.06);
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
    clock = 0,
    shake = 0;
  function draw(
    aim: Aim,
    angle: number,
    zoom: number,
    q: number,
    delta: number,
    victory = false,
  ) {
    if (last !== q) {
      engine.shadowMap.enabled = sun.castShadow = q === 2;
      background?.dispose();
      background = street(scene, level, q);
      last = q;
    }
    clock += delta;
    moving.frame(aim, clock, delta, q);
    yaw += ((victory ? 0.46 : angle) - yaw) * (1 - Math.exp(-6 * delta));
    const follow = g.flying ? Math.max(-4, Math.min(4, g.ball.position.x)) : 0;
    const focus = victory ? 2.8 : follow * 0.1;
    const rise = Math.max(
      0,
      (g.flying ? g.ball.position.y : 1.1 + velocity(aim).y ** 2 / 20) - 4.55,
    );
    const ratio = width / height;
    const half = Math.max(3.4, 6.8 / ratio) / zoom + rise * 0.55;
    cam.top = half;
    cam.bottom = -half;
    cam.left = -half * ratio;
    cam.right = half * ratio;
    cam.updateProjectionMatrix();
    shake *= Math.exp(-11 * delta);
    const y = 2.28 + rise * 0.5 + shake * Math.sin(clock * 87);
    cam.position.set(focus + 18 * Math.sin(yaw), y + 3.4, 18 * Math.cos(yaw));
    cam.lookAt(focus, y, 0);
    engine.render(scene, cam);
  }
  return {
    draw,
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
