import {
  World,
  Body,
  Box,
  Sphere,
  Vec3,
  Plane,
  ContactEquation,
} from "cannon-es";
import type { Level } from "../data/levels";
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
export function game(level: Level) {
  const world = new World({ gravity: new Vec3(0, -10, 0), allowSleep: true });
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
      mass: { wood: 0.65, brick: 1, steel: 1.65 }[target.material],
      shape: new Box(new Vec3(0.56, 0.46, 0.53)),
      position: new Vec3(x, y, 0),
    });
    body.linearFactor.set(1, 1, 0);
    body.angularFactor.set(0, 0, 1);
    world.addBody(body);
    const block = { body, target, x, y, broken: false, hit: 0 };
    body.addEventListener("collide", (e: { contact: ContactEquation }) => {
      block.hit = Math.max(
        block.hit,
        Math.abs(e.contact.getImpactVelocityAlongNormal()),
      );
    });
    return block;
  });
  function shoot(aim: Aim) {
    if (flying || !shots) return;
    shots--;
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
      const broken =
        b.hit > { wood: 2.2, brick: 3.3, steel: 4.8 }[b.target.material] ||
        Math.abs(p.x - b.x) > 1 ||
        p.y < b.y - 0.65 ||
        Math.abs(b.body.quaternion.z) > 0.55;
      b.hit = 0;
      if (broken) {
        b.broken = true;
        world.removeBody(b.body);
      }
      return broken;
    });
    if (
      time > 3.7 ||
      (time > 1.35 &&
        blocks.every((b) => b.broken || b.body.velocity.length() < 0.12) &&
        (ball.position.x > 6 || ball.velocity.length() < 0.3))
    ) {
      flying = false;
      world.removeBody(ball);
    }
    return destroyed;
  }
  return {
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
