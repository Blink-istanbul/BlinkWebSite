#!/usr/bin/env node
/**
 * Real client films → web media.
 *   node tools/media/client-films.mjs <folder with 1.mp4 … 20.mp4> [stills|loops|films|all] [id …]
 *
 * For every brand below it makes
 *   <id>-hero.jpg / .mp4 / -sd.mp4    a short silent loop cut from the film (no end cards, no subtitles)
 *   <id>-tall.jpg, -square.jpg, -a.jpg … stills
 *   <id>-film.jpg / .mp4 / -sd.mp4    the complete film with its own sound (-film-2, -film-3 for more films)
 * Existing files are kept. FORCE=1 makes them again. Afterwards: node tools/media/build.mjs . manifest
 */
import { execFile } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);
const IN = path.resolve(process.argv[2] ?? "."), what = process.argv[3] ?? "all", only = process.argv.slice(4), OUT = path.resolve("public/media");
const ff = (...a) => run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...a], { maxBuffer: 1e8 });
const on = (k) => what === "all" || what === k, skip = (f) => !process.env.FORCE && existsSync(f);

/** Picture area in 1/1000 of width and height. Some masters carry a thin dark line at the edge, two are letterboxed. */
const EDGE = [7, 7, 986, 986], FULL = [0, 0, 1000, 1000];
const box = { 2: [0, 124, 1000, 753], 3: [0, 101, 1000, 801], 15: EDGE, 16: EDGE, 19: EDGE };

/**
 * loop: [film, from, to] pieces, cut at the film's own cuts.   hero/tall/stills: [film, second, focus x 0–1, area?]
 * posters: the picture on the player, one per film.
 * area: a tighter picture area in 1/1000, used where burnt-in subtitles would show.
 */
