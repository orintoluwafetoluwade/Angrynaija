import bus from "./danfo.json";
import * as T from "three";
import { COLORS, Level } from "../data/levels";
import { Aim, Game, trajectory } from "./physics";

const ink = 0x182d40,
  gold = 0xffb518,
  cream = 0xfff2ce,
  teal = 0x038a71;
// Batch by geometry. All coordinates in metres, with Z towards the player.
function batch(scene: T.Scene, n: number) {
  const mat = new T.MeshStandardMaterial({ roughness: 0.78 });
  const meshes = [
    new T.BoxGeometry(),
    new T.SphereGeometry(0.5, 12, 8),
    new T.CylinderGeometry(0.5, 0.5, 1, 10),
  ].map((g) => {
    const m = new T.InstancedMesh(g, mat, n);
    m.count = 0;
    m.frustumCulled = false;
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
    return m;
  });
  const o = new T.Object3D(),
    color = new T.Color();
  function draw(
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
    type = 0,
    parent?: T.Matrix4,
    tilt = 0,
  ) {
    const m = meshes[type],
      i = m.count++;
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.rotation.set(tilt, 0, r);
    o.updateMatrix();
    if (parent) o.matrix.premultiply(parent);
    m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, color.set(c));
  }
  return {
    draw,
    reset() {
      for (const m of meshes) m.count = 0;
    },
    flush() {
      for (const m of meshes) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    },
    dispose() {
      for (const m of meshes) {
        scene.remove(m);
        m.geometry.dispose();
        m.dispose();
      }
      mat.dispose();
    },
  };
}
export function street(scene: T.Scene, l: Level, q: number) {
  const b = batch(scene, 1600),
    p = b.draw;
  const accent = [
    0xf55e35, 0x00a7b2, 0xeeb530, 0xef6677, 0x198676, 0x655595, 0xf18126,
    0x177ea6, 0x845791, 0xdc5036,
  ][l.id - 1];
  scene.background = new T.Color(
    [
      l.sky,
      "#48d8e5",
      "#8acbff",
      "#ffa9a1",
      "#fcbb79",
      "#7669be",
      "#ff9580",
      "#5773ad",
      "#4abfff",
      "#ffa348",
    ][l.id - 1],
  );
  scene.fog = new T.Fog(scene.background, 18.7, 34);
  p(0xb2774c, 0, -0.66, 0, 70, 1, 40);
  p(0xffca80, 0, -0.09, 0, 70, 0.18, 2.6);
  p(0x556274, 0, -0.08, -3, 70, 0.15, 3.5);
  p(0x80bb65, 0, -0.1, -11, 70, 0.2, 12);
  for (let i = -18; i <= 18; i++) {
    p(cream, i * 2, 0, -3, 1, 0.02, 0.1);
    p(i % 2 ? ink : gold, i, 0, -1.35, 1, 0.16, 0.18);
    p(i % 2 ? 0xf7ab59 : 0xe79144, i, -0.13, 1.31, 0.98, 0.25, 0.18);
    const h = 1.93 + Math.sin(i * 77 + l.id) * 1.3;
    p(0x6896aa, i * 2, h / 2, -17, 1.85, h, 2);
    if (q)
      for (let j = 1; j < h; j++) p(0xd3e6db, i * 2, j, -15.96, 1.2, 0.23, 0.1);
  }
  for (let i = -4; i <= 4; i++) {
    const x = i * 5 + (l.id % 3),
      y = i % 2 ? 2 : 2.55;
    p(i % 2 ? 0xeaa16b : 0xffda98, x, y / 2, -8, 4.6, y, 3);
    p(i % 2 ? accent : teal, x, y, -8, 5, 0.25, 3.6);
    for (const k of [-1, 0, 1]) {
      p(cream, x + 1.35 * k, 1, -6.46, 1.1, k ? 0.95 : 2, 0.1);
      p(0x28506a, x + 1.35 * k, 1, -6.39, 0.94, k ? 0.79 : 1.88, 0.08);
    }
    for (let j = -5; j <= 5; j++)
      p(
        j % 2 ? cream : accent,
        x + j * 0.38,
        1.77,
        -6,
        0.38,
        0.12,
        1.15,
        0,
        0,
        undefined,
        -0.3,
      );
    if (l.id === 4) {
      p(0xe63a42, x, y + 0.47, -7, 0.3, 0.92, 0.2);
      p(0xe63a42, x, y + 0.47, -7, 0.92, 0.3, 0.2);
    }
    if (i % 2) {
      p(0x875430, x + 2.3, 1.9, -5.5, 0.24, 4, 0.23, -0.08, 2);
      for (let a = 0; a < 7; a++)
        p(
          a % 2 ? 0x219766 : 0x75ba39,
          x + 2.45 + Math.cos(a) * 0.64,
          3.92 + Math.sin(a) * 0.35,
          -5.4 + a * 0.04,
          1.7,
          0.4,
          0.52,
          Math.sin(a) * 0.55,
          1,
        );
    } else {
      p(0x544545, x + 2, 2.35, -5, 0.14, 4.7, 0.14);
      p(ink, x + 2, 4.36, -5, 1, 0.1, 0.12);
      for (let j = 0; j < 12; j++)
        p(
          ink,
          x + 2 + ((j + 0.5) * 10) / 12,
          4.35 - 0.62 * Math.sin((Math.PI * (j + 0.5)) / 12),
          -5,
          0.86,
          0.033,
          0.03,
          -0.195 * Math.cos((Math.PI * (j + 0.5)) / 12),
        );
    }
  }
  // Lagos danfo with black stripes and split windows
  const x = -2.6 + (l.id % 4);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(bus.vertices, 3));
  const paint = new Float32Array(bus.vertices.length);
  const color = new T.Color();
  bus.colors.forEach((c, i) => {
    color.set(c === gold && l.id === 4 ? cream : c);
    for (let j = 0; j < 3; j++) color.toArray(paint, i * 9 + j * 3);
  });
  geo.setAttribute("color", new T.BufferAttribute(paint, 3));
  geo.computeVertexNormals();
  const van = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true }),
  );
  van.position.set(x, 0, -4);
  van.rotation.y = -0.16;
  van.castShadow = van.receiveShadow = true;
  scene.add(van);
  p(0x414057, x, 0.012, -4, 4, 0.03, 1.8, 0, 1);
  for (const k of [-1, 1]) {
    const px = 4.5 * k;
    switch (l.id) {
      case 1: // Traffic cones
        for (const a of [-0.32, 0.32]) {
          p(ink, px + a, 0.07, -2, 0.44, 0.12, 0.44);
          for (let n = 0; n < 4; n++)
            p(
              n === 2 ? cream : 0xff5b20,
              px + a,
              0.18 + n * 0.12,
              -2,
              0.34 - n * 0.068,
              0.13,
              0.34 - n * 0.068,
              0,
              2,
            );
        }
        break;
      case 2:
        for (const a of [-0.42, 0.42]) p(ink, px + a, 1.35, -5, 0.1, 2.7, 0.1);
        p(ink, px, 2.63, -5, 1.6, 0.13, 1.5);
        for (let n = 0; n < 6; n++)
          p(
            n % 2 ? 0x126cce : 0x29bbff,
            px,
            2.8 + 0.19 * n,
            -5,
            1.28,
            0.17,
            1.28,
            0,
            2,
          );
        break;
      case 3:
      case 9:
        p(cream, px, 2, -5, 0.06, 4, 0.06);
        for (let n = 0; n < 3; n++)
          p(
            n === 1 ? cream : teal,
            px + 0.23 + 0.4 * n,
            3.5,
            -5,
            0.4,
            0.79,
            0.07,
          );
        if (l.id === 9)
          for (let n = -1; n <= 1; n++)
            p(cream, px + 0.6 * n, 1.25, -5, 0.3, 2.5, 0.3, 0, 2);
        break;
      case 4:
      case 8:
        p(ink, px, 1.2, -5, 0.13, 2.4, 0.13);
        p(l.id === 4 ? 0xf22a4f : 0x2860ce, px, 2, -5, 1.1, 1.1, 0.13, 0, 1);
        p(cream, px, 2, -4.92, 0.16, 0.71, 0.04);
        p(cream, px, 2, -4.92, 0.71, 0.16, 0.04);
        break;
      case 6:
        for (const a of [-0.65, 0.65]) p(ink, px + a, 1.9, -5, 0.16, 3.8, 0.16);
        for (let n = 0; n < 6; n++)
          p(0x477286, px - 0.5 + n * 0.2, 2.4, -5, 0.17, 1.2, 0.72);
        for (let n = -1; n <= 1; n++)
          p(gold, px + n * 0.39, 3.2, -5, 0.14, 0.4, 0.14, 0, 2);
        break;
      default:
        p(0x954524, px, 0.48, -5, 2.5, 0.95, 0.88);
        for (let n = -3; n <= 3; n++) {
          p(n % 2 ? accent : cream, px + n * 0.37, 2, -5, 0.37, 0.21, 1.6);
          p(
            l.id === 5 ? gold : n % 2 ? 0x93ce27 : 0xf74b2d,
            px + n * 0.31,
            1.1,
            -5,
            0.32,
            0.31,
            0.32,
            0,
            l.id === 5 ? 0 : 1,
          );
        }
        for (const a of [-1, 1]) p(ink, px + a, 1, -5, 0.1, 2, 0.1);
    }
  }
  if (l.id === 10 || l.id === 5)
    for (let i = -20; i < 20; i++)
      p(
        [gold, accent, teal, cream][(i + 20) % 4],
        i * 0.57,
        3.7 + 0.34 * Math.sin(i * 0.45),
        -4,
        0.35,
        0.41,
        0.05,
        i * 0.1,
      );
  for (const z of [-0.42, 0.42]) {
    p(0x693420, -5, 0.46, z, 0.22, 1.12, 0.22, -0.13, 2);
    p(gold, -4.93, 0.92, z, 0.27, 0.25, 0.27, 0, 2);
  }
  p(0x834329, -5, 0.13, 0, 0.86, 0.26, 1.23);
  b.flush();
  return {
    ...b,
    dispose() {
      scene.remove(van);
      geo.dispose();
      van.material.dispose();
      b.dispose();
    },
  };
}
export function actors(scene: T.Scene, g: Game) {
  const b = batch(scene, 600),
    p = b.draw,
    root = new T.Object3D();
  const chips: {
    x: number;
    y: number;
    z: number;
    v: number;
    u: number;
    t: number;
    c: T.ColorRepresentation;
  }[] = [];
  function burst(block: Game["blocks"][number], q: number) {
    const { x, y } = block.body.position;
    for (let i = 0; i < 6 + q * 7; i++)
      chips.push({
        x,
        y,
        z: Math.random(),
        v: Math.random() * 5,
        u: Math.random() * 6 - 3,
        t: 0,
        c: i % 3 ? COLORS[block.target.kind] : cream,
      });
  }
  function frame(aim: Aim, time: number, delta: number, q: number) {
    b.reset();
    for (let i = 0; i < 9; i++) {
      const x = ((i * 7 + time * 0.16) % 42) - 21;
      for (let j = -1; j <= 1; j++)
        p(
          0xfffbee,
          x + j * 0.82,
          3.05 + (i % 3) - Math.abs(j) * 0.22,
          -10,
          2,
          1.2,
          0.95,
          0,
          1,
        );
    }
    for (const { body, target, broken } of g.blocks) {
      if (broken) continue;
      const { x, y, z } = body.position,
        r = body.quaternion;
      root.position.set(x, y, z);
      root.quaternion.set(r.x, r.y, r.z, r.w);
      root.updateMatrix();
      const m = root.matrix,
        c = COLORS[target.kind],
        wood = target.material === "wood",
        steel = target.material === "steel";
      p(0xa06742, x, 0.012, 0, 1.27, 0.025, 1.27, 0, 1);
      p(
        steel ? ink : wood ? 0x995124 : 0xa2432b,
        0,
        0,
        0,
        1.11,
        0.91,
        1.04,
        0,
        0,
        m,
      );
      for (const a of [-1, 1]) {
        p(
          steel ? 0x95a4af : wood ? gold : 0xe47a48,
          0,
          a * 0.37,
          0,
          1.12,
          0.13,
          1.06,
          0,
          0,
          m,
        );
        p(c, a * 0.27, 0, 0.53, 0.52, 0.58, 0.05, 0, 0, m);
        if (q)
          for (const d of [-1, 1])
            p(cream, a * 0.45, d * 0.37, 0.546, 0.07, 0.07, 0.045, 0, 1, m);
      }
      if (target.label.includes("WASTE")) {
        p(teal, 0, 0, 0.6, 0.32, 0.39, 0.14, 0, 0, m);
        p(cream, 0, 0.2, 0.6, 0.42, 0.07, 0.16, 0, 0, m);
        for (const a of [-1, 1])
          p(cream, a * 0.07, 0, 0.68, 0.03, 0.24, 0.03, 0, 0, m);
      } else if (target.kind === "power") {
        for (const a of [-1, 1])
          p(gold, a * 0.045, -a * 0.11, 0.6, 0.12, 0.32, 0.08, -0.56, 0, m);
        p(gold, 0, 0, 0.6, 0.27, 0.075, 0.09, 0, 0, m);
      } else if (target.kind === "school" || target.kind === "justice") {
        for (const a of [-1, 1])
          p(cream, a * 0.135, 0, 0.6, 0.24, 0.34, 0.08, a * 0.18, 0, m);
      } else if (target.kind === "road") {
        p(ink, 0, 0, 0.59, 0.44, 0.44, 0.12, 0, 1, m);
        p(cream, 0, 0, 0.65, 0.22, 0.22, 0.06, 0, 1, m);
      } else if (wood) p(0xffc268, 0, 0, 0.575, 1.18, 0.12, 0.05, 0.55, 0, m);
      else if (target.kind === "health") {
        p(cream, 0, 0, 0.58, 0.4, 0.13, 0.04, 0, 0, m);
        p(cream, 0, 0, 0.58, 0.13, 0.4, 0.04, 0, 0, m);
      } else if (target.kind === "water")
        p(cream, 0, 0, 0.58, 0.26, 0.39, 0.08, 0, 1, m);
      else
        for (const a of [-1, 1])
          p(cream, a * 0.12, 0.03, 0.58, 0.16, 0.11, 0.05, a * 0.44, 0, m);
    }
    const pos = g.flying ? g.ball.position : trajectory(aim, 0),
      { x, y } = pos;
    p(teal, x, y, 0, 0.6, 0.6, 0.6, 0, 1);
    p(cream, x, y, 0, 0.61, 0.19, 0.61, 0, 2);
    for (const a of [-1, 1])
      p(ink, x + a * 0.1, y + 0.03, 0.287, 0.06, 0.09, 0.04, 0, 1);
    if (!g.flying)
      for (let i = 1; i <= 65; i++) {
        const v = trajectory(aim, i * 0.045);
        if (v.y < 0.29 || v.x > 7) break;
        const contact = g.blocks.some(({ broken, body }) => {
          if (broken) return false;
          const dx = v.x - body.position.x,
            dy = v.y - body.position.y;
          const half = body.quaternion.z,
            w = body.quaternion.w,
            a = 1 - 2 * half * half,
            b = 2 * half * w;
          return (
            Math.hypot(
              Math.max(0, Math.abs(a * dx + b * dy) - 0.56),
              Math.max(0, Math.abs(a * dy - b * dx) - 0.46),
            ) <= 0.29
          );
        });
        const size = contact ? 0.39 : 0.155;
        p(ink, v.x, v.y, 0, size, size, size, 0, 1);
        p(
          contact ? 0xff4818 : 0xfffff7,
          v.x,
          v.y,
          contact ? 0.11 : 0.052,
          size * 0.76,
          size * 0.76,
          size * 0.76,
          0,
          1,
        );
        if (contact) break;
      }
    for (let i = chips.length - 1; i >= 0; i--) {
      const h = chips[i];
      h.t += delta;
      h.v -= 10 * delta;
      h.y += h.v * delta;
      h.x += h.u * delta;
      if (h.y < 0 || h.t > 0.84) {
        chips.splice(i, 1);
        continue;
      }
      const s = (0.86 - h.t) * (i % 3 ? 0.2 : 0.42);
      p(h.c, h.x, h.y, h.z, s, s, s, h.t * 8, i % 3 ? 0 : 1);
    }
    b.flush();
  }
  return { burst, frame, dispose: b.dispose };
}
