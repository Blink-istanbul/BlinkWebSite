"use client";
import { lid } from "@/lib/lids";
import { prefersReduced } from "@/lib/motion";

/** Drives the two full-screen lids. Close fast, hold a moment, open slowly: the rhythm of a real blink. */
type Els = { top: HTMLElement; bottom: HTMLElement; root: HTMLElement; label: HTMLElement };
let els: Els | null = null, p = 0, raf = 0;
export const mountLids = (e: Els | null) => { els = e; };

const paint = () => { if (els) { els.top.style.clipPath = lid(p, "top"); els.bottom.style.clipPath = lid(p, "bottom"); } };
const easeIn = (t: number) => t * t * (3 - 2 * t), easeOut = (t: number) => 1 - (1 - t) ** 3.2;

export function to(target: number, ms: number, ease: (t: number) => number): Promise<void> {
  cancelAnimationFrame(raf);
  return new Promise((done) => {
    const from = p, t0 = performance.now();
    // Background tabs don't run animation frames; never leave the page behind closed lids.
    const safety = setTimeout(() => { p = target; paint(); done(); }, ms + 400);
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      p = from + (target - from) * ease(t); paint();
      if (t < 1) raf = requestAnimationFrame(step); else { clearTimeout(safety); done(); }
    };
    raf = requestAnimationFrame(step);
  });
}

export const stage = {
  get allowed() { return Boolean(els) && !prefersReduced() && !document.documentElement.classList.contains("calm"); },
  async close(label = "") {
    if (!els) return;
    els.root.style.visibility = "visible";
    els.label.textContent = label;
    els.label.style.opacity = "0";
    await to(1, 340, easeIn);
    if (label && els) { els.label.style.opacity = "1"; els.label.style.clipPath = "inset(0 -5% 0 -5%)"; }
  },
  async open(hold = 90) {
    if (!els) return;
    await new Promise((r) => setTimeout(r, hold));
    els.label.style.clipPath = "inset(50% -5% 50% -5%)";
    await to(0, 780, easeOut);
    if (els) els.root.style.visibility = "hidden";
  },
};
