/**
 * Hero loop and showreel.
 * The loop is the opening of the site. It is cut from real client films only: nothing generated belongs in it.
 * The showreel starts with the same four films and goes on with the generated ones.
 *
 * A film keeps its own plain cuts. Between two films there is a blink: two curved lids close, the scene changes behind them, they open again.
 * The loop is cut twice: landscape for screens, upright for phones (showreel-loop-sd).
 * Both are silent. The music of the site is a loop of its own (music.mjs) and rests while a film is open.
 *
 *   REEL=loop|full node tools/media/build.mjs <dir> reel
 * Client films: Örnek_İşler/<number>.mp4 (or CLIENT=<folder>). Generated films: <dir>/seq/<name>.mov, or the published file when that master is gone.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { lid } from "../../src/lib/lids.ts";

const FPS = 25, W = 1920, H = 1080;
const CLOSE = 5, OPEN = 8; // frames
/** Even quality from picture to picture: with the usual settings the grain of a dark, calm shot jumps at every full picture. */
const STEADY = ["-g", "100", "-x264-params", "mbtree=0:ipratio=1.1:pbratio=1.1"];
const BT709 = ["-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1"];
const ease = { in: (t) => t * t, out: (t) => 1 - (1 - t) ** 3 };

/** Picture areas in 1/1000 of width and height. */
const DEICHMANN = [0, 0, 850, 850]; // without the green sign in the corner
const FOLKART = (left) => [left, 124, 753, 753]; // the film is letterboxed; left moves the subject beside the headline
/**
 * One shot: [source, from, to, options]. Source is a film number or the name of a generated film.
 *   area   part of the frame that is used          slow   2 = half speed, with pictures calculated in between
 *   x      where the subject stands across the whole frame, for the upright cut
 *   light  how much light the left and the right side keep (the headline stands on the left)
 *   tall   the same for the top and the bottom of the upright cut
 *   dim    [x, y, width, height, light]: a soft round shade, for a neon sign that stands behind the headline
 *   only   "wide" or "tall": the shot belongs to one of the two cuts
 */
const LOOP = [
  [[1, 20.36, 21.12, { area: DEICHMANN, slow: 2, x: .5, light: [.5, 1], tall: [1, .8] }], [1, 21.12, 22, { area: DEICHMANN, slow: 2, x: .5, light: [.6, 1], dim: [.4, .5, .34, .52, .3], tall: [1, .8] }], [1, 25.76, 27.84, { area: DEICHMANN, x: .6 }]],
  [[2, 53.96, 55.92, { area: FOLKART(0), x: .5, light: [.5, .84], tall: [.86, .56] }], [2, 60.64, 62.04, { area: FOLKART(18), x: .515, light: [.46, .82], tall: [.82, .56] }], [2, 69.16, 70.72, { area: FOLKART(0), x: .53, light: [.5, .82], tall: [.82, .56] }]],
  [[4, 10.24, 11.16, { x: .56, light: [.52, 1], tall: [1, .46] }], [4, 11.16, 13.44, { x: .5, light: [.6, .92], tall: [.92, .5] }]],
  // Two people do not fit into an upright picture, so phones see them one after the other.
  [[5, 2.2, 4.08, { only: "wide", area: [170, 0, 750, 750], light: [.48, .78] }], [5, 12.12, 14.12, { only: "wide", area: [80, 0, 765, 765], light: [.48, .78] }], [5, 10.2, 12.08, { only: "tall", x: .5, tall: [.84, .52] }], [5, 15.92, 17.92, { only: "tall", x: .56, tall: [.84, .52] }]],
];
const one = (name, from, length = 2.3) => [[name, from, from + length]];
const FULL = [
  [[1, 10.28, 11.56, { area: DEICHMANN }], [1, 12.36, 13.4, { area: DEICHMANN }], [1, 20.36, 21.12, { area: DEICHMANN }], [1, 21.12, 22, { area: DEICHMANN }], [1, 25.76, 27.84, { area: DEICHMANN }]],
  [[2, .04, 1.72, { area: FOLKART(60) }], [2, 53.96, 55.92, { area: FOLKART(124) }], [2, 60.64, 62.04, { area: FOLKART(124) }], [2, 69.16, 70.72, { area: FOLKART(140) }]],
  [[4, .04, 1.48], [4, 10.24, 11.16], [4, 11.16, 13.44]],
  [[5, .4, 1.64], [5, 1.64, 4.08]],
  one("perfume", .3, 2.6), one("car", 0, 2.6), one("coffee", 5.6), one("hunger", .3), one("skin", 4.9, 2.6), one("darkmatter", .5), one("lab-gravity", 0, 2.6), one("afterearth", 0, 2.6), one("lab-coffee", .4), one("lab-water", .2), one("lab-green", 2.4, 2.8), one("lab-mars", 4.55, 2.5),
  [["end", 0, 3]],
];
/** Second of the poster, inside the first film. The poster of the loop is the first thing anybody sees. */
const POSTER = { loop: 1.12, full: 2.9 };

