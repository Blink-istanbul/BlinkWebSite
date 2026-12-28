"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/server/content";
import { aperture } from "@/lib/lids";
import { useCalm, useReduced } from "@/lib/motion";
import { COVER } from "@/lib/cover";

/** The 404: an eye that keeps opening somewhere else. */
export function Blinked({ media }: { media: Media[] }) {
  const ref = useRef<HTMLDivElement>(null), [i, setI] = useState(0), still = useReduced(), calm = useCalm();
  useEffect(() => {
    const el = ref.current!;
    if (still || calm) { el.style.clipPath = aperture(0.45); return; }
    const t0 = performance.now(); let raf = 0, last = 0;
    const loop = (now: number) => {
      const s = ((now - t0) / 1000) % 4.4, n = Math.floor((now - t0) / 4400);
      const open = s < 0.35 ? 0 : s < 1.5 ? 1 - (1 - (s - 0.35) / 1.15) ** 3 : s < 4 ? 1 : 1 - ((s - 4) / 0.4) ** 2;
      if (n !== last) { last = n; setI((x) => (x + 1) % media.length); }
      el.style.clipPath = aperture(1 - open * 0.6); raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [still, calm, media.length]);
  return <div ref={ref} aria-hidden="true" className="absolute inset-0" style={{ clipPath: aperture(1) }}>{media.map((m, k) => <Image key={m.id} src={m.src} alt="" fill sizes={COVER} style={{ objectPosition: m.focus }} className={`object-cover ${k === i ? "" : "invisible"}`} />)}</div>;
}
