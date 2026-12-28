"use client";
import { useSyncExternalStore } from "react";

/**
 * The music of the site: one loop, on every public page, carried along from page to page.
 * No browser lets a page make sound before the visitor's first click, tap or press of Enter, so that is when it begins.
 * It rests while a film is open and while the tab is in the background. Turning it off is remembered.
 */
const FILE = "/audio/blink-loop.mp3?v=1", CHOICE = "blink-music", PLACE = "blink-music-at";
/** Seconds. The file holds a little of the loop before and after it (tools/media/music.mjs), so the turn never touches an edge. */
const LOOP = 96, EDGE = 0.25;
const LEVEL = 0.7;

let on = false, films = 0, booted = false, waiting = false;
let ctx: AudioContext | null = null, out: GainNode | null = null, sound: Promise<AudioBuffer> | null = null, playing = false;
let from = 0, begun = 0, rest = 0;

const subs = new Set<() => void>();
const set = (v: boolean) => { if (v !== on) { on = v; subs.forEach((f) => f()); } };
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useMusic = () => useSyncExternalStore(sub, () => on, () => false);

const read = (s: "localStorage" | "sessionStorage", k: string) => { try { return window[s].getItem(k); } catch { return null; } };
const write = (s: "localStorage" | "sessionStorage", k: string, v: string) => { try { window[s].setItem(k, v); } catch { /* storage blocked */ } };

/** Makes what is heard match what should be heard. */
function apply() {
  if (!ctx || !out) return;
  clearTimeout(rest);
  const play = on && films === 0 && !document.hidden;
  if (play) { ctx.resume().catch(() => {}); begin(); }
  // The short wait gives a film that was opened with the very first click time to say so; what was planned before is dropped.
  out.gain.cancelScheduledValues(ctx.currentTime);
  out.gain.setTargetAtTime(play ? LEVEL : 0, ctx.currentTime + (play ? 0.3 : 0), play ? 0.9 : 0.1);
  if (!play) rest = window.setTimeout(() => ctx?.suspend().catch(() => {}), 600);
}

function begin() {
  if (playing || !ctx || !out) return;
  playing = true;
  const c = ctx, to = out;
  sound ??= fetch(FILE).then((r) => { if (!r.ok) throw new Error(`music ${r.status}`); return r.arrayBuffer(); }).then((b) => c.decodeAudioData(b));
  sound.then((buffer) => {
    const node = c.createBufferSource(); node.buffer = buffer; node.loop = true; node.loopStart = EDGE; node.loopEnd = EDGE + LOOP;
    node.connect(to); node.start(0, EDGE + from); begun = c.currentTime;
  }).catch(() => { sound = null; playing = false; set(false); }); // no connection: the button turns off and can be pressed again
}

/** Has to run inside a click, a tap or a key press, unless the browser already allows sound here. */
async function unlock() {
  if (!ctx) {
    try { ctx = new AudioContext({ sampleRate: 32000, latencyHint: "playback" }); } catch { ctx = new AudioContext(); } // older browsers insist on their own rate
    out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
  }
  await ctx.resume();
  stopWaiting(); set(true); apply();
}

const GESTURES = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const;
const first = (e: Event) => {
  if ((e.target as Element | null)?.closest?.("[data-music]")) return; // the button speaks for itself
  if (e instanceof KeyboardEvent && e.key !== "Enter" && e.key !== " ") return; // nothing starts over a screen reader while someone is only moving around
  if (navigator.userActivation && !navigator.userActivation.isActive) return; // the start of a swipe, the Escape key
  unlock().catch(() => {});
};
function wait() { waiting = true; GESTURES.forEach((g) => addEventListener(g, first, { capture: true, passive: true })); }
function stopWaiting() { waiting = false; GESTURES.forEach((g) => removeEventListener(g, first, { capture: true })); }

/** Sound without a click is allowed after a click on the page before this one, or by the visitor's browser settings. A tenth of a second of silence finds out. */
async function allowed() {
  const wav = new DataView(new ArrayBuffer(844)), put = (at: number, s: string) => [...s].forEach((c, i) => wav.setUint8(at + i, c.charCodeAt(0)));
  put(0, "RIFF"); wav.setUint32(4, 836, true); put(8, "WAVEfmt "); wav.setUint32(16, 16, true); wav.setUint16(20, 1, true); wav.setUint16(22, 1, true); wav.setUint32(24, 8000, true); wav.setUint32(28, 8000, true); wav.setUint16(32, 1, true); wav.setUint16(34, 8, true); put(36, "data"); wav.setUint32(40, 800, true);
  for (let i = 44; i < 844; i++) wav.setUint8(i, 128);
  // The address is not taken back: a browser that says no may still be reading, and would report a missing file.
  const a = new Audio(URL.createObjectURL(new Blob([wav], { type: "audio/wav" })));
  try { await a.play(); a.pause(); return true; } catch { return false; }
}

export function bootMusic() {
  if (booted) return;
  booted = true; from = (Number(read("sessionStorage", PLACE)) || 0) % LOOP;
  document.addEventListener("visibilitychange", apply); addEventListener("pageshow", apply);
  addEventListener("pagehide", () => { if (ctx && begun) write("sessionStorage", PLACE, ((from + ctx.currentTime - begun) % LOOP).toFixed(1)); });
  if (read("localStorage", CHOICE) === "0" || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
  wait();
  const ask = () => setTimeout(() => allowed().then((yes) => { if (yes && waiting) unlock().catch(() => {}); }), 500);
  if (document.readyState === "complete") ask(); else addEventListener("load", ask, { once: true });
}

export function toggleMusic() {
  write("localStorage", CHOICE, on ? "0" : "1");
  if (on) { set(false); stopWaiting(); apply(); } else unlock().catch(() => {});
}

/** Quiet while a film is open. Returns the way back. */
export function hushMusic() { films++; apply(); return () => { films--; apply(); }; }
