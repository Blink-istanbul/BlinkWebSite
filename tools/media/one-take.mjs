// Cuts the films that were shot in one take (Seedance 2.5) for the site.
//   node tools/media/one-take.mjs <dir> [coffee|mars|wake|skin]   reads <dir>/shots/<name>.mp4 (24 fps, with its own location sound)
//   → <dir>/films/<id>.mp4                                   the silent loop for the page header
//   → <dir>/films/<id>-film.mp4                              AI Lab only: the film as it was shot, with sound
// The poster is the last frame of the take. So every loop starts there and then tells the story again. Two ways to get back to the beginning:
//   a dissolve (coffee, mars, skin), or the last frame goes dark and the take opens from black (wake: a bright sun would leave a grey ghost in a dissolve).
// A take in which something moves fast goes through smooth.py --even first (Future Skin: the falling drop): Seedance shows every fourth frame twice.
// A slow sunrise goes through --light as well: Seedance lets the light rise in stairs (Future Skin).
// Then: node tools/media/build.mjs <dir> films
import { execFile } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { promisify } from "node:util";

const run = promisify(execFile), IN = process.argv[2], only = process.argv[3], FPS = 24, ff = (...a) => run("ffmpeg", ["-y", "-v", "error", ...a], { maxBuffer: 1 << 26 });
if (!IN) throw new Error("node tools/media/one-take.mjs <dir> [name]");
mkdirSync(`${IN}/films`, { recursive: true });

/** Take → [id for build.mjs, seconds of the dissolve from the end back to the beginning; 0 = through black]. "wake" is the project Wake the World, id coffee-hero; "skin" is Future Skin, id skin-hero.
 *  still: the dissolve goes to the motionless first frame, and only then the take starts (the shoulder breathes from the first second on, a moving one would show a double horizon). stay: frames the last picture stays before it. */
const TAKES = { coffee: ["lab-coffee", 1.2], mars: ["lab-mars", 0.9], wake: ["coffee", 0], skin: ["skin", 1.2, { still: true, stay: 20 }] };
const SHUT = 14, OPEN = 16; // frames from the last picture to black, and from black into the first
const LOUD = -22, BLACK = 0.45; // the film with sound goes to black over its last moments

for (const [name, [id, dissolve, { still = false, stay = 2 } = {}]] of Object.entries(TAKES)) {
  const src = `${IN}/shots/${name}.mp4`; if ((only && only !== name) || !existsSync(src)) continue;
  const n = Number((await run("ffprobe", ["-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", src])).stdout.trim().replace(",", ""));
  const D = Math.round(dissolve * FPS), S = n - D - stay, len = n / FPS;
  // Downloads carry 24 frames a second spread over a 60 fps clock: count frames, not time stamps.
  const even = `setpts=N/${FPS}/TB,scale=1920:1080:flags=lanczos+accurate_rnd,setsar=1,fps=${FPS}`, part = (a, b) => `trim=start_frame=${a}:end_frame=${b},setpts=PTS-STARTPTS`;
  // One frame more than needed at the end: it equals the first, and build.mjs drops it.
  const loop = !D ? `[0:v]${even},split=2[x][y];[x]${part(n - 1, n)},tpad=stop_mode=clone:stop=${SHUT - 1},fade=t=out:st=${1 / FPS}:d=${(SHUT - 1) / FPS}[shut];[y]fade=t=in:st=0:d=${OPEN / FPS}[open];[shut][open]concat=n=2:v=1,format=yuv420p10le[v]`
    : `[0:v]${even},split=2[x][y];[x]${part(S, n)}[tail];[y]${part(0, S + 1)}${still ? `,tpad=start_mode=clone:start=${D}` : ""}[head];[tail][head]xfade=transition=fade:duration=${D / FPS}:offset=${(n - S - D) / FPS},format=yuv420p10le[v]`;
  const enc = ["-c:v", "libx264", "-crf", "10", "-preset", "fast", "-pix_fmt", "yuv420p10le"], whole = id.startsWith("lab-");
  await ff("-i", src, "-filter_complex", loop, "-map", "[v]", "-an", ...enc, `${IN}/films/${id}.mp4`);
  console.log(`${id}: take ${len.toFixed(2)} s, loop ${((!D ? n + SHUT - 1 : still ? n : n - D) / FPS).toFixed(2)} s`);
  if (!whole) continue;
  const { stderr } = await run("ffmpeg", ["-hide_banner", "-i", src, "-vn", "-af", "highpass=f=50,ebur128=peak=true", "-f", "null", "-"], { maxBuffer: 1 << 26 });
  const [I, TP] = [/I:\s+(-?[\d.]+) LUFS\s+Threshold/, /True peak:\s+Peak:\s+(-?[\d.]+)/].map((r) => Number(stderr.slice(stderr.lastIndexOf("Summary")).match(r)?.[1])), gain = Math.min(LOUD - I, 16);
  // One fixed gain, not a compressor: a quiet night stays quiet.
  await ff("-i", src, "-filter_complex", `[0:v]${even},fade=t=out:st=${len - BLACK}:d=${BLACK}[v];[0:a]aresample=48000,highpass=f=50,volume=${gain}dB,alimiter=limit=0.79:level=0,afade=t=in:d=0.15,afade=t=out:st=${len - 0.7}:d=0.7[a]`, "-map", "[v]", "-map", "[a]", ...enc, "-c:a", "aac", "-b:a", "256k", "-t", String(len), `${IN}/films/${id}-film.mp4`);
  console.log(`${id}-film: sound ${I} LUFS, peak ${TP} dB → ${gain.toFixed(1)} dB`);
}
