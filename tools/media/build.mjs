#!/usr/bin/env node
/**
 * Turns raw renders into web media.
 *   node tools/media/build.mjs <renders dir> [stills|boards|films|loops|reel|manifest|all]
 * Input:  <dir>/stills/*.png and <dir>/seq/<name>/f_####.png
 * Output: public/media/*.jpg|mp4 and src/content/media.generated.json
 */
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);
const IN = path.resolve(process.argv[2] ?? "."), what = process.argv[3] ?? "all";
const OUT = path.resolve("public/media"); mkdirSync(OUT, { recursive: true });
const ff = (...a) => run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...a], { maxBuffer: 1e8 });
const on = (k) => what === "all" || what === k;
const frames = (n) => (existsSync(`${IN}/seq/${n}`) ? readdirSync(`${IN}/seq/${n}`).filter((f) => f.endsWith(".png")).sort().map((f) => `${IN}/seq/${n}/${f}`) : []);
const newer = (out) => !process.env.FORCE && existsSync(out);
/** Generated films (Dreamina, see tools/media/dreamina.md): <dir>/films/<name>.mp4 → <id>. Closed by smooth.py or one-take.mjs: the last frame equals the first and is dropped. */
const FILMS = { perfume: "perfume-hero", hunger: "hunger-hero", car: "car-hero", afterearth: "afterearth-hero", darkmatter: "darkmatter-hero", "lab-gravity": "lab-gravity", "lab-water": "lab-water", "lab-planet": "lab-planet", "lab-green": "lab-green", "lab-coffee": "lab-coffee", "lab-mars": "lab-mars", coffee: "coffee-hero", skin: "skin-hero" };
/** Loops cut from Seedance 2.5 films. They carry their own grain and run longer than the others. */
const TAKE = new Set(["lab-green", "lab-coffee", "lab-mars", "coffee", "skin"]);
/** One keyframe for the whole loop and the same care for every frame. A keyframe every two seconds makes the grain of dark, calm pictures jump. */
const STEADY = ["-g", "300", "-x264-params", "mbtree=0:ipratio=1.1:pbratio=1.1"];
/** Films that are also shown whole, with their own sound: <dir>/films/<id>.mp4 → [seconds, second of the poster]. Cut by green-light.mjs and one-take.mjs. */
const WHOLE = { "lab-green-film": [15, 11.4], "lab-coffee-film": [8, 7], "lab-mars-film": [8, 6.5] };
const SEQ = { track: "track-hero", watch: "watch-hero", device: "device-hero", elsewhere: "elsewhere-hero", little: "little-hero" };

if (on("stills")) {
  for (const f of readdirSync(`${IN}/stills`).filter((x) => x.endsWith(".png") && !x.startsWith("t_"))) {
    const id = f.slice(0, -4) === "process-normal" ? "process-sketch" : f.slice(0, -4), out = `${OUT}/${id}.jpg`;
    if (newer(out)) continue;
    if (id === "process-sketch") { await sketch(`${IN}/stills/process-final.png`, `${IN}/stills/process-normal.png`, out, 1920, 1080); continue; }
    await sharp(`${IN}/stills/${f}`).jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(out);
  }
}

