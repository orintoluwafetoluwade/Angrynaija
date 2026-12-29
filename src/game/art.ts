import { district, weather } from "./locations";
import { sign } from "./labels";
import { tiers } from "../data/levels";
import { person } from "./people";
import bus from "./danfo.json";
import * as T from "three";
import { COLORS, Level } from "../data/levels";
import { Aim, Game, trajectory } from "./physics";

const ink = 0x182d40,
  gold = 0xffb518,
  cream = 0xfff2ce,
  teal = 0x038a71;
// Batch by geometry. All coordinates in metres, with Z towards the player.
export function batch(scene: T.Scene, n: number) {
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
      "#68859a",
      "#8acbff",
      "#ffa9a1",
      "#fcbb79",
      "#7669be",
      "#ffbf59",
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
  district(p, l.id);
  if (l.id === 1)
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
  van.visible = ![2, 5, 8, 9].includes(l.id);
  scene.add(van);

  if ([1, 4, 10].includes(l.id))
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
          for (const a of [-0.42, 0.42])
            p(ink, px + a, 1.35, -5, 0.1, 2.7, 0.1);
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
          for (const a of [-0.65, 0.65])
            p(ink, px + a, 1.9, -5, 0.16, 3.8, 0.16);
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
  if (l.id === 10)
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
  b.flush();
  return {
    ...b,
    move(time: number) {
      van.position.x = 16 - ((time * 2.45 + 12) % 32);
    },
    dispose() {
      scene.remove(van);
      geo.dispose();
      van.material.dispose();
      b.dispose();
    },
  };
}
export function actors(scene: T.Scene, g: Game) {
  const labels = g.blocks.map((b) => {
    const s = sign(b.target.label);
    scene.add(s.mesh);
    return s;
  });
  const b = batch(scene, 1000),
    p = b.draw,
    root = new T.Object3D();
  const impacts = g.blocks.map(() => 1);
  let reload = 0,
    prevBall = "",
    wasFlying = false;
  const tail: T.Vector3[] = [];
  const energy = [teal, 0x87dfff, 0xff4918];
  const halo = (
    x: number,
    y: number,
    z: number,
    radius: number,
    t: number,
    c: number,
  ) => {
    for (let j = 0; j < 16; j++) {
      const angle = (j * Math.PI) / 8 + t * 0.62,
        size = (1 - t) * 0.118;
      p(
        j % 2 ? cream : c,
        x + Math.cos(angle) * radius,
        y + Math.sin(angle) * radius,
        z,
        size * 1.7,
        size * 0.58,
        size * 0.56,
        angle + Math.PI / 2,
      );
    }
  };
  function resist(block: Game["blocks"][number]) {
    impacts[g.blocks.indexOf(block)] = 0;
  }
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
  const walkers = Array.from({ length: 10 }, (_, i) => ({
    x: i * 2.6 - 13,
    speed: i === 1 ? 2.1 : 0.68,
    dir: i % 2 ? 1 : -1,
    phase: i,
    next: 0.5 + Math.random() * 3,
  }));
  function life(time: number, delta: number) {
    if (![2, 5, 8].includes(g.level.id))
      for (const [i, w] of walkers.entries()) {
        if (time > w.next) {
          w.next = time + 1.6 + Math.random() * 3;
          w.speed =
            Math.random() < 0.18
              ? 0
              : Math.random() < 0.34
                ? 2.3
                : 0.62 + Math.random() * 0.39;
          if (Math.random() < 0.15) w.dir *= -1;
        }
        w.phase += delta * w.speed * 7;
        w.x += delta * w.speed * w.dir;
        if (Math.abs(w.x) > 14) w.x = -Math.sign(w.x) * 13.99;
        const x = w.x,
          z = -5.36 - (i % 3) * 0.32,
          a = w.speed ? Math.sin(w.phase) * (w.speed > 2 ? 0.78 : 0.43) : 0,
          y = 0.64 + 0.085 * Math.abs(a);
        const fabric = [0xff398a, 0x2c76f5, 0xffa420, 0x00c997, 0xf44126][
            i % 5
          ],
          skin = i % 2 ? 0x76391d : 0xa35829;
        for (const k of [-1, 1]) {
          p(
            ink,
            x + k * a * 0.21,
            0.245,
            z + k * 0.062,
            0.124,
            0.5,
            0.14,
            k * a,
          );
          p(
            cream,
            x + k * a * 0.42,
            0.075,
            z + k * 0.062,
            0.21,
            0.105,
            0.15,
            0,
            1,
          );
          p(
            skin,
            x - k * a * 0.22,
            y - 0.02,
            z + k * 0.16,
            0.105,
            0.398,
            0.107,
            -k * a,
          );
        }
        p(
          fabric,
          x,
          y,
          z,
          0.32,
          0.48,
          0.34,
          w.dir * (w.speed > 2 ? -0.18 : 0),
          2,
        );
        p(skin, x + w.dir * 0.045, y + 0.38, z, 0.31, 0.37, 0.32, 0, 1);
        p(
          i % 3 ? ink : fabric,
          x + 0.04 * w.dir,
          y + 0.505,
          z,
          0.35,
          0.195,
          0.34,
          0,
          1,
        );
        if (i % 3 === 0)
          p(fabric, x + 0.16 * w.dir, y + 0.485, z, 0.29, 0.044, 0.32);
      }
    // Two lanes. The taxi follows the van, bikes travel in the opposite direction.
    if (g.level.id === 5) return;
    for (let i = 0; i < 4; i++) {
      const bike = i % 2 === 1,
        x = bike
          ? ((i * 8 + time * 4.1) % 32) - 16
          : 16 - ((time * 2.45 + 4 + (i === 2 ? 16 : 0)) % 32),
        z = bike ? -2.18 : -3.95;
      p(0x383949, x, 0.012, z, bike ? 1.75 : 3, 0.02, bike ? 0.61 : 1.2, 0, 1);
      for (const a of [-1, 1]) {
        const u = x + a * (bike ? 0.49 : 0.83),
          f = z + (bike ? 0 : 0.57);
        p(ink, u, 0.26, f, 0.52, 0.18, 0.52, 0, 2, undefined, 1.57);
        p(cream, u, 0.26, f + 0.1, 0.27, 0.045, 0.27, 0, 2, undefined, 1.57);
        p(ink, u, 0.26, f + 0.13, 0.21, 0.05, 0.024, time * 10);
      }
      if (bike) {
        const c = i === 1 ? 0xff3456 : 0x36bffa;
        p(c, x, 0.51, z, 0.92, 0.23, 0.32, -0.12, 1);
        p(ink, x + 0.38, 0.56, z, 0.075, 0.66, 0.082, 0.36);
        p(gold, x + 0.45, 0.79, z, 0.17, 0.18, 0.22, 0, 1);
        p(ink, x, 0.49, z + 0.15, 0.15, 0.51, 0.14, 0.28);
        p(c, x - 0.09, 0.86, z, 0.31, 0.53, 0.32, -0.32, 2);
        p(0x834020, x + 0.16, 0.92, z + 0.125, 0.52, 0.105, 0.115, -0.32);
        p(ink, x + 0.035, 1.23, z, 0.38, 0.4, 0.36, 0, 1);
        p(gold, x + 0.015, 1.315, z, 0.415, 0.265, 0.405, 0, 1);
        p(0x77cdeb, x + 0.169, 1.218, z, 0.156, 0.15, 0.315, 0, 1);
      } else {
        const c = i === 0 ? gold : 0xf34c6c;
        p(c, x, 0.58, z, 2.64, 0.57, 1.03);
        p(c, x, 0.94, z, 1.7, 0.56, 0.96);
        for (const a of [-1, 1])
          p(ink, x + a * 0.38, 0.99, z + 0.49, 0.66, 0.36, 0.04);
        p(ink, x, 0.58, z + 0.53, 2.61, 0.085, 0.03);
        p(cream, x - 1.31, 0.61, z, 0.05, 0.22, 0.94);
        if (!i) p(cream, x, 1.31, z, 0.49, 0.19, 0.29);
      }
    }
    // A football bouncing on the pavement.
    const u = 3.6 * Math.sin(time * 1.45),
      v = 0.16 + Math.abs(Math.sin(time * 4.2)) * 0.78;
    p(cream, u, v, -5, 0.31, 0.31, 0.31, 0, 1);
    p(
      ink,
      u + 0.078 * Math.sin(time * 8),
      v + 0.078 * Math.cos(time * 8),
      -4.86,
      0.111,
      0.11,
      0.065,
      0,
      1,
    );
  }
  function shooter(time: number) {
    p(0x87532d, -5.87, 0.024, 0, 1.24, 0.045, 0.9, 0, 1);
    person(
      p,
      g.hero,
      -5.87,
      time,
      g.flying ? Math.max(0, 1 - g.time * 3) : 0,
      false,
      g.custom,
    );
  }
  let partyTime = 0;
  function frame(aim: Aim, time: number, delta: number, q: number) {
    b.reset();
    life(time, delta);
    weather(p, g.level.id, time);
    const party = g.level.id === 10 && g.blocks.every((v) => v.broken);
    if (!party) shooter(time);
    if (party) {
      partyTime += delta;
      const join = 1 - (1 - Math.min(1, partyTime / 0.75)) ** 3;
      for (let i = 0; i < 120; i++) {
        const k = (time * 2.5 + i * 1.49) % 6;
        p(
          [gold, teal, 0xff438b, cream, 0x854eff][i % 5],
          ((i * 7) % 19) - 8 + Math.sin(time * 3 + i) * 0.62,
          6 - k,
          i % 4,
          0.065,
          0.18,
          0.043,
          time * 7 + i,
        );
      }
      const team = [g.hero, ...[0, 1, 2].filter((i) => i !== g.hero)];
      team.forEach((id, i) => {
        const x = 2.7 + (i - (team.length - 1) / 2) * 1.85;
        const from = i === 0 ? -5.87 : 12 + i;
        person(
          p,
          id,
          from + (x - from) * join,
          time * 3,
          Math.abs(Math.sin(time * 6 + i)) * 2.2,
          true,
          id === 3 ? g.custom : undefined,
        );
      });
    }
    if (![2, 5, 7, 8, 9].includes(g.level.id))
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
    g.blocks.forEach(({ body, target, broken, hp }, i) => {
      const label = labels[i].mesh;
      label.visible = !broken;
      if (broken) return;
      const { x, y, z } = body.position,
        r = body.quaternion;
      root.position.set(x, y, z);
      root.quaternion.set(r.x, r.y, r.z, r.w);
      const shock = (impacts[i] = Math.min(1, impacts[i] + delta / 0.68));
      const hit = Math.sin(shock * Math.PI * 5) * (1 - shock) ** 2;
      const strength = target.material === "concrete" ? 1 : 0.72;
      root.position.x += hit * 0.15 * strength;
      root.rotateZ(-hit * 0.17 * strength);
      root.scale.set(1 - 0.22 * hit, 1 + 0.15 * hit, 1);
      if (shock < 1) {
        halo(x, y, 0.76, 0.42 + 0.69 * shock, shock, 0xff5a29);
        for (let k = 0; k < 7; k++) {
          const a = k * 2.4;
          p(
            k % 2 ? gold : cream,
            x + Math.cos(a) * shock,
            y + Math.sin(a) * shock + 1.25 * shock - 0.7 * shock * shock,
            0.82,
            0.09 * (1 - shock),
            0.32 * (1 - shock),
            0.056,
            a + shock * 4,
          );
        }
      }
      root.updateMatrix();
      const m = root.matrix,
        tier = tiers[target.material];
      label.position.set(0, 0.028, 0.553).applyMatrix4(m);
      label.quaternion.copy(root.quaternion);
      label.scale.copy(root.scale);
      p(0xa06742, x, 0.012, 0, 1.27, 0.025, 1.27, 0, 1);
      p(
        shock < 0.21 ? 0xffedaa : tier.color,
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
      p(
        shock < 0.27 ? 0xb4273b : 0x111031,
        0,
        0.024,
        0.53,
        1.064,
        0.622,
        0.028,
        0,
        0,
        m,
      );
      for (let j = 0; j < tier.hp; j++) {
        const u = (j - (tier.hp - 1) / 2) * 0.31;
        p(ink, u, -0.37, 0.532, 0.295, 0.116, 0.025, 0, 0, m);
        p(
          j < hp ? 0xfaffb5 : shock < 0.44 ? 0xff761a : 0xdb2442,
          u,
          -0.37,
          0.55,
          j === hp && shock < 0.44 ? 0.24 * (1 - shock / 0.44) : 0.24,
          0.071,
          0.023,
          0,
          0,
          m,
        );
      }
      for (let k = 0; k < tier.hp - hp; k++) {
        const tx = k ? 0.24 : -0.24;
        for (let j = 0; j < 3; j++)
          p(
            ink,
            tx + (j % 2 ? 0.039 : 0),
            0.43 - j * 0.05,
            0.552,
            0.102,
            0.032,
            0.024,
            j % 2 ? -0.75 : 0.75,
            0,
            m,
          );
      }
    });
    const ballKey = g.booster + "/" + g.extra;
    if (!g.flying && (wasFlying || prevBall !== ballKey)) {
      reload = 0;
      tail.length = 0;
    }
    prevBall = ballKey;
    wasFlying = g.flying;
    reload = Math.min(1, reload + delta / 0.64);
    if (!party && (!g.flying || !g.released)) {
      const t = g.flying ? 1 : reload;
      const pos = g.flying ? g.ball.position : trajectory(aim, 0);
      const x = pos.x,
        y = pos.y + Math.sin(t * Math.PI) * 0.74;
      const d = 0.6 * (1 + Math.sin(t * 3 * Math.PI) * (1 - t) * 0.49);
      const c = energy[g.booster];
      if (t < 1) halo(x, y, 0.22, 0.37 + 0.42 * t, t, c);
      if (g.flying) {
        const last = tail[0];
        if (!last || Math.hypot(last.x - x, last.y - y) > 0.11)
          tail.unshift(new T.Vector3(x, y, 0));
        if (tail.length > 9) tail.pop();
        if (g.ball.velocity.length() > 1)
          tail.forEach((v, i) => {
            const k = (9 - i) * 0.044;
            p(i % 2 ? gold : c, v.x, v.y, -0.09, k, k, k, 0, 1);
          });
      }
      p(g.booster === 1 ? 0x303957 : c, x, y, 0, d, d, d, 0, 1);
      p(
        g.booster === 1 ? 0xafc8ef : g.booster === 2 ? gold : cream,
        x,
        y,
        0,
        d * 1.02,
        d * 0.31,
        d * 1.02,
        (1 - t) * 6.28,
        2,
      );
      for (const a of [-1, 1])
        p(
          ink,
          x + a * d * 0.17,
          y + 0.03,
          d * 0.48,
          d * 0.1,
          d * 0.15,
          0.04,
          0,
          1,
        );
      if (g.booster) {
        for (let j = 0; j < 8; j++) {
          const a = time * 4 + (j * Math.PI) / 4;
          if (g.booster === 1)
            p(
              0xd4edff,
              x + Math.sin(a) * d * 0.44,
              y + Math.cos(a) * d * 0.44,
              0.14,
              0.09,
              0.09,
              0.09,
              0,
              1,
            );
          else
            p(
              j % 2 ? gold : 0xff5825,
              x + Math.sin(a) * d * 0.52,
              y + Math.cos(a) * d * 0.52,
              0,
              0.085,
              0.19 + 0.094 * Math.cos(time * 9 + j),
              0.07,
              -a,
              1,
            );
        }
      }
    }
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
  return {
    burst,
    resist,
    frame,
    dispose() {
      labels.forEach((l) => l.dispose());
      b.dispose();
    },
  };
}
