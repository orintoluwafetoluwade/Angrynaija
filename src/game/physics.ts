import type { Look } from "./crew";
import {
  World,
  Body,
  Box,
  Sphere,
  Vec3,
  Plane,
  ContactEquation,
} from "cannon-es";
import { tiers, type Level } from "../data/levels";
export const dt = 1 / 90;
export type Aim = { angle: number; power: number };
export function velocity({ angle, power }: Aim) {
  const a = (angle * Math.PI) / 180,
    s = power * 0.145;
  return new Vec3(s * Math.cos(a), s * Math.sin(a), 0);
}
export function trajectory(aim: Aim, t: number) {
  const v = velocity(aim);
  return new Vec3(-5 + t * v.x, 1.1 + t * v.y - 5 * t * (t + dt), 0);
}
export function game(level: Level, hero = 0, custom?: Look) {
  const world = new World({ gravity: new Vec3(0, -10, 0), allowSleep: false });
  world.defaultContactMaterial.friction = 0.55;
  world.defaultContactMaterial.restitution = 0.08;
  const floor = new Body({ shape: new Plane() });
  floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  world.addBody(floor);
  const ball = new Body({
    mass: 2.1,
    shape: new Sphere(0.29),
    linearDamping: 0,
  });
  let booster = 0,
    extra = 0,
    detonate = false;
  ball.addEventListener("collide", (e: { body: Body }) => {
    if (booster === 2 && e.body !== floor) detonate = true;
  });
  let settled = 0,
    released = false;
  let time = 0,
    shots = level.balls,
    flying = false;
  const blocks = level.targets.map((target, i) => {
    let col = i,
      row = 0;
    while (col >= level.layout[row]) col -= level.layout[row++];
    const x = 3.25 + (col - (level.layout[row] - 1) / 2) * 1.14,
      y = 0.46 + (level.layout.length - row - 1) * 0.925;
    const body = new Body({
      mass: { cardboard: 0.65, plastic: 1, concrete: 7 }[target.material],
      shape: new Box(new Vec3(0.56, 0.46, 0.53)),
      position: new Vec3(x, y, 0),
    });
    body.linearFactor.set(1, 1, 0);
    body.angularFactor.set(0, 0, 1);
    world.addBody(body);
    const block = {
      body,
      target,
      x,
      y,
      broken: false,
      hit: 0,
      hp: tiers[target.material].hp,
      damaged: false,
      direct: false,
    };
    if (target.material === "concrete") {
      body.linearDamping = 0.62;
      body.angularDamping = 0.9;
    }
    body.addEventListener(
      "collide",
      (e: { contact: ContactEquation; body: Body }) => {
        if (e.body === ball) block.direct = true;
        block.hit = Math.max(
          block.hit,
          Math.abs(e.contact.getImpactVelocityAlongNormal()),
        );
      },
    );
    return block;
  });
  function shoot(aim: Aim) {
    if (flying || !shots) return;
    shots--;
    settled = 0;
    released = false;
    for (const b of blocks) b.damaged = false;
    ball.mass = booster === 1 ? 6.3 : 2.1;
    ball.updateMassProperties();
    time = 0;
    flying = true;
    ball.position.copy(trajectory(aim, 0));
    ball.velocity.copy(velocity(aim));
    ball.angularVelocity.setZero();
    ball.wakeUp();
    ball.aabbNeedsUpdate = true;
    world.addBody(ball);
  }
  function step() {
    if (!flying) return [];
    world.step(dt);
    time += dt;
    const destroyed = blocks.filter((b) => {
      if (b.broken) return false;
      const p = b.body.position;
      const concrete = b.target.material === "concrete";
      const blast = detonate && p.distanceTo(ball.position) < 2.25;
      const fallen =
        p.y < b.y - 0.65 ||
        Math.abs(p.x - b.x) > 1 ||
        (Math.abs(b.body.quaternion.z) > 0.55 && !concrete);
      const iron = booster === 1 && b.direct;
      // A single impact can produce many contacts. Deduct at most once per shot.
      if (!b.damaged && (blast || fallen || b.hit > 2.2 || b.direct)) {
        const damage = concrete
          ? iron
            ? 2
            : 1
          : blast || iron || fallen || b.hit > 3.3
            ? 2
            : 1;
        b.hp = Math.max(0, b.hp - damage);
        b.damaged = true;
      }
      b.hit = 0;
      b.direct = false;
      // Count lighter boxes knocked out of play. Concrete stays in reach for follow-up hits.
      if (p.x > 5.95 || p.x < -3.85) {
        if (!concrete) b.hp = 0;
        else {
          p.x = Math.min(5.95, Math.max(-3.85, p.x));
          b.body.velocity.x *= -0.12;
          b.body.aabbNeedsUpdate = true;
        }
      }
      const broken = b.hp === 0;
      if (broken) {
        b.broken = true;
        world.removeBody(b.body);
      }
      return broken;
    });
    if (detonate) {
      booster = 0;
      detonate = false;
    }
    // Removing the projectile can itself drop a supported box.
    if (
      !released &&
      (time > 3.7 ||
        (time > 1.35 && (ball.position.x > 6 || ball.velocity.length() < 0.3)))
    ) {
      world.removeBody(ball);
      released = true;
    }
    if (released) {
      // Dense stacks can jitter under load. After five seconds tolerate small
      // solver fluctuations, but never skip the full settling interval.
      const tolerance = time > 5 ? 0.45 : 0.14;
      const resting = blocks.every(
        (b) =>
          b.broken ||
          (b.body.velocity.length() < tolerance &&
            b.body.angularVelocity.length() < tolerance * 1.3),
      );
      settled = resting && !destroyed.length ? settled + dt : 0;
      if (settled > 0.22) {
        flying = false;
        booster = 0;
        for (const b of blocks) {
          b.x = b.body.position.x;
          b.y = b.body.position.y;
        }
      }
    }
    return destroyed;
  }
  return {
    get released() {
      return released;
    },
    hero,
    custom,
    level,
    get booster() {
      return booster;
    },
    get extra() {
      return extra;
    },
    get time() {
      return time;
    },
    boost(i: number) {
      if (flying || (i !== 0 && booster !== 0) || blocks.every(b => b.broken))
        return false;
      // At zero, a special shot includes its ball. Count it as purchased
      // so it never earns an unused-ball reward.
      if (i === 0 || shots === 0) {
        shots++;
        extra++;
      }
      if (i !== 0) booster = i;
      return true;
    },
    blocks,
    ball,
    step,
    shoot,
    get flying() {
      return flying;
    },
    get shots() {
      return shots;
    },
  };
}
export type Game = ReturnType<typeof game>;
