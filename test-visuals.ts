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

const scene = new T.Scene();
let count = 0;
for (const level of LEVELS)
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
