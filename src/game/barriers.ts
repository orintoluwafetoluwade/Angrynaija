export const ballRadius = 0.245;
// Front to back. A striped road gate powers the protective canopy behind it.
type Skin = "timber" | "glass" | "steel";
export const skins = {
  timber: { paint: 0xff832b, trim: 0x97371e, material: "cardboard", hp: 1 },
  glass: { paint: 0x40e5fc, trim: 0x1654bc, material: "plastic", hp: 1 },
  steel: { paint: 0xa688ff, trim: 0x473084, material: "concrete", hp: 2 },
} as const;
const routes: Skin[][] = [
  ["timber"],
  ["glass"],
  ["timber", "glass"],
  ["steel"],
  ["glass", "timber"],
  ["steel", "glass"],
  ["timber", "steel"],
  ["glass", "steel"],
  ["steel", "steel"],
  ["steel", "glass", "steel"],
];
export function barriers(id: number) {
  const route = routes[id - 1];
  return route.map((skin, i) => ({
    skin,
    x: 0.18 - (route.length - 1 - i) * 1.4,
    height:
      ([7, 9, 10].includes(id) ? 4.66 : id >= 4 ? 3.75 : 3.58) +
      (route.length - 1 - i) * 0.3,
    hp: Number(skins[skin].hp),
  }));
}
export type Gate = ReturnType<typeof barriers>[number];

export function contactGate(g: Gate, x: number, y: number) {
  // Ball radius plus the thickness of the panel or canopy.
  return (
    g.hp > 0 &&
    ((Math.abs(x - g.x) <= ballRadius + 0.18 && y <= g.height + ballRadius) ||
      (x >= g.x && x <= 6.6 && Math.abs(y - g.height) <= ballRadius + 0.05))
  );
}

// Brace stronger cells from the base up, leaving a route through the lighter ones.
export function frameStrength(level: number, index: number, count: number) {
  const doubles = [0, 0, 1, 2, 3, 4, 5, 6, 8, 10][level - 1];
  return index >= count - doubles ? 2 : 1;
}

// Count each layer that would absorb an ordinary hit. Exclude the box core.
export function obstructionLayers(id: number, boxes: number) {
  let layers = barriers(id).reduce((n, gate) => n + gate.hp, 0);
  for (let i = 0; i < boxes; i++) layers += frameStrength(id, i, boxes);
  return layers;
}