const NOSUB8 = [110, 0, 770, 770];
const NOSIGN1 = [0, 0, 850, 850]; // the green sign in the corner would be cut in half by wide and upright pictures
const list = {
  deichmann: { films: [1], loop: [[1, 13.56, 17.46, NOSIGN1], [1, 20.36, 23.16, NOSIGN1], [1, 31.24, 33.08, NOSIGN1]], hero: [1, 20.92, .5, NOSIGN1], tall: [1, 21.6, .55, NOSIGN1], stills: { a: [1, 32.6, .5, NOSIGN1], b: [1, 15.12, .5, NOSIGN1], c: [1, 34.6, .5, NOSIGN1] }, posters: [[1, 10.9]] },
  folkart: { films: [2], loop: [[2, .04, 1.64], [2, 5.92, 8.56], [2, 36.24, 37.44], [2, 60.64, 61.96]], hero: [2, 6.6, .5], tall: [2, 70.0, .52], stills: { a: [2, 36.8, .5], b: [2, 61.4, .52], c: [2, 77.0, .5] }, posters: [[2, .8]] },
  fuzul: { films: [3], loop: [[3, 13.6, 19.4]], hero: [3, 16.9, .68], tall: [3, 33.7, .6], stills: { a: [3, 17.1, .5], b: [3, 28.1, .5], c: [3, 18.7, .5] }, posters: [[3, 13.9]] },
  tat: { films: [4], loop: [[4, .04, 1.44], [4, 3.52, 6.16], [4, 11.24, 13.4]], hero: [4, 5.6, .5], tall: [4, 12.6, .52], stills: { a: [4, 10.7, .4], b: [4, 4.2, .5], c: [4, 8.4, .5] }, posters: [[4, .7]] },
  netflix: { films: [5], loop: [[5, .5, 1.52], [5, 12.2, 14.6], [5, 16.0, 18.4]], hero: [5, 13.4, .5], tall: [5, 17.2, .56], square: [5, 3.2, .49], stills: { a: [5, .8, .5], b: [5, 21.0, .5] }, posters: [[5, 5.0]] },
  easycep: { films: [6], loop: [[6, 1.0, 4.2], [6, 32.16, 33.32]], hero: [6, 32.4, .5], tall: [6, 2.2, .5], stills: { a: [6, 18.7, .5], b: [6, 23.95, .55] }, posters: [[6, 3.0]] },
  englishhome: { films: [7], loop: [[7, 3.64, 6.04], [7, 7.88, 8.64], [7, 28.88, 32.1]], hero: [7, 31.2, .55], tall: [7, 29.5, .55, [0, 0, 1000, 890]], stills: { a: [7, 4.2, .5], b: [7, 5.4, .5], c: [7, 21.05, .4] }, posters: [[7, 33.6]] },
  luppo: { films: [8], loop: [[8, .3, 1.9, NOSUB8], [8, 2.04, 3.6, NOSUB8], [8, 6.68, 8.1, NOSUB8], [8, 8.24, 9.7, NOSUB8]], hero: [8, 2.9, .5, NOSUB8], tall: [8, 1.0, .68, [0, 0, 780, 780]], stills: { a: [8, 9.0, .5, NOSUB8], b: [8, 5.9, .45, [180, 200, 560, 560]] }, posters: [[8, 15.6]] },
  sahibinden: { films: [13, 9, 10], loop: [[13, 12.68, 14.9], [13, 15.3, 17.3], [9, 24.56, 27.6], [10, 10.76, 12.12]], hero: [13, 16.6, .5], tall: [13, 7.2, .5], stills: { a: [9, 25.4, .5], b: [10, 11.4, .5], c: [13, 31.6, .5] }, posters: [[13, 28.0], [9, 47.0], [10, 28.6]] },
  otto: { films: [12, 11], loop: [[11, 5.4, 8.0], [11, 12.56, 14.04], [12, 14.04, 17.84], [12, 21.04, 22.8]], hero: [12, 22.0, .5], tall: [12, 16.4, .5], stills: { a: [11, 6.4, .5], b: [11, 37.6, .5], c: [12, 5.0, .5], d: [11, 48.6, .4] }, posters: [[12, 19.6], [11, 23.0]] },
  kitchen: { hold: "brand not known yet", films: [15], loop: [[15, 1.4, 4.9], [15, 7.1, 11.3]], hero: [15, 8.4, .5], tall: [15, 19.4, .55], stills: { a: [15, 15.6, .5], b: [15, 3.8, .5] } },
  sevil: { films: [16], loop: [[16, .8, 4.7], [16, 4.92, 7.36], [16, 9.96, 12.6]], hero: [16, 12.0, .5], tall: [16, 6.2, .52], stills: { a: [16, 3.0, .5], b: [16, 8.6, .55], c: [16, 18.2, .45] }, posters: [[16, 13.8]] },
  hepsiburada: { films: [19], loop: [[19, .08, 1.52], [19, 11.68, 13.36], [19, 21.4, 23.36], [19, 28.52, 29.36], [19, 38.0, 39.36]], hero: [19, 22.4, .5], tall: [19, 12.6, .62], stills: { a: [19, 6.4, .5], b: [19, 28.9, .5], c: [19, 14.6, .5] }, posters: [[19, 44.2]] },
};

