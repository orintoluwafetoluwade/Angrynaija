import type { ColorRepresentation } from "three";
export type Paint = (
  c: ColorRepresentation,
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
export const ease = (n: number) => {
  const u = Math.max(0, Math.min(1, n));
  return u * u * (3 - 2 * u);
};
const yellow = 0xe8a72b,
  iron = 0x5a646a,
  dark = 0x20282e,
  steel = 0xb2babe,
  white = 0xefece2,
  soil = 0x99623f;
export function drill(b: Paint, p: number) {
  // The mast lines up with the hole after the carrier has rolled onto site.
  const inPlace = ease(p / 0.26),
    retreat = ease((p - 0.81) / 0.19);
  const x = (inPlace - retreat - 1) * 8.8;
  const down = ease((p - 0.24) / 0.4) - ease((p - 0.66) / 0.15);
  const foot = ease((p - 0.19) / 0.1) - ease((p - 0.79) / 0.1);
  b(yellow, x - 1.94, 0.93, 0, 4.52, 0.42, 2.08, 5);
  b(iron, x - 1.94, 1.18, 0, 4.46, 0.104, 2.09, 12);
  b(yellow, x - 2.52, 1.65, 0, 2.66, 0.97, 1.93, 5);
  b(dark, x - 1.36, 2.27, -0.61, 0.123, 1.6, 0.123, 2);
  b(steel, x - 1.36, 2.57, -0.61, 0.16, 0.265, 0.16, 2);
  for (const s of [-1, 1]) {
    for (const t of [-3.31, -1.04]) {
      b(dark, x + t, 0.504, s * 0.956, 1.01, 0.43, 1.01, 2, 0, 0, Math.PI / 2);
      b(
        yellow,
        x + t,
        0.504,
        s * 1.167,
        0.591,
        0.083,
        0.591,
        2,
        0,
        0,
        Math.PI / 2,
      );
      b(iron, x + t, 0.504, s * 1.224, 0.447, 0.042, 0.113, 5, 0, 0, x * 2);
    }
    b(
      iron,
      x - 0.58,
      0.78,
      s * (1.03 + foot * 0.33),
      0.132,
      1.19 + foot * 0.25,
      0.132,
      2,
    );
    b(
      dark,
      x - 0.58,
      0.26 - foot * 0.19,
      s * (1.03 + foot * 0.33),
      0.44,
      0.127,
      0.44,
      2,
    );
    for (let j = 0; j < 7; j++)
      b(dark, x - 3.48 + j * 0.194, 1.68, s * 0.972, 0.1, 0.572, 0.056);
    b(yellow, x + s * 0.276, 2.74, -0.36, 0.127, 5.18, 0.156, 12);
    b(iron, x - 1.38, 2.74, s * 0.39, 0.104, 4.01, 0.106, 2, 0, 0, -0.57);
  }
  for (let j = 0; j < 13; j++)
    b(iron, x, 1.37 + j * 0.31, -0.4, 0.59, 0.087, 0.1);
  b(yellow, x, 5.15, -0.16, 0.82, 0.33, 0.58, 5);
  const head = 4.54 - down * 2.96;
  b(iron, x, head + 0.1, -0.112, 0.665, 0.696, 0.5, 5);
  b(yellow, x, head - 0.18, 0, 0.515, 0.434, 0.52, 2);
  b(dark, x, head - 1.98, 0, 0.2, 3.6, 0.2, 2);
  for (let i = 0; i < 35; i++) {
    const a = p * 91 + i * 0.64;
    b(
      steel,
      x + 0.133 * Math.cos(a),
      head - 0.36 - 0.099 * i,
      0.133 * Math.sin(a),
      0.308,
      0.064,
      0.18,
      5,
      0.37,
      -a,
    );
  }
  if (p > 0.28) {
    const spread = ease((p - 0.28) / 0.36);
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4,
        r = 0.33 + 0.13 * (i % 4);
      b(
        soil,
        Math.cos(a) * r,
        0.056,
        Math.sin(a) * r,
        0.32,
        0.04 + spread * 0.314,
        0.38,
        1,
      );
      if (p > 0.336 && p < 0.742) {
        const t = (p * 15 + i * 0.317) % 1;
        b(
          i % 2 ? soil : 0xcd9463,
          Math.cos(a) * t,
          1.74 * t * (1 - t),
          Math.sin(a) * t,
          0.093,
          0.073,
          0.084,
          5,
          0,
          a,
          a,
        );
      }
    }
  }
}
export function waterPoint(b: Paint, t: number) {
  b(0x94918a, 0, 0.073, 0, 2.71, 0.146, 2.36, 10);
  b(0x227582, 0, 0.93, 0, 0.329, 1.6, 0.329, 2);
  b(steel, 0, 1.6, 0, 0.65, 0.278, 0.39, 5);
  b(
    iron,
    0.61,
    1.31,
    0,
    0.146,
    1.68,
    0.148,
    2,
    0,
    0,
    -0.91 + 0.12 * Math.sin(t * 4),
  );
  b(0x167883, -0.384, 1.27, 0, 0.82, 0.15, 0.148, 5);
  b(iron, -0.75, 1.18, 0, 0.164, 0.312, 0.17, 2);
  b(0x65c5ec, -0.75, 0.759, 0, 0.073, 0.624, 0.066, 2);
  b(0x0c689e, -0.75, 0.438, 0, 0.565, 0.566, 0.565, 2);
  b(0x8cdbed, -0.75, 0.726, 0, 0.51, 0.025, 0.51, 2);
  for (let j = 0; j < 10; j++)
    b(
      0xbcf9ff,
      -0.75 + 0.105 * Math.sin(j),
      0.74 + 0.133 * Math.abs(Math.sin(j * 1.84 + t * 12)),
      0.117 * Math.cos(j),
      0.037,
      0.047,
      0.037,
      1,
    );
}
export function school(b: Paint, p: number) {
  const fresh = 0xeec68a,
    old = 0xb69976;
  b(old, 0, 1.275, 0, 6.08, 2.55, 2.84, 10);
  const amount = ease(p * 1.22);
  if (amount > 0)
    b(
      fresh,
      -3.04 + amount * 3.04,
      1.275,
      1.424,
      6.08 * amount,
      2.544,
      0.052,
      10,
    );
  b(0x39251c, 0, 1.04, 1.46, 1.09, 2.084, 0.09, 11);
  b(yellow, 0.32, 1, 1.55, 0.086, 0.092, 0.09, 1);
  for (const s of [-1, 1]) {
    b(
      p > 0.63 ? 0x227668 : 0x925333,
      0,
      2.89,
      s * 0.854,
      6.77,
      0.146,
      1.9,
      12,
      s * 0.35,
    );
    for (let f = 0; f < 18; f++)
      b(
        p > 0.63 ? 0x327969 : 0x995633,
        -3.2 + f * 0.37,
        2.977,
        s * 0.854,
        0.053,
        0.045,
        1.88,
        0,
        s * 0.35,
      );
    for (const i of [1.13, 2.218]) {
      b(white, s * i, 1.457, 1.48, 0.965, 1.24, 0.088);
      b(0x304b55, s * i, 1.457, 1.55, 0.854, 1.127, 0.081, 14);
      for (let j = 0; j < 4; j++)
        b(iron, s * i, 1.05 + j * 0.265, 1.62, 0.887, 0.045, 0.04);
      b(white, s * i, 1.46, 1.63, 0.044, 1.17, 0.044);
    }
  }
  if (p > 0 && p < 1) {
    for (const x of [-3.24, -0.71, 0.71, 3.24]) {
      for (const z of [1.72, 2.494])
        b(iron, x, 1.736, z, 0.071, 3.472, 0.069, 2);
      for (const y of [0.28, 1.64, 3.22])
        b(steel, x, y, 2.116, 0.081, 0.072, 0.895);
    }
    for (const s of [-1, 1]) {
      b(0xcca17e, 1.991 * s, 1.679, 2.111, 2.624, 0.143, 0.9, 11);
      b(iron, 1.991 * s, 0.824, 2.484, 0.064, 2.9, 0.067, 2, 0, 0, s * 1.012);
      b(yellow, s * 2.34, 0.325, 2.83, 0.485, 0.649, 0.485, 2);
      b(white, s * 2.34, 0.656, 2.83, 0.445, 0.034, 0.445, 2);
    }
  }
}
export function drink(
  b: Paint,
  x: number,
  y: number,
  z: number,
  h: number,
  red = true,
) {
  const paint = red ? 0x8a1938 : 0x427890;
  b(paint, x, y, z, h, h, h, 13);
  b(
    red ? yellow : 0x2d7994,
    x,
    y + 0.453 * h,
    z,
    0.153 * h,
    0.094 * h,
    0.153 * h,
    2,
  );
  b(white, x, y + 0.391 * h, z, 0.149 * h, 0.022 * h, 0.149 * h, 2);
  b(
    red ? 0xcb2935 : 0x63acc2,
    x,
    y - 0.081 * h,
    z,
    0.304 * h,
    0.286 * h,
    0.304 * h,
    2,
  );
  for (const s of [-1, 1])
    b(
      white,
      x,
      y + h * (-0.082 + s * 0.122),
      z,
      0.306 * h,
      0.022 * h,
      0.306 * h,
      2,
    );
  for (let k = 0; k < 3; k++)
    b(
      paint,
      x,
      y + h * (-0.29 - 0.04 * k),
      z,
      0.31 * h,
      0.021 * h,
      0.31 * h,
      2,
    );
}

