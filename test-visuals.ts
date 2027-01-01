import { coachwork } from "./src/game/coachwork";
import { modes, stageFor } from "./src/game/festival";
import * as T from "three";
import { actors, street } from "./src/game/art";
import { game } from "./src/game/physics";
import { LEVELS } from "./src/data/levels";
import { casting } from "./src/game/hardSurface";

const geo = casting();
const vertices = geo.getAttribute("position");
const normals = geo.getAttribute("normal");
for (let i = 0; i < vertices.count; i++) {
  const point = new T.Vector3().fromBufferAttribute(vertices, i);
  const normal = new T.Vector3().fromBufferAttribute(normals, i);
  if (
    point.dot(normal) <= 0 ||
    Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) > 0.5
  )
    throw Error("Invalid bevel");
}
geo.dispose();
const cars = coachwork();
if (cars.length !== 9) throw Error("Missing vehicle profile");
for (const panel of cars) {
  for (const key of ["position", "normal", "color"])
    if (!panel.attributes[key].array.every(Number.isFinite))
      throw Error("Invalid bodywork " + key);
  panel.computeBoundingBox();
  const bounds = panel.boundingBox!;
  if (
    bounds.min.y < 0 ||
    bounds.max.y > 2 ||
    bounds.min.z < -2.22 ||
    bounds.max.z > 2.22 ||
    bounds.min.x < -1 ||
    bounds.max.x > 1
  )
    throw Error("Vehicle panels outside collision hull");
  panel.dispose();
}

const scene = new T.Scene();
let count = 0;
for (const mode of modes)
  for (const level of LEVELS.map((l) => stageFor(mode, l.id)))
    for (const q of [0, 1, 2]) {
      const gameState = game(level, 0);
      const backdrop = street(scene, level, q);
      const fx = actors(scene, gameState);
      for (let i = 0; i < 6; i++) {
        // Deliberately overlap break effects with a completely intact stack.
        if (i === 2) {
          gameState.gates.forEach((gate, index) =>
            fx.smash({ index, x: gate.x, y: 1, points: 150 }, q),
          );
          gameState.blocks.forEach((b) => {
            fx.resist(b);
            fx.burst(b, q);
          });
        }
        if (i === 4) gameState.blocks.forEach((b) => (b.broken = true));
        backdrop.move(i);
        fx.frame({ angle: 27, power: 74 }, i, 0.016, q, 0);
        for (const mesh of scene.children)
          if (mesh instanceof T.InstancedMesh) {
            if (mesh.count >= mesh.instanceMatrix.count)
              throw Error(
                "Instance capacity reached at " +
                  level.id +
                  " " +
                  mesh.geometry.type,
              );
            if (!mesh.instanceMatrix.array.every(Number.isFinite))
              throw Error("Invalid transform at " + level.id);
          }
      }
      fx.dispose();
      backdrop.dispose();
      if (scene.children.length)
        throw Error("Leaked scene object at " + level.id);
      count++;
    }
console.log(count + " scene configurations passed");

// Exercise the same geometry, pooled meshes, labels and camera paths as the
// phone. This checks transforms and disposal. Pixel output needs a GL surface.
import { electionScene } from "./src/election/scene";
import { Round, city, jobs, slate } from "./src/election/model";
let frames = 0;
for (const q of [0, 1, 2]) {
  let lastScene: T.Scene | undefined;
  const probe = {
    shadowMap: {},
    render(world: T.Scene, camera: T.PerspectiveCamera) {
      lastScene = world;
      camera.updateMatrixWorld();
      if (!camera.matrixWorld.elements.every(Number.isFinite))
        throw Error("Invalid election camera");
      for (const mesh of world.children) {
        if (!(mesh instanceof T.InstancedMesh)) continue;
        if (mesh.count >= mesh.instanceMatrix.count)
          throw Error(
            "Election instance overflow " +
              mesh.geometry.type +
              " " +
              mesh.count +
              " at frame " +
              frames,
          );
        for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
          if (!attr) continue;
          if (
            !attr.array
              .subarray(0, mesh.count * attr.itemSize)
              .every(Number.isFinite)
          )
            throw Error("Invalid election instance at " + frames);
        }
      }
      frames++;
    },
    dispose() {},
  };
  const display = electionScene(probe as unknown as T.WebGLRenderer, 2);
  const race = new Round(
    "Political Race",
    "",
    slate(""),
    0,
    { coins: 0, keys: 0, funds: 0 },
    () => {},
  );
  race.start();
  for (const gate of race.track.gates) {
    race.player.z = gate.z - 9;
    display.draw(race, q);
  }
  const walk = new Round(
    "Campaign",
    "Lagos",
    slate("Lagos"),
    0,
    { coins: 0, keys: 0, funds: 10000 },
    () => {},
  );
  walk.practice();
  display.draw(walk, q);
  const marker = display.projectVehicle(walk, walk.parked());
  if (
    !marker ||
    Math.abs(marker.x - 0.5) > 0.01 ||
    marker.y < 0.1 ||
    marker.y > 0.8
  )
    throw Error("Training car not in view");
  walk.training = false;
  for (const site of city) {
    const a = walk.player;
    a.x = site.x;
    a.z = site.z;
    a.task = site.id;
    walk.actionTime = jobs[site.kind][4];
    a.wait = walk.actionTime * 0.46;
    display.draw(walk, q);
    a.wait = 0;
    a.task = -1;
    a.done.add(site.id);
    display.draw(walk, q);
  }
  for (let k = 0; k < 5; k++) {
    walk.vehicle = walk.cars.findIndex((v) => v.kind === k);
    walk.wheelAngle = -0.51;
    walk.brake = true;
    walk.skid = Array.from({ length: 32 }, (_, i) => ({
      time: walk.clock - 0.04 * i,
      angle: i * 0.075,
      x: 0,
      z: i * 0.48,
    }));
    const car = walk.cars[walk.vehicle];
    walk.player.x = car.x;
    walk.player.z = car.z;
    for (const view of [0, 1, 2]) {
      walk.view = view;
      display.draw(walk, q);
    }
  }
  walk.vehicle = -1;
  walk.view = 0;
  for (const phase of ["vote", "convoy", "oath"] as const) {
    walk.enter(phase);
    for (const seconds of [
      0,
      0.33,
      1.4,
      2.12,
      2.65,
      3.32,
      3.91,
      4.51,
      4.95,
      ...(phase === "convoy" ? [8, 12] : []),
    ]) {
      walk.stage = seconds;
      display.draw(walk, q);
    }
  }
  display.dispose();
  if (!lastScene || lastScene.children.length)
    throw Error("Election scene cleanup");
}
console.log(frames + " election geometry frames passed");
