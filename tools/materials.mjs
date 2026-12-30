// Rebuild with node tools/materials.mjs <download directory>. See ART-LICENSES.md.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { deflateRawSync } from "node:zlib";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import * as T from "three";
const root = process.argv[2];
const out = {};
function pack(name, w, h, bytes) {
  out[name] = {
    w,
    h,
    bytes: deflateRawSync(bytes, { level: 9 }).toString("base64"),
  };
}
for (const [name, id] of Object.entries({
  road: "asphalt_02",
  wall: "rough_plaster_03",
  wood: "wood_planks_dirt",
  iron: "rusty_metal_02",
})) {
  const n = name === "road" ? 512 : 256;
  const read = (tag, fmt) =>
    execFileSync("convert", [
      root + "/" + id + "_" + tag + ".jpg",
      "-resize",
      n + "x" + n,
      "-flip",
      "-depth",
      "8",
      fmt + ":-",
    ]);
  const rgb = read("Diffuse", "rgb"),
    normal = read("nor_gl", "rgb"),
    rough = read("Rough", "gray");
  const data = Buffer.alloc(n * n * 4),
    bump = Buffer.alloc(n * n * 4);
  let avg = rgb.reduce((a, b) => a + b, 0) / rgb.length;
  for (let i = 0; i < n * n; i++) {
    for (let j = 0; j < 3; j++) {
      data[i * 4 + j] =
        Math.max(
          0,
          Math.min(
            255,
            (rgb[3 * i + j] - avg) * (name === "wall" ? 2.6 : 1.42) +
              { road: 91, wall: 212, iron: 186, wood: 168 }[name],
          ),
        ) & 248;
      bump[i * 4 + j] = normal[3 * i + j] & 248;
    }
    data[i * 4 + 3] = 255;
    bump[i * 4 + 3] = 255;
    // Store roughness with the normal in its unused alpha channel.
    bump[i * 4 + 3] = rough[i] & 240;
  }
  pack(name, n, n, data);
  pack(name + "N", n, n, bump);
}
const src = fs.readFileSync(
  root + "/kloofendal_48d_partly_cloudy_puresky_hdri.hdr",
);
const {
  width: w,
  height: h,
  data,
} = new RGBELoader()
  .setDataType(T.FloatType)
  .parse(src.buffer.slice(src.byteOffset, src.byteOffset + src.byteLength));
const sh = new T.SphericalHarmonics3(),
  dir = new T.Vector3(),
  rgb = new T.Vector3(),
  basis = Array(9).fill(0);
const sky = Buffer.alloc(w * h * 4);
let weight = 0;
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4,
      theta = (Math.PI * (y + 0.5)) / h,
      phi = (x * 2 * Math.PI) / w;
    dir.setFromSphericalCoords(1, theta, phi);
    T.SphericalHarmonics3.getBasisAt(dir, basis);
    rgb.fromArray(data, i).clampScalar(0, 20);
    const a = Math.sin(theta);
    weight += a;
    for (let j = 0; j < 9; j++)
      sh.coefficients[j].addScaledVector(rgb, a * basis[j]);
    for (let j = 0; j < 3; j++) {
      const f = data[i + j] * 0.65;
      sky[i + j] = (255 * Math.pow(f / (1 + f), 0.4545)) & 252;
    }
    sky[i + 3] = 255;
  }
sh.scale((4 * Math.PI) / weight);
out.light = sh.toArray();
pack("sky", w, h, sky);
fs.writeFileSync("src/game/materials.json", JSON.stringify(out));
