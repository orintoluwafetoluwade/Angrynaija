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

// Regression: this low shot left a sleeping target in the air.
function finishShot(
  round: ReturnType<typeof game>,
  angle: number,
  power: number,
) {
  round.shoot({ angle, power });
  for (let i = 0; round.flying && i < 900; i++) round.step();
  if (round.flying) throw Error("Turn never settled");
}
const low = game(LEVELS[0]);
finishShot(low, 0, 55);
for (const b of low.blocks) {
  if (b.broken || b.body.position.y < 0.8) continue;
  const p = b.body.position;
  if (
    !low.blocks.some(
      (c) =>
        !c.broken &&
        c !== b &&
        Math.abs(p.x - c.body.position.x) < 1.15 &&
        Math.abs(p.y - c.body.position.y - 0.92) < 0.14,
    )
  )
    throw Error("Floating target");
}
const perfect = game(LEVELS[0]);
finishShot(perfect, 15, 97);
if (perfect.blocks.some((b) => !b.broken) || perfect.shots !== 2)
  throw Error("One-ball clear regression");
const government = game(LEVELS[8]);
for (const [i, a] of [4, 11, 6].entries()) {
  finishShot(government, a, 97);
  if (government.blocks[0].hp !== 2 - i)
    throw Error("Concrete lost incorrect HP");
}

// A paid continuation supplies exactly one shot without rebuilding the level.
for (const i of [0, 1, 2]) {
  const round = game(LEVELS[0]);
  while (round.shots) finishShot(round, 5, 15);
  const target = round.blocks[0];
  target.hp = 1;
  if (!round.boost(i) || round.shots !== 1 || round.extra !== 1 ||
      round.booster !== i || round.blocks[0] !== target || target.hp !== 1)
    throw Error("Failed to continue with booster " + i);
  round.shoot({ angle: 5, power: 15 });
  if (!round.flying || round.boost(i)) throw Error("Purchase during flight");
  for (let n = 0; round.flying && n < 900; n++) round.step();
  if (round.flying || Number(round.shots) || round.booster || !round.boost(i))
    throw Error("Failed to offer another shot after a miss");
}
if (perfect.boost(1)) throw Error("Offered continuation after a win");
