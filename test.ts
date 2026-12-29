import { game, trajectory, dt } from "./src/game/physics";
import { LEVELS } from "./src/data/levels";
for (const l of LEVELS) {
  const g = game(l);
  const miss = { angle: 5, power: 15 };
  g.shoot(miss);
  for (let i = 1; i < 25; i++) {
    g.step();
    if (g.ball.position.distanceTo(trajectory(miss, i * dt)) > 1e-6)
      throw Error("Preview drift");
  }
  while (g.flying) g.step();
  if (g.blocks.some((b) => b.broken)) throw Error("Unexpected damage");
  const p = game(l);
  const path = [];
  for (let i = 0; i < l.balls && p.blocks.some((b) => !b.broken); i++) {
    const b = p.blocks
      .filter((b) => !b.broken)
      .sort((a, b) => a.body.position.y - b.body.position.y)[0];
    const x = b.body.position.x + 5,
      y = b.body.position.y - 1.1;
    const angle = Math.round(
      (Math.atan(
        (196 - Math.sqrt(196 ** 2 - 10 * (10 * x * x + 392 * y))) / (10 * x),
      ) *
        180) /
        Math.PI,
    );
    path.push(angle);
    p.shoot({ angle, power: 97 });
    while (p.flying) p.step();
  }
  if (p.blocks.some((b) => !b.broken)) throw Error("Uncleared level " + l.id);
  console.log("Cleared", l.id, path);
}
