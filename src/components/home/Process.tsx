"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/server/content";
import { scene } from "@/components/motion/scene";
import { useReduced } from "@/lib/motion";

type Step = { title: string; body: string };
/** [centre x %, centre y %, width %, height %] of the window at the start of each step. */
const WIDE = [[73, 50, 1.7, 3], [73, 50, 15, 26], [73, 50, 27, 46], [72, 50, 38, 60], [70, 50, 47, 74], [66, 50, 61, 88], [50, 50, 100, 100]];
const TALL = [[50, 32, 6, 2.8], [50, 32, 30, 20], [50, 32, 52, 34], [50, 32, 72, 44], [50, 32, 90, 52], [50, 33, 100, 62], [50, 50, 100, 100]];
/** Which stage of the picture belongs to which step: a thought, a drawing, a structure, a shot, a film. */
const LAYER = [0, 0, 0, 1, 3, 4, 4];

/** The logo's square dot is the thought. Over seven steps it opens into the finished frame. */
export function Process({ steps, layers, title }: { steps: Step[]; layers: Media[]; title: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null), win = useRef<HTMLDivElement>(null), solid = useRef<HTMLDivElement>(null), shade = useRef<HTMLDivElement>(null), bar = useRef<HTMLSpanElement>(null), idx = useRef(0), [i, setI] = useState(0), still = useReduced();
  const n = steps.length;

  useEffect(() => {
    if (still) return;
    const [pane, dot, dim, line] = [win.current!, solid.current!, shade.current!, bar.current!]; // a scroll event can still arrive after React has emptied the refs
    return scene(wrap.current!, (p) => {
      const pos = p * (n - 1) * 1.045, k = Math.min(n - 1, Math.floor(pos + 0.42)), a = Math.min(n - 1, Math.floor(pos)), b = Math.min(n - 1, a + 1), f = Math.min(1, pos - a), e = f * f * (3 - 2 * f);
      const S = innerWidth >= 1024 ? WIDE : TALL, [x, y, w, h] = S[a].map((v, j) => v + (S[b][j] - v) * e);
      pane.style.clipPath = `inset(${Math.max(0, y - h / 2)}% ${Math.max(0, 100 - x - w / 2)}% ${Math.max(0, 100 - y - h / 2)}% ${Math.max(0, x - w / 2)}%)`;
      dot.style.opacity = String(Math.max(0, 1 - pos * 2.4));
      dim.style.opacity = String(Math.max(0, (pos - 3.6) / 1.4));
      line.style.transform = `scaleY(${Math.min(1, pos / (n - 1))})`;
      if (k !== idx.current) { idx.current = k; setI(k); }
    }, 0.3);
  }, [n, still]);

  const go = (k: number) => { const w = wrap.current!, top = w.getBoundingClientRect().top + scrollY; scrollTo({ top: top + (w.offsetHeight - innerHeight) * Math.min(1, (k + 0.05) / ((n - 1) * 1.045)), behavior: "smooth" }); };

  if (still) return (
    <div className="wrap sec">{title}<ol className="mt-16 grid gap-10 md:grid-cols-2">{steps.map((s, k) => <li key={s.title} className="rule pt-4"><h3 className="display d4">{s.title}</h3><p className="measure mt-3">{s.body}</p>{layers[LAYER[k]] && <Image src={layers[LAYER[k]].src} alt={layers[LAYER[k]].alt} width={960} height={540} className="mt-5 w-full" />}</li>)}</ol></div>
  );
  return (
    <div ref={wrap} className="relative" style={{ height: `${n * 78 + 60}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <div ref={win} className="absolute inset-0" style={{ clipPath: "inset(48.5% 26% 48.5% 72%)" }}>
          {layers.map((m, k) => <Image key={m.id} src={m.src} alt={k === layers.length - 1 ? m.alt : ""} fill sizes="(min-width:1024px) 110vw, 190vw" quality={72} className={`max-lg:h-[66svh]! object-cover object-[28.5%_50%] max-lg:[mask-image:linear-gradient(to_top,transparent,#000_24%)] lg:translate-x-[37%] lg:object-[50%_50%] lg:[mask-image:linear-gradient(to_right,transparent,#000_16%)] ${LAYER[i] === k ? "visible" : "invisible"}`} />)}
          <div ref={shade} className="absolute inset-0 opacity-0 [background:linear-gradient(to_top,rgb(9_9_9)_30%,rgb(9_9_9/0)_62%)] lg:[background:linear-gradient(to_right,rgb(9_9_9),rgb(9_9_9/.6)_40%,transparent_58%)]" />
          <div ref={solid} className="absolute inset-0 [background:linear-gradient(var(--color-orange),var(--color-orange))]" />
        </div>
        <div className="wrap pointer-events-none relative flex h-full flex-col justify-end pb-[5svh] pt-(--head) lg:justify-between lg:pt-[calc(var(--head)+3svh)]">
          <div className={`transition-opacity duration-500 max-lg:absolute max-lg:top-[calc(var(--head)+1svh)] ${i > 0 ? "max-lg:opacity-0" : ""}`}>{title}</div>
          <div className="flex gap-5 lg:gap-8">
            <span aria-hidden="true" className="relative w-[2px] shrink-0 bg-(--line)"><span ref={bar} className="absolute inset-0 origin-top bg-orange" style={{ transform: "scaleY(0)" }} /></span>
            <ol className="pointer-events-auto max-w-[36rem]">
              {steps.map((s, k) => (
                <li key={s.title} aria-current={k === i ? "step" : undefined}>
                  <button type="button" onClick={() => go(k)} className={`display flex min-h-[max(1.9rem,1.1em)] items-center text-left text-[clamp(1.35rem,min(2.3vw,4svh),2.5rem)] leading-[1]! transition-opacity duration-300 ${k === i ? "" : "opacity-50 hover:opacity-80"}`}>{s.title}</button>
                  <div className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${k === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}><p className="overflow-hidden"><span className="block max-w-[30rem] pb-4 pt-2">{s.body}</span></p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
