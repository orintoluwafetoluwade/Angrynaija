import { carFinish, coachwork } from "../game/coachwork";
import * as T from "three";
import { finish, daylight, skyDome } from "../game/surfaces";
import { streetLights, contacts, solidDepth } from "../game/light";
import { anatomy } from "../game/anatomy";
import { casting } from "../game/hardSurface";

// The vertical and horizontal roads are different sizes. World UVs keep
// the aggregate at the same scale through junctions and across chunks.
function ground(surface: "road" | "wall") {
  const m = finish(surface, 1);
  if (surface === "wall") {
    m.map!.repeat.set(1, 1);
    m.customProgramCacheKey = () => "limestone";
  }
  const compile = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    if (m.normalMap) compile.call(m, s, r);
    if (surface === "wall")
      s.fragmentShader = s.fragmentShader.replace(
        "#include <map_fragment>",
        `
  #include <map_fragment>
  vec2 joint = abs(fract(vMapUv*vec2(8.,6.))-.5);
  float mortar = smoothstep(.472,.498,max(joint.x,joint.y));
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.53,.48,.4),.66)*(1.-.26*mortar);
  `,
      );
    s.vertexShader = s.vertexShader.replace(
      "#include <uv_vertex>",
      `
    #include <uv_vertex>
    vec2 streetUv=(instanceMatrix*vec4(position,1.)).xz*vec2(.116,-.16);
    vMapUv=streetUv;
    #ifdef USE_NORMALMAP
      vNormalMapUv=streetUv;
    #endif`,
    );
  };
  return m;
}

function bottle() {
  // A moulded base, finger grips, shoulder, neck and crown in a single mesh.
  return new T.LatheGeometry(
    [
      [0, -0.49],
      [0.124, -0.49],
      [0.148, -0.471],
      [0.153, -0.415],
      [0.146, -0.384],
      [0.148, -0.363],
      [0.152, -0.34],
      [0.146, -0.3],
      [0.147, 0.092],
      [0.153, 0.131],
      [0.144, 0.159],
      [0.153, 0.191],
      [0.15, 0.223],
      [0.132, 0.26],
      [0.083, 0.313],
      [0.063, 0.35],
      [0.063, 0.397],
      [0.071, 0.405],
      [0.072, 0.427],
      [0, 0.427],
    ].map(([r, h]) => new T.Vector2(r, h)),
    18,
  );
}
function palm() {
  const geo = new T.PlaneGeometry(1, 1, 4, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + 0.5,
      x = pos.getX(i);
    pos.setXYZ(
      i,
      x * (0.06 + 0.94 * Math.sin(t * Math.PI) ** 0.76),
      0.24 * Math.sin(t * Math.PI) - t * 0.25 - Math.abs(x) * 0.27,
      t - 0.5,
    );
  }
  geo.computeVertexNormals();
  return geo;
}
export function streetKit(scene: T.Scene, engine: T.WebGLRenderer) {
  engine.outputColorSpace = T.SRGBColorSpace;
  engine.toneMapping = T.ACESFilmicToneMapping;
  engine.toneMappingExposure = 1.04;
  const light = streetLights(scene, engine, false, false),
    bounce = daylight(scene, false),
    sky = skyDome(scene, false, new T.Color(0x8dcaf4));
  const contact = contacts(scene, 192),
    depth = solidDepth();
  const soft = new T.MeshStandardMaterial({ roughness: 0.8 });
  const lightMat = new T.MeshBasicMaterial({ toneMapped: false });
  const enamel = new T.MeshStandardMaterial({
    roughness: 0.31,
    metalness: 0.18,
  });
  const glass = new T.MeshStandardMaterial({
    roughness: 0.18,
    metalness: 0.32,
  });
  const leaf = new T.MeshLambertMaterial({ side: T.DoubleSide });
  const paving = ground("wall"),
    road = ground("road"),
    wall = finish("wall", 1, 2, 2),
    wood = finish("wood", 1),
    iron = finish("iron", 1, 2, 1);
  const coach = carFinish();
  const panels = coachwork();
  const materials = [
    soft,
    soft,
    soft,
    lightMat,
    lightMat,
    enamel,
    soft,
    soft,
    soft,
    road,
    wall,
    wood,
    iron,
    glass,
    glass,
    leaf,
    paving,
    ...panels.map(() => coach),
    soft,
    enamel,
  ];
  const box = () => new T.BoxGeometry();
  const geometries = [
    box(),
    new T.SphereGeometry(0.5, 10, 7),
    new T.CylinderGeometry(0.5, 0.5, 1, 12),
    box(),
    new T.TorusGeometry(0.46, 0.018, 5, 22),
    casting(),
    ...anatomy(),
    box(),
    box(),
    box(),
    casting(),
    bottle(),
    casting(),
    palm(),
    box(),
    ...panels,
    new T.TorusGeometry(0.393, 0.107, 8, 24),
    new T.CylinderGeometry(0.5, 0.5, 1, 24),
  ];
  const sizes = [
    4800,
    1650,
    1400,
    550,
    96,
    520,
    120,
    720,
    120,
    96,
    320,
    220,
    230,
    128,
    290,
    560,
    128,
    ...panels.map(() => 32),
    160,
    800,
  ];

  const meshes = geometries.map((geo, i) => {
    const b = new T.InstancedMesh(geo, materials[i], sizes[i]);
    b.frustumCulled = false;
    b.count = 0;
    b.instanceMatrix.setUsage(T.DynamicDrawUsage);
    b.castShadow = i !== 3 && i !== 4 && i !== 9 && i !== 16;
    if (i !== 15) b.customDepthMaterial = depth;
    b.receiveShadow = i !== 3 && i !== 4;
    scene.add(b);
    return b;
  });
  let last = -1;
  return {
    meshes,
    contact,
    begin(q: number) {
      if (q !== last) {
        last = q;
        light.quality(q);
        [road, wall, wood, iron, paving].forEach((m, i) => {
          m.normalScale.setScalar(q ? (i === 0 ? 0.76 : 0.57) : 0);
          m.needsUpdate = true;
        });
      }
      contact.reset(q);
      for (const b of meshes) b.count = 0;
    },
    end(x: number, z: number, t: number, yaw: number) {
      contact.flush();
      light.follow(x, z);
      sky.move(t, x, yaw);
    },
    dispose() {
      for (const b of meshes) {
        scene.remove(b);
        b.dispose();
        b.geometry.dispose();
      }
      for (const m of new Set(materials)) m.dispose();
      depth.dispose();
      contact.dispose();
      sky.dispose();
      light.dispose();
      bounce();
    },
  };
}
