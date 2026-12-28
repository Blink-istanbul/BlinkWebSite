"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { scene } from "@/components/motion/scene";
import { useReduced, useWide } from "@/lib/motion";

/** Desktop: vertical scrolling moves the strip sideways. Touch and reduced motion: an ordinary swipeable row. */
export function LabStrip({ children, label }: { children: ReactNode; label: string }) {
  const wrap = useRef<HTMLDivElement>(null), row = useRef<HTMLDivElement>(null), still = useReduced(), wide = useWide(), fancy = wide && !still;

  useEffect(() => {
    if (!fancy) { row.current!.style.transform = ""; return; }
    const w = wrap.current!, r = row.current!;
    let dist = 0;
    const size = () => { dist = r.scrollWidth - innerWidth; w.style.height = `${dist + innerHeight}px`; };
    size();
    const stop = scene(w, (p) => { r.style.transform = `translate3d(${-dist * p}px,0,0)`; }, 0.25);
    const ro = new ResizeObserver(size); ro.observe(r);
    // Tabbing to a card that is still off-screen scrolls the page to it.
    const focus = (e: FocusEvent) => {
      const t = (e.target as HTMLElement).getBoundingClientRect(); w.firstElementChild!.scrollLeft = 0;
      if (t.left < 40 || t.right > innerWidth - 40) { const x = t.left - r.getBoundingClientRect().left; const top = w.getBoundingClientRect().top + scrollY + Math.min(dist, Math.max(0, x - innerWidth * 0.3)); scrollTo({ top }); }
    };
    r.addEventListener("focusin", focus);
    return () => { stop(); ro.disconnect(); r.removeEventListener("focusin", focus); w.style.height = ""; r.style.transform = ""; };
  }, [fancy]);

  return (
    <div ref={wrap} className="relative">
      <div className="lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-svh lg:motion-safe:overflow-hidden">
        <div ref={row} role="group" aria-label={label} tabIndex={fancy ? -1 : 0} className="no-bar flex snap-x snap-mandatory scroll-px-(--gut) items-center gap-5 overflow-x-auto px-(--gut) lg:motion-safe:h-full lg:motion-safe:w-max lg:motion-safe:snap-none lg:motion-safe:gap-[5vw] lg:motion-safe:overflow-visible">{children}</div>
      </div>
    </div>
  );
}
