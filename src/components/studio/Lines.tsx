"use client";
import { useEffect, useRef } from "react";
import { scene } from "@/components/motion/scene";
import { aperture } from "@/lib/lids";
import { useCalm, useReduced } from "@/lib/motion";

/** The manifesto, one sentence per blink. Without motion it is simply a page of large type. */
export function Lines({ lines }: { lines: string[] }) {
  const wrap = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), still = useReduced(), calm = useCalm(), on = !still && !calm;
  useEffect(() => {
    if (!on) return;
    const els = [...box.current!.children] as HTMLElement[], n = els.length;
    const stop = scene(wrap.current!, (p) => {
      const f = Math.min(n - 0.001, p * n), i = Math.floor(f), k = f - i;
      els.forEach((el, j) => {
        const shut = j !== i ? 1 : Math.max(i === 0 ? 0 : 1 - k / 0.16, i === n - 1 ? 0 : (k - 0.84) / 0.16, 0);
        el.style.visibility = shut >= 1 ? "hidden" : "visible"; el.style.clipPath = shut <= 0 ? "none" : aperture(shut);
      });
    });
    return () => { stop(); els.forEach((el) => { el.style.visibility = ""; el.style.clipPath = ""; }); };
  }, [on, lines.length]);
  return (
    <div ref={wrap} style={on ? { height: `${lines.length * 85 + 30}svh` } : undefined}>
      <div ref={box} className={on ? "stack sticky top-0 grid h-svh overflow-hidden" : "grid gap-[0.7em] py-[clamp(4rem,9vw,9rem)]"}>
        {lines.map((l, i) => <p key={l} className={`wrap display d2 flex items-center ${on && i ? "invisible" : ""}`}><span className="max-w-[15ch] text-balance">{l}</span></p>)}
      </div>
    </div>
  );
}
