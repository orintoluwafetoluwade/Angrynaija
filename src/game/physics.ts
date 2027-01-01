import { frameStrength, barriers, contactGate, ballRadius } from "./barriers";
import { standard } from "./festival";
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
export function trajectory(aim: Aim, t: number, origin = -5) {
  const v = velocity(aim);
  return new Vec3(origin + t * v.x, 1.1 + t * v.y - 5 * t * (t + dt), 0);
}
export function game(level: Level, hero = 0, custom?: Look) {
  const sling = { x: -5, design: standard };
  const gates = barriers(level.id);
  let gateEvent: {
    index: number;
    x: number;
    y: number;
    points: number;
  } | null = null;
  let gateScore = 0;
  const world = new World({ gravity: new Vec3(0, -10, 0), allowSleep: false });
  world.defaultContactMaterial.friction = 0.55;
  world.defaultContactMaterial.restitution = 0.08;
  const floor = new Body({ shape: new Plane() });
  floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  world.addBody(floor);
  // Roadside crash barriers catch displaced boxes. The projectile is free
  // to travel through the target lane, including when firing from setback.
  const rails = [-4.59, 6.69].map((x) => {
    const half = x < 0 ? 0.14 : 1.2;
    const rail = new Body({
      position: new Vec3(x, half, 0),
      shape: new Box(new Vec3(0.1, half, 0.65)),
      collisionFilterGroup: 2,
      collisionFilterMask: 1,
    });
    world.addBody(rail);
    return rail;
  });
  const ball = new Body({
    collisionFilterMask: 1,
    mass: 2.1,
    shape: new Sphere(ballRadius),
    linearDamping: 0,
  });
  let booster = 0,
    extra = 0,
    stackContact = false,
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
    const x = 3.25 + (col - (level.layout[row] - 1) / 2) * 1.29,
      y = 0.535 + (level.layout.length - row - 1) * 1.074;
    const body = new Body({
      mass: { cardboard: 0.65, plastic: 1, concrete: 7 }[target.material],
      shape: new Box(new Vec3(0.64, 0.535, 0.58)),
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
      frame: frameStrength(level.id, i, level.targets.length),
      hp: tiers[target.material].hp,
      damaged: false,
      direct: false,
      edge: false,
    };
    if (target.material === "concrete") {
      body.linearDamping = 0.62;
      body.angularDamping = 0.9;
    }
    body.addEventListener(
      "collide",
      (e: { contact: ContactEquation; body: Body }) => {
        if (e.body === ball) {
          block.direct = true;
          stackContact = true;
        }
        if (
          rails.includes(e.body) &&
          Math.abs(e.contact.getImpactVelocityAlongNormal()) > 0.35
        )
          block.edge = true;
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
    if (level.blast && booster === 0) booster = 2;
    settled = 0;
    released = false;
    stackContact = detonate = false;
    for (const b of blocks) {
      b.damaged = b.direct = b.edge = false;
      b.hit = 0;
    }
    ball.mass = booster === 1 ? 6.3 : 2.1;
    ball.updateMassProperties();
    time = 0;
    flying = true;
    ball.position.copy(trajectory(aim, 0, sling.x));
    ball.velocity.copy(velocity(aim));
    ball.angularVelocity.set(
      0,
      0,
      level.seconds || level.blast ? -ball.velocity.x * 0.32 : 0,
    );
    ball.wakeUp();
    ball.aabbNeedsUpdate = true;
    world.addBody(ball);
  }
  function step() {
    if (!flying) return [];
    gateEvent = null;
    world.step(dt);
    if (!released) {
      const { x, y } = ball.position;
      const index = gates.findIndex((g) => contactGate(g, x, y));
      if (index >= 0) {
        const gate = gates[index];
        const strong = booster !== 0;
        gate.hp = Math.max(0, gate.hp - (strong ? 2 : 1));
        const points = gate.hp ? 0 : 150;
        gateScore += points;
        gateEvent = { index, x, y, points };
        // Only a purchased power shot can continue past the gate.
        if (!strong) {
          world.removeBody(ball);
          released = true;
        }
      }
    }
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
      // Movement alone is not a hit. A loose box can be tilted at the
      // start of the next turn. Only count a new contact after this
      // projectile actually hits the stack, including secondary impacts.
      if (
        stackContact &&
        !b.damaged &&
        (blast || b.direct || b.hit > 2.2 || (fallen && b.hit > 0.35))
      ) {
        const damage = concrete
          ? iron
            ? 2
            : 1
          : blast || iron || fallen || b.hit > 3.3
            ? 2
            : 1;
        // A frame takes the blow before the box. Removing its physical shell
        // lets the remaining stack settle on the smaller exposed core.
        const protectedHit = b.frame > 0;
        if (protectedHit) {
          b.frame = Math.max(0, b.frame - (blast || iron ? 2 : 1));
          if (!b.frame) {
            const body = b.body;
            body.removeShape(body.shapes[0]);
            body.addShape(new Box(new Vec3(0.56, 0.46, 0.53)));
            body.aabbNeedsUpdate = true;
          }
        }
        if (
          !b.frame &&
          (!protectedHit || iron || blast || (fallen && !b.direct))
        )
          b.hp = Math.max(0, b.hp - damage);
        b.damaged = true;
      }
      if (stackContact && b.edge && !concrete) b.hp = 0;
      b.hit = 0;
      b.direct = b.edge = false;
      // Keep intact boxes in reach. Crossing a boundary is not a collision.
      if (p.x > 6.4 || p.x < -4.3) {
        if (b.hp) {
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
    sling,
    gates,
    get gateEvent() {
      return gateEvent;
    },
    get gateScore() {
      return gateScore;
    },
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
      if (flying || (i !== 0 && booster !== 0) || blocks.every((b) => b.broken))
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