async function lids(dir) {
  // Same geometry as the eyelids on the site (src/lib/lids.ts).
  const poly = (k, which) => lid(k, which).slice(8, -1).split(",").map((p) => { const [x, y] = p.trim().split(" ").map(parseFloat); return `${(x / 100) * W},${(y / 100) * H}`; }).join(" ");
  const frame = (name, k) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${k > 0 ? `<polygon points="${poly(k, "top")}" fill="#090909"/><polygon points="${poly(k, "bottom")}" fill="#090909"/>` : ""}</svg>`)).png().toFile(`${dir}/${name}.png`);
  for (let i = 0; i < CLOSE; i++) await frame(`c_${String(i).padStart(2, "0")}`, ease.in((i + 1) / CLOSE));
  for (let i = 0; i < OPEN; i++) await frame(`o_${String(i).padStart(2, "0")}`, 1 - ease.out(i / (OPEN - 1)));
}

/** The original logo's own vectors, untouched, on obsidian. */
async function endCard(file) {
  const src = readFileSync("src/components/ui/Logo.tsx", "utf8"), paths = [...src.matchAll(/^\s+(?:b|l|i|n|k|dot): "([^"]+)"/gm)].map((m) => `<path d="${m[1]}"/>`).join(""), s = 900 / 2313;
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#090909"/><g fill="#F5F3EF" transform="translate(${(W - 900) / 2} ${(H - 1013 * s) / 2}) scale(${s})">${paths}</g></svg>`)).png().toFile(file);
}

/** A soft flag in front of the lamp: 16-bit picture that runs from one amount of light to another. */
function flag(file, w, h, [from, to], down, [cx, cy, cw, ch, keep] = [0, 0, 1, 1, 1]) {
  const px = Buffer.alloc(w * h * 6), soft = (t) => { const s = Math.min(1, Math.max(0, t)); return s * s * (3 - 2 * s); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const side = from + (to - from) * soft(down ? (y / h - .15) / .35 : (x / w - .25) / .5), spot = 1 - (1 - keep) * soft(1.6 * (1 - Math.hypot((x / w - cx) / (cw / 2), (y / h - cy) / (ch / 2))));
    const v = Math.round(side * spot * 65535), at = (y * w + x) * 6;
    px.writeUInt16BE(v, at); px.writeUInt16BE(v, at + 2); px.writeUInt16BE(v, at + 4);
  }
  writeFileSync(file, Buffer.concat([Buffer.from(`P6\n${w} ${h}\n65535\n`), px]));
}

/** The largest w:h window inside the area, around the subject. Even numbers, 1920×1080 source. */
function win(area, w, h, x) {
  const [ax, ay, aw, ah] = area.map((v, i) => v / 1000 * (i % 2 ? H : W)), ch = Math.min(ah, aw * h / w), cw = ch * w / h, even = (v) => Math.floor(v / 2) * 2;
  return `crop=${even(cw)}:${even(ch)}:${even(Math.min(ax + aw - cw, Math.max(ax, (x ?? (ax + aw / 2) / W) * W - cw / 2)))}:${even(ay + (ah - ch) / 2)}`;
}

