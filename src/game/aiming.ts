import type { Aim } from "./physics";
export type Grip = { x: number; y: number; pixels: number };
export const drawLength = (power: number) => (0.84 * power) / 100;

// Direct grabs move the pouch from its current position. Elsewhere the drag
// starts from zero so the full power range remains usable on small screens.
export function pull(
  dx: number,
  dy: number,
  start: Aim,
  pixels: number,
): Aim | null {
  if (Math.hypot(dx, dy) < 3) return null;
  const angle = (start.angle * Math.PI) / 180;
  const length = pixels ? drawLength(start.power) * pixels : 0;
  const back = Math.cos(angle) * length - dx;
  const down = Math.sin(angle) * length + dy;
  if (back < -3 || Math.hypot(Math.max(0, back), Math.max(0, down)) < 3)
    return null;
  return {
    angle: (Math.atan2(Math.max(0, down), Math.max(0, back)) * 180) / Math.PI,
    power:
      Math.hypot(Math.max(0, back), Math.max(0, down)) *
      (pixels ? 100 / (pixels * 0.84) : 0.8),
  };
}
