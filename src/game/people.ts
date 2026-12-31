import * as T from "three";
import { crew, Look } from "./crew";
type Draw = (
  c: T.ColorRepresentation,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r: number,
  type: number,
  parent: T.Matrix4,
) => void;
// Coordinates are in the player's local frame. Pivot the face towards the target.
export function person(
  draw: Draw,
  id: number,
  x: number,
  time: number,
  recoil: number,
  portrait = false,
  custom?: Look,
  pocket?: { x: number; y: number },
  mood: "ready" | "cheer" | "miss" = "ready",
  hand?: T.Vector3,
) {
  const style = custom?.style ?? id,
    build = custom?.build ?? id;
  const { shirt, skin } = custom ?? crew[id];
  const black = 0x161516,
    denim = custom?.shorts ?? 0x273441,
    sole = custom?.shoes ?? 0xd8d0ba;
  const cheer = mood === "cheer",
    miss = mood === "miss";
  const hop = cheer ? 0.17 * Math.abs(Math.sin(time * 7)) : 0;
  const width = [0.51, 0.432, 0.471, 0.461, 0.55, 0.46][build],
    height = [2.06, 1.94, 2.18, 1.86, 2.15, 2.04][build];
  const phase = Math.sin(time * 2.65);
  const upper = 0.192 * height,
    lower = 0.185 * height;
  const holding = pocket && !cheer && !miss && !portrait ? pocket : null;
  const armLength = upper + lower;
  const natural = height * 0.807 + phase * 0.009;
  const handY = holding ? holding.y + 0.115 : 1.12;
  // Reach by dropping the hips and rolling the shoulder forward. Keep the
  // hand within the reach sphere even on the lowest slingshot positions.
  const lean = miss
    ? 0.16
    : holding
      ? Math.min(0.34, Math.max(0.03, holding.x * 0.45))
      : 0.09 * recoil;
  const forward = holding ? holding.x - lean - width * 0.33 : 0;
  const reachY = Math.sqrt(
    Math.max(0.01, (armLength - 0.035) ** 2 - forward ** 2),
  );
  const crouch = holding
    ? Math.max(0, natural - handY - reachY)
    : miss
      ? 0.13
      : 0;
  const hip = height * 0.49 - crouch * 0.68;
  const shoulder = natural - crouch;
  const base = new T.Matrix4().makeTranslation(x, hop, 0);
  const face = new T.Matrix4().makeRotationY(portrait ? 0.15 : 1.05);
  face.multiply(
    new T.Matrix4().makeRotationX(
      miss ? 0.52 : cheer ? -0.21 : pocket ? -0.09 : phase * 0.034,
    ),
  );
  face.scale(
    new T.Vector3(
      [1, 1.14, 0.95, 1.05, 1.1][custom?.face ?? 0],
      [1, 0.96, 1.1, 0.91, 1][custom?.face ?? 0],
      1,
    ),
  );
  face.scale(new T.Vector3().setScalar(height / 2.31));
  face.setPosition(x + lean + 0.025, shoulder + 0.252 + hop, 0);
  function shape(
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
    type = 1,
    m = base,
  ) {
    draw(c, x, y, z, w, h, d, r, type, m);
  }
  function bone(
    c: T.ColorRepresentation,
    x: number,
    y: number,
    u: number,
    v: number,
    z: number,
    w: number,
  ) {
    shape(
      c,
      (x + u) * 0.5,
      (y + v) * 0.5,
      z,
      w,
      Math.hypot(u - x, v - y) + w * 0.61,
      w * 1.04,
      Math.atan2(x - u, v - y),
      7,
    );
  }
  for (const side of [-1, 1]) {
    const foot = side * (portrait ? 0.17 : 0.264),
      knee =
        foot * 0.68 +
        (portrait ? side * 0.03 : 0.085) +
        lean * 0.14 +
        crouch * 0.45,
      z = side * 0.075;
    const kneeY = 0.55 - crouch * 0.28;
    bone(denim, side * 0.098, hip, knee, kneeY, z, 0.217);
    bone(denim, knee, kneeY, foot, 0.146, z, 0.158);
    shape(denim, knee, kneeY, z, 0.168, 0.196, 0.175);
    shape(
      custom?.shoes ?? black,
      foot + 0.05,
      0.091,
      z,
      0.31,
      0.166,
      0.153,
      -0.13,
    );
    shape(sole, foot + 0.05, 0.026, z, 0.33, 0.055, 0.162);
    shape(sole, foot + 0.08, 0.126, z + 0.069, 0.109, 0.025, 0.02, -0.28);
  }
  shape(denim, 0, hip - 0.04, 0, width * 0.78, 0.246, 0.304);
  shape(
    shirt,
    lean * 0.5,
    (shoulder + hip) * 0.5,
    0,
    width,
    shoulder - hip + 0.158,
    0.342,
    -Math.atan2(lean, shoulder - hip),
    6,
  );
  shape(black, 0, hip - 0.064, 0, width * 0.76, 0.06, 0.32, 0, 2);
  shape(skin, lean, shoulder + 0.106, 0, 0.158, 0.27, 0.174, 0, 2);
  shape(sole, lean, shoulder + 0.058, 0, 0.224, 0.035, 0.223, 0, 2);
  // Solve each elbow in its own plane. The near arm draws the pouch,
  // the opposite hand stays relaxed just in front of the thigh.
  for (const side of [-1, 1]) {
    const active = side === 1 && !portrait && !miss && !cheer;
    const sx = lean + side * width * 0.33,
      sy = shoulder - 0.012;
    const z = side * (portrait ? 0.015 : 0.146);
    const tx =
      hand && side === 1
        ? 0.68
        : cheer
          ? side * 0.56
          : active
            ? (holding?.x ?? 0.54 + 0.32 * recoil)
            : portrait
              ? side * width * 0.63
              : sx + 0.058 + phase * 0.015;
    const ty =
      hand && side === 1
        ? sy - 0.32
        : cheer
          ? sy + 0.56 + 0.056 * Math.sin(time * 9)
          : active
            ? holding
              ? handY
              : 1.09 + 0.27 * recoil
            : sy - armLength * (portrait ? 0.968 : 0.935);
    const dx = tx - sx,
      dy = ty - sy;
    const length = Math.max(0.001, Math.hypot(dx, dy)),
      ux = dx / length,
      uy = dy / length;
    const d = T.MathUtils.clamp(
      length,
      Math.abs(upper - lower) + 0.001,
      armLength - 0.006,
    );
    const along = (upper * upper - lower * lower + d * d) / (2 * d);
    const arc = Math.sqrt(Math.max(0, upper * upper - along * along));
    const bend = hand && side === 1 ? 1 : cheer ? -side : portrait ? -side : 1;
    const ex = sx + ux * along + bend * uy * arc,
      ey = sy + uy * along - bend * ux * arc;
    const wx = sx + d * ux,
      wy = sy + d * uy;
    const turn = Math.atan2(ex - wx, wy - ey);
    shape(shirt, sx, sy, z, 0.193, 0.192, 0.186);
    bone(skin, ex, ey, sx, sy, z, 0.14);
    bone(shirt, sx + (ex - sx) * 0.54, sy + (ey - sy) * 0.54, sx, sy, z, 0.189);
    shape(skin, ex, ey, z, 0.126, 0.128, 0.126);
    bone(skin, wx, wy, ex, ey, z, 0.115);
    shape(
      black,
      wx + (ex - wx) * 0.14,
      wy + (ey - wy) * 0.14,
      z,
      0.104,
      0.047,
      0.11,
      turn,
      2,
    );
    const px = wx + (wx - ex) * 0.095,
      py = wy + (wy - ey) * 0.095;
    if (hand && side === 1) hand.set(x + px, py + hop, z);
    shape(skin, px, py, z, 0.097, 0.145, 0.094, turn);
    shape(
      skin,
      px + 0.04,
      py + 0.015,
      z + 0.024,
      0.046,
      0.075,
      0.05,
      turn - 0.33,
    );
  }
  drawHead(draw, face, style, skin, shirt, time, custom);
  const trim = custom?.trim ?? 0xffcd30;
  if (custom?.accessory === 2 || custom?.accessory === 4) {
    for (const k of [-1, 1])
      shape(
        trim,
        lean + k * 0.058,
        shoulder - 0.031,
        0.171,
        0.02,
        0.21,
        0.025,
        k * 0.52,
      );
    shape(trim, lean, shoulder - 0.139, 0.178, 0.073, 0.073, 0.022);
  }
  if (custom?.trim)
    shape(
      trim,
      lean * 0.66,
      shoulder - 0.19,
      0.17,
      width * 0.7,
      0.053,
      0.023,
      0.18,
      0,
    );
}

