import { profiles } from "../game/coachwork";
import type { ColorRepresentation } from "three";

type Draw = (
  color: ColorRepresentation,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  k?: number,
  rx?: number,
  ry?: number,
  rz?: number,
) => void;
const dark = 0x121824,
  chrome = 0xcad6dc,
  trim = 0x34424c,
  led = 0xeaffff;

// The front pair pivots about the kingpin, including the rim and spokes.
// Spin follows signed distance so reversing also reverses the wheels.
export function wheels(
  draw: Draw,
  kind: number,
  roll: number,
  lock: number,
  close: boolean,
) {
  const bus = kind === 3;
  const r = [0.359, 0.401, 0.35, 0.414][kind],
    track = bus ? 1.18 : 0.91;
  for (const axle of [-1, 1]) {
    const turn = axle < 0 ? lock : 0,
      dx = Math.cos(turn),
      dz = -Math.sin(turn);
    for (const s of [-1, 1]) {
      const x = s * track,
        z = axle * (bus ? 1.778 : 1.32);
      const disk = (c: number, size: number, depth: number, offset: number) =>
        draw(
          c,
          x + s * dx * offset,
          r,
          z + s * dz * offset,
          size,
          depth,
          size,
          27,
          0,
          turn,
          Math.PI / 2,
        );
      // shadow inside wheel arch
      draw(
        0x141820,
        s * (track + 0.062),
        r,
        z,
        2 * r + 0.09,
        0.038,
        2 * r + 0.09,
        27,
        0,
        0,
        Math.PI / 2,
      );
      draw(0x181a22, x, r, z, 2 * r, 2 * r, 0.28, 26, 0, turn + Math.PI / 2);
      disk(0x1b2027, r * 1.86, 0.235, 0);
      disk(chrome, r * 1.39, 0.018, 0.12);
      if (!close) continue;
      disk(trim, r * 1.235, 0.02, 0.126);
      disk(0x69737c, r * 0.92, 0.022, 0.13);
      for (let j = 0; j < 5; j++) {
        draw(
          kind === 2 ? 0xe6bf83 : chrome,
          x + s * 0.15 * dx,
          r,
          z + s * 0.15 * dz,
          0.028,
          r * 1.25,
          0.038,
          0,
          (j * Math.PI) / 5 - roll / r,
          turn,
        );
      }
      disk(dark, 0.112, 0.036, 0.15);
      disk(chrome, 0.064, 0.017, 0.174);
    }
  }
}

