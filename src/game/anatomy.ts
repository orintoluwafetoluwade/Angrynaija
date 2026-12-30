import * as T from "three";

// Elliptical cross sections around the local Y axis. The final value moves
// the centre forward at the jaw, chest, instep or calf.
function profile(rows: number[][], sides = 12) {
  const pos: number[] = [],
    indices: number[] = [];
  rows.forEach(([height, w, d, z = 0], i) => {
    for (let j = 0; j < sides; j++) {
      const a = (j * 2 * Math.PI) / sides;
      pos.push(0.5 * w * Math.sin(a), height - 0.5, 0.5 * d * Math.cos(a) + z);
      if (!i) continue;
      const b = i * sides + j,
        c = i * sides + ((j + 1) % sides);
      indices.push(b - sides, c - sides, b, b, c - sides, c);
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
export function anatomy() {
  return [
    profile([
      [0, 0, 0],
      [0.025, 0.84, 0.86],
      [0.09, 0.9, 0.91],
      [0.36, 0.79, 0.86],
      [0.69, 0.99, 1, 0.035],
      [0.86, 1, 0.83],
      [0.94, 0.84, 0.71],
      [1, 0.32, 0.51],
      [1, 0, 0],
    ]),
    profile(
      [
        [0, 0, 0],
        [0.07, 0.57, 0.66],
        [0.23, 0.63, 0.7],
        [0.59, 0.9, 1, -0.035],
        [0.8, 1, 0.98],
        [0.94, 0.76, 0.86],
        [1, 0, 0],
      ],
      9,
    ),
    profile(
      [
        [0, 0, 0, 0.24],
        [0.05, 0.46, 0.5, 0.19],
        [0.22, 0.82, 0.79, 0.08],
        [0.43, 0.99, 0.95],
        [0.69, 1, 1],
        [0.86, 0.86, 0.91],
        [0.96, 0.59, 0.61],
        [1, 0, 0],
      ],
      16,
    ),
  ];
}