const src = (n) => `${IN}/${n}.mp4`;
const crop = (n, area) => {
  const [bx, by, bw, bh] = box[n] ?? FULL, [ax, ay, aw, ah] = area ?? FULL, f = (v) => (v / 1000).toFixed(4);
  return `crop=iw*${f(bw * aw / 1000)}:ih*${f(bh * ah / 1000)}:iw*${f(bx + bw * ax / 1000)}:ih*${f(by + bh * ay / 1000)}`;
};
/** Cuts a w:h picture out of the frame, keeping focus x in view. */
const frame = async (n, sec, focus, w, h, max, area, out) => {
  const png = (await run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-ss", String(sec), "-i", src(n), "-frames:v", "1", "-vf", `${crop(n, area)}`, "-f", "image2pipe", "-c:v", "png", "-"], { encoding: "buffer", maxBuffer: 1e8 })).stdout;
  const { width: W, height: H } = await sharp(png).metadata(), cw = Math.min(W, Math.round(H * w / h)), chh = Math.min(H, Math.round(W * h / w));
  const left = Math.min(W - cw, Math.max(0, Math.round(focus * W - cw / 2)));
  await sharp(png).extract({ left, top: Math.round((H - chh) / 2), width: cw, height: chh }).resize({ width: Math.min(max, cw) }).jpeg({ quality: 84, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(out);
};
const X = ["-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-map_metadata", "-1"];

async function loop(id, d) {
  const hd = `${OUT}/${id}-hero.mp4`, sd = `${OUT}/${id}-hero-sd.mp4`; if (skip(hd) && skip(sd)) return;
  const wide = d.loop.some(([n, , , a]) => box[n]?.[3] < 900 || a) ? 1600 : 1920, inputs = [], parts = [];
  d.loop.forEach(([n, a, b, area], i) => {
    inputs.push("-ss", String(a), "-t", String((b - a).toFixed(2)), "-i", src(n));
    parts.push(`[${i}:v]${crop(n, area)},scale=${wide}:${wide * 9 / 16}:force_original_aspect_ratio=increase:flags=lanczos,crop=${wide}:${wide * 9 / 16},setsar=1,fps=25,format=yuv420p,setpts=PTS-STARTPTS[v${i}]`);
  });
  const join = `${parts.join(";")};${d.loop.map((_, i) => `[v${i}]`).join("")}concat=n=${d.loop.length}:v=1,split[a][b];[b]scale=960:-2:flags=lanczos[s]`;
  await ff(...inputs, "-filter_complex", join, "-map", "[a]", "-an", ...X, "-g", "50", "-preset", "slow", "-crf", "24", "-maxrate", "3000k", "-bufsize", "6000k", hd, "-map", "[s]", "-an", ...X, "-g", "50", "-preset", "slow", "-crf", "27", "-maxrate", "1000k", "-bufsize", "2000k", sd);
  console.log("loop", id, Math.round(statSync(hd).size / 1e4) / 100, "MB");
}

async function film(id, n) {
  const hd = `${OUT}/${id}.mp4`, sd = `${OUT}/${id}-sd.mp4`; if (skip(hd) && skip(sd)) return;
  const rate = Number((await run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=bit_rate", "-of", "csv=p=0", src(n)])).stdout.trim().replace(",", ""));
  const sound = ["-c:a", "aac", "-b:a", "128k", "-ac", "2"], map = ["-map", "0:v:0", "-map", "0:a:0"];
  const small = [...map, "-vf", "scale=1280:720:flags=lanczos,format=yuv420p", ...X, "-g", "100", "-preset", "medium", "-crf", "27", "-maxrate", "1200k", "-bufsize", "2400k", ...sound, sd];
  // Files that already are web encodes are not compressed a second time.
  if (rate < 4e6) await ff("-hwaccel", "videotoolbox", "-i", src(n), ...map, "-c", "copy", "-movflags", "+faststart", "-map_metadata", "-1", hd, ...small);
  else await ff("-hwaccel", "videotoolbox", "-i", src(n), ...map, "-vf", "scale=1920:1080:flags=lanczos,format=yuv420p", ...X, "-g", "100", "-preset", "medium", "-crf", "23", "-maxrate", "3600k", "-bufsize", "7200k", ...sound, hd, ...small);
  console.log("film", id, Math.round(statSync(hd).size / 1e5) / 10, "MB");
}

const jobs = [];
for (const [id, d] of Object.entries(list).filter(([id, d]) => (only.length ? only.includes(id) : !d.hold))) {
  if (on("stills")) {
    const S = [["hero", d.hero, 16, 9, 1920], ["tall", d.tall, 4, 5, 1440], ...(d.square ? [["square", d.square, 1, 1, 1080]] : []), ...Object.entries(d.stills).map(([k, v]) => [k, v, 16, 9, 1920])];
    for (const [k, [n, sec, x, area], w, h, max] of S) if (!skip(`${OUT}/${id}-${k}.jpg`)) jobs.push(() => frame(n, sec, x, w, h, max, area, `${OUT}/${id}-${k}.jpg`));
  }
  d.films.forEach((n, i) => {
    const name = `${id}-film${i ? `-${i + 1}` : ""}`, poster = d.posters?.[i] ?? d.hero;
    if (on("stills") && !skip(`${OUT}/${name}.jpg`)) jobs.push(() => frame(poster[0], poster[1], .5, 16, 9, 1600, undefined, `${OUT}/${name}.jpg`));
    if (on("films")) jobs.push(() => film(name, n));
  });
  if (on("loops")) jobs.push(() => loop(id, d));
}
const width = what === "stills" ? 6 : 3;
await Promise.all(Array.from({ length: width }, async () => { while (jobs.length) await jobs.shift()(); }));
