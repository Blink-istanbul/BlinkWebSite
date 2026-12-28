"use client";
import { useSyncExternalStore } from "react";

/** Motion preferences: the system setting and the visitor's own pause button. */
const KEY = "blink-calm";
let calm = false;
const subs = new Set<() => void>();
if (typeof window !== "undefined") { try { calm = localStorage.getItem(KEY) === "1"; } catch { /* storage blocked */ } }

export const setCalm = (v: boolean) => {
  calm = v; document.documentElement.classList.toggle("calm", v);
  try { localStorage.setItem(KEY, v ? "1" : "0"); } catch { /* storage blocked */ }
  subs.forEach((f) => f());
};
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useCalm = () => useSyncExternalStore(sub, () => calm, () => false);

const mq = (q: string) => ({ sub: (f: () => void) => { const m = matchMedia(q); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, get: () => matchMedia(q).matches });
const reduced = mq("(prefers-reduced-motion: reduce)"), fine = mq("(hover: hover) and (pointer: fine)"), wide = mq("(min-width: 1024px)");
export const useReduced = () => useSyncExternalStore(reduced.sub, reduced.get, () => false);
export const useFine = () => useSyncExternalStore(fine.sub, fine.get, () => false);
export const useWide = () => useSyncExternalStore(wide.sub, wide.get, () => false);
export const prefersReduced = () => typeof window !== "undefined" && reduced.get();
export const isFine = () => typeof window !== "undefined" && fine.get();

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Position of v inside [a, b] as 0–1. */
export const span = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
