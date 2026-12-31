import * as T from "three";
import alphabet from "./font.json";
const glyphs: Record<string, (string | number)[]> = alphabet;
// Rasterize once on load. Keep labels independent of native canvas/font APIs.
const W = 160,
  H = 88;
function raster(text: string, rgba: Uint16Array, offsetY: number) {
  const parts = text.split(" ");
  let lines = [text];
  if (parts.length > 1) {
    let best = 100;
    for (let i = 1; i < parts.length; i++) {
      const pair = [parts.slice(0, i).join(" "), parts.slice(i).join(" ")];
      const size = Math.max(...pair.map((p) => p.length));
      if (size < best) {
        best = size;
        lines = pair;
      }
    }
  }
  function advance(c: string) {
    return c === " " ? 9 : Number(glyphs[c][0]) + 1;
  }
  lines.forEach((line, j) => {
    const length = Array.from(line).reduce((l, c) => l + advance(c), 0);
    const scale = Math.min(152 / length, lines.length === 1 ? 2.1 : 1.44);
    let offset = 0;
    for (const c of line) {
      if (c !== " ") {
        const [w, hx] = glyphs[c] as [number, string];
        const h = hx.length / w;
        const outW =
            Math.round((offset + w) * scale) - Math.round(offset * scale),
          outH = Math.round(
            h * Math.max(scale, lines.length === 1 ? 1.75 : 1.27),
          );
        const start =
          Math.round((W - length * scale) / 2) + Math.round(offset * scale);
        for (let y = 0; y < outH; y++)
          for (let x = 0; x < outW; x++) {
            const alpha =
              parseInt(
                hx[Math.floor((y * h) / outH) * w + Math.floor((x * w) / outW)],
                16,
              ) * 17;
            const row =
              Math.round(H / 2 + (j - (lines.length - 1) / 2) * 39 - outH / 2) +
              y;
            rgba[(offsetY + H - row - 1) * W + start + x] =
              0xfff0 | (alpha / 17);
          }
      }
      offset += advance(c);
    }
  });
}
// The font already has 4-bit coverage. RGBA4 preserves it at half the cost.
function lettering(lines: string[]) {
  const rgba = new Uint16Array(W * H * lines.length);
  lines.forEach((line, i) => raster(line, rgba, H * i));
  const tex = new T.DataTexture(
    rgba,
    W,
    H * lines.length,
    T.RGBAFormat,
    T.UnsignedShort4444Type,
  );
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipMapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  const mat = new T.MeshBasicMaterial({
    map: tex,
    toneMapped: false,
    transparent: true,
    depthWrite: false,
  });
  return { tex, mat };
}
export function sign(text: string, width = 1.06, height = 0.59) {
  const { tex, mat } = lettering([text]);
  const mesh = new T.Mesh(new T.PlaneGeometry(width, height), mat);
  return {
    mesh,
    dispose() {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      tex.dispose();
      mat.dispose();
    },
  };
}

// One atlas and one draw for the whole stack. Collapsed quads use zero area.
export function targetNames(scene: T.Scene, names: string[]) {
  const { tex, mat } = lettering(names);
  const geo = new T.BufferGeometry(),
    n = names.length;
  const positions = new T.BufferAttribute(new Float32Array(n * 24), 3).setUsage(
    T.DynamicDrawUsage,
  );
  const uv = new T.BufferAttribute(new Float32Array(n * 16), 2);
  const indices: number[] = [];
  for (let i = 0; i < n; i++) {
    for (let face = 0; face < 2; face++) {
      const v = i * 8 + face * 4;
      indices.push(v, v + 1, v + 2, v + 2, v + 1, v + 3);
      for (let j = 0; j < 4; j++) uv.setXY(v + j, j % 2, (i + (j >> 1)) / n);
    }
  }
  geo.setIndex(indices);
  geo.setAttribute("position", positions);
  geo.setAttribute("uv", uv);
  const mesh = new T.Mesh(geo, mat);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const pt = new T.Vector3();
  return {
    set(i: number, m?: T.Matrix4) {
      for (let face = 0; face < 2; face++)
        for (let j = 0; j < 4; j++) {
          pt.set(0, 0, 0);
          if (m)
            pt.set(
              (j % 2 ? 0.53 : -0.53) * (face ? -1 : 1),
              0.028 + (j > 1 ? 0.295 : -0.295),
              face ? -0.553 : 0.553,
            ).applyMatrix4(m);
          positions.setXYZ(i * 8 + face * 4 + j, pt.x, pt.y, pt.z);
        }
      positions.needsUpdate = true;
    },
    dispose() {
      mesh.removeFromParent();
      geo.dispose();
      mat.dispose();
      tex.dispose();
    },
  };
}
