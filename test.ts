import { game, trajectory, dt } from "./src/game/physics";
import { LEVELS } from "./src/data/levels";
import { obstructionLayers } from "./src/game/barriers";
// Recorded, booster-free shot sequences after breaking the gates.
const paths = [
  [7, 8, 13],
  [8, 9, 8],
  [8, 8, 12],
  [4, 7, 13, 12],
  [9, 6, 9, 14, 11],
  [12, 9, 13, 5, 9],
  [8, 8, 11, 9, 8, 11],
  [9, 9, 6, 9, 12, 15],
  [11, 8, 7, 9, 8, 14],
  [4, 11, 12, 8, 9, 11, 10],
];
let priorRatio = Infinity;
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
  const layers =
    p.gates.reduce((n, g) => n + g.hp, 0) +
    p.blocks.reduce((n, b) => n + b.frame, 0);
  if (
    layers !== obstructionLayers(l.id, l.targets.length) ||
    l.balls / layers >= priorRatio
  )
    throw Error("Non-decreasing ball allowance per barrier layer on " + l.id);
  priorRatio = l.balls / layers;
  for (const gate of p.gates) {
    while (gate.hp && p.shots) finishShot(p, 0, 97);
    if (gate.hp) throw Error("Gate still standing on " + l.id);
  }
  for (const angle of paths[l.id - 1]) {
    if (!p.shots) throw Error("Out of balls on " + l.id);
    finishShot(p, angle, l.id === 5 ? 100 : 97);
  }
  if (p.blocks.some((b) => !b.broken)) throw Error("Uncleared level " + l.id);
  if (p.boost(1)) throw Error("Offered continuation after a win");
  console.log(
    l.id,
    l.balls,
    "balls",
    layers,
    "layers",
    priorRatio.toFixed(4),
    "ratio",
    p.shots,
    "left",
  );
}

// A tipped or displaced target must not take damage merely because a
// new turn has begun. Even a fall shouldn't score before ball contact.
const waiting = game(LEVELS[0]);
const tipped = waiting.blocks[0];
tipped.body.quaternion.setFromEuler(0, 0, 1.4);
tipped.body.position.set(5.4, 3, 0);
for (let i = 0; i < 100; i++) waiting.step();
finishShot(waiting, 5, 15);
if (waiting.blocks.some((b) => b.broken || b.damaged || b.frame !== 1))
  throw Error("Phantom damage after a miss");
