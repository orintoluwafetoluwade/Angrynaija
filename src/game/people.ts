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
) {
  const strong = (custom?.build ?? id) === 0,
    style = custom?.style ?? id,
    buns = style === 1,
    cap = style === 2;
  const { skin, shirt } = custom ?? crew[id],
    hair = 0x201629,
    white = 0xfff6df,
    accent = strong ? 0xffbc16 : buns ? 0x39ffdf : 0xffdd44;
  const breathe = Math.sin(time * 3) * 0.016;
  const torso = strong ? 0.86 : buns ? 0.55 : 0.64;
  const headY =
    (strong ? 1.72 : (custom?.build ?? id) === 1 ? 1.65 : 1.86) +
    breathe -
    0.045 * recoil;
  const jump = portrait ? recoil * 0.21 : 0;
  const base = new T.Matrix4().makeTranslation(x, jump, 0);
  const face = new T.Matrix4().makeRotationY(portrait ? 0.12 : 0.39);
  face.setPosition(x - 0.085 * recoil, headY + jump, 0);
  function o(
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
    m = base,
  ) {
    draw(c, x, y, z, w, h, d, r, 1, m);
  }
  function f(
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    o(c, x, y, z, w, h, d, r, face);
  }
  function limb(
    c: T.ColorRepresentation,
    x: number,
    y: number,
    u: number,
    v: number,
    z: number,
    w: number,
  ) {
    o(
      c,
      (x + u) / 2,
      (y + v) / 2,
      z,
      w,
      Math.hypot(u - x, v - y) + w * 0.68,
      w,
      Math.atan2(x - u, v - y),
    );
  }
  const shoulder = headY - 0.55;
  for (const a of [-1, 1]) {
    const foot = a * (strong ? 0.32 : 0.25);
    limb(hair, a * 0.12, 0.75, foot, 0.18, 0, strong ? 0.27 : 0.21);
    o(white, foot, 0.19, 0, 0.2, 0.14, 0.23);
    o(shirt, foot + 0.04, 0.105, 0, 0.42, 0.21, 0.39);
    o(white, foot + 0.05, 0.043, 0, 0.44, 0.087, 0.4);
  }
  o(hair, 0, 0.67, 0, torso * 0.91, 0.34, 0.49);
  o(shirt, 0, (shoulder + 0.67) / 2, 0, torso, 0.73, 0.53);
  o(shirt, 0, shoulder - 0.025, 0, torso * 1.14, 0.37, 0.5);
  o(white, 0, shoulder - 0.16, 0.255, 0.22, 0.22, 0.04);
  o(accent, 0, shoulder - 0.16, 0.275, 0.143, 0.143, 0.04);
  o(skin, 0, headY - 0.4, 0, 0.3, 0.33, 0.31);
  o(accent, 0, headY - 0.48, 0, 0.48, 0.097, 0.43);
  for (const a of [-1, 1]) {
    const sx = a * torso * 0.45,
      sy = shoulder - 0.035;
    const tx = portrait ? sx * 1.16 : a === 1 ? 0.78 + recoil * 0.16 : 0.19,
      ty = portrait ? 0.64 : a === 1 ? 1.08 + recoil * 0.16 : 0.76;
    const ex = portrait ? sx * 1.37 : a === 1 ? 0.54 : -0.35,
      ey = portrait ? 0.9 : a === 1 ? 0.91 + recoil * 0.15 : 0.78;
    const z = a === 1 ? 0.14 : 0.24;
    o(
      strong ? skin : shirt,
      sx,
      sy,
      z,
      strong ? 0.33 : 0.25,
      strong ? 0.37 : 0.26,
      0.28,
    );
    limb(skin, sx, sy, ex, ey, z, strong ? 0.263 : 0.16);
    limb(skin, ex, ey, tx, ty, z + 0.025, strong ? 0.213 : 0.146);
    o(
      accent,
      tx + (ex - tx) * 0.29,
      ty + (ey - ty) * 0.29,
      z + 0.036,
      0.155,
      0.178,
      0.19,
    );
    o(skin, tx, ty, z + 0.055, 0.195, 0.2, 0.22);
  }
  // Head, ears, hair and facial features
  f(hair, 0, 0.084, -0.068, 0.916, 0.95, 0.82);
  f(skin, 0, 0, 0, 0.9, 0.92, 0.84);
  f(skin, 0, -0.154, 0.069, 0.791, 0.58, 0.73);
  for (const a of [-1, 1]) {
    f(skin, a * 0.432, -0.06, 0, 0.165, 0.225, 0.125);
    if (buns) f(accent, a * 0.45, -0.178, 0.044, 0.068, 0.107, 0.059);
    f(white, a * 0.166, -0.055, 0.392, 0.185, 0.193, 0.08);
    f(hair, a * 0.166 + 0.017, -0.048, 0.428, 0.118, 0.157, 0.041);
    f(white, a * 0.166 + 0.037, -0.01, 0.451, 0.033, 0.042, 0.019);
    f(
      hair,
      a * 0.179,
      0.083,
      0.401,
      0.225,
      strong ? 0.071 : 0.048,
      0.047,
      a * (strong ? 0.28 : 0.12),
    );
  }
  f(skin, 0.007, -0.14, 0.43, 0.111, 0.089, 0.091);
  if (style === 0) {
    f(hair, 0, -0.345, 0.158, 0.631, 0.267, 0.55);
    for (const a of [-1, 1])
      f(hair, a * 0.299, -0.248, 0.203, 0.116, 0.294, 0.229, -a * 0.49);
  }
  f(hair, 0, -0.259, 0.408, 0.239, 0.101, 0.035, 0.025);
  f(white, 0, -0.239, 0.43, 0.183, 0.044, 0.02, 0.025);
  if (buns) {
    for (const a of [-1, 1]) {
      f(hair, a * 0.246, 0.31, 0.117, 0.54, 0.377, 0.545, -a * 0.55);
      f(accent, a * 0.361, 0.385, 0.01, 0.317, 0.218, 0.32, -a * 0.55);
      f(hair, a * 0.474, 0.491, -0.008, 0.45, 0.45, 0.45);
    }
  } else if (cap) {
    f(shirt, 0, 0.315, 0, 1.01, 0.547, 0.96);
    f(accent, 0.071, 0.188, 0.305, 1.074, 0.086, 0.84, -0.041);
    f(white, 0, 0.349, 0.462, 0.177, 0.169, 0.063);
    for (const a of [-1, 1])
      f(accent, a * 0.455, -0.077, 0.016, 0.182, 0.305, 0.28);
  } else {
    for (let j = -3; j <= 3; j++)
      f(hair, j * 0.108, 0.396 - 0.011 * j * j, 0.115, 0.263, 0.277, 0.55);
    f(accent, 0, 0.207, 0.018, 0.939, 0.136, 0.86);
    f(white, 0, 0.211, 0.445, 0.134, 0.085, 0.04);
  }
}
