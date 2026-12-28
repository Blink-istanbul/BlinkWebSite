"use client";
import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/server/content";
import { scene } from "@/components/motion/scene";
import { Frame } from "@/components/ui/Frame";
import { ArrowLeft, ArrowRight } from "@/components/ui/icons";
import { TLink } from "@/components/ui/TLink";
import { span, useCalm, useFine, useReduced, useWide } from "@/lib/motion";
import type { Stage } from "./gl";

export type Exp = { key: string; href: string; name: string; question: string; thought: string; media: Media };
type T = { whatIf: string; prev: string; next: string; open: string; count: string };

/**
 * Desktop with WebGL: one screen, eight questions, a blink between each. Everywhere else (and before
 * JavaScript arrives): the same list as large stacked pictures. The links are the same elements in both.
 */
export function LabStage({ items, t }: { items: Exp[]; t: T }) {
  const wide = useWide(), fine = useFine(), still = useReduced(), calm = useCalm();
  const [failed, setFailed] = useState(false), [drawn, setReady] = useState(false), [at, setAt] = useState(0);
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), n = items.length;
  const on = wide && fine && !still && !calm && !failed, ready = on && drawn;

  useEffect(() => {
    if (!on) return;
    let stage: Stage | null = null, stop = () => {}, gone = false;
    const w = wrap.current!, c = canvas.current!;
    const look = (e: PointerEvent) => stage?.look((e.clientX / innerWidth - 0.5) * 2, -(e.clientY / innerHeight - 0.5) * 2);
    let io: IntersectionObserver | null = null;
    // three.js is only downloaded when the stage is close.
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return; near.disconnect();
      const { createStage } = await import("./gl"); if (gone) return;
      const src = items.map((x) => ({ src: getImageProps({ src: x.media.src, alt: "", width: 1920, height: 1080, quality: 72 }).props.src, w: x.media.w, h: x.media.h }));
      stage = createStage(c, src, () => setReady(true), () => setFailed(true));
      if (!stage) { setFailed(true); return; }
      io = new IntersectionObserver(([x]) => stage?.run(x.isIntersecting)); io.observe(c);
      stop = scene(w, (p) => { const f = p * (n - 1), i = Math.min(n - 2, Math.floor(f)), k = span(f - i, 0.3, 0.7); stage!.set(i, k); setAt(k < 0.5 ? i : i + 1); }, 0.35);
    }, { rootMargin: "60% 0px" });
    near.observe(w); addEventListener("pointermove", look, { passive: true });
    return () => { gone = true; setReady(false); near.disconnect(); io?.disconnect(); stop(); stage?.dispose(); removeEventListener("pointermove", look); };
  }, [on, items, n]);

  const jump = (i: number) => {
    const w = wrap.current!, y = w.getBoundingClientRect().top + scrollY + ((w.offsetHeight - innerHeight) * i) / (n - 1);
    const l = (window as unknown as { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis;
    if (l) l.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <div ref={wrap} style={on ? { height: `${n * 92}svh` } : undefined} className="relative">
      <div className={on ? "sticky top-0 h-svh overflow-hidden" : ""} onKeyDown={(e) => { if (!on) return; if (e.key === "ArrowRight" && at < n - 1) jump(at + 1); if (e.key === "ArrowLeft" && at > 0) jump(at - 1); }}>
        {on && <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 size-full transition-opacity duration-700 ${ready ? "" : "opacity-0"}`} />}
        {on && <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(9_9_9/.72),transparent_55%,rgb(9_9_9/.35))]" />}
        <ol className={on ? "" : "grid gap-20"}>
          {items.map((x, i) => {
            const active = !on || i === at;
            return (
              <li key={x.key} className={on ? "absolute inset-0 transition-[clip-path] duration-300 ease-lid" : ""} style={on ? { clipPath: active ? "inset(0% 0%)" : "inset(50% 0%)", visibility: active ? "visible" : "hidden", transitionProperty: active ? "clip-path" : "none" } : undefined}>
                <TLink href={x.href} label={x.name} data-cursor={t.open} data-loop={on ? undefined : ""} className={`cursor-zone block ${on ? "flex h-full items-end" : ""}`}>
                  {!on && <Frame media={x.media} ratio={i % 2 ? "4:5" : "16:9"} sizes="(max-width: 639px) 200vw, 100vw" video="view" decorative open className="max-sm:[&>div]:aspect-[4/5]!" />}
                  <span className={`wrap block ${on ? "w-full pb-[13svh]" : "pt-5"}`}>
                    <span className="display block text-[clamp(2.1rem,min(5.8vw,12svh),7.25rem)]"><span className={on ? "" : "text-(--dim)"}>{t.whatIf} </span>{x.question}</span>
                    <span className="lead mt-4 block">{x.thought}</span>
                  </span>
                </TLink>
              </li>
            );
          })}
        </ol>
        {on && (
          <div className="wrap absolute inset-x-0 bottom-[4svh] flex items-center gap-6">
            <button type="button" aria-label={t.prev} disabled={at === 0} onClick={() => jump(at - 1)} className="grid size-11 place-items-center border border-current disabled:opacity-30"><ArrowLeft size={14} /></button>
            <button type="button" aria-label={t.next} disabled={at === n - 1} onClick={() => jump(at + 1)} className="-ml-3 grid size-11 place-items-center border border-current disabled:opacity-30"><ArrowRight size={14} /></button>
            <span className="sr-only" aria-live="polite">{t.count.replace("{n}", String(at + 1)).replace("{total}", String(n))}</span>
            <div aria-hidden="true" className="flex flex-1 gap-1.5">{items.map((x, i) => <button key={x.key} type="button" tabIndex={-1} onClick={() => jump(i)} className="flex h-11 flex-1 items-center"><i className={`h-px w-full origin-center transition-transform duration-500 ease-lid ${i === at ? "scale-y-[6] bg-orange" : "bg-current opacity-50"}`} /></button>)}</div>
          </div>
        )}
      </div>
    </div>
  );
}
