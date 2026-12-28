"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

// Sections above can change height after a scene was measured (the lab strip does). Measure again when that happens.
let ro: ResizeObserver | null = null, timer = 0, height = 0;
function watch() {
  if (ro) return;
  ro = new ResizeObserver(() => { const h = document.body.offsetHeight; if (Math.abs(h - height) < 2) return; height = h; clearTimeout(timer); timer = window.setTimeout(() => ScrollTrigger.refresh(), 80); });
  ro.observe(document.body);
}

/**
 * Scroll scenes are built on CSS `position: sticky`, so the page stays a normal document.
 * GSAP only reports how far through a tall wrapper we are (0 → 1). Returns a cleanup function.
 */
export function scene(wrap: HTMLElement, draw: (p: number) => void, smooth = 0): () => void {
  watch();
  if (!smooth) {
    const st = ScrollTrigger.create({ trigger: wrap, start: "top top", end: "bottom bottom", onUpdate: (s) => draw(s.progress), onRefresh: (s) => draw(s.progress) });
    draw(st.progress);
    return () => st.kill();
  }
  const o = { p: 0 };
  const tw = gsap.to(o, { p: 1, ease: "none", onUpdate: () => draw(o.p), scrollTrigger: { trigger: wrap, start: "top top", end: "bottom bottom", scrub: smooth } });
  draw(0);
  return () => { tw.scrollTrigger?.kill(); tw.kill(); };
}
export { gsap, ScrollTrigger };
