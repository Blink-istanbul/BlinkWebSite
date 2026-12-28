"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/server/content";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { scene } from "@/components/motion/scene";
import { aperture } from "@/lib/lids";
import { useReduced } from "@/lib/motion";

/**
 * "We are ___." The word in the slot is replaced every time the eye beside it closes.
 * Each blink cuts to another fragment of film.
 */
export function Manifesto({ lead, words, fragments }: { lead: string; words: string[]; fragments: Media[] }) {
  const wrap = useRef<HTMLDivElement>(null), word = useRef<HTMLSpanElement>(null), eye = useRef<HTMLDivElement>(null), idx = useRef(0), [i, setI] = useState(0);
  const still = useReduced(), n = words.length;

  useEffect(() => {
    if (still) return;
    return scene(wrap.current!, (p) => {
      const pos = Math.min(n - 0.001, p * n), k = Math.floor(pos), f = pos - k;
      if (k !== idx.current) { idx.current = k; setI(k); }
      // shut at every boundary, open in between; the first word starts open and the last stays open
      const inn = k === 0 ? 1 : Math.min(1, f / 0.2), out = k === n - 1 ? 1 : Math.min(1, (1 - f) / 0.14), o = Math.min(inn, out), e = o * o * (3 - 2 * o);
      if (word.current) word.current.style.clipPath = `inset(${50 - 64 * e}% -6% ${50 - 64 * e}% -6%)`;
      if (eye.current) eye.current.style.clipPath = e > 0.995 ? "none" : aperture(1 - e);
    }, 0.35);
  }, [n, still]);

  if (still) return <div className="wrap py-24"><p className="display d2">{lead}</p><ul>{words.map((w) => <li key={w} className="display d2">{w}</li>)}</ul></div>;
  return (
    <div ref={wrap} style={{ height: `${n * 62 + 60}svh` }} className="relative">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <div className="wrap relative">
          <p className="sr-only">{words.map((w) => `${lead} ${w}`).join(" ")}</p>
          <div aria-hidden="true" className="display text-[clamp(2.6rem,9.6vw,10.5rem)]">
            <div className="relative">
              <span className="block">{lead}</span>
              <div ref={eye} className="absolute bottom-[calc(100%+2.5svh)] left-0 h-[26svh] w-[68vw] overflow-hidden sm:bottom-[0.1em] sm:left-auto sm:right-0 sm:h-[clamp(9rem,34svh,21rem)] sm:w-[clamp(11rem,38vw,37rem)]">
                {fragments.map((m, k) => (
                  <div key={m.id} data-loop className={`absolute inset-0 ${k === i ? "visible" : "invisible"}`}>
                    <Image src={m.src} alt="" fill sizes="(min-width:640px) 38vw, 68vw" className="object-cover" style={{ objectPosition: m.focus }} />{m.video && <LoopVideo video={m.video} active={k === i} focus={m.focus} />}
                  </div>
                ))}
              </div>
            </div>
            <span ref={word} className="block whitespace-nowrap text-[min(1em,calc((100vw-2*var(--gut))/var(--fit)))]" style={{ "--fit": Math.max(4.4, Math.max(...words.map((w) => w.length)) * 0.4) } as React.CSSProperties}>{words[i]}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
