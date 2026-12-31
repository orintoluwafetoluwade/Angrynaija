import * as T from "three";

// Shared feathered contact patches, including on devices without a shadow map.
export function contacts(scene: T.Scene, capacity = 64) {
  const size = 32,
    pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const x = ((i % size) + 0.5) / 16 - 1,
      y = (Math.floor(i / size) + 0.5) / 16 - 1;
    pixels.set(
      [255, 255, 255, Math.round(115 * Math.max(0, 1 - x * x - y * y) ** 2)],
      4 * i,
    );
  }
  const map = new T.DataTexture(pixels, size, size);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  const mat = new T.MeshBasicMaterial({
    map,
    color: 0x39261b,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const geo = new T.PlaneGeometry().rotateX(-Math.PI / 2);
  const mesh = new T.InstancedMesh(geo, mat, capacity);
  mesh.frustumCulled = false;
  mesh.count = 0;
  scene.add(mesh);
  const matrix = new T.Matrix4();
  return {
    reset(q: number) {
      mat.opacity = q ? 0.72 : 0.94;
      mesh.count = 0;
    },
    at(x: number, z: number, w: number, d: number, y = 0.008, yaw = 0) {
      if (mesh.count >= capacity) return;
      if (yaw) {
        const c = Math.cos(yaw),
          s = Math.sin(yaw);
        matrix.set(
          c * w,
          0,
          s * d,
          x,
          0,
          1,
          0,
          y,
          -s * w,
          0,
          c * d,
          z,
          0,
          0,
          0,
          1,
        );
      } else matrix.makeScale(w, 1, d).setPosition(x, y, z);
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

// Keep the shadow frustum fixed in world space as the player pans and rotates.
// A broad unshadowed fill preserves the warm side light on vertical surfaces.
export function streetLights(
  scene: T.Scene,
  engine: T.WebGLRenderer,
  rain: boolean,
  hot: boolean,
) {
  const tint = rain ? 0x99beff : hot ? 0xffcd68 : 0xffdfab;
  const energy = rain ? 1.18 : hot ? 3.7 : 3.12;
  const sky = new T.HemisphereLight(0xfff3df, 0xffc89d, rain ? 0.77 : 0.92);
  const fill = new T.DirectionalLight(tint, energy * 0.4);
  fill.position.set(-8, 5, 5);
  const sun = new T.DirectionalLight(tint, energy * 0.43);
  sun.target.position.set(0, 0, -3);
  sun.position.set(-7.5, 14, 0.45);
  scene.add(sky, fill, sun, sun.target);
  const shadow = sun.shadow;
  Object.assign(shadow.camera, {
    left: -11,
    right: 11,
    bottom: -11,
    top: 11,
    near: 1,
    far: 30,
  });
  shadow.camera.updateProjectionMatrix();
  shadow.intensity = rain ? 0.52 : 0.86;
  shadow.bias = -0.00018;
  engine.shadowMap.type = T.PCFSoftShadowMap;
  const right = new T.Vector3(3.45, 0, 7.5).normalize();
  const direction = new T.Vector3(-7.5, 14, 3.45).normalize();
  const up = new T.Vector3().crossVectors(direction, right);
  const axes = [right, up];
  return {
    // Quantize the moving focus in the light camera basis, keeping the same
    // texels over stationary scenery as the runners travel down the street.
    follow(x: number, z: number) {
      const step = 22 / shadow.mapSize.x;
      const at = sun.target.position.set(x, 0, z);
      for (const axis of axes) {
        const v = at.dot(axis);
        at.addScaledVector(axis, Math.round(v / step) * step - v);
      }
      sun.position.set(-7.5, 14, 3.45).add(at);
    },
    quality(q: number) {
      engine.shadowMap.enabled = sun.castShadow = q > 0;
      const size = q === 2 ? 1024 : 512;
      // Less than half a texel of normal offset keeps small contacts attached.
      shadow.normalBias = (0.42 * 22) / size;
      if (shadow.mapSize.x !== size) {
        shadow.map?.dispose();
        shadow.map = null;
        shadow.mapSize.set(size, size);
      }
    },
    dispose() {
      shadow.dispose();
      scene.remove(sky, fill, sun, sun.target);
    },
  };
}

// Thin decoration, wires and guide dots are sub-texel
// casters. Skip them in the depth pass without adding colour-pass draw calls.
export function solidDepth() {
  const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  depth.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      `
      #include <project_vertex>
      #ifdef USE_INSTANCING
        vec3 a = instanceMatrix[0].xyz;
        vec3 b = instanceMatrix[1].xyz;
        vec3 c = instanceMatrix[2].xyz;
        float smallest = min(dot(a,a), min(dot(b,b),dot(c,c)));
        // Broad horizontal leaves have enough area for a stable silhouette.
        bool leaf = instanceMatrix[3].y > 3.0 && instanceMatrix[3].z < -3.8 &&
          dot(b,b) < 0.004 && dot(a,a) > 0.025 && dot(a,a) < 0.11 && dot(c,c) > 0.025;
        if (!leaf && (smallest < 0.0081 || max(dot(a,a),max(dot(b,b),dot(c,c))) < 0.04))
          gl_Position = vec4(2.,2.,2.,1.);
      #endif
    `,
    );
  };
  return depth;
}