for (const level of LEVELS) {
  const r = game(level);
  for (const gate of r.gates) gate.hp = 0;
  r.shoot({ angle: 7, power: 97 });
  let touched = false;
  r.ball.addEventListener("collide", (e: { body: unknown }) => {
    if (r.blocks.some((b) => b.body === e.body)) touched = true;
  });
  while (r.flying && !touched) {
    r.step();
    if (!touched && r.blocks.some((b) => b.damaged || b.broken))
      throw Error("Damage before reaching stack");
  }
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
for (const gate of low.gates) gate.hp = 0;
finishShot(low, 0, 55);
for (const b of low.blocks) {
  if (b.broken || b.body.position.y < 0.8) continue;
  const p = b.body.position;
  if (
    !low.blocks.some(
      (c) =>
        !c.broken &&
        c !== b &&
        Math.abs(p.x - c.body.position.x) <
          (b.frame ? 0.64 : 0.56) + (c.frame ? 0.64 : 0.56) + 0.03 &&
        Math.abs(
          p.y -
            c.body.position.y -
            (b.frame ? 0.535 : 0.46) -
            (c.frame ? 0.535 : 0.46),
        ) < 0.14,
    )
  )
    throw Error("Floating target");
}
// The old weak spot must stop the ball exactly like any other gate hit.
for (const angle of [0, 15, 27]) {
  const shot = game(LEVELS[0]);
  finishShot(shot, angle, 97);
  if (
    shot.gateScore !== 150 ||
    shot.blocks.some((b) => b.broken || b.damaged || b.frame !== 1)
  )
    throw Error("Ordinary shot pierced a gate");
}
const government = game(LEVELS[8]);
for (const gate of government.gates) gate.hp = 0; // Isolate concrete damage.
for (const [i, expected] of [3, 3, 3, 2, 1, 0].entries()) {
  finishShot(government, 7, 97);
  if (government.blocks[0].hp !== expected)
    throw Error("Concrete damage on shot " + (i + 1));
}
const protectedBox = low.blocks[4];
if (
  protectedBox.frame !== 0 ||
  protectedBox.hp !== 1 ||
  protectedBox.broken ||
  low.blocks[5].frame !== 1
)
  throw Error("Each brace must protect only its own box");

// A paid continuation supplies exactly one shot without rebuilding the level.
for (const i of [0, 1, 2]) {
  const round = game(LEVELS[0]);
  while (round.shots) finishShot(round, 5, 15);
  const target = round.blocks[0];
  target.hp = 1;
  if (
    !round.boost(i) ||
    round.shots !== 1 ||
    round.extra !== 1 ||
    round.booster !== i ||
    round.blocks[0] !== target ||
    target.hp !== 1
  )
    throw Error("Failed to continue with booster " + i);
  round.shoot({ angle: 5, power: 15 });
  if (!round.flying || round.boost(i)) throw Error("Purchase during flight");
  for (let n = 0; round.flying && n < 900; n++) round.step();
  if (round.flying || Number(round.shots) || round.booster || !round.boost(i))
    throw Error("Failed to offer another shot after a miss");
}

// A noncritical hit should be spent at the gate, even from above.
for (const angle of [0, 77]) {
  const round = game(LEVELS[0]);
  finishShot(round, angle, 97);
  if (
    round.gates[0].hp ||
    round.gateScore !== 150 ||
    round.blocks.some((b) => b.damaged)
  )
    throw Error("Gate bypassed at angle " + angle);
}
const steel = game(LEVELS[3]);
finishShot(steel, 0, 97);
if (steel.gates[0].hp !== 1 || steel.gateScore !== 0)
  throw Error("Steel resistance");
finishShot(steel, 0, 97);
if (Number(steel.gateScore) !== 150) throw Error("Gate scored more than once");
for (const booster of [1, 2]) {
  const p = game(LEVELS[3]);
  p.boost(booster);
  finishShot(p, 7, 97);
  if (p.gates[0].hp || !p.blocks.some((b) => b.damaged))
    throw Error("Boost failed to penetrate");
}

import { stageFor } from "./src/game/festival";
for (const mode of ["Time Trials", "Blast Run"] as const) {
  let prior = Infinity;
  for (let i = 1; i <= 10; i++) {
    const l = stageFor(mode, i),
      g = game(l);
    let seconds = 0;
    if (l.seconds) {
      const ratio = l.seconds / obstructionLayers(i, l.targets.length);
      if (ratio >= prior) throw Error("Timer progression");
      prior = ratio;
    }
    while (g.shots && g.blocks.some((b) => !b.broken)) {
      const target = g.blocks
        .filter((b) => !b.broken)
        .sort((a, b) => a.body.position.y - b.body.position.y)[0].body.position;
      const x = target.x + 5;
      const angle =
        mode === "Time Trials" && g.gates.some((v) => v.hp)
          ? 0
          : Math.max(
              0,
              Math.round(
                (Math.atan((target.y - 1.1 + 5 * (x / 14) ** 2) / x) * 180) /
                  Math.PI,
              ),
            );
      g.shoot({ angle, power: 97 });
      while (g.flying) {
        g.step();
        seconds += dt;
        if (seconds > 150) throw Error("Simulation stalled");
      }
    }
    if (g.blocks.some((b) => !b.broken) || seconds > (l.seconds ?? 150))
      throw Error(mode + " " + i + " failed");
  }
  console.log(mode, "all ten cleared");
}
const retreat = game(LEVELS[0]);
retreat.sling.x = -8;
const pullBack = { angle: 23, power: 85 };
retreat.shoot(pullBack);
for (let i = 1; i < 25; i++) {
  retreat.step();
  if (retreat.ball.position.distanceTo(trajectory(pullBack, i * dt, -8)) > 1e-6)
    throw Error("Setback drift");
}
