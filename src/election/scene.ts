import { drink, drill, station, school, ease, waterPoint } from "./projects";
import { streetKit } from "./materials";
import { drawHead } from "../game/people";
import * as T from "three";
import { targetNames } from "../game/labels";
import { Round, city, distance, heightOf, finish } from "./model";
import type { Look } from "../game/crew";
const navy = 0x14233b,
  glass = 0x285070,
  cream = 0xfff5df,
  gold = 0xffb300,
  green = 0x009563,
  red = 0xeb3344,
  steel = 0x425366,
  iron = 0x60636b,
  ink = 0x111221;
const houses = [
  0xefa35d, 0xe77b55, 0xffdf9d, 0x4fa9ae, 0xf3d8b4, 0x9a83c7, 0xb77348,
  0x51b899,
];
const words = [
  "LITTER",
  "CORRUPTION",
  "BAD ROADS",
  "LAGOS",
  "OPEN",
  "FINISH",
  "YABA",
  "TEJUOSHO",
  "SURULERE",
  "MARINA",
  "LAGOON",
  "UNITY",
  "MAMA REMI",
  "RELIEF",
  "DANFO",
  "WATER",
  "SCHOOL",
  "DRAINS",
  "CLINIC",
  "LIGHTS",
  "PARK",
  "ROADS",
  "BOLI",
  "FOOD",
  "VOTE",
  "NIGERIA",
  "EKO",
  "MARKET",
  "HOTEL",
  "CHOPS",
  "MOTOR PARK",
  "CITY HALL",
  "FLOOD",
  "ROADWORKS",
  "LOW WIRES",
  "ZOBO",
  "SORT",
  "SOLAR",
  "LIBRARY",
  "WATER",
  "MARKET",
  "GOAL",
  "AID",
  "CHARGE",
  "STOP",
  "CROSSING",
  "SEEDS",
  "BOOKS",
];
type Colour = T.ColorRepresentation;
export function stageScene(gl: WebGLRenderingContext) {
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
    canvas: canvas as HTMLCanvasElement,
    context: gl,
  });
  return electionScene(engine, width / height);
}

