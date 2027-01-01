import * as T from "three";

// Metres, front towards -Z. Each section describes depth, half beam, sill
// and crown. Rings give the belt line a hard crease and the hood a soft roll.
type Section = [number, number, number, number];
function shell(rows: Section[], windows = false) {
  const points: number[] = [],
    indices: number[] = [],
    colors: number[] = [];
  for (const [i, [z, w, y, top]] of rows.entries()) {
    const inset = windows ? 0.82 : 0.9,
      h = top - y;
    const ring = [
      [-0.78, 0, 0.45],
      [0.78, 0, 0.45],
      [0.94, 0.08, 0.48],
      [1, 0.27, 0.68],
      [1, 0.67, 0.93],
      [0.988, 0.78, 1.19],
      [inset, 0.955, 1.03],
      [0.52, 1, 1],
    ];
    // Mirror the six outer sections so both flanks take highlights equally.
    ring.push(
      ...ring
        .slice(2, 8)
        .reverse()
        .map(([x, a, b]) => [-x, a, b]),
    );
    const count = ring.length;
    for (const [j, [x, a, b]] of ring.entries()) {
      const width = windows ? 1.04 - a * 0.125 : 1;
      points.push(w * x * width, y + a * h, z);
      if (windows)
        colors.push(
          0.018 + 0.15 * a * a,
          0.041 + 0.26 * a * a,
          0.065 + 0.36 * a * a,
        );
      else colors.push(b, b, b);
      if (i) {
        const u = (i - 1) * count + j,
          v = (i - 1) * count + ((j + 1) % count);
        indices.push(u, v, v + count, u, v + count, u + count);
      }
    }
    if (!i || i === rows.length - 1) {
      const base = i * count;
      for (let j = 1; j < count - 1; j++)
        if (i) indices.push(base, base + j, base + j + 1);
        else indices.push(base, base + j + 1, base + j);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

export const profiles = [
  // belt, roof, windscreen foot, A pillar top, rear pillar top, rear screen foot
  [1.03, 1.57, -1.25, -0.54, 0.72, 1.6],
  [1.16, 1.87, -1.42, -0.84, 1.43, 1.94],
  [0.91, 1.32, -1.34, -0.42, 0.47, 1.58],
];
export function coachwork() {
  return profiles.flatMap(([belt, roof, front, a, c, rear], i) => {
    const truck = i === 1,
      sport = i === 2,
      base = truck ? 0.31 : sport ? 0.16 : 0.22;
    const body = shell([
      [-2.21, 0.67, base + 0.11, belt - 0.24],
      [-2.165, 0.83, base + 0.06, belt - 0.18],
      [-2.01, 0.935, base + 0.014, belt - 0.115],
      [-1.77, 0.977, base, belt - 0.06],
      [-1.29, 0.98, base, belt],
      [-0.91, 0.96, base, belt + 0.012],
      [0.28, 0.957, base, belt],
      [1.04, 0.984, base, belt + 0.033],
      [1.43, 0.995, base, belt + 0.052],
      [1.94, 0.966, base + 0.05, belt + 0.045],
      [2.13, 0.888, base + 0.1, belt + 0.03],
      [2.19, 0.74, base + 0.14, belt - 0.017],
    ]);
    const glass = shell(
      [
        [front, 0.81, belt - 0.09, belt + 0.01],
        [front + 0.13, 0.874, belt - 0.078, belt + 0.085],
        [a, 0.899, belt - 0.056, roof - 0.085],
        [a + 0.22, 0.91, belt - 0.04, roof - 0.018],
        [c - 0.21, 0.91, belt - 0.04, roof - 0.022],
        [c, 0.899, belt - 0.024, roof - 0.078],
        [rear - 0.12, 0.837, belt - 0.018, belt + 0.14],
        [rear, 0.743, belt - 0.025, belt + 0.038],
      ],
      true,
    );
    const cap = shell([
      [a - 0.035, 0.745, roof - 0.122, roof - 0.056],
      [a + 0.125, 0.787, roof - 0.077, roof + 0.003],
      [(a + c) * 0.5, 0.796, roof - 0.057, roof + 0.037],
      [c - 0.11, 0.79, roof - 0.079, roof + 0.018],
      [c + 0.09, 0.749, roof - 0.14, roof - 0.052],
    ]);
    return [body, glass, cap];
  });
}
export function carFinish() {
  return new T.MeshStandardMaterial({
    roughness: 0.24,
    metalness: 0.28,
    vertexColors: true,
  });
}