// The slingshot, running and campaign rigs all use the same head, scaled
// and oriented by the parent bone supplied by each animation.
export function drawHead(
  draw: Draw,
  face: T.Matrix4,
  style: number,
  skin: string,
  shirt: string,
  time: number,
  custom?: Look,
) {
  const black = 0x161516;
  const shape = draw;
  shape(skin, 0, 0, 0, 0.236, 0.309, 0.266, 0, 8, face);
  const hair = custom?.hair ?? black;
  shape(hair, 0, 0.081, -0.021, 0.251, 0.185, 0.275, 0, 1, face);
  for (const side of [-1, 1]) {
    shape(skin, side * 0.116, -0.014, 0, 0.042, 0.084, 0.049, 0, 1, face);
    shape(
      black,
      side * 0.049,
      0.004,
      0.122,
      0.044,
      Math.sin(time * 2.13) > 0.99 ? 0.003 : 0.015,
      0.012,
      0,
      1,
      face,
    );
    shape(
      black,
      side * 0.05,
      0.029,
      0.118,
      0.063,
      0.01,
      0.012,
      side * 0.11,
      1,
      face,
    );
    if (style === 1)
      shape(
        0xb89651,
        side * 0.12,
        -0.067,
        0.002,
        0.026,
        0.051,
        0.027,
        0,
        1,
        face,
      );
  }
  shape(skin, 0, -0.026, 0.135, 0.041, 0.071, 0.044, 0, 1, face);
  shape(0x42231e, 0, -0.078, 0.126, 0.078, 0.014, 0.017, 0, 1, face);
  if (style === 0)
    shape(black, 0, -0.107, 0.045, 0.172, 0.103, 0.183, 0, 1, face);
  if (style === 1)
    shape(hair, 0, 0.094, -0.147, 0.19, 0.193, 0.192, 0, 1, face);
  if (style === 2) {
    shape(shirt, 0, 0.103, 0, 0.276, 0.174, 0.299, 0, 1, face);
    shape(black, 0, 0.065, 0.149, 0.268, 0.029, 0.202, -0.026, 1, face);
  }

  const trim = custom?.trim ?? 0xffcd30;
  if (style === 3) shape(hair, 0, 0.147, -0.03, 0.343, 0.296, 0.33, 0, 1, face);
  if (style === 4)
    for (let k = -2; k <= 2; k++)
      shape(
        hair,
        k * 0.052,
        0.156,
        -0.02,
        0.055,
        0.17,
        0.235,
        k * 0.1,
        1,
        face,
      );
  if (style === 5) shape(trim, 0, 0.079, 0, 0.269, 0.058, 0.294, 0, 2, face);
  if (custom?.face === 3 || custom?.accessory === 1) {
    for (const k of [-1, 1])
      shape(black, k * 0.06, 0.004, 0.126, 0.111, 0.068, 0.04, 0, 1, face);
    shape(trim, 0, 0.01, 0.14, 0.055, 0.013, 0.02, 0, 0, face);
  }
  if (custom?.face === 4)
    shape(hair, 0, -0.057, 0.127, 0.115, 0.027, 0.02, 0, 1, face);
  if (custom?.accessory === 3 || custom?.accessory === 4)
    for (const k of [-1, 1])
      shape(trim, k * 0.126, -0.056, 0.024, 0.048, 0.073, 0.042, 0, 1, face);
}
