import * as T from "three";

// A single chamfered casting, shared by the gate, frame hardware and vehicles.
// Six panels, twelve edge strips and eight corner facets. All stay within ±0.5.
export function casting() {
  const positions: number[] = [];
  const axes = [0, 1, 2];
  const signs = [-1, 1];
  function facet(...points: T.Vector3[]) {
    const [a, b, c] = points;
    const normal = b.clone().sub(a).cross(c.clone().sub(a));
    if (normal.dot(a) < 0) points.reverse();
    for (let i = 2; i < points.length; i++)
      for (const v of [points[0], points[i - 1], points[i]])
        positions.push(v.x, v.y, v.z);
  }
  function corner(i: number, a: number, b: number, c: number, face: number) {
    const v = new T.Vector3();
    for (const [k, sign] of [a, b, c].entries()) {
      const axis = (i + k) % 3;
      v.setComponent(axis, sign * (axis === face ? 0.5 : 0.425));
    }
    return v;
  }
  for (const i of axes)
    for (const a of signs) {
      facet(
        corner(i, a, -1, -1, i),
        corner(i, a, 1, -1, i),
        corner(i, a, 1, 1, i),
        corner(i, a, -1, 1, i),
      );
      for (const b of signs) {
        const j = (i + 1) % 3;
        facet(
          corner(i, a, b, -1, i),
          corner(i, a, b, 1, i),
          corner(i, a, b, 1, j),
          corner(i, a, b, -1, j),
        );
        if (i === 0)
          for (const c of signs)
            facet(...axes.map((k) => corner(i, a, b, c, k)));
      }
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}