export function motor(
  draw: Draw,
  kind: number,
  paint: ColorRepresentation,
  roll: number,
  lock: number,
  brake: boolean,
  close: boolean,
) {
  const [belt, roof, front, a, c, rear] = profiles[kind],
    suv = kind === 1,
    sport = kind === 2;
  const profile = 17 + 3 * kind,
    tail = brake ? 0xff4526 : 0xb60924;
  for (let j = 0; j < 3; j++)
    draw(j === 1 ? 0xb3cfdf : paint, 0, 0, 0, 1, 1, 1, profile + j);
  wheels(draw, kind, roll, lock, close);
  const chin = suv ? 0.395 : sport ? 0.212 : 0.27;
  draw(dark, 0, chin, -2.12, 1.71, 0.115, 0.146, 5);
  draw(trim, 0, chin + 0.02, 2.124, 1.75, 0.13, 0.134, 5);
  draw(chrome, 0, belt - 0.375, -2.191, suv ? 1.16 : 0.994, 0.34, 0.059, 5);
  draw(dark, 0, belt - 0.375, -2.212, suv ? 1.103 : 0.946, 0.296, 0.049, 5);
  draw(trim, 0, belt - 0.232, 2.196, 1.535, 0.105, 0.036, 5);
  draw(dark, 0, belt - 0.459, 2.187, 0.604, 0.196, 0.045, 5);
  draw(0xfffbec, 0, belt - 0.451, 2.217, 0.522, 0.134, 0.017);
  for (const s of [-1, 1]) {
    draw(
      dark,
      s * 0.68,
      belt - 0.299,
      -2.161,
      0.451,
      0.175,
      0.078,
      5,
      0,
      -s * 0.24,
    );
    draw(
      led,
      s * 0.68,
      belt - 0.263,
      -2.208,
      0.405,
      0.048,
      0.027,
      3,
      0,
      -s * 0.24,
    );
    draw(0xffaa35, s * 0.88, belt - 0.277, -2.112, 0.042, 0.085, 0.102, 3);
    draw(
      tail,
      s * 0.651,
      belt - 0.21,
      2.188,
      0.465,
      0.106,
      0.064,
      3,
      0,
      s * 0.19,
    );
    draw(
      tail,
      s * 0.913,
      belt - 0.21,
      2.028,
      0.051,
      0.1,
      0.253,
      3,
      0,
      -s * 0.27,
    );
    draw(trim, s * 0.959, chin + 0.01, 0, 0.057, 0.092, 1.93, 5);
    draw(
      chrome,
      s * 0.907,
      belt - 0.002,
      0.143,
      0.032,
      0.038,
      rear - front - 0.22,
    );
    draw(
      dark,
      s * 0.864,
      (roof + belt) / 2 - 0.028,
      0.187,
      0.071,
      roof - belt - 0.037,
      0.122,
      0,
      0,
      0,
      s * 0.158,
    );
    for (const [top, bottom] of [
      [a, front + 0.1],
      [c, rear - 0.085],
    ]) {
      const y = roof - belt - 0.059,
        d = top - bottom;
      draw(
        paint,
        s * 0.841,
        belt + y * 0.5,
        (bottom + top) / 2,
        0.096,
        Math.hypot(d, y),
        0.104,
        5,
        Math.atan2(d, y),
        0,
        s * 0.13,
      );
    }
    draw(dark, s * 0.963, belt + 0.064, front + 0.329, 0.246, 0.056, 0.123, 5);
    draw(paint, s * 1.078, belt + 0.128, front + 0.329, 0.226, 0.128, 0.175, 5);
    draw(
      0x96b7c1,
      s * 1.078,
      belt + 0.127,
      front + 0.416,
      0.191,
      0.087,
      0.021,
      5,
    );
    if (suv) draw(trim, s * 0.664, roof + 0.058, 0.33, 0.07, 0.086, 2.06, 5);
    if (sport) draw(dark, s * 0.555, belt + 0.128, 1.922, 0.059, 0.27, 0.13);
    if (!close) continue;
    for (const door of sport ? [0.32] : [0.039, 1.016]) {
      draw(
        chrome,
        s * (door > 0.6 ? 0.989 : 0.961),
        belt - 0.148,
        door,
        0.044,
        0.041,
        0.213,
        5,
      );
      draw(trim, s * 0.966, belt - 0.389, door + 0.165, 0.013, 0.554, 0.01);
    }
    draw(chrome, s * 0.62, chin + 0.019, 2.208, 0.218, 0.098, 0.108, 5);
    draw(dark, s * 0.62, chin + 0.019, 2.262, 0.18, 0.074, 0.016);
    draw(dark, s * 0.692, chin + 0.103, -2.163, 0.264, 0.149, 0.078, 5);
    draw(led, s * 0.716, chin + 0.104, -2.207, 0.173, 0.034, 0.023, 3);
    draw(led, s * 0.551, belt - 0.31, -2.235, 0.072, 0.088, 0.022, 3);
    draw(0xf83e29, s * 0.78, chin + 0.141, 2.165, 0.155, 0.032, 0.034, 3);
  }
  if (sport) draw(paint, 0, belt + 0.257, 1.91, 1.941, 0.071, 0.224, 5);
  if (brake)
    draw(0xff3a18, 0, belt + 0.132, rear - 0.091, 0.61, 0.038, 0.043, 3);
  if (close) {
    if (suv)
      for (let j = -5; j <= 5; j++)
        draw(chrome, j * 0.093, belt - 0.375, -2.241, 0.024, 0.28, 0.018);
    else
      for (let j = -2; j <= 2; j++)
        draw(
          0x8297a7,
          0,
          belt - 0.375 + j * 0.054,
          -2.241,
          0.918,
          0.018,
          0.016,
        );
    draw(chrome, 0, belt - 0.377, -2.265, 0.118, 0.113, 0.041, 5, 0, 0, 0.785);
    draw(chrome, 0, belt - 0.214, 2.222, 0.107, 0.092, 0.038, 5, 0, 0, 0.785);
    for (let j = -3; j <= 3; j++)
      draw(
        0x14483e,
        0.051 * j,
        belt - 0.453,
        2.23,
        j % 3 ? 0.025 : 0.011,
        0.063,
        0.01,
      );
  }
}
