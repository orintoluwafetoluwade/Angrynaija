import { finish, skyDome } from "./surfaces";
import * as T from "three";
import type { batch } from "./art";
import { sign } from "./labels";
type Pen = ReturnType<typeof batch>["draw"];

function surface(
  scene: T.Scene,
  q: number,
  kind: "asphalt" | "verge" | "court",
  wet: boolean,
) {
  const road = kind === "asphalt",
    court = kind === "court";
  const geo = new T.PlaneGeometry(96, road ? 3.5 : court ? 2.6 : 36).rotateX(
    -Math.PI / 2,
  );
  const mat = finish(
    court ? "road" : road ? "road" : "wall",
    q,
    road ? 20 : 24,
    road || court ? 1 : 9,
  );
  mat.color.set(
    road ? (wet ? 0x8798a8 : 0xb5c1c8) : court ? 0xe8e0d2 : 0xc69b69,
  );
  if (wet) mat.roughness = 0.43;
  const mesh = new T.Mesh(geo, mat);
  mesh.position.set(
    0,
    road ? (wet ? 0.021 : -0.004) : court ? 0.001 : -0.105,
    road ? -3 : court ? 0 : 19.34,
  );
  mesh.receiveShadow = true;
  scene.add(mesh);
  return () => {
    mesh.removeFromParent();
    geo.dispose();
    mat.dispose();
  };
}
export function neighbourhood(
  scene: T.Scene,
  p: Pen,
  id: number,
  q: number,
  sky: T.Color,
) {
  const wet = id === 2 || id === 8;
  const skyLayer = skyDome(scene, wet, sky);
  scene.fog = new T.Fog(wet ? 0xb1bed4 : 0xe8b883, 21, 45);
  const cleanup = [
    surface(scene, q, "asphalt", wet),
    surface(scene, q, "court", wet),
    surface(scene, q, "verge", wet),
  ];
  // Branching fissures follow the asphalt, clear of the drain covers.
  for (let i = -9; i <= 9; i++) {
    let x = i * 2.36,
      z = i % 2 ? -0.88 : -2.5;
    for (let k = 0; k < (q ? 8 : 4); k++) {
      const theta = Math.sin(i * 46 + k * 3.7) * 1.17,
        dx = 0.195 * Math.cos(theta),
        dz = 0.195 * Math.sin(theta);
      p(
        0x292724,
        0,
        0,
        0,
        0.018,
        0.006,
        0.22,
        0,
        0,
        new T.Matrix4()
          .makeRotationY(Math.PI / 2 - theta)
          .setPosition(x + dx / 2, z < -1.4 ? 0.034 : 0.003, z + dz / 2),
      );
      x += dx;
      z += dz;
    }
  }
  const ink = 0x31334b,
    cream = 0xffefcc;
  for (let i = -18; i <= 18; i++) {
    p(ink, i, -0.054, 1.65, 0.99, 0.07, 0.43);
    for (let j = 0; j < 5; j++)
      p(0x867978, i + j * 0.2 - 0.4, -0.008, 1.65, 0.082, 0.04, 0.46);
    p(0xeac194, i, -0.044, 1.97, 0.99, 0.122, 0.18);
    p(0xeac194, i, -0.044, -4.86, 0.99, 0.122, 0.18);
    if (q)
      for (let j = 0; j < 4; j++) {
        const a = i * 23 + j * 9;
        p(
          j % 2 ? 0xaa774f : 0xf3c791,
          i + 0.39 * Math.cos(a),
          0.004,
          1.04 + 0.14 * Math.sin(a),
          0.048 + j * 0.024,
          0.009,
          0.067,
          a,
          1,
        );
      }
  }
  p(0xd7a777, 0, -0.068, -5.72, 70, 0.135, 1.58);
  for (const z of [-1.62, -4.55]) p(cream, 0, 0.032, z, 70, 0.014, 0.055);
  if (id === 1 || id === 7) {
    for (const x of [-7.8, 2.2, 12.2]) {
      p(0x88442e, x, 0.36, -6.05, 1.44, 0.72, 0.75);
      p(cream, x, 0.74, -6.05, 1.55, 0.09, 0.8);
      p(ink, x, 1.32, -6.26, 0.065, 1.43, 0.065);
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        p(
          j % 2 ? cream : 0xa4432b,
          x + 0.49 * Math.cos(a),
          1.96,
          -6.26 + 0.49 * Math.sin(a),
          0.99,
          0.32,
          0.99,
          0,
          1,
        );
        p(
          j % 2 ? 0x83b741 : 0xff9f16,
          x + (j - 3.5) * 0.17,
          0.88,
          -5.86,
          0.21,
          0.22,
          0.21,
          0,
          1,
        );
      }
      p(0xffbd21, x, 2.11, -6.26, 0.98, 0.36, 0.98, 0, 1);
    }
  }
  if (id === 1)
    for (let i = -4; i <= 4; i++) {
      const x = i * 5 + 1,
        h = i % 2 ? 1.95 : 2.28;
      const paint = [0x13857d, 0xc15a42, 0x435f8d][(i + 6) % 3];
      if (q)
        for (let j = -10; j <= 10; j += q === 2 ? 1 : 2)
          p(paint, x + j * 0.23, h + 0.12, -8, 0.065, 0.073, 3.61);
      if (i % 3 === 0 && i !== 0) {
        p(0xe79262, x, h + 0.78, -8, 4.28, 1.39, 2.77);
        p(paint, x, h + 1.52, -8, 4.66, 0.16, 3.15);
        for (const k of [-1, 0, 1])
          p(ink, x + k * 1.34, h + 0.74, -6.59, 0.85, 0.87, 0.09);
        p(cream, x, h + 0.21, -6.17, 4.34, 0.13, 0.94);
        p(paint, x, h + 0.77, -5.75, 4.27, 0.07, 0.075);
        for (let j = -8; j <= 8; j++)
          p(paint, x + j * 0.26, h + 0.5, -5.75, 0.047, 0.56, 0.05);
      } else if (q && Math.abs(i) === 1) {
        p(paint, x, h + 0.14, -6.08, 2.55, 0.54, 0.14);
        const board = sign(
          i === -1 ? "SUYA" : i === 1 ? "TAILOR" : i === 2 ? "MAMA B" : "BOLI",
          2.32,
          0.49,
        );
        board.mesh.position.set(x, h + 0.14, -5.998);
        scene.add(board.mesh);
        cleanup.push(board.dispose);
      }
    }
  return {
    move: skyLayer.move,
    dispose() {
      cleanup.forEach((fn) => fn());
      skyLayer.dispose();
    },
  };
}
export function breeze(p: Pen, time: number) {
  for (let i = -4; i <= 4; i++) {
    const x = i * 5 + 1;
    if (i % 2) {
      if (Math.abs(i) > 2) continue;
      for (let a = 0; a < 9; a++) {
        const wind = 0.13 * Math.sin(time * 1.8 + i + a * 0.38),
          theta = a * 2.4;
        const axis = new T.Matrix4()
          .makeRotationY(theta)
          .setPosition(x + 2.46, 3.92, -5.45);
        for (let j = 0; j < 7; j++) {
          const f = j / 6,
            r = 0.09 + f * 1.35;
          const y = (0.62 + 0.25 * Math.sin(a) + wind) * r - 0.64 * r * r;
          const tilt = Math.atan(0.62 + 0.25 * Math.sin(a) + wind - 1.28 * r);
          p(
            j % 2 ? 0x435c22 : 0x567330,
            r,
            y,
            0,
            0.32,
            0.052,
            0.35 * (1 - f * 0.83),
            tilt,
            0,
            axis,
          );
          for (const side of [-1, 1])
            p(
              side < 0 ? 0x24481c : 0x3c621e,
              r,
              y - 0.093,
              side * 0.16 * (1 - f * 0.76),
              0.17,
              0.026,
              0.43 * (1 - f * 0.76),
              tilt,
              0,
              axis,
              side * 0.78,
            );
        }
      }
    } else
      for (let j = 0; j < 16; j++) {
        const k = (j + 0.5) / 16,
          sag = 0.62 + 0.052 * Math.sin(time * 1.8 + i);
        p(
          0x31334b,
          x + 2 + k * 10,
          4.35 - sag * Math.sin(Math.PI * k),
          -5,
          0.645,
          0.027,
          0.034,
          -Math.atan(((Math.PI * sag) / 10) * Math.cos(Math.PI * k)),
        );
      }
  }
}