// Keep scene assembly independent of the native GL surface for geometry tests.
export function electionScene(engine: T.WebGLRenderer, aspect: number) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(53, aspect, 0.12, 190);
  scene.background = new T.Color(0x9addff);
  const fog = new T.Fog(0xffe5bc, 38, 113);
  scene.fog = fog;
  const kit = streetKit(scene, engine),
    meshes = kit.meshes;
  const obj = new T.Object3D(),
    color = new T.Color();
  let parent: T.Matrix4 | undefined;
  function block(
    c: Colour,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    k = 0,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const b = meshes[k];
    if (b.count >= b.instanceMatrix.count) return;
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.set(rx, ry, rz, "YXZ");
    obj.updateMatrix();
    if (parent) obj.matrix.premultiply(parent);
    b.setMatrixAt(b.count, obj.matrix);
    b.setColorAt(b.count++, color.set(c));
  }
  // Small atlases fit devices with a 2048px maximum texture height.
  const atlases = [
    words.slice(0, 20),
    words.slice(20, 40),
    words.slice(40),
  ].map((a) => targetNames(scene, a));
  const tags = {
    set: (i: number, m?: T.Matrix4) =>
      atlases[Math.floor(i / 20)].set(i % 20, m),
    dispose: () => atlases.forEach((a) => a.dispose()),
  };
  const placed = new Set<number>(),
    tm = new T.Matrix4();
  function label(
    i: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) {
    if (placed.has(i)) return;
    placed.add(i);
    tm.makeScale(w / 1.06, h / 0.59, 0.002).setPosition(x, y - h * 0.047, z);
    if (parent) tm.premultiply(parent);
    tags.set(i, tm);
  }
  const frame = new T.Matrix4();
  function local(x: number, y: number, z: number, angle = 0) {
    parent = frame.makeRotationY(angle).setPosition(x, y, z);
  }
  function shade(x: number, z: number, w: number, d: number) {
    if (parent) {
      const m = parent.elements;
      kit.contact.at(
        m[12],
        m[14],
        w * 1.46,
        d * 1.61,
        0.018,
        Math.atan2(m[8], m[10]),
      );
    } else kit.contact.at(x, z, w * 1.39, d * 1.64, 0.019);
  }
  let q = 1,
    time = 0;
  function tree(x: number, z: number, t: number) {
    const h = 4.45 + Math.sin(t) * 1.05;
    if (q && Math.abs(z - cam.position.z) < 31) {
      for (let j = 0; j < 11; j++)
        block(
          0x71513b,
          x - (h * 0.05 * j) / 11,
          (h * j) / 11,
          z,
          0.319,
          0.067,
          0.319,
          2,
          0,
          0,
          0.1,
        );
    }
    block(0x835136, x, h / 2, z, 0.29, h, 0.29, 2, 0, 0, 0.1);
    for (let i = 0; i < 11; i++) {
      const a = (i * 6.28) / 11 + t;
      block(
        i % 2 ? 0x117958 : 0x40a557,
        x - h * 0.05 + 1.42 * Math.sin(a),
        h + Math.sin(t + i) * 0.23,
        z + 1.42 * Math.cos(a),
        0.96,
        1.36,
        3.47,
        15,
        0.11 + Math.cos(i + t) * 0.21 + Math.sin(time * 1.7 + i) * 0.036,
        a,
      );
    }
  }
  function flag(x: number, y: number, z: number) {
    block(steel, x, y - 0.53, z, 0.038, 1.6, 0.038, 2);
    for (let i = 0; i < 3; i++)
      block(
        i === 1 ? cream : green,
        x + 0.125 + 0.25 * i,
        y,
        z + Math.sin(time * 5 + i) * 0.048,
        0.268,
        0.44,
        0.08,
      );
  }
  function building(
    x: number,
    z: number,
    h: number,
    w: number,
    d: number,
    index: number,
    close = true,
  ) {
    const c = houses[index % houses.length],
      a = index % 3 === 1 ? 0x277984 : 0xcb5140;
    block(c, x, h / 2, z, w, h, d, 10);
    block(index % 3 === 0 ? navy : a, x, h, z, w + 0.38, 0.32, d + 0.38, 12);
    if (!close) return;
    const f = z + d * 0.5;
    for (let i = 0; i < Math.min(q + 2, h / 3); i++) {
      for (let j = -1; j <= 1; j++) {
        block(
          glass,
          x + w * 0.266 * j,
          h - 1.58 - i * 2.65,
          f + 0.04,
          w * 0.16,
          1.23,
          0.1,
        );
        block(
          cream,
          x + w * 0.266 * j,
          h - 2.22 - i * 2.65,
          f + 0.12,
          w * 0.19,
          0.12,
          0.25,
        );
      }
    }
    for (const s of [-1, 1]) {
      block(0x263f55, x + s * w * 0.505, h * 0.56, z, 0.13, h * 0.54, d * 0.64);
      for (const b of [-1, 0, 1])
        block(
          c,
          x + s * w * 0.51,
          h * 0.55,
          z + d * 0.19 * b,
          0.18,
          h * 0.56,
          0.22,
        );
      block(
        a,
        x + s * (w / 2 + 0.39),
        2.65,
        z,
        1.35,
        0.15,
        d * 0.9,
        0,
        0,
        0,
        -s * 0.18,
      );
    }
    block(navy, x, 0.98, f + 0.05, 1.43, 2, 0.15, 11);
    if (q && Math.abs(cam.position.z - z) < 30)
      for (const s of [-1, 1]) {
        const side = x + s * (w / 2 + 0.118);
        for (let i = 1; i < h - 2; i += 2.63)
          block(cream, side, i + 0.8, z, 0.175, 0.117, d * 0.741);
        for (const dx of [-1, 1]) {
          block(steel, side, 0.99, z + dx * 2.36, 0.148, 1.92, 2.43, 12);
          for (let i = 0; i < 7; i++)
            block(
              0x8b918c,
              side + s * 0.084,
              0.24 + i * 0.246,
              z + dx * 2.36,
              0.051,
              0.033,
              2.31,
            );
        }
        if (index % 3) {
          block(cream, side + s * 0.32, 3.62, z, 1.31, 0.19, d * 0.84);
          for (const height of [4, 4.55])
            block(navy, side + s * 0.94, height, z, 0.065, 0.065, d * 0.84);
          for (let i = -4; i <= 4; i++)
            block(
              navy,
              side + s * 0.94,
              4.07,
              z + d * i * 0.1,
              0.065,
              0.964,
              0.064,
            );
        }
        block(0xcac1ac, side + s * 0.29, 3.05, z + 3.18, 0.653, 0.635, 1.08, 5);
        block(
          iron,
          side + s * 0.627,
          3.05,
          z + 3.18,
          0.503,
          0.086,
          0.503,
          2,
          0,
          0,
          Math.PI / 2,
        );
      }
    block(a, x, 2.38, f + 0.54, w * 0.94, 0.18, 1.38, 0, 0.22);
    if (h > 4.5 && index % 2 === 0)
      block(ink, x + w * 0.18, h + 0.75, z, 1.42, 1.46, 1.42, 2);
  }
  function roadStrip(z: number, index: number) {
    const n = Math.max(0, index),
      bridge = n >= 80 && n < 100;
    if (q > 0) {
      for (const side of [-1, 1]) {
        block(0x77828f, side * 5.82, 0.001, z, 1.33, 0.009, 10, 9);
        block(0x9ea8b1, side * 4.8, 0.001, z, 0.81, 0.009, 10, 9);
        for (let k = 0; k < 4; k++)
          block(
            0x484956,
            side * 5.22,
            0.012,
            z + 3.7 + k * 0.12,
            0.53,
            0.01,
            0.078,
          );
      }
      for (let k = 0; k < 6; k++)
        block(
          0x5b6071,
          Math.sin(n * k + 1) * 4,
          0.008,
          z + k - 3,
          0.056,
          0.01,
          0.56 + 0.25 * Math.cos(k * n),
          0,
          0,
          k * 4,
        );
    }
    block(0xbdc5cf, 0, -0.14, z, 13, 0.28, 10, 9);
    for (const side of [-1, 1]) {
      block(cream, side * 6.14, 0.013, z, 0.09, 0.015, 10);
      for (const k of [-1, 1])
        block(0xddd9c9, side * 2.44, 0.012, z + k * 2.5, 0.085, 0.014, 2.46);
      for (let j = 0; j < 5; j++)
        block(
          j % 2 ? navy : gold,
          side * 6.64,
          0.085,
          z + j * 2 - 4,
          0.27,
          0.23,
          2.01,
        );
      if (bridge) {
        block(cream, side * 6.73, 0.8, z, 0.15, 0.18, 10.1);
        for (const off of [-3, 0, 3])
          block(steel, side * 6.73, 0.45, z + off, 0.13, 0.86, 0.16);
        if (n % 4 === 0) {
          block(cream, side * 7, 8, z, 0.65, 16, 0.84);
          block(cream, side * 3.5, 15, z, 7, 0.56, 0.84);
          for (let i = 1; i < 6; i++)
            block(
              cream,
              side * 6.9,
              6.82,
              z + i * 1.5,
              0.09,
              Math.hypot(12.6, i * 3),
              0.09,
              0,
              -Math.atan((i * 3) / 12.6),
            );
        }
        continue;
      }
      const v = n * 7 + side * 2 + 19;
      block(0xc9b497, side * 8.9, 0.02, z, 4.3, 0.17, 10, 16);
      const shopping = n >= 20 && n < 40,
        high = n >= 60 && n < 80;
      const h =
        (high ? 13 : 4.4) + Math.abs(Math.sin(v * 7.9)) * (high ? 17 : 6);
      building(
        side * 15,
        z,
        h,
        8.9,
        9.65,
        v,
        Math.abs(z + cam.position.z * -1) < 42,
      );
      if (Math.abs(z - cam.position.z) < 39 && n % 2 === (side > 0 ? 0 : 1)) {
        const name = 26 + (n % 6);
        local(side * 9.85, 3.45, z + 3.5, -side * 0.79);
        block(v % 3 ? green : navy, 0, 0, 0, 4.6, 1.26, 0.18);
        block(gold, 0, -0.65, 0, 4.64, 0.076, 0.21);
        label(name, 0, 0, 0.103, 4.2, 1.24);
        parent = undefined;
      }
      if (n % 3 === 0) tree(side * 7.88, z + 2, n);
      if (n % 3 === 1) {
        if (q)
          for (let j = 0; j < 6; j++) {
            const a = j / 6,
              b = (j + 1) / 6;
            const h1 = 5.9 - 1.12 * Math.sin(Math.PI * a),
              h2 = 5.9 - 1.12 * Math.sin(Math.PI * b);
            for (const off of [0, 0.26])
              block(
                ink,
                side * 7,
                (h1 + h2) * 0.5 + off,
                z - 5 * j - 2.5,
                0.024,
                0.024,
                5.065,
                0,
                Math.atan((h2 - h1) / 5),
              );
          }
        block(steel, side * 7, 3.37, z, 0.1, 6.74, 0.1, 2);
        block(steel, side * 6.15, 6.69, z, 1.81, 0.11, 0.12);
        block(cream, side * 5.27, 6.59, z, 0.74, 0.16, 0.29, 3);
        if (n % 2) flag(side * 7, 5.5, z);
      }
      if (shopping || v % 5 === 0) {
        block(0xb26c37, side * 9, 0.58, z, 1.49, 1, 2.34);
        block(cream, side * 9, 1.35, z, 0.09, 2.55, 0.09, 2);
        block(v % 3 ? red : green, side * 9, 2.35, z, 3.75, 0.58, 3.75, 1);
        for (let j = -2; j <= 2; j++)
          block(
            j % 2 ? gold : green,
            side * 8.7,
            1.24,
            z + j * 0.4,
            0.4,
            0.38,
            0.4,
            1,
          );
      }
      if (q && n % 2 === 0 && Math.abs(z - cam.position.z) < 38) {
        const walk = Math.sin(time + n) * 2;
        simplePerson(side * 8.21, z + walk, v, Math.sin(time * 5), 0.109);
      }
    }
  }
  function arch(z: number, word: number) {
    for (const side of [-1, 1]) {
      block(green, side * 6, 2.8, z, 0.42, 5.6, 0.56);
      flag(side * 6, 6.68, z);
    }
    block(green, 0, 5.4, z, 12.55, 1.65, 0.45);
    block(gold, 0, 4.54, z, 12.55, 0.12, 0.56);
    label(word, 0, 5.4, z + 0.24, 7.2, 1.5);
    for (let j = -5; j <= 5; j++)
      if (Math.abs(j) >= 4)
        block(cream, j, 5.4, z + 0.29, 0.55, 0.55, 0.12, 3, 0, 0, 0.78);
  }
  const root = new T.Matrix4(),
    body = new T.Matrix4(),
    head = new T.Matrix4();
  const rot = new T.Matrix4(),
    stretch = new T.Vector3();
  const attach: T.Vector3 = new T.Vector3();
  const neighbours: Look[] = houses.map((c, i) => ({
    shirt: "#" + c.toString(16).padStart(6, "0"),
    skin: ["#79371f", "#aa5933", "#65351f", "#914729"][i % 4],
    style: i % 6,
    build: i % 6,
    shorts: i % 2 ? "#304563" : "#362b26",
  }));
  function simplePerson(x: number, z: number, i: number, walk = 0, y = 0) {
    const v = neighbours[i % neighbours.length];
    attach.set(x, y, z);
    if (parent) attach.applyMatrix4(parent);
    const d = Math.hypot(attach.x - cam.position.x, attach.z - cam.position.z);
    if (d > (q ? 37 : 21)) return;
    const prev = parent;
    if (d > (q === 2 ? 23 : 16)) {
      block(v.shirt, x, y + 1.19, z, 0.45, 0.78, 0.305, 6);
      block(v.skin, x, y + 1.75, z, 0.23, 0.31, 0.26, 8);
      block(ink, x, y + 1.85, z, 0.25, 0.17, 0.28, 1);
      for (const side of [-1, 1]) {
        block(
          v.shorts!,
          x + 0.11 * side,
          y + 0.48,
          z,
          0.184,
          1,
          0.2,
          7,
          walk * 0.36 * side,
        );
        block(
          v.skin,
          x + 0.255 * side,
          y + 1.21,
          z,
          0.125,
          0.68,
          0.13,
          7,
          -walk * 0.28 * side,
        );
      }
      return;
    }
    const along = Math.sin(time * 0.2 + i);
    const facing = walk
      ? (i % 2 ? Math.PI / 2 : 0) + (along > 0 ? Math.PI : 0)
      : Math.PI + ((i % 3) - 1) * 0.6;
    rider(
      v,
      attach.x,
      attach.y,
      attach.z,
      facing,
      walk ? time * 5.2 + i : time,
      walk ? "walk" : "idle",
      false,
      true,
    );
    parent = prev;
  }
  function rider(
    look: Look,
    x: number,
    y: number,
    z: number,
    angle: number,
    step: number,
    action = "run",
    hero = false,
    extra = false,
  ) {
    const { skin, shirt } = look,
      trim = look.trim ?? cream,
      pants = look.shorts ?? navy;
    const width = [0.481, 0.432, 0.455, 0.46, 0.51, 0.44][look.build] ?? 0.46;
    const scale = extra
      ? 0.975
      : ([1, 0.969, 1.066, 0.932, 1.044, 1][look.build] ?? 1);
    const slide = action === "slide",
      down = action === "down",
      ride = action === "hang",
      flying = action === "lift",
      jump = action === "jump",
      wave = action === "wave",
      seated = action === "passenger",
      walking = action === "walk",
      running = action === "run",
      moving = walking || running;
    const close =
      hero || Math.hypot(x - cam.position.x, z - cam.position.z) < 12;
    root
      .makeRotationY(angle)
      .scale(stretch.setScalar(seated ? 1 : scale))
      .setPosition(x, y, z);
    parent = root;
    const swing = moving ? Math.cos(step) : 0;
    const hip = slide
      ? 0.205
      : down
        ? 0.145
        : seated
          ? 0.91
          : 1.002 - (moving ? (walking ? 0.044 : 0.093) * swing * swing : 0);
    const lean = slide
      ? -0.98
      : down
        ? 1.475
        : running
          ? 0.218
          : jump
            ? 0.22
            : ride
              ? -0.11
              : walking
                ? 0.065
                : Math.sin(time * 2.45) * 0.012;
    if (!seated)
      for (const s of [-1, 1]) {
        const phase = step + (s === 1 ? 0 : Math.PI),
          lift = moving ? Math.max(0, Math.sin(phase)) : 0;
        const stride = slide
          ? -0.835
          : down
            ? 0.855
            : ride
              ? 0.175
              : jump
                ? s * 0.49
                : flying
                  ? 0.16 + Math.cos(time * 4) * s * 0.075
                  : moving
                    ? Math.cos(phase) * (walking ? 0.304 : 0.47)
                    : 0.048 * s;
        const rise = slide
          ? 0.124
          : down
            ? 0.118
            : ride
              ? 0.122
              : jump
                ? s > 0
                  ? 0.58
                  : 0.32
                : flying
                  ? 0.14
                  : 0.108 + lift * (running ? 0.51 : 0.16);
        const px = s * width * 0.225,
          leg = 0.457;
        const bend = Math.acos(
          Math.min(1, Math.hypot(hip - rise, stride) / (leg * 2)),
        );
        const forward = Math.atan2(-stride, hip - rise);
        const thigh = forward + bend,
          shin = forward - bend;
        const ky = hip - leg * Math.cos(thigh),
          kz = -leg * Math.sin(thigh);
        const sy = ky - leg * Math.cos(shin),
          sz = kz - leg * Math.sin(shin);
        block(
          pants,
          px,
          (hip + ky) / 2,
          kz / 2,
          width * 0.399,
          0.572,
          0.212,
          7,
          thigh,
        );
        block(pants, px, ky, kz, 0.154, 0.17, 0.156, 1);
        block(
          extra ? pants : skin,
          px,
          (ky + sy) / 2,
          (kz + sz) / 2,
          0.144,
          0.54,
          0.152,
          7,
          shin,
        );
        block(
          extra ? pants : trim,
          px,
          sy + 0.076 * Math.cos(shin),
          sz + 0.076 * Math.sin(shin),
          0.109,
          0.172,
          0.123,
          2,
          shin,
        );
        const toe = slide
          ? 0.79
          : down
            ? -0.8
            : jump
              ? -0.44
              : running
                ? -lift * 0.64
                : 0;
        block(
          look.shoes ?? ink,
          px,
          sy - 0.018,
          sz - 0.054,
          0.155,
          0.146,
          0.321,
          1,
          toe,
        );
        block(trim, px, sy - 0.078, sz - 0.056, 0.158, 0.048, 0.316, 5, toe);
        if (close)
          block(
            trim,
            px,
            sy + 0.018,
            sz - 0.119,
            0.118,
            0.031,
            0.094,
            1,
            toe - 0.14,
          );
        if (hero && sy < 0.22 && y < 0.05)
          kit.contact.at(x + px, z + sz, 0.32, 0.53, 0.022, angle);
      }
    body
      .copy(root)
      .multiply(rot.makeRotationX(-lean).setPosition(0, hip, 0))
      .multiply(rot.makeRotationY(-swing * 0.17));
    parent = body;
    if (!seated) {
      block(pants, 0, 0, 0, width * 0.83, 0.243, 0.316, 1);
      block(shirt, 0, 0.367, 0, width, 0.821, 0.33, 6, 0, Math.PI);
      block(trim, 0, 0.047, 0, width * 0.84, 0.04, 0.332, 2);
      if (close) {
        for (const side of [-1, 1]) {
          block(
            trim,
            side * 0.087,
            0.643,
            -0.164,
            0.037,
            0.199,
            0.028,
            5,
            0.02,
            0,
            -side * 0.78,
          );
          block(
            pants,
            side * width * 0.33,
            0.26,
            0.107,
            0.029,
            0.382,
            0.051,
            1,
            0,
            0,
            -side * 0.062,
          );
          block(trim, side * 0.022, 0.23, -0.174, 0.014, 0.271, 0.012);
        }
        block(cream, 0.107, 0.512, -0.181, 0.068, 0.08, 0.017, 5);
        block(green, 0.107, 0.512, -0.193, 0.027, 0.08, 0.011);
      }
      if (close && !extra) {
        for (const s of [-1, 1])
          block(
            trim,
            s * 0.212 * width,
            0.675,
            0.102,
            width * 0.34,
            0.024,
            0.075,
            1,
            0,
            0,
            -s * 0.18,
          );
        if (look.accessory === 2 || look.accessory === 4) {
          for (const s of [-1, 1])
            block(
              gold,
              s * 0.054,
              0.59,
              -0.203,
              0.012,
              0.22,
              0.015,
              2,
              0,
              0,
              -s * 0.51,
            );
          block(gold, 0, 0.498, -0.219, 0.048, 0.055, 0.023, 1);
        }
      }
    } else block(shirt, 0, 0.65, 0, 0.535, 0.316, 0.28, 1);
    block(skin, 0, 0.775, 0, 0.154, 0.241, 0.178, 2);
    block(trim, 0, 0.724, 0, 0.23, 0.035, 0.245, 2);
    head
      .copy(body)
      .multiply(
        rot
          .makeRotationY(Math.PI + Math.sin(time * 1.6 + x) * 0.043)
          .setPosition(0, 0.914, -0.02),
      );
    head.multiply(rot.makeRotationX(-lean * 0.54));
    const f = look.face ?? 0;
    head.scale(
      stretch.set([1, 1.14, 0.95, 1.05, 1.1][f], [1, 0.96, 1.1, 0.91, 1][f], 1),
    );
    head.scale(stretch.setScalar(0.88));
    parent = head;
    if (close) {
      const hair = look.hair ?? 0x251913;
      for (const side of [-1, 1]) {
        block(
          hair,
          side * 0.05,
          0.035,
          0.122,
          0.073,
          0.013,
          0.009,
          1,
          0,
          0,
          -side * 0.11,
        );

        block(
          hair,
          side * 0.032,
          -0.057,
          0.132,
          0.072,
          0.018,
          0.014,
          1,
          0,
          0,
          -side * 0.19,
        );
        if (look.style % 2 === 0)
          block(
            hair,
            side * 0.085,
            -0.073,
            0.068,
            0.046,
            0.111,
            0.074,
            1,
            0,
            0,
            side * 0.43,
          );
      }
      block(hair, 0, -0.119, 0.067, 0.161, 0.068, 0.144, 1);
    }
    if (close || !extra) {
      drawHead(
        (c, x, y, z, w, h, d, r, k, m) => {
          parent = m;
          block(c, x, y, z, w, h, d, k, 0, 0, r);
        },
        head,
        look.style,
        skin,
        shirt,
        time,
        look,
      );
    } else {
      block(skin, 0, 0, 0, 0.243, 0.312, 0.26, 8);
      block(look.hair ?? ink, 0, 0.098, -0.028, 0.257, 0.166, 0.278, 1);
    }
    parent = body;
    if (!seated)
      for (const s of [-1, 1]) {
        if (action === "vote" && s === 1) continue;
        const grilling = action === "grill";
        const arm = grilling
          ? 0.82 + s * 0.11 * Math.sin(time * 7)
          : flying
            ? 1.14
            : ride && s === -1
              ? 2.88
              : wave && s === -1
                ? 2.64 + 0.23 * Math.sin(time * 6)
                : jump
                  ? 1.36
                  : slide
                    ? 1.38
                    : down
                      ? 1.53
                      : swing * s * (walking ? 0.43 : 0.85) -
                        (running ? 0.44 : 0.12);
        const fore = grilling
          ? 1.37 - s * 0.21 * Math.sin(time * 7)
          : arm +
            (running
              ? 1.38
              : wave && s === -1
                ? 0.41
                : slide
                  ? 0.23
                  : walking
                    ? 0.4
                    : 0.26);
        const ax = s * width * 0.47,
          ay = 0.629;
        const ey = ay - 0.352 * Math.cos(arm),
          ez = -0.352 * Math.sin(arm);
        if (grilling) {
          const hy = ey - 0.364 * Math.cos(fore),
            hz = ez - 0.364 * Math.sin(fore);
          block(steel, ax, hy - 0.03, hz - 0.28, 0.033, 0.034, 0.62, 5, -0.1);
          block(iron, ax, hy - 0.065, hz - 0.56, 0.12, 0.04, 0.15, 5);
        }
        block(shirt, ax, ay, 0, 0.177, 0.18, 0.184, 1);
        block(skin, ax, (ay + ey) / 2, ez / 2, 0.129, 0.431, 0.142, 7, arm);
        block(
          shirt,
          ax,
          ay - 0.084 * Math.cos(arm),
          -0.084 * Math.sin(arm),
          0.184,
          0.252,
          0.191,
          7,
          arm,
        );
        block(
          trim,
          ax,
          ay - 0.174 * Math.cos(arm),
          -0.174 * Math.sin(arm),
          0.151,
          0.034,
          0.157,
          2,
          arm,
        );
        block(skin, ax, ey, ez, 0.121, 0.12, 0.122, 1);
        block(
          skin,
          ax,
          ey - 0.158 * Math.cos(fore),
          ez - 0.158 * Math.sin(fore),
          0.121,
          0.391,
          0.13,
          7,
          fore,
        );
        block(
          skin,
          ax,
          ey - 0.364 * Math.cos(fore),
          ez - 0.364 * Math.sin(fore),
          0.108,
          0.151,
          0.122,
          1,
          fore,
        );
        if (close) {
          block(
            ink,
            ax,
            ey - 0.29 * Math.cos(fore),
            ez - 0.29 * Math.sin(fore),
            0.109,
            0.041,
            0.12,
            2,
            fore,
          );
          block(
            skin,
            ax - s * 0.046,
            ey - 0.34 * Math.cos(fore),
            ez - 0.34 * Math.sin(fore),
            0.043,
            0.075,
            0.063,
            1,
            fore,
          );
        }
      }
    if (hero) {
      block(cream, 0, 0.39, 0.163, 0.259, 0.24, 0.021, 5);
      block(green, 0, 0.392, 0.179, 0.05, 0.158, 0.012);
      block(green, -0.025, 0.454, 0.179, 0.092, 0.037, 0.013);
    }
    if (flying) {
      block(steel, 0, 0.38, 0.184, 0.38, 0.62, 0.17, 5);
      for (const s of [-1, 1]) {
        block(gold, s * 0.186, 0.37, 0.259, 0.193, 0.57, 0.193, 2);
        block(navy, s * 0.186, 0.123, 0.259, 0.217, 0.096, 0.217, 2);
        block(
          0x36eeff,
          s * 0.186,
          -0.07,
          0.259,
          0.145,
          0.482 + Math.sin(time * 37) * 0.25,
          0.165,
          1,
        );
      }
    }
    parent = undefined;
  }
  function worker(x: number, y: number, z: number, t: number, paint: boolean) {
    const look = { ...neighbours[1], shirt: "#fb962c", style: 0, build: 1 };
    rider(look, x, y, z, paint ? 0 : 1.46, t, "wave", false, true);
    block(gold, x, y + 1.959, z, 0.305, 0.181, 0.354, 1);
    block(gold, x, y + 1.918, z - 0.028, 0.353, 0.022, 0.409, 2);
    block(cream, x, y + 1.41, z, 0.404, 0.083, 0.334, 2);
    if (paint) {
      const h = y + 1.78 + 0.32 * Math.sin(t * 6);
      block(steel, x - 0.32, h, z - 0.207, 0.04, 0.734, 0.043, 2, 0.76);
      block(cream, x - 0.34, h + 0.26, z - 0.49, 0.409, 0.135, 0.134, 1);
    }
  }
  function vehicle(
    x: number,
    z: number,
    bus: boolean,
    open: boolean,
    angle = 0,
    paint: Colour = 0xe33953,
    vip?: Look,
    roll = 0,
    boarding = -1,
    driver?: Look,
    variant = 0,
  ) {
    local(x, 0, z, angle);
    const c = bus ? gold : paint,
      w = bus ? 2.49 : 1.92,
      d = bus ? 5.62 : 4.32;
    shade(0, 0, w * 1.28, d * 1.06);
    block(c, 0, bus ? 0.92 : 0.7, 0, w, bus ? 1.19 : 0.73, d, 5);
    if (bus) {
      block(0x3b4549, 0, 1.88, 0.49, 1.11, 0.82, 3.93);
      block(steel, 0, 1.637, -1.46, 2.21, 0.246, 0.14);
      block(iron, 0, 1.874, 2.68, 2.43, 0.81, 0.057);
      block(glass, 0, 1.886, 2.734, 2.176, 0.648, 0.051, 14);
      for (const side of [-1, 1]) {
        for (let j = -2; j <= 2; j++) {
          if (open && j === 0 && side === 1) continue;
          const occupied =
            (j === -2 && side === 1) || (j === 1 && boarding >= 0.48);
          if (!occupied)
            block(
              0x293e4b,
              side * 1.133,
              1.895,
              j * 0.998,
              0.096,
              0.815,
              0.991,
              14,
            );
          else {
            block(0x455565, side * 1.14, 1.555, j * 0.998, 0.08, 0.112, 0.991);
            block(
              0x706353,
              side * 0.827,
              1.799,
              j * 0.998 + 0.298,
              0.484,
              0.563,
              0.094,
              5,
            );
          }
          block(steel, side * 1.167, 2.247, j * 0.998, 0.125, 0.066, 0.973);
        }
      }
      for (const s of [-1, 1]) {
        block(steel, s * 1.149, 1.859, -2.604, 0.133, 0.877, 0.13);
        block(gold, s * 1.153, 1.883, 2.619, 0.166, 0.913, 0.163);
        block(navy, 0, 1.851, -2.6, 0.084, 0.844, 0.108);
        block(ink, s * 0.56, 1.572, -2.68, 0.781, 0.043, 0.073, 0, 0, 0, 0.11);
      }
      block(ink, 0.839, 1.665, -2.347, 0.473, 0.473, 0.48, 4, -0.48);
      block(steel, 0.839, 1.552, -2.389, 0.054, 0.327, 0.054, 2, 0.39);
      block(steel, 0.839, 1.665, -2.347, 0.423, 0.038, 0.041);
      for (const j of [-1, 1])
        block(steel, j * 0.579, 1.517, -2.504, 1.106, 0.141, 0.362, 5);
      for (let j = 0; j <= 2; j++) {
        if (j !== 0 && boarding < 0.48 + 0.267 * (j - 1)) continue;
        const side = j === 1 ? -1 : 1,
          view = j === 0 ? -0.36 : -0.13,
          person =
            j === 0 && driver
              ? driver
              : neighbours[(j + 2) % neighbours.length],
          u = j === 0 ? -1.971 : 0.884;
        const px = side * 0.878;
        block(person.shirt, px, 1.536, u, 0.419, 0.43, 0.32, 6);
        block(person.skin, px, 1.758, u, 0.147, 0.21, 0.166, 2);
        const hold = parent;
        head.makeRotationY(Math.PI + view * side).setPosition(px, 1.93, u);
        head.premultiply(frame);
        head.scale(stretch.setScalar(0.88));
        parent = head;
        drawHead(
          (c, x, y, z, w, h, d, r, k) => block(c, x, y, z, w, h, d, k, 0, 0, r),
          head,
          person.style,
          person.skin,
          person.shirt,
          time,
          person,
        );
        parent = hold;
        if (j === 0)
          for (const v of [-1, 1]) {
            block(
              person.skin,
              0.855 + v * 0.188,
              1.654,
              -2.166,
              0.107,
              0.456,
              0.114,
              7,
              1.49,
              0.05,
            );
            block(
              person.skin,
              0.84 + v * 0.186,
              1.674,
              -2.352,
              0.098,
              0.105,
              0.102,
              1,
            );
          }
      }
    } else
      block(
        vip ? 0x4f8494 : glass,
        0,
        variant === 1 ? 1.41 : variant === 2 ? 1.19 : 1.28,
        0.06,
        w - 0.11,
        variant === 1 ? 0.86 : variant === 2 ? 0.48 : 0.62,
        variant === 1 ? 3.56 : variant === 2 ? 2.14 : 2.7,
        14,
      );
    block(
      c,
      0,
      bus ? 2.38 : variant === 1 ? 1.87 : variant === 2 ? 1.41 : 1.6,
      0.08,
      w - 0.07,
      0.16,
      bus ? d : variant === 1 ? 3.43 : variant === 2 ? 1.92 : 2.49,
      5,
    );
    if (!bus) {
      block(ink, 0, 0.72, -2.18, 0.91, 0.33, 0.064, 5);
      for (let n = -4; n <= 4; n++)
        block(0xbad2da, n * 0.097, 0.72, -2.22, 0.022, 0.27, 0.017);
      for (const side of [-1, 1]) {
        block(c, side * 0.88, 1.25, 0, 0.073, 0.57, 0.107);
        block(c, side * 1.03, 1.12, -0.98, 0.26, 0.119, 0.153, 5);
        block(steel, side * 0.971, 0.933, 0.33, 0.041, 0.036, 0.231);
        if (variant === 1)
          block(iron, side * 0.73, 1.99, 0, 0.067, 0.082, 2.83);
        if (variant === 2)
          block(ink, side * 0.57, 1.16, 1.87, 0.072, 0.34, 0.1);
      }
      if (variant === 2) {
        block(c, 0, 1.34, 1.87, 2.06, 0.078, 0.31, 5);
        block(ink, 0, 1.071, -1.64, 0.46, 0.026, 0.94);
      }
    }
    for (const s of [-1, 1]) {
      block(steel, 0, 0.409, s * d * 0.502, w + 0.08, 0.18, 0.12);
      block(cream, 0, 0.655, s * d * 0.503, 0.57, 0.168, 0.07, 3);
      for (const b of [-1, 1]) {
        block(
          s === 1 ? red : cream,
          b * w * 0.379,
          bus ? 1.14 : 0.871,
          s * d * 0.504,
          0.382,
          0.175,
          0.07,
          3,
        );
        block(
          ink,
          s * w * 0.494,
          0.412,
          b * d * 0.317,
          0.818,
          0.272,
          0.809,
          2,
          0,
          0,
          Math.PI / 2,
        );
        for (const off of [0, Math.PI / 3, (Math.PI * 2) / 3])
          block(
            0x303846,
            s * (w * 0.494 + 0.164),
            0.412,
            b * d * 0.317,
            0.027,
            0.403,
            0.053,
            5,
            roll * 2.47 + off,
          );
        block(
          0x9eabb1,
          s * w * 0.494 + s * 0.096,
          0.412,
          b * d * 0.317,
          0.486,
          0.114,
          0.486,
          2,
          0,
          0,
          Math.PI / 2,
        );
      }
      block(
        paint,
        s * (w * 0.5 + 0.096),
        bus ? 1.8 : 1.26,
        -d * (bus ? 0.442 : 0.275),
        0.32,
        0.176,
        0.22,
        5,
      );
      block(steel, s * w * 0.5, 0.57, 0, 0.04, 0.063, d * 0.44);
      if (!bus) {
        block(0xb5c5ca, s * w * 0.501, 1.046, 0, 0.057, 0.044, 2.58);
        block(0xbdcad2, s * w * 0.509, 0.94, -0.32, 0.054, 0.055, 0.24);
        block(0xbdcad2, s * w * 0.509, 0.94, 1.04, 0.054, 0.055, 0.24);
        block(c, s * 0.87, 1.254, -1.468, 0.14, 0.734, 0.14, 5, 0.61);
        block(glass, 0, 1.27, -1.46, 1.726, 0.73, 0.124, 5, 0.61);
        block(0xdce5eb, s * 0.694, 0.873, -2.18, 0.472, 0.045, 0.061, 3);
      }
      if (bus) {
        block(iron, s * 1.245, 1.787, -2.46, 0.33, 0.048, 0.064);
        block(steel, s * 1.271, 1.276, -1.487, 0.039, 0.063, 0.281, 5);
        block(ink, 0, 1.344, s * d * 0.505, w, 0.149, 0.052);
        block(ink, s * w * 0.505, 1.298, 0, 0.055, 0.164, d);
        for (let j = -2; j <= 2; j++)
          block(gold, s * w * 0.483, 1.91, j * 1.06, 0.105, 0.92, 0.088);
      } else {
        for (const b of [-1, 1])
          block(c, s * 0.865, 1.286, b * 1.34, 0.117, 0.713, 0.107);
        block(c, s * 0.945, 1.276, 0, 0.1, 0.69, 0.096);
      }
    }
    if (bus && open) {
      block(0x2c343b, 1.24, 1.3, 0.45, 0.176, 1.96, 1.44);
      for (let j = 0; j < 3; j++)
        block(
          steel,
          1.34,
          0.47 + 0.15 * j,
          0.45,
          0.218 - j * 0.037,
          0.095,
          1.38,
        );
      block(gold, 1.33, 1.799, 1.042, 0.046, 0.986, 0.053, 2);
      block(gold, 1.33, 1.578, 0.45, 0.057, 0.054, 1.205);
      block(cream, 1.341, 1.038, 0.45, 0.027, 0.038, 1.354);
      block(green, 1.43, 0.329, 0.45, 0.67, 0.121, 1.55);
      block(cream, 1.45, 1.29, 0.01, 0.079, 2.11, 0.079, 2);
      if (boarding < 0) {
        block(0x09e39a, 0, 1.896, 2.836, 1.84, 0.68, 0.081, 3);
        label(4, 0, 1.9, 2.91, 1.74, 0.68);
      }
    }
    if (vip) {
      block(ink, 0, 0.815, -2.193, 0.87, 0.34, 0.08);
      for (let j = -3; j <= 3; j++)
        block(cream, 0.11 * j, 0.818, -2.241, 0.024, 0.297, 0.031);
      flag(0.803, 1.47, -1.82);
      block(ink, 0.928, 1.38, 0.71, 0.07, 0.85, 1.26);
      block(paint, 0, 1.88, 0.06, 1.93, 0.13, 2.54);
      block(paint, 0.968, 1.24, -0.01, 0.1, 1.16, 0.095);
      block(paint, 0.968, 1.24, 1.32, 0.1, 1.16, 0.095);
      block(steel, 0.968, 1.08, 0.67, 0.105, 0.04, 1.23);
      block(paint, 0, 0.756, 0.1, 2.08, 0.742, 2.55, 5);
      block(cream, 1.044, 0.923, 1.04, 0.05, 0.057, 0.29);
    }
    parent = undefined;
    if (vip)
      rider(vip, x + 0.989, -0.446, z + 0.69, Math.PI * 1.5, 0, "passenger");
  }
  function road(pos: number) {
    const i = Math.round(pos / 10);
    block(0x3fb8ce, 0, -2, -pos, 360, 0.5, 320);
    for (let n = i - 3; n <= i + (q === 0 ? 7 : 12); n++) roadStrip(-n * 10, n);
    for (let j = 0; j < 6; j++)
      if (Math.abs(j * 200 + 19 - pos) < 98) arch(-j * 200 - 19, j + 6);
    if (pos > finish - 98) {
      arch(-finish, 5);
      for (let j = 0; j < 24; j++)
        for (let r = 0; r < 2; r++)
          block(
            (r + j) % 2 ? ink : cream,
            j * 0.5 - 5.75,
            0.016,
            -finish + r * 0.5,
            0.51,
            0.016,
            0.5,
          );
    }
    for (let i = -10; i <= 10; i++)
      block(
        0x8599b8,
        i * 8,
        0,
        -pos - 88,
        6,
        9 + Math.abs(Math.sin(i * 8)) * 33,
        7,
      );
  }
  function race(g: Round) {
    const a = g.player,
      p = a.z;
    cam.position.set(a.x * 0.82, 4.02 + heightOf(a) * 0.98, 7.51 - p);
    cam.lookAt(a.x * 0.83, 0.87 + heightOf(a) * 0.85, -p - 6.3);
    road(p);
    for (const gate of g.track.gates) {
      const { kind: k, x, z, w } = gate;
      if (z < p - 5 || z > p + 85 || (a.lift && z < p - 1)) continue;
      if (gate.variant === "Refuse cart") {
        for (const s of [-1, 1]) {
          block(
            ink,
            x + 0.88 * s,
            0.376,
            -z,
            0.738,
            0.201,
            0.738,
            2,
            0,
            0,
            Math.PI / 2,
          );
          block(steel, x + 0.772 * s, 0.754, -z + 1.29, 0.076, 0.092, 2.14);
        }
        block(0x267255, x, 0.95, -z, 1.784, 1.1, 2.35, 12);
        for (let i = 0; i < 8; i++)
          block(
            i % 2 ? navy : iron,
            x + Math.sin(i * 14) * 0.52,
            1.58,
            -z + Math.sin(i * 4) * 0.796,
            0.791,
            0.661,
            0.673,
            1,
          );
        continue;
      }
      if (gate.variant === "Flood") {
        block(0x5493ad, x, 0.051, -z, w, 0.09, 1.34, 14);
        for (let j = -4; j <= 4; j++)
          block(
            0xb6e6e4,
            x + (j * w) / 10,
            0.133 + Math.sin(time * 6 + j) * 0.047,
            -z + 0.22 * Math.cos(j * 6),
            0.433,
            0.119,
            0.314,
            1,
          );
      }
      if (gate.variant === "Low wires")
        for (let j = 0; j < 4; j++)
          block(
            ink,
            x,
            1.36 + j * 0.066,
            -z + 0.371,
            w,
            0.034,
            0.042,
            0,
            0,
            0,
            Math.sin(j) * 0.051,
          );
      if (gate.variant === "Roadworks")
        for (let j = -3; j <= 3; j++)
          block(
            j % 2 ? gold : cream,
            x + (w * j) / 8,
            1.66,
            -z,
            0.62,
            0.26,
            0.241,
            5,
          );
      if (k >= 3) {
        if (
          k === 5 &&
          g.actors.some((b) => b.ride && b.z > z - 4 && b.z < z + 55)
        )
          continue;
        vehicle(
          x,
          -z,
          k !== 3,
          k === 5,
          (gate.speed ?? 0) < 0 ? Math.PI : 0,
          gate.speed
            ? gate.speed > 0
              ? 0x107993
              : 0xff4731
            : z % 2
              ? red
              : 0x51c3f5,
          undefined,
          gate.speed ? z : 0,
        );
        continue;
      }
      const y = [0.37, 0.78, 1.99][k],
        h = [0.74, 1.56, 1.18][k];
      block(
        gate.variant === "Flood"
          ? 0x126497
          : gate.variant === "Roadworks"
            ? 0xe85524
            : k === 2
              ? 0x2151bb
              : k === 1
                ? 0xb71e41
                : 0xf06d15,
        x,
        y,
        -z,
        w,
        h,
        0.8,
        12,
      );
      for (const s of [-1, 1]) {
        block(
          navy,
          x + s * (w / 2 - 0.095),
          (y + h * 0.5) / 2,
          -z,
          0.19,
          y + h * 0.5,
          0.96,
        );
        for (let j = 0; j < 3; j++)
          block(
            gold,
            x + s * (w * 0.47 - 0.11),
            0.19 + j * 0.48,
            -z + 0.5,
            0.225,
            0.16,
            0.045,
            3,
            0,
            0,
            0.24,
          );
      }
      block(gold, x, y + h * 0.5, -z, w, 0.095, 0.96);
      label(gate.variant ? 32 + k : k, x, y, -z + 0.42, w * 0.74, h);
    }
    for (const b of g.track.items) {
      if (b.taken || b.z < p - 3 || b.z > p + 64) continue;
      const col =
        b.kind < 0 ? gold : [0x009df5, red, 0x803eff, 0xee3684][b.kind];
      const y = 0.94 + 0.12 * Math.sin(b.z + time * 5),
        sz = b.kind < 0 ? 0.57 : 0.92;
      if (b.kind === 1) {
        drink(block, b.x, y, -b.z, 1.31);
        label(35, b.x, y - 0.096, -b.z + 0.209, 0.42, 0.248);
        block(gold, b.x, y, -b.z, 1.43, 1.43, 1.43, 4);
        continue;
      }
      block(
        col,
        b.x,
        y,
        -b.z,
        sz,
        sz,
        0.19,
        1,
        0,
        Math.sin(time * 5 + b.z) * 0.89,
      );
      block(0xffea79, b.x, y, -b.z, sz, sz, sz, 4);
      if (b.kind < 0)
        block(cream, b.x, y, -b.z + 0.116, 0.068, 0.27, 0.08, 3, 0, 0, -0.29);
      else {
        block(cream, b.x, y, -b.z + 0.164, 0.11, 0.489, 0.12, 3);
        block(cream, b.x, y, -b.z + 0.164, 0.489, 0.11, 0.12, 3);
      }
    }
    for (const b of g.actors) {
      if (b.z < p - 4.3 || b.z > p + 67) continue;
      if (b !== a && b.z <= p && Math.abs(a.x - b.x) < 0.72) continue;
      const x = b.x,
        z = -b.z,
        y = heightOf(b);
      if (b.ride)
        vehicle(x - 1.52, z - 0.45, true, true, 0, gold, undefined, b.z);
      if (b.departure > 0) vehicle(b.busX, -b.busZ, true, true);
      if (!b.ride) shade(x, z, 1.08, 0.68);
      if (b === a) {
        block(0x44ffc6, x, 0.055, z, 1.68, 1.68, 1.68, 4, Math.PI / 2);
        if (b.shield || b.immune)
          for (const s of [-1, 1])
            block(
              b.shield ? 0x35d7ff : gold,
              x,
              y + 1,
              z,
              2.33,
              2.33,
              2.33,
              4,
              0,
              time * 3 + s,
            );
        if (b.boost || b.magnet)
          for (let i = 0; i < 13; i++)
            block(
              b.magnet ? 0xff5fb1 : gold,
              x + Math.sin(i * 19) * 0.75,
              y + 0.62 + Math.cos(i * 7) * 0.48,
              z + ((time * 9 + i) % 3),
              0.038,
              0.038,
              0.68,
              3,
            );
      }
      rider(
        b.look,
        x,
        y,
        z,
        -b.heading,
        b.run,
        b.dead || b.stun
          ? "down"
          : b.ride
            ? "hang"
            : b.slide
              ? "slide"
              : b.lift
                ? "lift"
                : b.air
                  ? "jump"
                  : g.phase === "ready"
                    ? "idle"
                    : "run",
        b === a,
      );
    }
  }
  function district(g: Round) {
    const a = g.player,
      z = -a.z,
      x = a.x;
    const driving = g.driving;
    const work = a.task >= 0 ? city[a.task] : undefined;
    const p = work ? 1 - a.wait / g.actionTime : 0;
    const cut = ease(p * 6) * ease((1 - p) * 6);
    const sx = work ? work.x : x,
      sz = work ? -work.z : z;
    const wide = work?.kind === 3 || work?.kind === 4;
    const eye = g.view === 2,
      top = g.view === 1;
    const yaw = g.yaw,
      dx = Math.sin(yaw),
      dz = Math.cos(yaw);
    let radius = top ? 3 : eye ? 0 : driving ? 9.45 : 4.8;
    let altitude = top
      ? 16 + g.tilt * 13
      : eye
        ? 1.86
        : driving
          ? 4.6
          : 2.58 + g.tilt * 4;
    if (!eye && !top) {
      // Keep the boom outside building footprints at tight corners.
      for (let d = 0.8; d < radius; d += 0.2) {
        const cx = x + dx * d,
          cz = z + dz * d;
        if (
          Math.abs(cx - 40 * Math.round(cx / 40)) > 7.6 &&
          Math.abs(cz - 40 * Math.round(cz / 40)) > 7.6
        ) {
          radius = d;
          break;
        }
      }
    }
    const f = cut;
    const distanceAhead = top ? 0 : eye ? 6 : driving ? 2.3 : 1.8;
    cam.position.set(
      (x + dx * radius) * (1 - f) +
        (sx + (work?.kind === 2 ? 4.12 : work?.kind === 0 ? -2.9 : 2.32)) * f,
      altitude * (1 - f) + (wide ? 4.74 : 2.45) * f,
      (z + dz * radius) * (1 - f) + (sz + (wide ? 5.71 : 1.55)) * f,
    );
    cam.lookAt(
      (x - dx * distanceAhead) * (1 - f) +
        (sx - (work?.kind === 0 ? 0.86 : 0)) * f,
      (top ? 0 : eye ? 1.58 - g.tilt * 7 : 1.18) * (1 - f) +
        (wide ? 1.97 : 1.14) * f,
      (z - dz * distanceAhead) * (1 - f) + (sz - (wide ? 2.91 : 2.96)) * f,
    );
    block(0x41abc5, x, -1.2, z, 230, 0.8, 240);
    block(0xd2b587, 0, -0.29, 0, 276, 0.5, 276);
    // Close the seafront at the outside edge of the last playable blocks.
    for (const side of [-1, 1]) {
      if (side * x < 72) continue;
      block(0xaba798, side * 131, -0.049, 0, 10.9, 0.1, 276, 16);
      for (let j = -6; j <= 6; j++) {
        const bz = j * 20;
        if (Math.abs(bz - z) > 67) continue;
        block(cream, side * 135, 1, bz, 0.159, 2, 20);
        block(0x385853, side * 135, 2.053, bz, 0.28, 0.14, 20);
        if (j % 2 === 0) tree(side * 129, bz, j + 6);
        else
          building(
            side * 141,
            bz,
            5.5 + Math.sin(j * 12) * 2,
            10,
            16,
            9 + j,
            true,
          );
        for (let n = -4; n <= 4; n++)
          block(
            (n + j) % 2 ? gold : navy,
            side * 125.58,
            0.096,
            bz + n * 2.22,
            0.153,
            0.205,
            2.23,
          );
      }
    }
    for (let j = -3; j <= 3; j++) {
      const p = j * 40;
      if (Math.abs(p - x) < 69) block(0xbac4ce, p, -0.082, 0, 11, 0.15, 276, 9);
      if (Math.abs(p - z) < 86) block(0xbac4ce, 0, -0.079, p, 276, 0.15, 11, 9);
      for (let k = -7; k <= 7; k++) {
        const u = Math.floor(x / 6) * 6 + 6 * k,
          v = Math.floor(z / 6) * 6 + 6 * k;
        if (Math.abs(u) < 132 && Math.abs(p - z) < 51)
          block(cream, u, 0.001, p, 2.2, 0.014, 0.094);
        if (Math.abs(v) < 132 && Math.abs(p - x) < 40)
          block(cream, p, 0.002, v, 0.094, 0.014, 2.2);
      }
    }
    for (let j = -3; j <= 3; j++)
      for (const side of [-1, 1]) {
        const border = j * 40 + 16;
        if (Math.abs(border - x) < 70 && side < 0) {
          block(
            0x918579,
            border,
            6 + 2 * Math.sin(j),
            side * 147,
            17,
            14 + 4 * Math.sin(j),
            9,
          );
          block(0x938b8b, border + 16, 9, side * 154, 11, 20, 13);
        }
      }
    for (let i = 0; i < 36; i++) {
      const bx = (i % 6) * 40 - 100,
        bz = Math.floor(i / 6) * 40 - 100;
      if (Math.abs(bx - x) > 48 || Math.abs(bz - z) > 54) continue;
      block(0xa9b798, bx, 0.054, bz, 24, 0.164, 24);
      const park = i % 7 === 0;
      for (const side of [-1, 1]) {
        block(0xbfa68a, bx + side * 13.35, 0.007, bz, 2.36, 0.057, 28.72, 16);
        block(0xc2ac8d, bx, 0.007, bz + side * 13.35, 24.24, 0.057, 2.36, 16);
        for (let j = -6; j <= 6; j++) {
          block(
            j % 2 ? gold : navy,
            bx + side * 14.45,
            0.073,
            bz + j * 2,
            0.17,
            0.17,
            2,
          );
          block(
            j % 2 ? gold : navy,
            bx + j * 2,
            0.073,
            bz + side * 14.45,
            2,
            0.17,
            0.17,
          );
        }
      }
      for (let j = 0; j < 4; j++) {
        const px = bx + (j % 2 ? 6 : -6),
          pz = bz + (j < 2 ? 6 : -6);
        if (park) {
          tree(px, pz, i + j);
          continue;
        }
        const h =
          (pz - z) * dz + (px - x) * dx > 0
            ? Math.min(3.1, 1.5 + Math.abs(x - px) * 0.38)
            : 4 + Math.sin(i * 7 + j * 4) * 2 + ((i + j) % 4) * 1.39;
        building(px, pz, h, 11.65, 11.65, i * 5 + j, Math.abs(px - x) < 30);
      }
      tree(bx - 11, bz + 11, i);
      tree(bx + 11, bz - 11, i);
    }
    if (a.z < -60) {
      block(0x187f9d, 0, 0.008, 135.5, 277, 0.065, 17, 14);
      block(0xab927c, 0, 0.09, 145.1, 276, 0.25, 3.2, 16);
      for (let j = -8; j <= 8; j++) {
        const px = j * 16;
        if (Math.abs(px - x) > 75) continue;
        building(px, 152, 6 + 2 * Math.sin(j), 12, 12, j + 10, false);
        tree(px + 4, 144.3, j + 8);
        block(0x694537, px, 0.42, 126.91, 0.18, 0.85, 0.18, 2);
        block(cream, px, 0.861, 126.91, 0.2, 0.055, 0.2, 2);
      }
      block(0x896042, 0, 0.068, 126.29, 277, 0.14, 1.41, 11);
      for (let i = -16; i <= 16; i++) {
        const px = x + i * 3;
        block(
          0x79cfd4,
          px,
          0.058,
          135 + 6 * Math.sin(5 * i + time * 0.38),
          1.87,
          0.023,
          0.124,
          14,
        );
      }
    }
    g.pedestrians.forEach((v, i) => {
      if (Math.abs(v.x - x) < 32 && Math.abs(v.z - a.z) < 33)
        simplePerson(v.x, -v.z, i, Math.sin(time * 6));
    });
    g.cars.forEach((v, i) => {
      const mine = i === g.vehicle;
      if ((mine && eye) || Math.abs(v.x - x) > 37 || Math.abs(v.z - a.z) > 40)
        return;
      if (v.kind !== 4)
        vehicle(
          v.x,
          -v.z,
          v.kind === 3,
          false,
          v.angle,
          v.paint,
          undefined,
          mine ? g.busTravel : 0,
          -1,
          mine ? a.look : undefined,
          v.kind,
        );
      else {
        local(v.x, 0.08 + 0.044 * Math.sin(time * 3), -v.z, v.angle);
        block(v.paint, 0, 0.15, 0, 2, 0.85, 4.92, 1);
        block(cream, 0, 0.42, 0, 1.82, 0.24, 4.21, 1);
        for (const side of [-1, 1])
          block(v.paint, 0.85 * side, 0.59, 0, 0.129, 0.26, 3.24, 5);
        if (mine && Math.abs(g.speed) > 1)
          for (const side of [-1, 1])
            for (let j = 0; j < 6; j++)
              block(
                0xa4e4ef,
                side * (0.96 + j * 0.17),
                0.03,
                1.16 + j * 0.49 + (time % 1),
                0.23,
                0.065,
                0.51,
                1,
              );
        block(steel, 0, 0.57, 1.96, 0.49, 0.88, 0.4, 5);
        block(ink, 0, 0.71, 0.64, 1.56, 0.37, 0.55, 5);
        block(glass, 0, 0.91, -0.51, 1.52, 0.61, 0.1, 14, -0.42);
        parent = undefined;
        if (mine) {
          const off = 0.38;
          rider(
            a.look,
            x + Math.sin(g.driverHeading) * off,
            -0.49,
            z + Math.cos(g.driverHeading) * off,
            g.driverHeading,
            time,
            "passenger",
          );
        }
      }
    });
    for (const s of city) {
      if (Math.abs(s.x - x) > 36 || Math.abs(s.z - a.z) > 44) continue;
      const progress = a.task === s.id ? 1 - a.wait / g.actionTime : 0;
      const done = a.done.has(s.id),
        focus = !g.training && g.focus().id === s.id;
      const tx = s.x,
        tz = -s.z,
        col = done ? green : focus ? 0x13d7ff : gold;
      if (!progress && !g.training)
        block(col, tx, 0.058, tz, 8, 8, 8, 4, Math.PI / 2);
      if (q && Math.abs(tx - x) < 21 && Math.abs(tz - z) < 21)
        for (const side of [-1, 1]) {
          for (let j = -4; j <= 4; j++) {
            block(0xe3dbce, tx + side * 6.7, 0.005, tz + j, 1.65, 0.011, 0.43);
            block(0xe3dbce, tx + j, 0.005, tz + side * 6.7, 0.43, 0.011, 1.65);
          }
          simplePerson(tx + side * 5.79, tz + 4.5, s.id + 3);
        }
      if (focus && !g.nearby()) {
        const by = 3.65 + 0.24 * Math.sin(time * 4);
        for (const side of [-1, 1])
          block(
            gold,
            tx + 0.26 * side,
            by,
            tz,
            0.78,
            0.24,
            0.22,
            3,
            0,
            0,
            side * 0.64,
          );
      }
      local(tx, 0, tz - 3.65);
      const active = a.task === s.id;
      if (s.kind === 0 || s.kind === 10) {
        block(0xf4ba8c, 0, 0.61, 0, 2, 0.99, 1, 11);
        block(steel, 0, 1.12, 0, 2.14, 0.15, 1.12, 12);
        for (let j = 0; j < 7; j++)
          block(
            j % 2 ? gold : 0xf49c28,
            j * 0.244 - 0.8,
            1.29,
            0,
            0.165,
            0.165,
            0.76,
            1,
          );
        if (Math.abs(tx - x) < 10 && Math.abs(tz - z) < 10) {
          for (let i = 0; i < 7; i++)
            for (let j = -2; j <= 2; j++)
              block(
                i % 2 ? 0xffeb86 : 0xffb623,
                i * 0.244 - 0.8,
                1.29,
                0.135 * j,
                0.181,
                0.181,
                0.072,
                2,
                Math.PI / 2,
              );
          for (let j = -5; j <= 5; j++)
            block(ink, j * 0.179, 1.119, 0.62, 0.059, 0.078, 0.066, 5);
        }
        block(0xac7952, 1.546, 0.59, 0, 1.035, 1.177, 0.786, 11);
        for (let i = 0; i < 4; i++)
          drink(block, 1.181 + i * 0.233, 1.473, 0, 0.588, !!(i % 2));
        for (let j = 0; j < 6; j++)
          block(
            0x562c12,
            j * 0.247 - 0.8,
            1.356,
            Math.cos(j) * 0.138,
            0.073,
            0.05,
            0.107,
            1,
          );
        block(cream, 0, 1.56, -0.69, 0.09, 3, 0.09, 2);
        block(red, 0, 2.62, -1.24, 4.4, 0.61, 3, 1);
        for (let i = -2; i <= 2; i++)
          block(
            i % 2 ? cream : red,
            i * 0.66,
            2.55,
            -0.22,
            0.667,
            0.16,
            0.57,
            0,
            0.19,
          );
        block(0xff5014, 0, 1.099, 0.519, 1.73, 0.093, 0.19, 3);
        for (let k = 0; k < 4; k++)
          block(
            0xe5d5be,
            Math.sin(k + time) * 0.43,
            1.32 + ((time + k * 0.4) % 1.25),
            0,
            0.2,
            0.2,
            0.21,
            1,
          );
      } else if (s.kind === 3) {
        if (done) waterPoint(block, time);
        else if (active) drill(block, progress);
        else
          for (const v of [-1, 1]) {
            block(gold, v * 0.968, 0.385, 0, 0.119, 0.77, 0.119);
            block(red, v * 0.968, 0.728, 0, 0.244, 0.14, 0.152);
          }
      } else if (s.kind === 4) school(block, done ? 1 : progress);
      else if (s.kind === 6) {
        block(done ? green : 0xe2d6c7, 0, 1.32, 0, 4.5, 2.64, 2.6, 10);
        block(red, 0, 2.71, 0, 5, 0.34, 3, 12);
        for (let i = -1; i < 2; i++)
          block(glass, i * 1.38, 1, 1.34, 0.78, i ? 1 : 2, 0.078);
        for (const s of [0, 1])
          block(
            red,
            1.37,
            2.06,
            1.35,
            s ? 0.176 : 0.594,
            s ? 0.594 : 0.176,
            0.053,
          );
      } else if (s.kind !== 2) station(block, s.kind, done, time);
      if (!active) {
        block(navy, 0, 3.57, 0, 3.82, 1.14, 0.16);
        label(
          s.kind >= 12 ? 24 + s.kind : 12 + s.kind,
          0,
          3.57,
          0.091,
          3.66,
          1.16,
        );
        for (const slot of [-1, 1])
          block(steel, slot * 1.48, 1.638, -0.111, 0.058, 3.29, 0.069);
      }
      if (s.kind === 0) {
        // Mama Remi sits beside the grill, facing the customer.
        local(tx - 2.21, 0, tz - 3, Math.PI + 0.51);
        const skin = 0x773a29,
          cloth = 0x723583;
        block(0x9f673b, 0, 0.25, 0, 0.45, 0.5, 0.45, 5);
        block(cloth, 0, 0.58, -0.17, 0.56, 0.27, 0.68, 1);
        block(cloth, 0, 0.34, -0.43, 0.53, 0.62, 0.25, 6);
        block(0xffb423, 0, 0.91, 0, 0.53, 0.64, 0.35, 6);
        block(skin, 0, 1.21, 0, 0.15, 0.21, 0.15, 2);
        block(skin, 0, 1.38, 0, 0.23, 0.294, 0.242, 8);
        block(cloth, 0, 1.51, 0.016, 0.337, 0.19, 0.325, 1);
        block(0xee6c31, -0.11, 1.61, 0.03, 0.23, 0.17, 0.21, 1);
        for (const d of [-1, 1]) {
          block(ink, 0.046 * d, 1.38, -0.118, 0.033, 0.016, 0.019, 1);
          block(gold, 0.12 * d, 1.34, -0.014, 0.04, 0.077, 0.046, 1);
          block(0xffb423, 0.267 * d, 1.054, 0, 0.17, 0.235, 0.2, 1);
          block(skin, 0.27 * d, 0.894, -0.064, 0.119, 0.31, 0.13, 7, 0.4);
          const lift = active ? 0.09 * Math.sin(time * 8) : 0;
          block(
            skin,
            0.27 * d,
            0.79 + lift,
            -0.252,
            0.115,
            0.353,
            0.116,
            7,
            1.73 + lift * 4,
          );
          block(
            skin,
            0.27 * d,
            0.824 + lift * 2,
            -0.414,
            0.114,
            0.144,
            0.147,
            1,
          );
          block(ink, 0.14 * d, 0.082, -0.5, 0.162, 0.112, 0.296, 5);
          for (let j = 0; j < 3; j++)
            block(
              gold,
              0.15 * d,
              0.17 + j * 0.14,
              -0.548,
              0.071,
              0.058,
              0.025,
              1,
            );
        }
        block(0xbd524d, 0, 1.317, -0.108, 0.068, 0.018, 0.019, 1);
      } else if (!done && s.kind !== 2 && ![3, 4, 6].includes(s.kind)) {
        simplePerson(-2.21, 0.65, s.id);
      }
      parent = undefined;
      if (s.kind === 2 && !done) {
        const sign = s.x > 0 ? -1 : 1;
        const bx = tx,
          bz = tz - 1.53;
        vehicle(
          bx,
          bz,
          true,
          true,
          (-sign * Math.PI) / 2,
          gold,
          undefined,
          0,
          progress,
          progress > 0.45 ? a.look : undefined,
        );
        for (let i = 0; i < 2; i++) {
          const f = ease((progress - 0.27 * i) / 0.48);
          if (f < 1)
            rider(
              neighbours[i + 3],
              bx - sign * 0.43,
              0.34 * f,
              bz + sign * (1.3 + (1 - f) * (2.12 + i)),
              sign > 0 ? 0 : Math.PI,
              time * 8,
              active ? "walk" : "idle",
              false,
              true,
            );
        }
      }
      if (active && s.kind === 4) {
        worker(tx - 1.62, 1.76, tz - 1.69, time, true);
        worker(tx + 1.63, 1.76, tz - 1.69, time + 0.78, true);
      }
      if (active && s.kind === 3) worker(tx + 1.63, 0, tz - 3.27, time, false);
    }
    for (const b of g.actors) {
      if (distance(a, b) > 39 || (b === a && eye && !work)) continue;
      if (b === a && work?.kind === 2) {
        const f = ease(p / 0.45);
        if (f < 1)
          rider(
            b.look,
            x + 1.92 * f,
            0.286 * f,
            z + 1.48 * f,
            -Math.PI / 2,
            time * 8,
            "walk",
            true,
          );
        continue;
      }
      if (b === a && g.vehicle >= 0) continue;
      if (b === a && g.passenger >= 0)
        vehicle(
          x,
          z,
          true,
          false,
          g.driverHeading,
          gold,
          undefined,
          g.busTravel,
          1,
          a.look,
        );
      else {
        const exit =
          b === a && g.alighting ? Math.min(1, g.alighting.left / 1.35) : 0;
        const rx = b.x + Math.cos(g.driverHeading) * 1.89 * exit,
          rz = -b.z - Math.sin(g.driverHeading) * 1.89 * exit;
        shade(rx, rz, 1.3, 0.84);
        rider(
          b.look,
          rx,
          0,
          rz,
          b.heading,
          b.run,
          b.wait > 0
            ? b === a && work?.kind === 0
              ? "grill"
              : "wave"
            : b === a && !g.stick.x && !g.stick.z
              ? "idle"
              : "run",
          b === a,
        );
      }
    }
    if (g.alighting) {
      const { x, z, angle, left } = g.alighting;
      const dx = -Math.sin(angle),
        dz = -Math.cos(angle),
        departure = 1 - left / 2.5,
        travel = ease((departure - 0.48) * 1.95) * 16;
      vehicle(
        x + dx * travel,
        -z + dz * travel,
        true,
        departure < 0.48,
        angle,
        gold,
        undefined,
        travel,
        Math.max(0, 1 - departure * 2),
      );
      for (let j = 0; j < 2; j++) {
        const f = ease((departure - 0.084 * j) / 0.39);
        if (f)
          rider(
            neighbours[j + 3],
            x - dz * (1.02 + f * (3 + j)),
            -0.214 * f + 0.214,
            -z + dx * (1.02 + f * (3 + j)),
            angle - Math.PI / 2,
            time * 7,
            f < 1 ? "walk" : "idle",
            false,
            true,
          );
      }
    }
    if (eye && driving) {
      local(x, 0, z, yaw);
      block(ink, 0, 1.32, -0.7, 2.46, 0.26, 0.39, 5);
      block(steel, 0, 1.47, -0.56, 0.38, 0.38, 0.38, 4);
      block(ink, 0, 1.47, -0.56, 0.095, 0.095, 0.095, 1);
      parent = undefined;
    }
    if (g.money > 0)
      for (let i = 0; i < 8; i++)
        block(
          0x01ca62,
          g.gift.x - 1.74 + 0.56 * Math.sin(i * 9),
          2 + ((time + i * 0.33) % 2),
          -g.gift.z - 3,
          0.57,
          0.061,
          0.311,
          0,
          0.7,
          i,
        );
  }
  function votes(g: Round) {
    const t = g.stage,
      advance = ease((t - 4.27) / 0.73);
    const press = ease((t - 1.57) / 0.45),
      grip = ease((t - 2.4) / 0.37);
    const lift = ease((t - 2.78) / 0.68),
      insert = ease((t - 3.52) / 0.69);
    const px = 0.663 * lift,
      py = 1.009 + 0.312 * lift - 0.458 * insert,
      tilt = lift * Math.PI * 0.5;
    if (t < 1 || t >= 4.32) {
      cam.position.set(4.39 - 0.36 * Math.min(1, t), 2.86, -2.71);
      cam.lookAt(0, 1.14, 2.29);
    } else if (t < 2.72) {
      cam.position.set(-0.062, 1.62 - 0.046 * (t - 1), -0.35);
      cam.lookAt(0.094, 1.012, 0);
    } else {
      cam.position.set(-0.252 + px * 0.59, 1.72, -0.824);
      cam.lookAt(px, 1.18 + 0.088 * lift, 0);
    }
    block(0xcab297, 0, -0.115, 0, 34, 0.23, 34, 16);
    building(-8, 1, 8, 7, 15, 6);
    building(0, 11, 6, 18, 5, 2);
    building(10, 0, 9, 7, 15, 1);
    for (let j = -4; j <= 4; j++) {
      block(cream, j * 1.91, 1.61, 8.46, 0.152, 3.22, 0.22);
      block(glass, j * 1.91 + 0.91, 1.94, 8.38, 1.46, 1.64, 0.094);
      block(steel, j * 1.91 + 0.91, 1.94, 8.32, 0.065, 1.64, 0.051);
    }
    block(green, 0, 3.49, 8.29, 17.54, 0.315, 1.12);
    tree(3.96, 6, 3);
    tree(-3.2, 5, 6);
    for (const side of [-1, 1]) {
      flag(side * 1.8, 3.15, -0.55);
      block(steel, side * 1.8, 1.575, -0.55, 0.039, 3.15, 0.039, 2);
      for (let n = 0; n <= 4; n++) {
        const z = 1.33 + n * 1.57;
        block(steel, side * 0.77, 0.458, z, 0.042, 0.914, 0.042, 2);
        block(ink, side * 0.77, 0.032, z, 0.327, 0.064, 0.327, 2);
        block(gold, side * 0.77, 0.947, z, 0.091, 0.091, 0.091, 1);
        if (n < 4)
          block(green, side * 0.77, 0.867, z + 0.785, 0.015, 0.082, 1.57);
      }
    }
    for (let i = 1; i <= 6; i++) {
      const z = 0.466 + (i - advance) * 1.098;
      shade(0, z, 0.92, 0.63);
      rider(
        neighbours[(i + 3) % neighbours.length],
        0,
        0,
        z,
        0,
        advance * Math.PI * 2,
        advance ? "walk" : "idle",
      );
    }
    const lead = { ...neighbours[3], build: 0, style: 1, shirt: "#197285" };
    shade(advance * 1.65, 0.466, 0.92, 0.63);
    rider(
      lead,
      advance * 1.65,
      0,
      0.466,
      (-Math.PI / 2) * ease(advance * 4),
      advance * Math.PI * 2,
      advance ? "walk" : "vote",
      false,
      false,
    );
    // Desk, ink pad and locked translucent-style ballot bin.
    for (const x of [-0.48, 0.384])
      for (const z of [-0.215, 0.215])
        block(steel, x, 0.475, z, 0.043, 0.95, 0.043, 2);
    block(0x724630, -0.06, 0.966, 0, 1.028, 0.068, 0.585, 11);
    block(green, -0.058, 0.649, -0.256, 1, 0.573, 0.038);
    local(-0.058, 0.665, -0.282, Math.PI);
    label(24, 0, 0, 0, 0.73, 0.33);
    parent = undefined;
    block(0x292939, 0.281, 1.022, 0, 0.177, 0.044, 0.147, 5);
    block(0x233c8d, 0.281, 1.045, 0, 0.146, 0.012, 0.112, 5);
    shade(0.663, 0, 0.71, 0.75);
    block(0xd1d8d1, 0.663, 0.477, 0, 0.405, 0.905, 0.438, 5);
    for (const s of [-1, 1]) {
      block(green, 0.663, 0.957, s * 0.129, 0.451, 0.079, 0.212, 5);
      block(green, 0.663 + s * 0.193, 0.957, 0, 0.065, 0.079, 0.057);
      block(0x27533e, 0.663 + s * 0.186, 0.904, 0, 0.053, 0.135, 0.082);
      block(gold, 0.663 + s * 0.192, 0.89, 0, 0.059, 0.037, 0.044, 5);
      block(green, 0.663 + s * 0.129, 0.561, -0.223, 0.115, 0.227, 0.014);
    }
    block(ink, 0.663, 0.934, 0, 0.333, 0.008, 0.065);
    // One paper stays in the voter's grip as it rotates into the slot.
    if (insert < 0.997) {
      parent = frame.makeRotationX(-tilt).setPosition(px, py, 0);
      block(0xfffef3, 0, 0, 0, 0.252, 0.004, 0.36);
      block(green, 0, 0.0025, 0.149, 0.219, 0.001, 0.034);
      for (let i = 0; i < 3; i++)
        block(
          cream,
          0,
          0.0035,
          0.142 + i * 0.007,
          0.159 - i * 0.036,
          0.001,
          0.003,
        );
      for (let i = 0; i < g.actors.length; i++) {
        const z = 0.101 - 0.046 * i;
        block(houses[i], -0.086, 0.003, z, 0.034, 0.002, 0.032);
        block(
          cream,
          -0.086,
          0.0045,
          z,
          0.019,
          0.002,
          0.019,
          i % 2 ? 2 : 0,
          0,
          i * 0.62,
        );
        for (let j = -1; j <= 1; j++)
          block(
            navy,
            -0.024,
            0.003,
            z + j * 0.006,
            0.068 + j * 0.009,
            0.001,
            0.0026,
          );
        block(steel, 0.006, 0.003, z - 0.022, 0.22, 0.001, 0.0016);
        block(steel, 0.034, 0.003, z, 0.0016, 0.001, 0.045);
      }
      if (t > 2.022) {
        block(0x355299, 0.066, 0.004, 0.009, 0.025, 0.002, 0.034, 1);
        for (let i = 0; i < 10; i++)
          block(
            0x1a2765,
            0.066,
            0.005,
            0.009,
            0.006 + i * 0.003,
            0.003,
            0.009 + i * 0.0039,
            4,
            Math.PI / 2,
            0,
            0.22,
          );
      }
      parent = undefined;
    }
    if (advance) return;
    const away = ease((t - 3.91) / 0.28),
      dip = ease((t - 0.955) / 0.366);
    const hx = 0.281 - 0.215 * press - 0.049 * grip + px - 0.158 * away;
    const hy =
      1.051 -
      0.04 * press +
      0.15 * (1 - dip) +
      0.112 * Math.sin(press * Math.PI) +
      0.075 * Math.sin(grip * Math.PI) +
      0.305 * lift +
      0.12 * Math.sin(tilt) -
      0.41 * insert +
      0.143 * away;
    const hz = 0.009 * press + 0.144 * grip * (1 - lift) + 0.203 * away;
    const skin = lead.skin,
      elbowX = 0.354 + 0.38 * (hx - 0.281),
      elbowY = 1.292 + 0.42 * (hy - 1.05),
      elbowZ = 0.409;
    function segment(
      c: Colour,
      x: number,
      y: number,
      z: number,
      u: number,
      v: number,
      w: number,
      r: number,
    ) {
      const a = u - x,
        b = v - y,
        d = w - z;
      block(
        c,
        (x + u) / 2,
        (y + v) / 2,
        (z + w) / 2,
        r,
        Math.hypot(a, b, d) + 0.047,
        r,
        7,
        Math.atan2(Math.hypot(a, d), b),
        Math.atan2(a, d),
      );
    }
    segment(lead.shirt, 0.264, 1.609, 0.466, elbowX, elbowY, elbowZ, 0.172);
    block(lead.shirt, 0.264, 1.589, 0.466, 0.179, 0.183, 0.181, 1);
    block(skin, elbowX, elbowY, elbowZ, 0.127, 0.132, 0.132, 1);
    segment(
      skin,
      elbowX,
      elbowY,
      elbowZ,
      hx + 0.04,
      hy + 0.089,
      hz + 0.039,
      0.108,
    );
    block(skin, hx + 0.04, hy + 0.073, hz + 0.02, 0.092, 0.083, 0.126, 1, 0.55);
    block(skin, hx + 0.04, hy + 0.09, hz + 0.049, 0.092, 0.093, 0.092, 1);
    for (let i = 0; i < 4; i++) {
      block(
        skin,
        hx + 0.024 + i * 0.017,
        hy + 0.054,
        hz - 0.041 + i * 0.006,
        0.021,
        0.049,
        0.075 - i * 0.005,
        1,
        0.78,
      );
      block(
        skin,
        hx + 0.024 + i * 0.017,
        hy + 0.034,
        hz - 0.056 + i * 0.006,
        0.021,
        0.031,
        0.022,
        1,
      );
    }
    block(
      skin,
      hx + 0.009,
      hy + 0.039,
      hz + 0.016,
      0.037,
      0.088,
      0.041,
      1,
      0.43,
      0,
      -0.32,
    );
    block(
      0xc68a6b,
      hx - 0.009,
      hy + 0.024,
      hz - 0.002,
      0.009,
      0.021,
      0.016,
      1,
      0.35,
      0,
      -0.31,
    );
    if (t > 1.32) block(0x1c2866, hx, hy + 0.004, hz, 0.022, 0.008, 0.024, 1);
  }
  function helicopter(z: number) {
    local(-3.7, 6.7 + Math.sin(time * 2) * 0.47, z, 0.19);
    block(navy, 0, 0, 0, 2.18, 2.12, 4.25, 1);
    block(0x467795, 0, 0.12, -1, 2.135, 1.72, 2.75, 1);
    block(steel, 0, 0.25, 3.6, 0.33, 0.42, 4.8, 0, -0.09);
    block(green, 0, 1, 5.78, 0.16, 1.89, 1, 0, -0.25);
    block(steel, 0, 1, 0, 0.176, 0.889, 0.17, 2);
    for (const s of [-1, 1]) {
      block(ink, 0, 1.47, 0, 10.55, 0.065, 0.224, 0, 0, time * 24 + s * 0.79);
      block(ink, s * 0.72, -1.11, 0, 0.16, 0.16, 3.6);
      block(steel, s * 0.72, -0.86, 0, 0.12, 0.68, 0.13);
    }
    parent = undefined;
  }
  function convoy(g: Round) {
    const t = g.stage,
      p = 470 + t * 12,
      z = -p,
      k = t >= 12.25 ? t - 12.25 : t % 3.5;
    if (t < 3.5) cam.position.set(4.2, 2.1 + k * 0.46, z - 19 + k * 1.6);
    else if (t < 7) cam.position.set(4.7 - k * 0.55, 1.58, z - 5 + k * 0.58);
    else if (t < 10.5)
      cam.position.set(7 + k * 1.28, 24 - k, z + 13 - k * 1.85);
    else if (t < 12.25) cam.position.set(-4.82 + 2 * (t - 10.5), 0.78, z - 6.6);
    else cam.position.set(3.32 - k * 0.347, 1.68, z - 0.12 + k * 0.32);
    cam.lookAt(
      t >= 10.5 ? 0.98 : 0,
      t >= 10.5 ? 1.47 : t < 3.5 ? 2.7 : 1,
      z + (t >= 10.5 ? 0.69 : 0),
    );
    road(p);
    for (const s of [-1, 1])
      for (let i = -1; i <= 1; i++) {
        if (!i) continue;
        const cx = s * 2.98,
          cz = z + i * 8.7;
        const paint =
          s > 0 ? (i > 0 ? 0xe3e6e9 : 0x355883) : i > 0 ? 0x12131b : 0x78293b;
        vehicle(cx, cz, false, false, 0, paint, undefined, p);
        block(ink, cx, 0.766, cz - 2.234, 1.04, 0.449, 0.076, 5);
        if (s > 0) {
          for (let j = -5; j <= 5; j++)
            block(
              0xb3c2c9,
              cx + j * 0.081,
              0.76,
              cz - 2.284,
              0.025,
              0.399,
              0.025,
            );
          block(0x31445b, cx, 1.415, cz + 0.15, 1.83, 0.8, 2.59, 14);
          block(paint, cx, 1.843, cz + 0.15, 1.91, 0.102, 2.67, 5);
        } else {
          for (let j = -2; j <= 2; j++)
            block(
              0xc0ccdb,
              cx,
              0.77 + j * 0.071,
              cz - 2.287,
              0.97,
              0.022,
              0.02,
            );
          block(steel, cx, 0.78, cz - 2.31, 0.215, 0.215, 0.059, 4);
        }
        block(
          Math.sin(time * 15 + s) > 0 ? 0x217bff : red,
          s * 2.98,
          s > 0 ? 1.978 : 1.75,
          z + i * 8.7,
          0.77,
          0.16,
          0.34,
          3,
        );
      }
    vehicle(0, z, false, false, 0, 0x091327, g.player.look, p);
    helicopter(z + 3);
  }
  function oath(g: Round) {
    const t = g.stage;
    cam.position.set(
      1.62 * Math.cos(t * 0.51),
      1.87 + 0.26 * Math.sin(t * 0.63),
      Math.max(3.1, 7 - t * 0.93),
    );
    for (let i = 0; i < 48; i++) {
      const u = (i * 0.381 + t * 0.42) % 1;
      block(
        [gold, cream, green][i % 3],
        Math.sin(i * 4.56) * 3,
        4.6 * (1 - u),
        Math.sin(i * 6.7) * 1.7,
        0.08,
        0.042,
        0.013,
        3,
        t * 4,
        i,
        t * 6,
      );
    }
    cam.lookAt(0, 1.42, 0);
    building(0, -8, 10, 18, 7, 6);
    block(cream, 0, -0.21, 0, 23, 0.42, 20);
    block(0x922029, 0, 0.011, 0.5, 3, 0.021, 7);
    for (const s of [-1, 1]) {
      block(gold, s * 1.5, 0.025, 0.5, 0.062, 0.028, 7);
      block(cream, s * 3.69, 2.88, -3.18, 0.62, 5.76, 0.62, 2);
      block(gold, s * 3.69, 0.189, -3.18, 0.83, 0.37, 0.83, 2);
      shade(s * 2.8, -1, 0.86, 0.62);
    }
    block(green, 0, 2.6, -3.88, 9, 5.2, 0.33);
    label(25, 0, 3.4, -3.68, 5.24, 1.36);
    for (const s of [-1, 1]) {
      flag(s * 2, 2.7, -1);
      block(steel, s * 2, 1, -1, 0.04, 2, 0.04, 2);
      simplePerson(s * 2.8, -1, 3);
    }
    const entry = ease(t / 2);
    rider(
      g.player.look,
      -1.68 * (1 - entry),
      0,
      -0.6 * (1 - entry),
      Math.PI * (0.55 + 0.45 * entry),
      t * 7,
      t < 2 ? "walk" : "wave",
    );
    block(0x214837, 0.32, 1.442, 0.64, 0.42, 0.081, 0.31, 5);
    block(cream, 0.32, 1.484, 0.64, 0.39, 0.011, 0.3);
    for (const side of [-1, 1]) {
      block(steel, side * 0.35, 1.51, 0.846, 0.023, 0.351, 0.024, 2, -0.4);
      block(ink, side * 0.35, 1.69, 0.769, 0.069, 0.074, 0.172, 1);
    }
    block(0x653a2c, 0, 0.71, 0.65, 1.17, 1.42, 0.66);
    block(gold, 0, 1.36, 0.66, 1.37, 0.09, 0.82);
    block(gold, 0, 1, 1, 0.46, 0.46, 0.46, 4);
  }
  return {
    draw(g: Round, quality: number) {
      q = quality;
      time = g.clock + g.stage * (g.phase === "play" ? 0 : 1);
      fog.far = q === 0 ? 67 : 104;
      kit.begin(q);
      placed.clear();
      if (g.phase === "vote") votes(g);
      else if (g.phase === "convoy") convoy(g);
      else if (g.phase === "oath") oath(g);
      else if (g.race) race(g);
      else district(g);
      for (let i = 0; i < words.length; i++) if (!placed.has(i)) tags.set(i);
      for (const b of meshes) {
        b.visible = b.count > 0;
        if (!b.count) continue;
        for (const buf of [b.instanceMatrix, b.instanceColor!]) {
          buf.clearUpdateRanges();
          buf.addUpdateRange(0, b.count * buf.itemSize);
          buf.needsUpdate = true;
        }
      }
      const cinematic = ["oath", "vote"].includes(g.phase);
      const travelling = g.phase === "convoy";
      kit.end(
        cinematic || travelling ? 0 : g.player.x,
        cinematic
          ? 0
          : travelling
            ? -470 - g.stage * 12
            : -g.player.z - (g.race ? 3 : 1.5),
        time,
        cam.rotation.y,
      );
      engine.render(scene, cam);
    },
    dispose() {
      kit.dispose();
      tags.dispose();
      engine.dispose();
    },
  };
}
