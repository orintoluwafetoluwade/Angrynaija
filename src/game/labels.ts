import * as T from "three";
import alphabet from "./font.json";
const glyphs: Record<string, (string | number)[]> = alphabet;
// Rasterize once on load. Keep labels independent of native canvas/font APIs.
export function sign(text: string, width = 1.06, height = 0.59) {
  const W = 160,
    H = 88,
    rgba = new Uint8Array(W * H * 4);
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
            const index = ((H - row - 1) * W + start + x) * 4;
            rgba[index] = rgba[index + 1] = rgba[index + 2] = 255;
            rgba[index + 3] = alpha;
          }
      }
      offset += advance(c);
    }
  });
  const tex = new T.DataTexture(rgba, W, H);
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipMapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  const mat = new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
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
