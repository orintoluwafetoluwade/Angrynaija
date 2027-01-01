import { coachwork, carFinish } from "./coachwork";
import { dust } from "./dust";
import { anatomy } from "./anatomy";
import { finish } from "./surfaces";
import { drawLength } from "./aiming";
import { casting } from "./hardSurface";
import { neighbourhood, breeze } from "./neighbourhood";
import { contacts, solidDepth } from "./light";
import { skins, contactGate, ballRadius } from "./barriers";
import { district, weather } from "./locations";
import { sign, targetNames } from "./labels";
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
export function batch(scene: T.Scene, n: number, quality = 2, dynamic = false) {
  const mat =
    quality < 2
      ? new T.MeshLambertMaterial()
      : new T.MeshStandardMaterial({ roughness: 0.78 });
  const enamel = dynamic
    ? new T.MeshStandardMaterial({ roughness: 0.33, metalness: 0.24 })
    : mat;
  const paint = dynamic ? carFinish() : mat;
  const timber = dynamic ? finish("wood", quality) : null;
  const iron = dynamic ? finish("iron", quality) : null;
  const plaster = !dynamic && n > 200 ? finish("wall", quality, 2, 1) : null;
  const depth = solidDepth();
  const meshes = [
    new T.BoxGeometry(),
    new T.SphereGeometry(0.5, quality === 0 ? 7 : 10, quality === 0 ? 5 : 7),
    new T.CylinderGeometry(0.5, 0.5, 1, 10),
    ...(dynamic
      ? [
          casting(),
          new T.BoxGeometry(),
          new T.BoxGeometry(),
          ...anatomy(),
          ...coachwork(),
        ]
      : plaster
        ? [new T.BoxGeometry()]
        : [
            new T.BoxGeometry(),
            new T.BoxGeometry(),
            new T.BoxGeometry(),
            ...anatomy(),
          ]),
  ].map((g, index) => {
    const m = new T.InstancedMesh(
      g,
      index >= 9
        ? paint
        : index === 3
          ? (plaster ?? enamel)
          : index === 4 && timber
            ? timber
            : index === 5 && iron
              ? iron
              : mat,
      index >= 9 ? 12 : index === 3 ? 384 : index > 3 ? 192 : n,
    );
    if (dynamic) m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.count = 0;
    m.frustumCulled = false;
    m.castShadow = true;
    if (index < 2) m.customDepthMaterial = depth;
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
    if (meshes[type].count >= meshes[type].instanceMatrix.count) return;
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
        m.visible = m.count > 0;
        if (!m.visible) continue;
        if (dynamic) {
          m.instanceMatrix.clearUpdateRanges();
          m.instanceMatrix.addUpdateRange(0, m.count * 16);
          if (m.instanceColor) {
            m.instanceColor.setUsage(T.DynamicDrawUsage);
            m.instanceColor.clearUpdateRanges();
            m.instanceColor.addUpdateRange(0, m.count * 3);
          }
        }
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
      depth.dispose();
      mat.dispose();
      if (dynamic) {
        enamel.dispose();
        paint.dispose();
      }
      timber?.dispose();
      iron?.dispose();
      plaster?.dispose();
    },
  };
}
export function street(scene: T.Scene, l: Level, q: number) {
  const b = batch(scene, 2300, q),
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
  const clearDistrict = neighbourhood(scene, p, l.id, q, scene.background);
  p(0xb2774c, 0, -0.66, 16.5, 300, 1, 300);
  p(0x484439, 0, -0.094, 0, 260, 0.18, 2.6);

  p(0x776944, 0, -0.1, -11, 70, 0.2, 12);
  for (let i = -44; i <= 44; i++) {
    p(cream, i * 2, 0.036, -3, 1, 0.02, 0.1);
    p(i % 2 ? ink : gold, i, 0, -1.35, 1, 0.16, 0.18);
    p(i % 2 ? 0x948777 : 0x706557, i, -0.13, 1.31, 0.98, 0.25, 0.18);
    const h = 1.77 + Math.sin(i * 77 + l.id) * 1.34;
    p(0x48688b, i * 2, h / 2, -17, 1.85, h, 2);
    if (q && Math.abs(i) < 12) {
      p(0x566476, i * 2, h + 0.17, -17, 0.86, 0.34, 0.93);
      if (i % 3 === 0)
        p(0x37383e, i * 2 + 0.22, h + 0.58, -17, 0.032, 0.82, 0.032);
      for (let j = 0.3; j < h; j += 0.48)
        for (let f = -1; f <= 1; f++)
          p(
            (j + i) % 2 < 0.3 ? 0xd4b792 : 0x243642,
            i * 2 + f * 0.56,
            j,
            -15.97,
            0.37,
            0.25,
            0.07,
          );
    }
  }
  // Continue the opposite side of the road when the camera orbits behind the blocks.
  for (let i = -13; i <= 13; i++) {
    const x = i * 4.2,
      h = 3.3 + Math.cos(72 * i) * 1.1;
    p(i % 2 ? 0xbe845e : 0xabbfaf, x, h * 0.5, 23, 4, h, 4);
    p(0x464e60, x, h, 23, 4.2, 0.22, 4.35);
    for (const k of [-1, 0, 1])
      p(0x2c4860, x + k, h * 0.62, 20.95, 0.68, 0.5, 0.1);
    p(0x667b91, x * 1.7, 3, 38, 6, 7 + h, 4);
    // Kiosks across the square frame the reverse orbit.
    const tint = [0x118575, 0xb54c32, 0x557398][Math.abs(i) % 3];
    p(0xe4b17c, x, h * 0.38, 12, 4, h * 0.76, 3);
    p(tint, x, h * 0.76, 12, 4.2, 0.19, 3.6);
    p(0x24344b, x, 0.68, 10.44, 1.2, 1.36, 0.1);
    for (const sign of [-1, 1])
      p(0x547385, x + 1.24, 0.85, 10.42, 0.74, 0.66, 0.13);
    p(tint, x, 1.48, 10.2, 3.72, 0.15, 1.14);
    p(0xb3a58a, x, -0.015, 8.8, 4.19, 0.09, 3.24);
    p(0x424343, x, -0.04, 5.2, 4.21, 0.09, 3.24);
    p(cream, x, 0.015, 5.2, 1.7, 0.018, 0.08);
  }
  district(p, l.id);
  if (l.id === 1)
    for (let i = -4; i <= 4; i++) {
      const x = i * 5 + (l.id % 3),
        y = i % 2 ? 1.95 : 2.28;
      p(
        [0xd2ac81, 0xdbb67e, 0x8da29a, 0xcd8871][(i + 4) % 4],
        x,
        y / 2,
        -8,
        4.6,
        y,
        3,
        0,
        3,
      );
      p(i % 2 ? 0x84432e : 0x476563, x, y, -8, 5, 0.25, 3.6);
      for (const k of [-1, 0, 1]) {
        if (q && Math.abs(i) <= 2) {
          if (k)
            for (let strip = -2; strip <= 2; strip++)
              p(
                0x564e44,
                x + 1.35 * k + strip * 0.16,
                1,
                -6.32,
                0.025,
                0.82,
                0.026,
              );
          else {
            for (let panel = 0; panel < 11; panel++)
              p(0x5b5144, x, 0.08 + panel * 0.155, -6.31, 0.9, 0.018, 0.042);
            p(0xc0ac89, x + 0.28, 0.83, -6.25, 0.05, 0.24, 0.05);
          }
        }
        p(cream, x + 1.35 * k, 1, -6.46, 1.1, k ? 0.95 : 2, 0.1);
        p(0x19292c, x + 1.35 * k, 1, -6.39, 0.94, k ? 0.79 : 1.88, 0.08);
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
      if (q && Math.abs(i) <= 2) {
        p(0x765340, x, 0.108, -6.45, 4.57, 0.215, 0.14);
        p(0x43372c, x + 1.97, 1.04, -6.34, 0.085, 2.04, 0.08, 0, 2);
        p(0x948a79, x - 1.94, 1.49, -6.27, 0.38, 0.53, 0.23);
        p(0x242829, x - 1.94, 1.59, -6.145, 0.24, 0.137, 0.03);
      }
      if (i % 2) {
        p(0x875430, x + 2.3, 1.9, -5.5, 0.24, 4, 0.23, -0.08, 2);
      } else {
        p(0x544545, x + 2, 2.35, -5, 0.14, 4.7, 0.14);
        p(ink, x + 2, 4.36, -5, 1, 0.1, 0.12);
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
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.24,
      metalness: 0.15,
    }),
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
    move(time: number, pan = 0, yaw = 0) {
      clearDistrict.move(time, pan, yaw);
      van.position.x = 64 - ((time * 2.45 + 60) % 128);
    },
    dispose() {
      scene.background = null;
      scene.fog = null;
      clearDistrict.dispose();
      scene.remove(van);
      geo.dispose();
      van.material.dispose();
      b.dispose();
    },
  };
}
export function actors(scene: T.Scene, g: Game) {
  const shade = contacts(scene),
    powder = dust(scene);
  const labels = targetNames(
    scene,
    g.blocks.map((v) => v.target.label),
  );
  const b = batch(scene, 1800, 2, true),
    p = b.draw,
    root = new T.Object3D();
  // Reuse two textures for all rising point badges, even in a full collapse.
  const scores = [100, 150].map((value) => sign("+" + value, 1.04, 0.61));
  const badges: {
    mesh: T.Mesh;
    x: number;
    y: number;
    age: number;
    gold: boolean;
  }[] = [];
  function award(x: number, y: number, points: number) {
    if (badges.length >= 12) badges.shift()?.mesh.removeFromParent();
    const mesh = scores[points === 100 ? 0 : 1].mesh.clone();
    scene.add(mesh);
    badges.push({ mesh, x, y, age: 0, gold: points > 100 });
  }
  function lift(delta: number) {
    for (let i = badges.length - 1; i >= 0; i--) {
      const item = badges[i];
      const t = (item.age += delta / 0.86);
      if (t >= 1) {
        item.mesh.removeFromParent();
        badges.splice(i, 1);
        continue;
      }
      const k =
        Math.min(1, t * 9, (1 - t) * 4) *
        (item.gold ? 1.23 : 0.9) *
        (1 + 0.19 * Math.sin(t * 12) * (1 - t));
      const y = item.y + 0.32 + t * 1.28;
      item.mesh.position.set(item.x, y, 1.22);
      item.mesh.scale.setScalar(k);
      p(
        item.gold ? 0x992556 : 0x241342,
        item.x,
        y,
        1.15,
        1.12 * k,
        0.46 * k,
        0.08,
      );
    }
  }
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
    c: T.ColorRepresentation,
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
  const guards = g.blocks.map((b) => b.frame);
  function resist(block: Game["blocks"][number]) {
    const index = g.blocks.indexOf(block);
    impacts[index] = 0;
    if (guards[index] !== block.frame) {
      const { x, y } = block.body.position;
      for (let i = 0; i < 10; i++) {
        const side = i % 2 ? 1 : -1;
        chips.push({
          x: x + side * 0.56,
          y: y + 0.1 * (i - 4),
          z: 0.72,
          v: 1 + Math.random() * 3,
          u: side * (1 + Math.random() * 2),
          t: 0,
          c: i % 3 ? (guards[index] === 2 ? 0x7fddff : 0xffb44f) : cream,
        });
      }
      guards[index] = block.frame;
    }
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
    award(x, y, 100);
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
  // Gates burst into rotating pieces. Keep the particle count independent of frame rate.
  const blasts: {
    x: number;
    y: number;
    age: number;
    color: number;
  }[] = [];
  const flash = g.gates.map(() => 1);
  function smash(event: NonNullable<Game["gateEvent"]>, q: number) {
    const { index, x, y } = event;
    const gate = g.gates[index],
      skin = skins[gate.skin];
    if (event.points) award(x, y, event.points);
    flash[index] = 0;
    if (blasts.length >= 4) blasts.shift();
    blasts.push({ x, y, age: 0, color: skin.paint });
    const count = gate.hp ? 8 : 18 + q * 8;
    for (let i = 0; i < count; i++) {
      chips.push({
        x: gate.x,
        y: gate.hp ? y : (gate.height * (i + 0.5)) / count,
        z: Math.random() * 1.2,
        v: 1 + Math.random() * 4,
        u: (Math.random() - 0.42) * 7,
        t: 0,
        c: [skin.paint, skin.trim, cream, gold][i % 4],
      });
    }
  }
  function roadworks(time: number, delta: number) {
    const front = g.gates.findIndex((gate) => gate.hp > 0);
    g.gates.forEach((gate, i) => {
      if (!gate.hp) return;
      const { height: h, skin } = gate,
        { paint, trim } = skins[skin];
      const t = (flash[i] = Math.min(1, flash[i] + delta * 2));
      const x = gate.x + 0.14 * Math.sin(32 * t) * (1 - t) ** 2;
      const color = t < 0.17 ? cream : paint;
      shade.at(x, 0, 1.85, 2.12);
      p(ink, x, 0.08, 0, 0.92, 0.16, 1.38);
      p(trim, x, h / 2, 0, 0.31, h, 1.02);
      const n = Math.ceil(h / 0.52);
      for (let j = 0; j < n; j++) {
        const cy = (h * (j + 0.5)) / n;
        p(color, x, cy, 0, 0.36, h / n - 0.037, 1.1, 0, 5);
        // Recessed face and hinge barrels read from both orbit directions.
        for (const side of [-1, 1]) {
          p(trim, x + side * 0.179, cy, 0, 0.014, (h / n) * 0.64, 0.85, 0, 3);
          p(color, x + side * 0.188, cy, 0, 0.013, (h / n) * 0.53, 0.76, 0, 5);
        }
        if (j % 2 === 0) {
          p(0x343651, x - 0.169, cy, 0.489, 0.107, 0.25, 0.11, 0, 2);
          p(0xffd36f, x - 0.169, cy, 0.489, 0.118, 0.092, 0.118, 0, 2);
        }
        p(
          skin === "glass" ? cream : trim,
          x - 0.055,
          cy,
          0.56,
          0.083,
          (h / n) * 0.75,
          0.03,
          -0.39,
        );
        // Rolled edges, chipped paint and steel fasteners.
        p(0x43536a, x, cy + (h / n) * 0.42, 0, 0.38, 0.042, 1.126);
        p(0xffecbb, x, cy + (h / n) * 0.42, 0.57, 0.34, 0.019, 0.013);
        for (const side of [-1, 1]) {
          p(
            0xc6d9ed,
            x + 0.115 * side,
            cy - 0.111,
            0.569,
            0.053,
            0.053,
            0.028,
            0,
            1,
          );
          p(
            trim,
            x + 0.182 * side,
            cy + 0.071,
            0.23 * Math.cos(j),
            0.017,
            0.031,
            0.27,
          );
        }
        if (skin === "steel" && gate.hp === 1)
          p(ink, x, cy, 0.59, 0.047, h / n, 0.04, j % 2 ? 0.54 : -0.54);
      }
      // Hazard tape, alternating reflector lamps and a pulsing latch.
      for (const y of [0.28, h - 0.26]) {
        p(ink, x, y, 0.61, 0.71, 0.27, 0.13, 0, 3);
        for (const dx of [-0.23, 0, 0.23])
          p(gold, x + dx, y, 0.69, 0.115, 0.24, 0.04, -0.42);
      }
      for (const dx of [-0.19, 0.19]) {
        p(ink, x + dx, h + 0.05, 0.4, 0.22, 0.13, 0.2);
        p(
          Math.sin(time * 7 + dx * 9) > 0 ? gold : 0xff364f,
          x + dx,
          h + 0.16,
          0.4,
          0.2,
          0.2,
          0.2,
          0,
          1,
        );
      }
      // Edge lamps show remaining durability without suggesting an aim point.
      for (let j = 0; j < gate.hp; j++)
        p(
          0x7affaa,
          x + (j - (gate.hp - 1) / 2) * 0.24,
          h - 0.56,
          0.61,
          0.18,
          0.12,
          0.08,
        );
      if (i === front) {
        // The live canopy retracts as the next gate takes over.
        const span = 6.4 - x;
        p(trim, x + span / 2, h, -0.4, span, 0.075, 0.1);
        for (let j = 0; j < 21; j++) {
          const k = ((j + time * 2) % 21) / 21;
          p(j % 3 ? color : cream, x + span * k, h, 0.08, 0.19, 0.07, 0.11);
        }
      }
    });
    for (let i = blasts.length - 1; i >= 0; i--) {
      const fx = blasts[i],
        k = (fx.age += delta / 0.56);
      if (k >= 1) {
        blasts.splice(i, 1);
        continue;
      }
      halo(fx.x, fx.y, 1, 0.3 + 1.45 * k, k, fx.color);
      for (let j = 0; j < 13; j++) {
        const a = j * 2.4,
          r = (1 - (1 - k) ** 3) * (j % 2 ? 1.4 : 0.97);
        p(
          j % 2 ? cream : gold,
          fx.x + r * Math.cos(a),
          fx.y + r * Math.sin(a),
          0.92,
          0.72 * (1 - k),
          0.13 * (1 - k),
          0.07,
          a,
        );
      }
    }
  }
  const walkers = Array.from({ length: 10 }, (_, i) => ({
    x: i * 2.6 - 13,
    speed: i === 1 ? 2.1 : 0.68,
    dir: i % 2 ? 1 : -1,
    phase: i,
    next: 0.5 + Math.random() * 3,
  }));
  const wheelFrame = new T.Object3D();
  const chassis = new T.Matrix4(),
    size = new T.Vector3(0.656, 0.656, 0.656);
  function life(time: number, delta: number, q: number, panOffset: number) {
    if (![2, 5, 8, 9].includes(g.level.id)) {
      wheelFrame.position.set(64 - ((time * 2.45 + 60) % 128), 0, -4);
      wheelFrame.rotation.y = -0.16;
      wheelFrame.updateMatrix();
      for (const side of [-1, 1])
        for (const end of [-1, 1])
          for (let j = 0; j < 3; j++) {
            const a = (time * 2.45) / 0.33 + (j * Math.PI) / 3;
            p(
              ink,
              end * 1.05,
              0.32,
              side * 0.838,
              0.316,
              0.042,
              0.016,
              a,
              0,
              wheelFrame.matrix,
            );
          }
    }
    if (![2, 5, 8].includes(g.level.id))
      for (const [i, w] of walkers.entries()) {
        if (!q && i % 2) continue;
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
        if (Math.abs(w.x) > 14) w.dir = -Math.sign(w.x);
        const x = w.x,
          z = -5.36 - (i % 3) * 0.32,
          a = w.speed ? Math.sin(w.phase) * (w.speed > 2 ? 0.78 : 0.43) : 0,
          y = 0.64 + 0.085 * Math.abs(a);

        shade.at(x, z, 0.96, 0.65);
        const fabric = [0xff398a, 0x2c76f5, 0xffa420, 0x00c997, 0xf44126][
            i % 5
          ],
          skin = i % 2 ? 0x76391d : 0xa35829;
        for (const k of [-1, 1]) {
          const lift =
            Math.max(0, k * Math.cos(w.phase) * w.dir) *
            Math.min(w.speed * 0.094, 0.21);
          const knee = x + k * a * 0.21 + w.dir * lift * 0.58;
          const legZ = z + k * 0.062;
          rod(ink, x, y - 0.18, legZ, knee, 0.26 + lift * 0.7, legZ, 0.135);
          rod(
            ink,
            knee,
            0.26 + lift * 0.7,
            legZ,
            x + k * a * 0.42,
            0.08 + lift,
            legZ,
            0.108,
          );
          p(
            cream,
            x + k * a * 0.42,
            0.068 + lift,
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
          0.26,
          0.48,
          0.243,
          w.dir * (w.speed > 2 ? -0.18 : 0),
          2,
        );
        p(cream, x, y + 0.126, z, 0.27, 0.029, 0.253, 0, 2);
        p(ink, x + w.dir * 0.09, y + 0.39, z + 0.069, 0.022, 0.014, 0.04, 0, 1);
        p(skin, x + w.dir * 0.045, y + 0.38, z, 0.174, 0.206, 0.18, 0, 1);
        p(
          i % 3 ? ink : fabric,
          x + 0.04 * w.dir,
          y + 0.454,
          z,
          0.182,
          0.111,
          0.187,
          0,
          1,
        );
        if (i % 3 === 0)
          p(fabric, x + 0.16 * w.dir, y + 0.485, z, 0.15, 0.028, 0.18);
      }
    // Two lanes. The taxi follows the van, bikes travel in the opposite direction.
    if (g.level.id === 5) return;
    for (let i = 0; i < 12; i++) {
      const bike = i % 2 === 1,
        x = bike
          ? ((i * 8 + 48 + Math.floor(i / 4) * 10 + time * 4.1) % 128) - 64
          : 64 -
            ((time * 2.45 +
              52 +
              (i % 4 === 2 ? 16 : 0) +
              Math.floor(i / 4) * 42) %
              128),
        z = bike ? -2.18 : -3.95;
      if (Math.abs(x) > 58) continue;
      shade.at(
        x,
        z,
        bike ? 2.2 : 4,
        bike ? 1 : 1.95,
        [2, 8].includes(g.level.id) ? 0.026 : 0.003,
      );
      for (const a of [-1, 1]) {
        const u = x + a * (bike ? 0.49 : 0.866),
          f = z + (bike ? 0 : 0.606);
        p(ink, u, 0.26, f, 0.52, 0.18, 0.52, 0, 2, undefined, 1.57);
        p(cream, u, 0.26, f + 0.1, 0.325, 0.045, 0.325, 0, 2, undefined, 1.57);
        if (!bike) {
          p(
            0x3a444c,
            u,
            0.26,
            f + 0.129,
            0.275,
            0.018,
            0.275,
            0,
            2,
            undefined,
            1.57,
          );
          for (let j = 0; j < 5; j++)
            p(
              0xdce9ea,
              u,
              0.26,
              f + 0.145,
              0.286,
              0.025,
              0.018,
              (j * Math.PI) / 5 + time * 9.4,
            );
        }
        p(
          ink,
          u,
          0.26,
          f + 0.13,
          0.21,
          0.05,
          0.024,
          (time * (bike ? -4.1 : 2.45)) / 0.26,
        );
      }
      if (bike) {
        const c = i === 1 ? 0x923f29 : 0x3b6574;
        for (const side of [-1, 1]) {
          p(
            0x748c91,
            x + side * 0.478,
            0.26,
            z + 0.112,
            0.319,
            0.029,
            0.318,
            0,
            2,
            undefined,
            1.57,
          );
          for (let n = 0; n < 3; n++)
            p(
              0x20272f,
              x + side * 0.48,
              0.26,
              z + 0.131,
              0.309,
              0.027,
              0.022,
              n * 1.047 - time * 15.7,
            );
          p(
            0xcce0e5,
            x + 0.4,
            0.58,
            z + side * 0.099,
            0.036,
            0.675,
            0.042,
            0.328,
          );
        }
        p(0x606c75, x - 0.253, 0.299, z + 0.173, 0.667, 0.095, 0.116, 0.074, 3);
        p(ink, x - 0.194, 0.606, z, 0.524, 0.119, 0.361, 0, 3);
        p(0xf82a20, x - 0.562, 0.544, z, 0.088, 0.099, 0.188, 0, 3);
        p(cream, x + 0.512, 0.802, z, 0.072, 0.122, 0.183, 0, 1);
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
        const kind = (i / 2) % 3,
          c = [gold, 0x22798b, 0xc13838, 0xe7f2fb, 0x4a5472, 0x188557][i / 2];
        chassis
          .makeRotationY(Math.PI / 2)
          .scale(size)
          .setPosition(x, 0, z);
        for (let k = 0; k < 3; k++)
          p(
            k === 1 ? 0xffffff : c,
            0,
            0,
            0,
            1,
            1,
            1,
            0,
            9 + kind * 3 + k,
            chassis,
          );
        const belt = [0.676, 0.761, 0.598][kind],
          height = [0.344, 0.454, 0.254][kind];
        for (const side of [-1, 1]) {
          p(
            ink,
            x + 0.111,
            belt + height * 0.48,
            z + side * 0.565,
            0.061,
            height,
            0.059,
          );
          p(cream, x + 0.018, belt, z + side * 0.587, 1.754, 0.025, 0.032);
          p(
            c,
            x - 0.634,
            belt + 0.069,
            z + side * 0.673,
            0.125,
            0.082,
            0.197,
            0,
            3,
          );
          p(ink, x, 0.204, z + side * 0.628, 1.182, 0.065, 0.035);
          p(
            cream,
            x + side * 0.345,
            belt - 0.103,
            z + 0.637,
            0.126,
            0.025,
            0.029,
          );
          p(ink, x + side * 1.393, 0.339, z, 0.085, 0.097, 1.078, 0, 3);
          for (const edge of [-1, 1])
            p(
              side < 0 ? cream : 0xf12a2a,
              x + side * 1.409,
              belt - 0.173,
              z + edge * 0.429,
              0.086,
              0.084,
              0.278,
              0,
              3,
            );
        }
        if (!i) {
          p(ink, x, 0.536, z + 0.646, 2.661, 0.059, 0.02);
          p(cream, x, 1.103, z, 0.462, 0.115, 0.226, 0, 3);
        }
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
  const joint = new T.Object3D(),
    up = new T.Vector3(0, 1, 0),
    axis = new T.Vector3();
  function rod(
    c: number,
    x: number,
    y: number,
    z: number,
    u: number,
    v: number,
    w: number,
    width: number,
  ) {
    axis.set(u - x, v - y, w - z);
    const length = axis.length();
    joint.position.set((x + u) / 2, (y + v) / 2, (z + w) / 2);
    joint.quaternion.setFromUnitVectors(up, axis.normalize());
    joint.updateMatrix();
    p(c, 0, 0, 0, width, length, width, 0, 2, joint.matrix);
  }
  function shooter(time: number, aim: Aim, draw: number) {
    const heroX = g.sling.x - 1.06;
    const gripX = g.sling.x + draw * Math.cos((aim.angle * Math.PI) / 180);
    const gripY = 1.1 + draw * Math.sin((aim.angle * Math.PI) / 180);
    for (const side of [-1, 1])
      shade.at(heroX + side * 0.264 + 0.05, side * 0.075, 0.76, 0.46);
    shade.at(g.sling.x, 0, 1.4, 1.18);
    const cleared = g.blocks.every((v) => v.broken);
    person(
      p,
      g.hero,
      heroX,
      time,
      g.flying ? Math.max(0, 1 - g.time * 3) : 0,
      false,
      g.custom,
      !g.flying && g.shots
        ? { x: gripX - heroX - 0.16, y: gripY - 0.05 }
        : undefined,
      cleared ? "cheer" : !g.shots && !g.flying ? "miss" : "ready",
    );
    // The fork straddles the firing plane. Both bands meet at the leather pocket.
    p(ink, g.sling.x, 0.055, 0, 0.86, 0.11, 0.78, 0, 2);
    p(gold, g.sling.x, 0.14, 0, 0.65, 0.12, 0.62, 0, 2);
    p(0x783519, g.sling.x, 0.41, 0, 0.26, 0.62, 0.26, 0, 2);
    for (let i = 0; i < 3; i++)
      p(
        i === 1 ? cream : teal,
        g.sling.x,
        0.28 + i * 0.08,
        0,
        0.29,
        0.076,
        0.29,
        0,
        2,
      );
    for (const side of [-1, 1]) {
      const x = g.sling.x + side * 0.18,
        z = side * 0.51;
      rod(0xaa5320, g.sling.x, 0.56, 0, x, 1.02, z, 0.19);
      rod(0xc26621, x, 0.96, z, x, 1.24, z, 0.18);
      p(ink, x, 1.12, z, 0.215, 0.19, 0.215, 0, 2);
      p(gold, x, 1.12, z, 0.228, 0.09, 0.228, 0, 2);
      p(0xffbd42, x, 1.25, z, 0.19, 0.13, 0.19, 0, 1);
      rod(0x341530, x, 1.1, z, gripX - 0.16, gripY, side * 0.11, 0.084);
      rod(0xc68b43, x, 1.13, z, gripX - 0.16, gripY + 0.03, side * 0.11, 0.045);
    }
    p(0x522238, gripX - 0.18, gripY, 0, 0.14, 0.31, 0.35, 0, 1);
    if (g.flying && g.time < 0.2)
      halo(g.sling.x, 1.1, 0.58, 0.25 + g.time * 2, g.time * 5, gold);
  }
  let partyTime = 0;
  function frame(
    aim: Aim,
    time: number,
    delta: number,
    q: number,
    pan: number,
  ) {
    b.reset();
    shade.reset(q);
    powder.reset();
    if (![2, 5, 8, 9].includes(g.level.id))
      shade.at(64 - ((time * 2.45 + 60) % 128), -4, 5.3, 2.1, 0.003);
    if (g.flying && !g.released && !q)
      shade.at(g.ball.position.x, 0, 0.72, 0.54);
    life(time, delta, q, pan);
    roadworks(time, delta);
    lift(delta);
    weather(p, g.level.id, time, q);
    if (g.level.id === 1) breeze(p, time);
    const party = g.level.id === 10 && g.blocks.every((v) => v.broken);
    const angle = (aim.angle * Math.PI) / 180;
    const stretch = drawLength(aim.power);
    const pull = g.flying
      ? -stretch * Math.cos(44 * g.time) * Math.exp(-14 * g.time)
      : g.shots
        ? -stretch
        : 0;
    if (!party) shooter(time, aim, pull);
    if (!party && g.blocks.every((v) => v.broken)) {
      partyTime += delta;
      for (let j = 0; j < (q ? 62 : 24); j++) {
        const t = partyTime - (j % 6) * 0.055;
        if (t < 0) continue;
        const side = j % 2 ? 1 : -1;
        const y = 0.1 + (6 + (j % 5)) * t - 6 * t * t;
        if (y > 0)
          p(
            [gold, teal, cream, 0xff3577, 0x6d4cff][j % 5],
            2.8 + side * (5 - t * (1.7 + (j % 7))),
            y,
            0.83 + 0.12 * (j % 5),
            0.085,
            0.216,
            0.052,
            t * 9 + j,
          );
      }
    }
    if (party) {
      partyTime += delta;
      const join = 1 - (1 - Math.min(1, partyTime / 0.75)) ** 3;
      for (let i = 0; i < (q ? 120 : 42); i++) {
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
        shade.at(from + (x - from) * join, 0, 1.95, 1.18);
        person(
          p,
          id,
          from + (x - from) * join,
          time * 3,
          Math.abs(Math.sin(time * 6 + i)) * 2.2,
          true,
          id === 3 ? g.custom : undefined,
          undefined,
          "cheer",
        );
      });
    }
    // Open safety nets at the edge of the crate lane catch debris.
    for (const x of [-4.59, 6.69]) {
      if (x < 0) {
        p(ink, x, 0.14, 0, 0.2, 0.28, 1.3, 0, 3);
        for (let j = -1; j <= 1; j++)
          p(gold, x, 0.15, j * 0.42, 0.209, 0.277, 0.189);
        continue;
      }
      for (const z of [-0.64, 0.64]) {
        p(ink, x, 1.2, z, 0.095, 2.4, 0.096, 0, 3);
        for (let j = 0; j < 6; j++)
          p(gold, x, 0.16 + j * 0.4, z, 0.102, 0.17, 0.102);
      }
      for (let i = 0; i <= 6; i++)
        p(i === 6 ? gold : ink, x, 0.05 + i * 0.39, 0, 0.035, 0.03, 1.28);
    }
    g.blocks.forEach(({ body, target, broken, hp, frame }, i) => {
      if (broken) return labels.set(i);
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
      labels.set(i, m);
      p(0x131a19, 0, 0.024, -0.53, 1.064, 0.622, 0.028, 0, 3, m);
      if (y < 0.92) shade.at(x, z, 2.04, 1.88);
      p(
        shock < 0.21 ? 0xffedaa : tier.color,
        0,
        0,
        0,
        1.11,
        0.91,
        1.04,
        0,
        4,
        m,
      );
      p(
        shock < 0.27 ? 0xb4273b : 0x131a19,
        0,
        0.024,
        0.53,
        1.064,
        0.622,
        0.028,
        0,
        3,
        m,
      );
      // A weathered timber rim surrounds the material-coloured core.
      for (const side of [-1, 1]) {
        p(0xb26a38, 0, side * 0.398, 0.521, 1.102, 0.106, 0.016, 0, 4, m);
        for (let j = 0; j < 3; j++) {
          const dx = side * (0.15 + j * 0.137);
          p(
            j % 2 ? 0x794021 : 0xffc578,
            dx,
            0.381 + (j % 2) * 0.036,
            0.533,
            0.15,
            0.015,
            0.013,
            0.08 * side,
            0,
            m,
          );
          p(
            0x8e4925,
            side * (frame ? 0.641 : 0.557),
            0,
            (j - 1) * 0.32,
            0.012,
            0.9,
            0.025,
            0,
            0,
            m,
          );
        }
      }
      // Independent beams rotate with the cell; the central name stays readable.
      if (frame) {
        const heavy = frame > 1;
        const rail = shock < 0.16 ? cream : heavy ? 0x63819a : 0xfcc590;
        const trim = heavy ? 0x5ea7c3 : 0xd69a4b;
        for (const side of [-1, 1]) {
          p(rail, side * 0.585, 0, 0, 0.108, 1.06, 1.16, 0, heavy ? 5 : 4, m);
          p(rail, 0, side * 0.489, 0, 1.22, 0.091, 1.16, 0, heavy ? 5 : 4, m);
          p(trim, 0, side * 0.492, 0.59, 1.09, 0.064, 0.028, 0, 0, m);
          p(trim, side * 0.585, 0, 0.59, 0.072, 0.85, 0.035, 0, 0, m);
          for (const end of [-1, 1]) {
            p(ink, side * 0.557, end * 0.45, 0.602, 0.158, 0.16, 0.06, 0, 3, m);
            p(
              cream,
              side * 0.557,
              end * 0.45,
              0.65,
              0.08,
              0.08,
              0.045,
              0,
              1,
              m,
            );
          }
          if (heavy) p(0x88e8ff, side * 0.646, 0, 0, 0.02, 0.17, 1.15, 0, 0, m);
        }
        for (let j = 0; j < frame; j++) {
          const dx = (j - (frame - 1) * 0.5) * 0.22;
          p(ink, dx, 0.433, 0.63, 0.213, 0.171, 0.06, 0, 0, m);
          p(trim, dx, 0.433, 0.67, 0.135, 0.109, 0.032, 0, 0, m);
        }
      }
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
    if (!party && (g.flying ? !g.released : g.shots > 0)) {
      const t = g.flying ? 1 : reload;
      const pos = g.flying ? g.ball.position : trajectory(aim, 0, g.sling.x);
      const offset = g.flying
        ? Math.min(0, -stretch * (1 - Math.min(1, g.time / 0.05)))
        : pull;
      const x = pos.x + offset * Math.cos(angle),
        y = pos.y + offset * Math.sin(angle) + Math.sin(t * Math.PI) * 0.33;
      const d =
        2 * ballRadius * (1 + Math.sin(t * 3 * Math.PI) * (1 - t) * 0.49);
      const skin = g.sling.design;
      const c = g.booster ? energy[g.booster] : skin.color;
      if (t < 1) halo(x, y, 0.22, 0.37 + 0.42 * t, t, c);
      if (g.flying) {
        const last = tail[0];
        if (!last || Math.hypot(last.x - x, last.y - y) > 0.11) {
          const point = tail.length === 9 ? tail.pop()! : new T.Vector3();
          tail.unshift(point.set(x, y, 0));
        }
        if (g.ball.velocity.length() > 1)
          tail.forEach((v, i) => {
            const k = (9 - i) * ballRadius * 0.15;
            const iron = g.booster === 1,
              fire = g.booster === 2;
            const tint = iron
              ? i % 2
                ? 0xc1ffff
                : 0x418cff
              : fire
                ? i < 4
                  ? 0xffc52a
                  : 0xf53720
                : i % 2
                  ? cream
                  : c;
            p(tint, v.x, v.y, -0.09, k * (fire ? 1.68 : 1), k, k, 0, 1);
            if (iron || fire)
              for (const side of [-1, 1])
                p(
                  iron ? cream : gold,
                  v.x,
                  v.y + side * k * 0.65 * Math.sin(time * 19 + i),
                  0,
                  k * 0.63,
                  k * 0.19,
                  k * 0.22,
                  side * 0.55,
                );
          });
      }
      if (!g.booster) {
        const spin = g.flying ? -g.time * 7 : time * 0.5;
        const tall = skin.shape === 1 ? 0.79 : 1;
        const geo = skin.shape === 2 ? 0 : 1;
        const width = d * (geo ? 1 : 0.8);
        p(skin.color, x, y, 0, width, width * tall, width, spin, geo);
        if (skin.pattern !== 2)
          for (const off of skin.pattern === 1 ? [-0.19, 0.19] : [0]) {
            p(
              skin.trim,
              x - Math.sin(spin) * off * d,
              y + Math.cos(spin) * off * d,
              0,
              width * 1.02,
              width * (skin.pattern === 1 ? 0.12 : 0.25),
              width * 1.02,
              spin,
              geo ? 2 : 0,
            );
          }
        if (skin.pattern >= 2)
          for (let k = 0; k < 6; k++) {
            const a = spin + (k * Math.PI) / 3;
            p(
              skin.trim,
              x + width * 0.32 * Math.cos(a),
              y + width * 0.32 * tall * Math.sin(a),
              width * 0.36,
              width * 0.17,
              width * 0.17,
              width * 0.17,
              0,
              1,
            );
          }
      } else {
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
      }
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
    if (!g.flying && g.shots)
      for (let i = 1; i <= 270; i++) {
        const v = trajectory(aim, i / 90, g.sling.x);
        if (v.y < ballRadius || v.x > 7) break;
        const gate = g.gates.find((gate) => contactGate(gate, v.x, v.y));
        if (!gate && i % 4) continue;
        const contact =
          gate ||
          g.blocks.some(({ broken, body, frame }) => {
            if (broken) return false;
            const dx = v.x - body.position.x,
              dy = v.y - body.position.y;
            const half = body.quaternion.z,
              w = body.quaternion.w,
              a = 1 - 2 * half * half,
              b = 2 * half * w;
            return (
              Math.hypot(
                Math.max(0, Math.abs(a * dx + b * dy) - (frame ? 0.64 : 0.56)),
                Math.max(0, Math.abs(a * dy - b * dx) - (frame ? 0.535 : 0.46)),
              ) <= ballRadius
            );
          });
        const size = contact
          ? 0.24
          : 0.097 + 0.02 * Math.sin(i * 0.23 - time * 9);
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
    const limit = [28, 68, 104][q];
    if (chips.length > limit) chips.splice(0, chips.length - limit);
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
      if (i % 4 === 0) {
        powder.puff(h.x, Math.min(h.y, 0.12 + h.t * 0.42), h.z, h.t);
      } else if (i % 4 === 1) {
        p(
          h.t < 0.18 ? cream : gold,
          h.x,
          h.y,
          h.z,
          s * 2.2,
          s * 0.24,
          s * 0.27,
          Math.atan2(h.v, h.u),
        );
      } else
        p(
          i % 3 ? 0xe6b57f : h.c,
          h.x,
          h.y,
          h.z,
          s * 0.31,
          s * 1.93,
          s * 0.29,
          h.t * 12 + i,
          4,
        );
    }
    shade.flush();
    b.flush();
  }
  return {
    smash,
    burst,
    resist,
    frame,
    dispose() {
      shade.dispose();
      powder.dispose();
      badges.forEach(({ mesh }) => mesh.removeFromParent());
      scores.forEach((s) => s.dispose());
      labels.dispose();
      b.dispose();
    },
  };
}
