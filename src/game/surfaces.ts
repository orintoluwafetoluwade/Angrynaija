import * as T from "three";
import { inflateSync } from "fflate";
import { toByteArray } from "base64-js";
import pack from "./materials.json";

type Surface = "road" | "wood" | "wall" | "iron";
type Tile = Exclude<keyof typeof pack, "light">;
// Retain only a bounded set of decoded pixels between retries. GL textures
// belong to the material that creates them and are released at teardown.
const pixels = new Map<Tile, Uint8Array<ArrayBuffer>>();
function decode(name: Tile) {
  const { bytes } = pack[name];
  if (!pixels.has(name)) {
    const data = inflateSync(toByteArray(bytes)).slice();
    // Roll off the near-black creases in the repeating asphalt albedo once,
    // before mip generation. Preserve the grain and separate modelled cracks.
    if (name === "road") {
      for (let i = 0; i < data.length; i += 4) {
        const lift = Math.max(0, 72 - data[i + 1]) * 0.82;
        for (let c = i; c < i + 3; c++)
          data[c] = Math.min(255, Math.round(data[c] + lift));
      }
    }
    pixels.set(name, data);
  }
}
// Decode one tile per frame while the player is choosing a mode. The
// renderer can still request any remaining tile synchronously on entry.
export function warmSurfaces() {
  const queue = (Object.keys(pack) as (keyof typeof pack)[]).filter(
    (k): k is Tile => k !== "light" && !pixels.has(k),
  );
  let next = 0;
  function advance() {
    const tile = queue.shift();
    if (tile) decode(tile);
    if (queue.length) next = requestAnimationFrame(advance);
  }
  next = requestAnimationFrame(advance);
  return () => cancelAnimationFrame(next);
}
function texture(name: Tile, linear = false) {
  decode(name);
  const { w, h } = pack[name];
  const tex = new T.DataTexture(pixels.get(name)!, w, h);
  tex.colorSpace = linear ? T.NoColorSpace : T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = T.LinearMipMapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
export function finish(id: Surface, q: number, rx = 1, ry = 1) {
  const map = texture(id),
    normalMap = q ? texture((id + "N") as Tile, true) : null;
  map.repeat.set(rx, ry);
  normalMap?.repeat.set(rx, ry);
  const steel = id === "iron";
  const mat = new T.MeshStandardMaterial({
    map,
    normalMap,
    metalness: steel ? 0.32 : 0,
    roughness: steel ? 0.76 : 0.96,
  });
  if (normalMap) {
    mat.normalScale.setScalar(id === "road" ? 0.92 : 0.8);
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        "#include <roughnessmap_fragment>\nroughnessFactor *= mix(.52,1.,texture2D(normalMap,vNormalMapUv).a);",
      );
    };
  }
  mat.addEventListener("dispose", () => {
    map.dispose();
    normalMap?.dispose();
  });
  return mat;
}
export function daylight(scene: T.Scene, rain: boolean) {
  const probe = new T.LightProbe(
    new T.SphericalHarmonics3().fromArray(pack.light),
    rain ? 0.82 : 0.64,
  );
  scene.add(probe);
  return () => scene.remove(probe);
}
export function skyDome(scene: T.Scene, wet: boolean, tint: T.Color) {
  const map = texture("sky");
  map.wrapT = T.ClampToEdgeWrapping;
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: {
        photo: { value: map },
        offset: { value: 0 },
        tint: { value: tint },
        storm: { value: wet ? 1 : 0 },
      },
      depthWrite: false,
      depthTest: false,
      vertexShader:
        "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}",
      fragmentShader: `varying vec2 v; uniform sampler2D photo;uniform float offset,storm;uniform vec3 tint;
  void main(){
   vec3 sky=texture2D(photo,vec2(v.x*.32+offset,.61-v.y*.30)).rgb;
   vec3 haze=mix(vec3(1.,.69,.38),vec3(.34,.44,.52),storm);
   sky=mix(sky,tint,.22)*mix(1.,.46,storm);
   gl_FragColor=vec4(mix(haze,sky,smoothstep(.37,.96,v.y)),1.);
   #include <colorspace_fragment>
  }`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -100;
  scene.add(sky);
  return {
    move(time: number, pan: number, yaw: number) {
      sky.material.uniforms.offset.value =
        0.15 + time * 0.0013 + pan * 0.004 - yaw * 0.17;
    },
    dispose() {
      sky.removeFromParent();
      sky.geometry.dispose();
      sky.material.dispose();
      map.dispose();
    },
  };
}
