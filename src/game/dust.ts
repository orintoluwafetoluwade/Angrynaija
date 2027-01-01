import * as T from "three";
export function dust(scene: T.Scene) {
  const n = 32,
    pixels = new Uint8Array(4 * n * n);
  for (let i = 0; i < n * n; i++) {
    const x = ((i % n) - 15.5) / 16,
      y = (Math.floor(i / n) - 15.5) / 16;
    pixels.set(
      [
        255,
        255,
        255,
        Math.floor(
          108 *
            Math.max(0, 1 - x * x - y * y) ** 1.9 *
            (0.86 + 0.13 * Math.sin(i * 2.47)),
        ),
      ],
      4 * i,
    );
  }
  const tex = new T.DataTexture(pixels, n, n);
  tex.magFilter = tex.minFilter = T.LinearFilter;
  tex.needsUpdate = true;
  const mat = new T.MeshBasicMaterial({
    map: tex,
    color: 0xe0bb89,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(), mat, 28);
  mesh.count = 0;
  mesh.frustumCulled = false;
  scene.add(mesh);
  const matrix = new T.Matrix4(),
    stretch = new T.Vector3();
  return {
    reset() {
      mesh.count = 0;
    },
    puff(x: number, y: number, z: number, t: number, yaw = 0) {
      if (mesh.count >= 28) return;
      const size = 0.42 + 1.8 * t;
      matrix
        .makeRotationY(yaw)
        .scale(stretch.set(size * 1.44, size, 1))
        .setPosition(x, y + t * 0.5, z);
      mesh.setMatrixAt(mesh.count++, matrix);
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      mesh.dispose();
      mat.dispose();
      tex.dispose();
    },
  };
}