/** Pencil drawing: edges from the render, a few soft tones, paper grain. */
async function sketch(src, edgeSrc, out, w, h) {
  const grey = await sharp(src).resize(w, h, { fit: "cover" }).greyscale().normalise().raw().toBuffer();
  const lum = await sharp(edgeSrc).resize(w, h, { fit: "cover" }).blur(1.1).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const soft = await sharp(src).resize(w, h, { fit: "cover" }).greyscale().normalise().blur(w / 160).raw().toBuffer();
  const c = lum.info.channels, d = lum.data, px = Buffer.alloc(w * h);
  const at = (x, y, k) => d[(Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * c + k];
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < h; y++) {
    const wob = Math.round(Math.sin(y / 37) * 1.2);
    for (let x = 0; x < w; x++) {
      let e = 0;
      for (let k = 0; k < Math.min(3, c); k++) {
        const gx = at(x + 1 + wob, y, k) - at(x - 1 + wob, y, k), gy = at(x, y + 1, k) - at(x, y - 1, k);
        e = Math.max(e, Math.hypot(gx, gy));
      }
      const tone = soft[y * w + x] / 255;
      // two directions of hatching, only in shadow
      const drift = Math.sin(x / 61) * 3 + Math.sin(y / 43) * 4;
      const h1 = (x + y * .8 + drift + 9000) % 15 < 1.3 ? 1 : 0, h2 = (x - y * .5 + drift + 9000) % 19 < 1.2 && Math.sin((x + y) / 130) > .1 ? 1 : 0;
      let ink = Math.min(1, Math.max(0, (e - 5) / 34)) * .92 + (tone < .3 ? h1 * .3 * (1 - tone / .3) : 0) + (tone < .08 ? h2 * .22 : 0);
      ink *= .72 + rnd() * .28;
      px[y * w + x] = Math.round(243 - Math.min(1, ink) * 205 - rnd() * 7);
    }
  }
  void grey;
  await sharp(px, { raw: { width: w, height: h, channels: 1 } }).blur(.45).tint({ r: 245, g: 243, b: 239 }).jpeg({ quality: 80, mozjpeg: true }).toFile(out);
}

if (on("boards")) {
  for (const name of Object.keys(SEQ)) {
    const fr = frames(name); if (fr.length < 3) continue;
    const pick = [fr[0], fr[Math.floor(fr.length / 2)], fr[fr.length - 1]];
    for (let i = 0; i < 3; i++) {
      const out = `${OUT}/${name}-board-${i + 1}.jpg`; if (newer(out)) continue;
      let src = pick[i];
      // The third frame is a tighter crop, the way boards mark a push-in.
      if (i === 2) { src = await sharp(pick[2]).extract({ left: 260, top: 146, width: 760, height: 428 }).toBuffer(); }
      await sketch(src, src, out, 1200, 675);
    }
  }
}

if (on("films")) {
  // One film after the other: each keeps the whole computer busy.
  for (const [name, id] of Object.entries(FILMS).filter(([n]) => existsSync(`${IN}/films/${n}.mp4`))) {
    // Downloads are 10-bit with 24 frames spread unevenly over a 60 fps clock. Space them evenly and drop the last frame (it equals the first).
    const src = `${IN}/films/${name}.mp4`, count = Number((await run("ffprobe", ["-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", src])).stdout.trim().replace(",", ""));
    const graded = TAKE.has(name);
    const even = (w) => ["-vf", `trim=end_frame=${count - 1},setpts=N/24/TB,scale=${w}:-2:flags=lanczos+accurate_rnd,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709`, "-r", "24"], enc = ["-an", "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-preset", "slow", ...STEADY];
    mkdirSync(`${IN}/seq`, { recursive: true });
    await Promise.all([
      ff("-i", src, ...even(1920), ...enc, "-crf", "23", "-maxrate", graded ? "2600k" : "4200k", "-bufsize", graded ? "5200k" : "8000k", `${OUT}/${id}.mp4`),
      ff("-i", src, ...even(960), ...enc, "-crf", "26", "-maxrate", "1300k", "-bufsize", "2600k", `${OUT}/${id}-sd.mp4`),
      ff("-i", src, ...even(1920), "-an", "-c:v", "libx264", "-crf", "10", "-preset", "fast", `${IN}/seq/${name}.mov`), // master for the showreel
    ]);
    console.log("film", id);
  }
  const x264 = ["-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-g", "48", "-preset", "slow", "-r", "24"], sound = ["-ar", "48000", "-c:a", "aac", "-b:a", "160k"];
  // The poster is a frame of the film itself.
  await Promise.all(Object.entries(WHOLE).filter(([id]) => existsSync(`${IN}/films/${id}.mp4`)).map(async ([id, [seconds, poster]]) => {
    const whole = `${IN}/films/${id}.mp4`;
    await Promise.all([
      ff("-i", whole, "-t", String(seconds), "-vf", "fps=24,scale=1920:-2:flags=lanczos+accurate_rnd,format=yuv420p", ...x264, "-crf", "22", "-maxrate", "5200k", "-bufsize", "10400k", ...sound, `${OUT}/${id}.mp4`),
      ff("-i", whole, "-t", String(seconds), "-vf", "fps=24,scale=1280:-2:flags=lanczos,format=yuv420p", ...x264, "-crf", "25", "-maxrate", "1600k", "-bufsize", "3200k", ...sound, `${OUT}/${id}-sd.mp4`),
      ff("-ss", process.env.POSTER ?? String(poster), "-i", whole, "-frames:v", "1", "-vf", "scale=1920:-2:flags=lanczos", "-q:v", "2", `${OUT}/${id}.jpg`),
    ]);
    console.log("film", id);
  }));
}

