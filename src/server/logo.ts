import "server-only";
import type { Look } from "@/lib/logo";

/** `small` means that the file has too few pixels to look sharp on a good screen. */
export type LogoFile = Record<Look, Buffer> & { width: number; height: number; look: Look; small: boolean };
export const maxLogoBytes = 4 * 1024 * 1024;
const FORMATS = ["png", "jpeg", "webp", "svg", "gif", "heif", "tiff"], WORK = 1600, BOX = { width: 1200, height: 480 };
/** The light colour of the panel, the brightness below which a colour can hardly be seen on its black, and the grey below which a grey gets lighter when it is turned. */
const LIGHT = [245, 243, 239], DIM = 0.075, MID = 139, GREY = 1, DEEP = 2, BRIGHT = 3;

/**
 * Makes a logo ready for the dark panel. Companies keep theirs in every way there is: on white paper, on nothing, as a drawing, with a wide margin around it.
 * White or black paper goes, also inside the letters. A paper in any other colour belongs to the logo and stays. What is left is cut to its edge,
 * and comes in three ways, one for each look: `plate` is the logo as it is, `colour` keeps its colours and turns what would drown in the dark light,
 * and `white` is all one light colour. `look` is the one that suits the panel best. Null: this is no picture.
 */
export async function readLogo(file: Buffer): Promise<LogoFile | null> {
  const { default: sharp } = await import("sharp"), opts = { limitInputPixels: 6e7 };
  let px: Buffer, w: number, h: number;
  try {
    const meta = await sharp(file, opts).metadata(); if (!FORMATS.includes(meta.format ?? "") || !meta.width || !meta.height) return null;
    // A drawing has no size of its own, so it is drawn as large as it is needed.
    const src = meta.format === "svg" ? sharp(file, { ...opts, density: Math.min(2400, Math.max(72, (72 * WORK) / Math.max(meta.width, meta.height))) }) : sharp(file, opts);
    const { data, info } = await src.rotate().toColourspace("srgb").resize({ width: WORK, height: WORK, fit: "inside", withoutEnlargement: true }).ensureAlpha().raw({ depth: "uchar" }).toBuffer({ resolveWithObject: true });
    if (info.channels !== 4) return null; [px, w, h] = [data, info.width, info.height];
  } catch { return null; }

  const crop = () => {
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) if (px[i] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
    if (x1 < 0) return false;
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, out = Buffer.alloc(cw * ch * 4); for (let y = 0; y < ch; y++) px.copy(out, y * cw * 4, ((y + y0) * w + x0) * 4, ((y + y0) * w + x0 + cw) * 4);
    [px, w, h] = [out, cw, ch]; return true;
  };
  if (!crop()) return null;

  // The paper: one colour along the whole edge. Looked at two pixels further in, because the outermost line of a drawing is often covered by half only.
  const m = Math.min(2, (Math.min(w, h) - 1) >> 2), edge: number[] = []; for (let x = 0; x < w; x++) edge.push(m * w + x, (h - 1 - m) * w + x); for (let y = 0; y < h; y++) edge.push(y * w + m, y * w + w - 1 - m);
  const mid = (k: number) => edge.map((i) => px[i * 4 + k]).sort((a, b) => a - b)[edge.length >> 1], tone = [mid(0), mid(1), mid(2)];
  const plain = edge.filter((i) => px[i * 4 + 3] > 250 && tone.every((t, k) => Math.abs(px[i * 4 + k] - t) < 20)).length > edge.length * 0.96;
  /** How far a pixel is from a colour, from 0 to 1. Every strong colour is as far from white as black is. */
  const far = (i: number, from: number[]) => { let d = 0; for (let k = 0; k < 3; k++) d = Math.max(d, Math.abs(px[i * 4 + k] - from[k]) / Math.max(from[k], 255 - from[k])); return d; };

  const paper = plain && (Math.min(...tone) > 232 || Math.max(...tone) < 26);
  if (paper) {
    // The edge of a shape is a mix of its colour and the paper. The strongest pixel next to it knows the colour, and the two together say how much of it there is: no light rim stays.
    const n = w * h, was = Buffer.from(px), d = new Float32Array(n); let faint = 0, strong = 0; for (let i = 0; i < n; i++) { d[i] = far(i, tone); if (d[i] > 0.3) strong++; else if (d[i] > 0.003 && d[i] < 0.08) faint++; }
    const strongest = (r: number) => {
      const best = Uint32Array.from({ length: n }, (_, i) => i);
      for (const [step, len, at] of [[1, w, (i: number) => i % w], [w, h, (i: number) => (i / w) | 0]] as const) { const from = best.slice(); for (let i = 0; i < n; i++) for (let j = Math.max(-r, -at(i)), to = Math.min(r, len - 1 - at(i)); j <= to; j++) if (d[from[i + j * step]] > d[best[i]]) best[i] = from[i + j * step]; }
      return best;
    };
    // A JPEG leaves a haze of faint dots around everything dark. They lie in the same small square as the edge that made them.
    const near = strongest(Math.max(1, Math.round(Math.max(w, h) / 700))), haze = faint > strong * 0.12 ? strongest(9) : null;
    for (let i = 0; i < n; i++) {
      const j = near[i], v = d[j], mix = v ? d[i] / v : 0, there = haze && v < d[haze[i]] * 0.35 ? 0 : Math.min(1, Math.max(0, (v - 0.05) / 0.1));
      if (mix < 0.85) for (let k = 0; k < 3; k++) px[i * 4 + k] = was[j * 4 + k];
      px[i * 4 + 3] = Math.round(255 * mix * there);
    }
    if (!crop()) return null;
  }

  // Can it be read on #090909? And which parts of it are ink: whatever isn't white, on a coloured paper whatever isn't paper, and in a light logo the light itself.
  const n = w * h, lin = (c: number) => (c <= 10 ? c / 3294.6 : ((c / 255 + 0.055) / 1.055) ** 2.4), light = (i: number) => 0.2126 * lin(px[i * 4]) + 0.7152 * lin(px[i * 4 + 1]) + 0.0722 * lin(px[i * 4 + 2]);
  const top = (i: number) => Math.max(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]), low = (i: number) => Math.min(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]), white = [255, 255, 255];
  /** What a pixel is: nothing, a black or dark grey, a dark colour, or something that stands out on black. */
  const kind = new Uint8Array(n), greys: number[] = []; let all = 0, pale = 0, tint = 0, run = 0;
  for (let i = 0; i < n; i++) {
    const a = px[i * 4 + 3]; if (a < 16) continue; const v = light(i), hue = top(i) - low(i) > 36; all += a; if (far(i, white) < 0.25) pale += a;
    kind[i] = !hue && top(i) < MID ? GREY : hue && v < DIM ? DEEP : BRIGHT; if (a < 200) continue;
    if (kind[i] === GREY) greys.push(top(i)); else if (kind[i] === BRIGHT && hue) tint++;
  }
  // Every dark shape by itself. `open`: it stands on the panel's black and would drown there. `held`: it lies on a colour, like a black letter on a yellow sign, and is read against that.
  // `run` counts where a dark colour goes over into a lighter one little by little.
  const open = new Uint8Array(n), held = new Uint8Array(n), stack = new Int32Array(n), seen = new Uint8Array(n);
  for (let start = 0; start < n; start++) {
    if (seen[start] || !kind[start] || kind[start] === BRIGHT) continue;
    let end = 0, free = 0, shut = 0, snow = 0; stack[end++] = start; seen[start] = 1;
    for (let at = 0; at < end; at++) { const i = stack[at], x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w < n ? i + w : -1]) { if (j < 0 || !kind[j]) free++; else if (kind[j] === BRIGHT) { if (far(j, white) < 0.25) snow++; else shut++; if (kind[i] === DEEP && Math.max(...[0, 1, 2].map((k) => Math.abs(px[i * 4 + k] - px[j * 4 + k]))) < 14) run++; } else if (!seen[j]) { seen[j] = 1; stack[end++] = j; } } }
    const to = (shut + snow) * 9 < free ? open : (free + snow) * 9 < shut ? held : null; if (to) for (let at = 0; at < end; at++) to[stack[at]] = 1;
  }
  // Black letters next to a red sign: on the panel the letters turn light and the sign stays red, the way a designer would draw it. Not in a picture with shadows or runs of colour, which would be torn apart.
  const flat = (v: number[]) => { let rest = v; for (let round = 0; round < 3 && rest.length; round++) { const bins = new Uint32Array(32); for (const g of rest) bins[g >> 3]++; const g0 = bins.indexOf(Math.max(...bins)) * 8 + 4; rest = rest.filter((g) => Math.abs(g - g0) > 12); } return rest.length <= v.length * 0.2; };
  const turn = tint * 255 > all * 0.04 && run * run < n * 0.0004 && flat(greys), turned = Buffer.from(px); let fine = 0;
  for (let i = 0; i < n; i++) {
    if (turn && open[i]) { const m = kind[i] === DEEP ? 1 : Math.min(1, 1.25 * (1 - top(i) / 255)); for (let k = 0; k < 3; k++) turned[i * 4 + k] = Math.round(LIGHT[k] * m); }
    if (kind[i] && ((turn && open[i]) || held[i] || light(i) > DIM)) fine += px[i * 4 + 3];
  }

  const tile = plain && !paper, isPale = !tile && pale > all * 0.8, ink = new Float32Array(n), of = (i: number) => (tile ? far(i, tone) : isPale ? 1 : held[i] ? 0 : far(i, white));
  const some: number[] = []; for (let i = 0, step = Math.max(1, Math.floor(n / 2e4)); i < n; i += step) if (px[i * 4 + 3] > 200) { const v = of(i); if (v > 0.1) some.push(v); }
  const full = (some.sort((a, b) => a - b)[Math.floor(some.length * 0.9)] ?? 1) * 0.6;
  for (let i = 0; i < n; i++) ink[i] = Math.min(1, Math.max(0, of(i) - 0.04) / full) * px[i * 4 + 3];

  const raw = { raw: { width: w, height: h, channels: 4 as const } }, one = Buffer.alloc(n * 4); for (let i = 0; i < n; i++) { LIGHT.forEach((v, k) => { one[i * 4 + k] = v; }); one[i * 4 + 3] = Math.round(ink[i]); }
  const webp = async (b: Buffer) => { const s = sharp(b, raw).resize({ ...BOX, fit: "inside", withoutEnlargement: true }), fine = await s.clone().webp({ lossless: true, effort: 5 }).toBuffer({ resolveWithObject: true }); return fine.data.length < 180_000 ? fine : s.webp({ quality: 90, alphaQuality: 95 }).toBuffer({ resolveWithObject: true }); };
  const [plate, colour, mono] = await Promise.all([webp(px), webp(turned), webp(one)]);
  return { plate: plate.data, colour: colour.data, white: mono.data, width: plate.info.width, height: plate.info.height, look: fine > all * 0.85 ? "colour" : "white", small: w * h < 4 * 4300 && Math.max(w, h) < 380 };
}
