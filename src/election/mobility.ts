export const types = ["Sedan", "SUV", "Sport", "Danfo", "Boat"] as const;
export type Vehicle = {
  x: number;
  z: number;
  angle: number;
  kind: number;
  paint: number;
};
const paints = [0xe7edf2, 0x17496d, 0xca372d, 0xffb300, 0x02ad97, 0x86345d];
export function fleet() {
  const cars: Vehicle[] = [];
  for (let j = -3; j <= 3; j++)
    for (let k = -3; k < 3; k++) {
      const i = 6 * (j + 3) + k + 3;
      cars.push({
        x: j * 40 + (k % 2 ? 4 : -4),
        z: k * 40 + 17,
        angle: k % 2 ? 0 : Math.PI,
        kind: i % 4,
        paint: paints[i % 6],
      });
      cars.push({
        x: k * 40 + 19,
        z: j * 40 + (k % 2 ? -4 : 4),
        angle: k % 2 ? Math.PI / 2 : -Math.PI / 2,
        kind: (i + 2) % 4,
        paint: paints[(i + 1) % 6],
      });
    }
  cars.push({ x: 3.85, z: -8.8, angle: 0, kind: 0, paint: 0x327cca });
  for (let j = -3; j <= 3; j++)
    cars.push({
      x: j * 40,
      z: -128.7,
      angle: Math.PI / 2,
      kind: 4,
      paint: paints[j + 3],
    });
  return cars;
}
export type Body = {
  x: number;
  z: number;
  w: number;
  d: number;
  angle: number;
};
export function hull(v: Vehicle): Body {
  return {
    ...v,
    w: v.kind === 3 ? 1.27 : 1,
    d: v.kind === 3 ? 2.83 : v.kind === 4 ? 2.48 : 2.22,
  };
}
// Centre and half extents in the simulation's east/north coordinate system.
export function intersects(a: Body, b: Body) {
  const x = b.x - a.x,
    z = b.z - a.z;
  if (
    Math.abs(x) > a.w + b.w + a.d + b.d ||
    Math.abs(z) > a.w + b.w + a.d + b.d
  )
    return false;
  const c = Math.abs(Math.cos(a.angle - b.angle)),
    s = Math.abs(Math.sin(a.angle - b.angle));
  for (const u of [a, b]) {
    const v = u === a ? b : a,
      co = Math.cos(u.angle),
      si = Math.sin(u.angle);
    if (
      Math.abs(x * co + z * si) >= u.w + c * v.w + s * v.d ||
      Math.abs(z * co - x * si) >= u.d + s * v.w + c * v.d
    )
      return false;
  }
  return true;
}
export function streetPeople(t: number) {
  const people: Body[] = [];
  for (let i = 0; i < 36; i++) {
    const x = (i % 6) * 40 - 100,
      z = 100 - Math.floor(i / 6) * 40;
    for (const side of [-1, 1]) {
      people.push(
        {
          x: x + side * 13.4,
          z: z - 9 * Math.sin(t * 0.2 + i),
          w: 0.29,
          d: 0.26,
          angle: 0,
        },
        {
          x: x + 8 * Math.cos(t * 0.23 + i),
          z: z - side * 13.46,
          w: 0.29,
          d: 0.26,
          angle: 0,
        },
      );
    }
  }
  return people;
}
