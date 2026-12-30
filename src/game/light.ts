import * as T from "three";

// Shared feathered contact patches, including on devices without a shadow map.
export function contacts(scene: T.Scene) {
  const size = 32,
    pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const x = ((i % size) + 0.5) / 16 - 1,
      y = (Math.floor(i / size) + 0.5) / 16 - 1;
    pixels.set(
      [255, 255, 255, Math.round(140 * Math.max(0, 1 - x * x - y * y) ** 2)],
      4 * i,
    );
  }
  const map = new T.DataTexture(pixels, size, size);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  const mat = new T.MeshBasicMaterial({
    map,
    color: 0x421e32,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const geo = new T.PlaneGeometry().rotateX(-Math.PI / 2);
  const mesh = new T.InstancedMesh(geo, mat, 64);
  mesh.frustumCulled = false;
  mesh.count = 0;
  scene.add(mesh);
  const matrix = new T.Matrix4();
  return {
    reset() {
      mesh.count = 0;
    },
    at(x: number, z: number, w: number, d: number, y = 0.008) {
      if (mesh.count >= 64) return;
      matrix.makeScale(w, 1, d).setPosition(x, y, z);
      mesh.setMatrixAt(mesh.count++, matrix);
    },
    flush() {
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      scene.remove(mesh);
      mesh.dispose();
      geo.dispose();
      mat.dispose();
      map.dispose();
    },
  };
}