// Street furniture at the small service stops. Each job leaves a visible change.
export function station(b: Paint, k: number, done: boolean, t: number) {
  const teal = 0x007f6b,
    red = 0xc02d35,
    blue = 0x206db6;
  function table() {
    b(0xe2bb89, 0, 0.88, 0, 2.59, 0.141, 1.12, 11);
    for (const x of [-1, 1])
      for (const z of [-0.41, 0.41]) b(iron, x, 0.42, z, 0.095, 0.84, 0.095);
  }
  switch (k) {
    case 5:
    case 9:
    case 21:
      b(done ? 0x505766 : 0x362a29, 0, 0.009, 0, 3.5, 0.04, 1.75, 9);
      for (let i = -4; i <= 4; i++) {
        if (k === 5) b(iron, i * 0.37, 0.055, 0, 0.175, 0.072, 1.55, 12);
        if (!done && k !== 21)
          b(
            soil,
            Math.sin(i * 3) * 1.33,
            0.106,
            Math.sin(i * 4) * 0.57,
            0.55,
            0.364,
            0.42,
            1,
          );
        if (k === 21 && (done || i < 0))
          b(white, i * 0.412, 0.045, 0, 0.23, 0.04, 1.64);
      }
      if (!done)
        for (const s of [-1, 1]) {
          b(dark, s * 1.64, 0.06, 0.86, 0.58, 0.105, 0.58);
          for (let i = 0; i < 7; i++)
            b(
              i === 4 ? white : 0xef5620,
              1.64 * s,
              0.14 + i * 0.091,
              0.86,
              0.43 - i * 0.047,
              0.096,
              0.43 - i * 0.047,
              2,
            );
        }
      break;
    case 7:
      b(iron, 0, 1.55, 0, 0.146, 3.2, 0.146, 2);
      for (const s of [-1, 1]) {
        b(iron, s * 0.52, 2.94, 0, 1.32, 0.106, 0.114, 0, 0, 0, s * 0.36);
        b(steel, s * 1.14, 3.14, 0, 0.671, 0.221, 0.48, 5);
        b(done ? 0xffed8a : dark, s * 1.14, 3, 0, 0.57, 0.085, 0.384, 3);
      }
      break;
    case 8:
    case 22:
      for (let i = -1; i <= 1; i++) {
        b(0x9a522d, i, 0.27, 0, 0.695, 0.54, 0.695, 2);
        if (!done && i === 1) continue;
        b(soil, i, 1, 0, 0.105, 1.3, 0.105, 2);
        for (let j = 0; j < 6; j++)
          b(
            j % 2 ? 0x29713e : 0x629a41,
            i + Math.sin(j) * 0.3,
            1.28 + j * 0.14,
            Math.cos(j) * 0.3,
            0.816,
            0.445,
            0.664,
            1,
            0,
            0,
            j,
          );
      }
      break;
    case 12:
      for (let i = -1; i <= 1; i++) {
        b([teal, blue, yellow][i + 1], i, 0.62, 0, 0.797, 1.19, 0.823, 5);
        b(dark, i, 1.26, 0, 0.836, 0.149, 0.849, 5);
        if (!done) b(steel, i + 0.1, 1.42, 0.08, 0.26, 0.25, 0.26, 1);
        b(white, i, 0.833, 0.415, 0.426, 0.267, 0.027);
      }
      break;
    case 13:
      for (const side of [-1, 1]) {
        b(iron, side, 1.021, 0, 0.087, 2.11, 0.093);
        b(dark, side * 0.73, 0.386, 0, 1.17, 0.765, 0.745, 5);
      }
      if (done)
        for (let i = -3; i <= 3; i++)
          for (let j = -2; j <= 2; j++)
            b(
              0x1d426c,
              i * 0.417,
              2 + j * 0.178,
              j * 0.284,
              0.398,
              0.059,
              0.318,
              14,
              -0.56,
            );
      break;
    case 17:
      for (const s of [-1, 1])
        b(white, s * 1.81, 1.07, 0, 0.103, 2.14, 0.103, 2);
      b(white, 0, 2.101, 0, 3.75, 0.102, 0.097);
      if (done) {
        for (let i = -9; i <= 9; i++) b(white, i * 0.2, 1, 0, 0.019, 2, 0.019);
        for (let j = 0; j < 10; j++) b(white, 0, j * 0.2, 0, 3.6, 0.019, 0.019);
      }
      b(white, 0.74, 0.224, 0.75, 0.446, 0.446, 0.446, 1);
      b(dark, 0.74, 0.224, 0.95, 0.178, 0.178, 0.053, 1);
      break;
    case 16:
    case 20:
      for (const s of [-1, 1]) b(iron, s * 1.58, 1.32, 0, 0.097, 2.65, 0.082);
      b(done ? teal : 0x843a29, 0, 2.536, 0, 3.63, 0.223, 1.87, 12, 0.135);
      if (k === 20) {
        b(0xa98968, 0, 0.589, 0, 3.216, 0.14, 0.669, 11);
        for (const s of [-1, 1]) b(iron, s, 0.28, 0, 0.176, 0.56, 0.653);
        if (done) b(0x965643, 0, 0.944, -0.305, 3.07, 0.557, 0.129, 11);
      } else {
        table();
        if (done)
          for (let i = 0; i < 10; i++)
            b(
              i % 2 ? yellow : teal,
              Math.cos(i) * 1.03,
              1.103,
              Math.sin(i) * 0.334,
              0.314,
              0.32,
              0.32,
              1,
            );
      }
      break;
    default:
      table();
      if (k === 1) {
        for (let i = -1; i <= 1; i++)
          b(
            done ? white : 0x44905e,
            i * 0.517,
            1.07,
            0,
            0.395,
            0.216,
            0.209,
            5,
          );
      } else if (k === 18) {
        b(white, 0, 1.386, 0, 1.39, 0.86, 0.479, 5);
        for (const s of [0, 1])
          b(red, 0, 1.4, 0.25, s ? 0.176 : 0.594, s ? 0.594 : 0.176, 0.053);
        if (done) drink(b, 0.99, 1.316, 0, 0.726, false);
      } else if (k === 14) {
        for (let j = -1; j <= 1; j++)
          for (let i = 0; i < (done ? 6 : 3); i++)
            b(
              [red, teal, yellow, blue][(i + j + 4) % 4],
              j * 0.817,
              1.005 + i * 0.114,
              0,
              0.697,
              0.106,
              0.552,
              5,
              0,
              i * 0.055,
            );
      } else if (k === 19) {
        b(steel, 0, 1.293, -0.145, 1.794, 0.739, 0.188, 5);
        for (let i = -2; i <= 2; i++)
          b(done ? teal : dark, i * 0.328, 1.27, 0.014, 0.252, 0.402, 0.112, 5);
      } else if (k === 15) {
        for (let i = -3; i <= 3; i++)
          drink(b, i * 0.321, 1.332, 0, 0.773, false);
        if (done)
          for (let i = -3; i <= 3; i++)
            drink(b, i * 0.321, 1.267, 0.334, 0.647, false);
      } else {
        for (let i = -1; i <= 1; i++) {
          b(
            k === 23 ? blue : 0xb38546,
            i * 0.808,
            1.253,
            0,
            0.701,
            0.599,
            0.532,
            5,
          );
          b(white, i * 0.808, 1.253, 0.271, 0.1, 0.599, 0.032);
          if (done) b(teal, i * 0.808, 1.555, 0, 0.731, 0.096, 0.594);
        }
      }
  }
}