export async function reel({ IN, OUT, ff }) {
  const only = process.env.REEL, CLIENT = path.resolve(process.env.CLIENT ?? "Örnek_İşler"); // REEL=loop or REEL=full builds just one
  const master = (name) => (existsSync(`${IN}/seq/${name}.mov`) ? `${IN}/seq/${name}.mov` : path.resolve(`public/media/${[`${name}-hero`, name].find((id) => existsSync(`public/media/${id}.mp4`))}.mp4`));

  const make = async (name, films, isLoop) => {
    const tmp = path.join(IN, `reel-${name}`); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
    await lids(tmp); await endCard(`${tmp}/end.png`);

    /** One film: its shots one after the other, a lid opening at the start and closing at the end. Returns the number of frames. */
    const part = async (shots, file, [w, h], last) => {
      const upright = h > w, inputs = [], graph = []; let n = 0, frames = 0;
      const add = (...a) => { inputs.push(...a); return n++; };
      for (const [i, [src, from, to, o = {}]] of shots.entries()) {
        const real = typeof src === "number", rate = real ? 25 : 24, slow = o.slow ?? 1;
        // Generated films run at 24 pictures a second. They play a touch faster here, so every picture is used exactly once.
        const taken = Math.round((to - from) * rate), out = src === "end" ? Math.round((to - from) * FPS) : slow > 1 ? taken * slow - slow : taken;
        const v = src === "end" ? add("-loop", "1", "-framerate", String(FPS), "-t", String(to - from), "-i", `${tmp}/end.png`) : add("-ss", (Math.max(0, from - .5 / rate)).toFixed(4), "-t", (to - from + .4).toFixed(3), "-i", real ? `${CLIENT}/${src}.mp4` : master(src));
        const steps = src === "end" ? `scale=${w}:${h}` : [`trim=end_frame=${taken}`, `setpts=N/${FPS}/TB`, win(o.area ?? [0, 0, 1000, 1000], w, h, upright ? o.x : undefined), slow > 1 && `setpts=${slow}*PTS,minterpolate=fps=${FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none`, `scale=${w}:${h}:flags=lanczos+accurate_rnd`].filter(Boolean).join(",");
        const light = isLoop ? (upright ? o.tall : o.light) : null;
        graph.push(`[${v}:v]${steps},setsar=1,fps=${FPS},trim=end_frame=${out},setpts=PTS-STARTPTS,format=${light ? "gbrp16le" : "gbrp"}[v${i}]`);
        if (light) {
          const f = `${file}_${i}.ppm`; flag(f, w, h, light, upright, upright ? undefined : o.dim); const m = add("-loop", "1", "-framerate", String(FPS), "-t", String(out / FPS + 1), "-i", f);
          graph.push(`[${m}:v]format=gbrp16le,setsar=1[m${i}]`, `[v${i}][m${i}]blend=all_mode=multiply:shortest=1,format=gbrp[x${i}]`);
        } else graph.push(`[v${i}]null[x${i}]`);
        frames += out;
      }
      const o = add("-framerate", String(FPS), "-i", `${tmp}/o_%02d.png`), c = add("-framerate", String(FPS), "-i", `${tmp}/c_%02d.png`);
      graph.push(`${shots.map((_, i) => `[x${i}]`).join("")}concat=n=${shots.length}:v=1,setpts=N/${FPS}/TB[a]`, `[${o}:v]scale=${w}:${h},setpts=PTS-STARTPTS[o]`, "[a][o]overlay=eof_action=pass:format=gbrp[b]");
      if (!last) graph.push(`[${c}:v]scale=${w}:${h},setpts=PTS-STARTPTS+${frames - CLOSE}/${FPS}/TB[c]`, "[b][c]overlay=eof_action=pass:format=gbrp[d]");
      await ff(...inputs, "-filter_complex", `${graph.join(";")};[${last ? "b" : "d"}]scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd,format=yuv420p[z]`, "-map", "[z]", "-frames:v", String(frames), "-r", String(FPS), "-c:v", "libx264", "-crf", "10", "-preset", "veryfast", ...BT709, file);
      return frames;
    };

    const cut = async (list, size) => {
      const files = films.map((_, i) => `${tmp}/${list}_${String(i).padStart(2, "0")}.mov`), counts = [];
      for (let i = 0; i < films.length; i += 4) counts.push(...await Promise.all(films.slice(i, i + 4).map((shots, k) => part(shots.filter(([, , , o]) => !o?.only || o.only === list), files[i + k], size, i + k === films.length - 1 && !isLoop))));
      writeFileSync(`${tmp}/${list}.txt`, files.map((p) => `file '${p}'`).join("\n")); return counts;
    };
    const [counts] = await Promise.all([cut("wide", [W, H]), isLoop && cut("tall", [608, 1080])]);
    const id = isLoop ? "showreel-loop" : "showreel", all = (list) => ["-f", "concat", "-safe", "0", "-i", `${tmp}/${list}.txt`, "-an", "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", ...STEADY, ...BT709, "-preset", "slow"];
    await Promise.all([
      ff(...all("wide"), "-crf", isLoop ? "28" : "27", "-maxrate", isLoop ? "3000k" : "3800k", "-bufsize", "8000k", `${OUT}/${id}.mp4`),
      ff(...all(isLoop ? "tall" : "wide"), ...(isLoop ? [] : ["-vf", "scale=960:-2"]), "-crf", isLoop ? "29" : "30", "-maxrate", isLoop ? "1200k" : "1000k", "-bufsize", "3000k", `${OUT}/${id}-sd.mp4`),
      ff("-ss", String(POSTER[name]), "-i", `${tmp}/wide_00.mov`, "-frames:v", "1", "-q:v", "2", `${OUT}/${id}.jpg`),
    ]);
    console.log("reel", id, counts.reduce((a, b) => a + b, 0) / FPS, "s,", counts.map((n) => n / FPS).join(" + "));
  };
  await Promise.all([only !== "full" && make("loop", LOOP, true), only !== "loop" && make("full", FULL, false)]);
}
