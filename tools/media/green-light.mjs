// Cuts the AI Lab fashion film "Green Light" from its six Seedance 2.5 shots.
//   node tools/media/green-light.mjs <dir>        reads <dir>/shots/1.mp4 … 6.mp4 (24 fps, each with its own location sound)
//   → <dir>/films/lab-green-film.mp4              the film: 15 seconds, hard cuts, sound
//   → <dir>/films/lab-green.mp4                   the silent opener for the site. It starts on the poster and leaves the green light for the film
// Then: node tools/media/build.mjs <dir> films
import { execFile } from "node:child_process";
import { mkdirSync } from "node:fs";
import { promisify } from "node:util";

const run = promisify(execFile), IN = process.argv[2], FPS = 24, ff = (...a) => run("ffmpeg", ["-y", "-v", "error", ...a], { maxBuffer: 1 << 26 });
if (!IN) throw new Error("node tools/media/green-light.mjs <dir>");
mkdirSync(`${IN}/films`, { recursive: true });

/** [shot, first second used, length, sound level in dB]. The lengths are the time codes of the script on the site. */
const FILM = [[1, 0.25, 3, 2], [2, 0.1, 2, 5], [3, 0.3, 2.5, 0], [4, 1.1, 2.5, -4], [5, 0.3, 2.5, -7], [6, 0, 2.5, 0]];
const OPENER = [[6, 0, 2.3], [1, 0.25, 3], [2, 0.1, 2]];
/** The wind of the first shot runs under the whole film, so the place never goes silent at a cut. */
const BED = -9, FADE = 0.28, LOUD = -22, BLACK = 0.45; // the film goes to black over its last moments

const files = [1, 2, 3, 4, 5, 6].flatMap((n) => ["-i", `${IN}/shots/${n}.mp4`]);
// Downloads carry 24 frames a second spread over a 60 fps clock: count frames, not time stamps.
const picture = (cut) => cut.map(([n, at, len], i) => `[${n - 1}:v]setpts=N/${FPS}/TB,trim=start_frame=${Math.round(at * FPS)}:end_frame=${Math.round((at + len) * FPS)},setpts=PTS-STARTPTS,scale=1920:1080:flags=lanczos+accurate_rnd,setsar=1,fps=${FPS}[v${i}];`).join("") + cut.map((_, i) => `[v${i}]`).join("") + `concat=n=${cut.length}:v=1:a=0[v]`;
const total = (cut) => cut.reduce((a, c) => a + c[2], 0);

/** Every shot keeps its own sound and reaches a little over both of its cuts. */
function sound(cut) {
  let t = 0; const parts = [];
  for (const [i, [n, at, len, db = 0]] of cut.entries()) {
    const before = Math.min(FADE, at, t), after = i === cut.length - 1 ? 0 : FADE, start = +(at - before).toFixed(3), dur = +(before + len + after).toFixed(3);
    parts.push(`[${n - 1}:a]aresample=48000,atrim=${start}:${start + dur},asetpts=PTS-STARTPTS,highpass=f=50,volume=${db}dB,afade=t=in:d=${Math.max(0.2, before)}:curve=qsin,afade=t=out:st=${dur - Math.max(0.02, after)}:d=${Math.max(0.02, after)}:curve=qsin,adelay=${Math.round((t - before) * 1000)}:all=1[a${i}];`);
    t += len;
  }
  const bed = `[0:a]aresample=48000,atrim=0.2:3.7,asetpts=PTS-STARTPTS,lowpass=f=900,volume=${BED}dB,afade=t=in:d=0.4,asplit=2[b0][b1];[b1]areverse[b2];[b0][b2]acrossfade=d=0.6[b3];[b3]aloop=loop=3:size=${Math.round(6.2 * 48000)},atrim=0:${t}[bed];`;
  return `${parts.join("")}${bed}${cut.map((_, i) => `[a${i}]`).join("")}[bed]amix=inputs=${cut.length + 1}:normalize=0:duration=longest,asetpts=N/SR/TB,atrim=0:${t},afade=t=in:d=0.15,afade=t=out:st=${t - 0.7}:d=0.7`;
}

const mix = `${IN}/films/sound.wav`, len = total(FILM);
await ff(...files, "-filter_complex", `${sound(FILM)}[a]`, "-map", "[a]", "-ar", "48000", mix);
// One fixed gain for the whole film, not a compressor: quiet stays quiet, the relay click stays a click.
const { stderr } = await run("ffmpeg", ["-hide_banner", "-i", mix, "-af", "ebur128=peak=true", "-f", "null", "-"], { maxBuffer: 1 << 26 });
const [I, TP] = [/I:\s+(-?[\d.]+) LUFS\s+Threshold/, /True peak:\s+Peak:\s+(-?[\d.]+)/].map((r) => Number(stderr.slice(stderr.lastIndexOf("Summary")).match(r)?.[1])), gain = Math.min(LOUD - I, 16);
// Every second must carry sound: a broken graph once left everything after the first cut silent.
for (let s = 0; s < len; s++) { const v = await run("ffmpeg", ["-hide_banner", "-ss", String(s), "-t", "1", "-i", mix, "-af", "volumedetect", "-f", "null", "-"]); if (Number(v.stderr.match(/mean_volume: (-?[\d.]+)/)?.[1] ?? -99) < -65) throw new Error(`second ${s} is silent`); }
console.log(`sound ${I} LUFS, peak ${TP} dB → ${gain.toFixed(1)} dB`);
await Promise.all([
  ff(...files, "-i", mix, "-filter_complex", `${picture(FILM)};[v]fade=t=out:st=${len - BLACK}:d=${BLACK}[f];[6:a]volume=${gain}dB,alimiter=limit=0.79:level=0[a]`, "-map", "[f]", "-map", "[a]", "-c:v", "libx264", "-crf", "10", "-preset", "fast", "-pix_fmt", "yuv420p10le", "-c:a", "aac", "-b:a", "256k", "-t", String(len), `${IN}/films/lab-green-film.mp4`),
  ff(...files, "-filter_complex", picture(OPENER), "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "10", "-preset", "fast", "-pix_fmt", "yuv420p10le", `${IN}/films/lab-green.mp4`),
]);
console.log("lab-green-film", len, "s; lab-green", total(OPENER), "s");
