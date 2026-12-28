#!/usr/bin/env node
/**
 * The music of the site.   node tools/media/music.mjs   → public/audio/blink-loop.mp3
 *
 * It began as the score of the showreel: the same four chords, pulse and plucked echoes, without the sound that
 * used to mark every blink. All of it is calculated here, so there is nothing to license.
 *
 * One loop is 96 seconds: four chords of six seconds, four times round. The pads are alone at first, then the pulse
 * joins, then the echoes; both leave again before the end. Whatever rings on past the last second is folded back onto
 * the first, so the loop has no seam. MP3 puts a little silence at the edges of a file, which is why the file carries
 * half a second of the loop on either side: src/lib/music.ts turns around inside that margin and never plays an edge.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const SR = 32000, CHORD = 6, ROUNDS = 4, MARGIN = 0.5, LUFS = -20;
const CHORDS = [[38, 45, 50, 57, 65], [34, 46, 53, 58, 65], [41, 48, 53, 60, 69], [36, 43, 52, 60, 67]];
const LOOP = CHORD * CHORDS.length * ROUNDS, n = LOOP * SR, L = new Float64Array(n), R = new Float64Array(n);

let seed = 11; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 2 - 1;
const add = (i, l, r) => { i = ((i % n) + n) % n; L[i] += l; R[i] += r; };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const rise = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const pulse = (t) => rise(t, 13, 25) * (1 - rise(t, 76, 88)), echoes = (t) => rise(t, 38, 48) * (1 - rise(t, 84, 94));

// Pads: every chord breathes into the next.
for (let c = 0; c < CHORDS.length * ROUNDS; c++) {
  const a = c * CHORD - 0.5, len = CHORD + 1.4;
  CHORDS[c % 4].forEach((m, v) => { for (const det of [-0.06, 0.05]) {
    const w = (2 * Math.PI * hz(m + det)) / SR, ph = rnd() * 3, pan = 0.5 + det * 5;
    for (let i = 0; i < len * SR; i++) {
      const t = i / SR, env = Math.min(1, t / 0.9) * Math.min(1, (len - t) / 1.1), x = w * i + ph, bright = 0.22 + 0.16 * Math.sin(t * 0.8 + v);
      const s = (Math.sin(x) + bright * Math.sin(2 * x) + bright * 0.5 * Math.sin(3 * x)) * env * (v === 0 ? 0.1 : 0.042);
      add(Math.round(a * SR) + i, s * (1 - pan * 0.5), s * (0.5 + pan * 0.5));
    }
  } });
}
// The pulse, in eighths, and a plucked note on every third of them with four echoes that wander from side to side.
for (let k = 0; k < LOOP * 4; k++) {
  const t = k / 4, c = CHORDS[Math.floor(t / CHORD) % 4], p = pulse(t), q = echoes(t);
  if (p > 0) { const w = (2 * Math.PI * hz(c[0])) / SR; for (let i = 0; i < 0.2 * SR; i++) { const e = Math.exp((-i / SR) * 17) * Math.min(1, i / 80), s = Math.tanh(Math.sin(w * i) * 1.6 + 0.3 * Math.sin(2 * w * i)) * e * 0.13 * p * (k % 4 === 0 ? 1 : 0.62); add(Math.round(t * SR) + i, s, s); } }
  if (q > 0 && k % 3 === 0) { const w = (2 * Math.PI * hz(c[2 + ((k / 3) % 3)] + 12)) / SR; for (let e = 0; e < 4; e++) for (let i = 0; i < 0.5 * SR; i++) { const s = Math.sin(w * i + 1.4 * Math.sin(2 * w * i) * Math.exp((-i / SR) * 14)) * Math.exp((-i / SR) * 9) * 0.034 * 0.55 ** e * q; add(Math.round((t + e * 0.375) * SR) + i, s * (e % 2 ? 0.35 : 1), s * (e % 2 ? 1 : 0.35)); } }
}

/** 16-bit stereo, `from` and `seconds` counted around the loop. */
function wav(file, from, seconds, gain) {
  const m = Math.round(seconds * SR), out = Buffer.alloc(44 + m * 4); let peak = 0;
  out.write("RIFF", 0); out.writeUInt32LE(36 + m * 4, 4); out.write("WAVEfmt ", 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write("data", 36); out.writeUInt32LE(m * 4, 40);
  for (let i = 0; i < m; i++) { const j = (((Math.round(from * SR) + i) % n) + n) % n, l = Math.tanh(L[j] * 1.15) * gain, r = Math.tanh(R[j] * 1.15) * gain; peak = Math.max(peak, Math.abs(l), Math.abs(r)); out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l)) * 32767), 44 + i * 4); out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r)) * 32767), 46 + i * 4); }
  writeFileSync(file, out); return 20 * Math.log10(peak);
}
const ff = (...a) => execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-y", ...a], { stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" });
const loud = (file) => { const r = execFileSync("sh", ["-c", `ffmpeg -hide_banner -nostats -i "${file}" -af ebur128 -f null - 2>&1 | tail -12`], { encoding: "utf8" }); return Number(/I:\s+(-?[\d.]+) LUFS/.exec(r)[1]); };

const tmp = mkdtempSync(path.join(tmpdir(), "blink-music-")), out = "public/audio/blink-loop.mp3";
mkdirSync("public/audio", { recursive: true });
wav(`${tmp}/a.wav`, 0, LOOP, 1);
// One fixed gain for the whole loop: a compressor or loudness filter would give the seam away.
const gain = 10 ** ((LUFS - loud(`${tmp}/a.wav`)) / 20), peak = wav(`${tmp}/b.wav`, -MARGIN, LOOP + 2 * MARGIN, gain);
if (peak > -1) throw new Error(`too loud: peak ${peak.toFixed(1)} dB`);
ff("-i", `${tmp}/b.wav`, "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "96k", "-joint_stereo", "1", out);
if (process.argv[2]) execFileSync("cp", [`${tmp}/b.wav`, process.argv[2]]);
rmSync(tmp, { recursive: true });
console.log(`${out}  ${LOOP} s loop, ${LUFS} LUFS, peak ${peak.toFixed(1)} dB, ${Math.round(statSync(out).size / 1024)} KB`);
