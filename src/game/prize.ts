import * as T from "three";
export function prize(scene: T.Scene, rank: number) {
  const root = new T.Group(),
    gold = new T.MeshStandardMaterial({
      color: [0xf7a661, 0xcceafc, 0xffdc49, 0xffbe20, 0x7af6e6, 0xff87e4][rank],
      roughness: 0.22,
      metalness: 0.36,
      side: T.DoubleSide,
    }),
    base = new T.MeshStandardMaterial({ color: 0x241949 });
  const add = (
    geo: T.BufferGeometry,
    y: number,
    material = gold,
    x = 0,
    z = 0,
  ) => {
    const part = new T.Mesh(geo, material);
    part.position.set(x, y, z);
    root.add(part);
    return part;
  };
  add(new T.CylinderGeometry(0.18, 0.23, 0.11, 8), 0.055, base);
  add(new T.CylinderGeometry(0.17, 0.19, 0.04, 24), 0.13);
  add(new T.CylinderGeometry(0.055, 0.09, 0.24, 18), 0.24);
  add(
    new T.LatheGeometry(
      [
        [0.02, 0.32],
        [0.17, 0.36],
        [0.25, 0.49],
        [0.28, 0.73],
        [0.31, 0.76],
        [0.31, 0.79],
        [0.265, 0.79],
        [0.24, 0.51],
        [0.1, 0.39],
        [0, 0.39],
      ].map(([x, y]) => new T.Vector2(x, y)),
      36,
    ),
    0,
  );
  for (const sign of [-1, 1])
    add(
      new T.TorusGeometry(0.13, 0.027, 8, 28),
      0.58,
      gold,
      sign * 0.27,
    ).scale.y = 1.18;
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * i) / 5,
      d = i % 2 ? 0.052 : 0.115;
    star[i ? "lineTo" : "moveTo"](d * Math.sin(a), d * Math.cos(a));
  }
  star.closePath();
  add(
    new T.ExtrudeGeometry(star, { depth: 0.02, bevelEnabled: false }),
    0.59,
    base,
    0,
    0.277,
  );
  scene.add(root);
  return {
    move(time: number, hand: T.Vector3) {
      const u = Math.min(1, Math.max(0, time - 1.48) / 1.24),
        v = 1 - (1 - u) ** 3;
      root.rotation.y =
        2 * Math.PI * Math.min(1, time / 1.48) +
        2 * Math.PI * v +
        0.13 * Math.sin(time * 3);
      root.rotation.z = 0.22 * Math.sin(5 * Math.PI * u) * (1 - u);
      const f = u * u * (3 - 2 * u);
      root.position.set(
        hand.x * f,
        1.03 * (1 - f) + (hand.y + 0.035) * f + 0.24 * Math.sin(f * Math.PI),
        (hand.z + 0.1) * f,
      );
      root.scale.setScalar(1.18 * (1 - f) + (0.54 + rank * 0.11) * f);
    },
    dispose() {
      root.children.forEach((x) => (x as T.Mesh).geometry.dispose());
      scene.remove(root);
      gold.dispose();
      base.dispose();
    },
  };
}