if (on("loops")) {
  const jobs = Object.entries(SEQ).filter(([n]) => frames(n).length >= 40).map(([name, id]) => async () => {
    const hd = `${OUT}/${id}.mp4`, sd = `${OUT}/${id}-sd.mp4`; if (newer(hd) && newer(sd)) return;
    const master = `${IN}/seq/${name}.mov`;
    // 42 rendered frames → smooth 24 fps by motion interpolation, then forward + backward for a seamless loop.
    await ff("-framerate", "9", "-pattern_type", "glob", "-i", `${IN}/seq/${name}/*.png`, "-vf", "minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,format=yuv420p", "-c:v", "libx264", "-crf", "10", "-preset", "fast", master);
    const loop = "split[a][b];[b]reverse,trim=start_frame=1,setpts=PTS-STARTPTS[r];[a][r]concat=n=2:v=1,noise=alls=3:allf=t";
    const enc = ["-an", "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-g", "48"];
    await ff("-i", master, "-filter_complex", `[0:v]${loop}[v]`, "-map", "[v]", ...enc, "-crf", "25", "-preset", "slow", hd);
    await ff("-i", master, "-filter_complex", `[0:v]${loop.replace(",noise=alls=3:allf=t", "")},scale=640:-2[v]`, "-map", "[v]", ...enc, "-crf", "27", "-preset", "slow", sd);
    console.log("loop", id);
  });
  for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map((j) => j()));
}

if (on("reel")) await import("./reel.mjs").then((m) => m.reel({ IN, OUT, ff, SEQ, frames }));

if (on("manifest")) {
  const list = [];
  // The version comes from the content: replace a file, run this again, and every browser fetches the new one.
  const at = (file) => `/media/${file}?v=${createHash("sha1").update(readFileSync(`${OUT}/${file}`)).digest("hex").slice(0, 8)}`;
  for (const f of readdirSync(OUT).filter((x) => x.endsWith(".jpg")).sort()) {
    const id = f.slice(0, -4), { width, height } = await sharp(`${OUT}/${f}`).metadata();
    const hd = existsSync(`${OUT}/${id}.mp4`), sd = existsSync(`${OUT}/${id}-sd.mp4`);
    let duration = null;
    if (hd) duration = Math.round(Number((await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `${OUT}/${id}.mp4`])).stdout) * 10) / 10;
    list.push({ id, path: at(f), width, height, video: hd ? { hd: at(`${id}.mp4`), sd: at(`${sd ? `${id}-sd` : id}.mp4`) } : null, duration, ...(existsSync(`${OUT}/${id}.tr.vtt`) ? { captions: at(`${id}.tr.vtt`) } : {}) });
  }
  writeFileSync("src/content/media.generated.json", JSON.stringify(list, null, 1));
  console.log(list.length, "assets in manifest");
}
