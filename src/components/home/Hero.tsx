"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/server/content";
import { setCalm, useCalm, useReduced } from "@/lib/motion";
import { lid } from "@/lib/lids";
import { scene } from "@/components/motion/scene";
import { Pause, Play } from "@/components/ui/icons";
import { COVER } from "@/lib/cover";

const Player = dynamic(() => import("./Player").then((m) => m.Player), { ssr: false });
type T = Record<string, string>;
/** The light version of the loop is cut upright, for phones held upright. */
const tall = () => innerWidth < 720 || innerHeight > innerWidth;

/**
 * First blink. The film plays under the headline; scrolling closes a pair of paper-white
 * lids over it, and the next chapter begins on the inside of the eyelid.
 */
export function Hero({ loop, film, t, tp, locale, children }: { loop: Media; film: Media; t: T; tp: T; locale: string; children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null), v = useRef<HTMLVideoElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null), copy = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(false), [open, setOpen] = useState(false), [ready, setReady] = useState(false);
  const still = useReduced(), calm = useCalm();

  useEffect(() => {
    const el = v.current; if (!el || !loop.video) return;
    if (still || calm || open) { el.pause(); return; }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { el.pause(); return; }
      if (!el.src) { const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection; if (c?.saveData) return; el.src = tall() ? loop.video!.sd : loop.video!.hd; }
      el.play().catch(() => setPlay(false)); // autoplay refused: the poster stays and the play button works
    }, { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [loop, still, calm, open]);

  useEffect(() => {
    const w = wrap.current, top = a.current, low = b.current; if (!w || !top || !low) return; // a scroll event can still arrive after React has emptied the refs
    return scene(w, (p) => {
      const c = still ? (p > 0.5 ? 1 : 0) : Math.max(0, (p - 0.04) / 0.56);
      top.style.clipPath = lid(c, "top"); low.style.clipPath = lid(c, "bottom");
      if (copy.current && !still) copy.current.style.transform = `translateY(${p * -9}vh)`;
    });
  }, [still]);

  const toggle = () => { const el = v.current!; if (!el.src && loop.video) el.src = tall() ? loop.video.sd : loop.video.hd; if (el.paused) { if (calm) setCalm(false); el.play().catch(() => {}); } else { el.pause(); setCalm(true); } };
  const ctl = "inline-flex min-h-11 items-center gap-2.5 hover:text-orange transition-colors";

  return (
    <div ref={wrap} className="relative h-[205svh]">
      <section data-tone="dark" className="sticky top-0 h-svh min-h-[34rem] overflow-hidden">
        <Image src={loop.src} alt={loop.alt} fill priority quality={72} sizes={COVER} className="object-cover" style={{ objectPosition: loop.focus }} />
        {loop.video && <video ref={v} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} onLoadedMetadata={(e) => { const el = e.currentTarget; if (el.videoHeight > el.videoWidth) el.style.objectPosition = "50% 50%"; }} onPlaying={() => { setPlay(true); setReady(true); }} onPause={() => setPlay(false)} style={{ objectPosition: loop.focus }} className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`} />}
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(9_9_9/.82),rgb(9_9_9/.28)_46%,rgb(9_9_9/.12)_70%,rgb(9_9_9/.36)_88%,rgb(9_9_9/.77))]" />
        <div className="wrap absolute inset-0 flex flex-col justify-end pb-[max(1.1rem,2.4svh)]">
          <div ref={copy} className="will-change-transform">{children}</div>
          <div className="mt-[clamp(1rem,3svh,2.4rem)] flex flex-wrap items-center gap-x-7 border-t border-warm/25 pt-2 text-[0.9688rem] font-medium">
            <button type="button" onClick={() => setOpen(true)} className={ctl}><Play size={13} />{t.playReel}</button>
            <button type="button" onClick={toggle} aria-label={play ? t.pause : t.play} className={`${ctl} min-w-11 justify-center`}>{play ? <Pause size={13} /> : <Play size={13} />}</button>
            <span aria-hidden="true" className="ml-auto hidden items-center gap-3 sm:inline-flex">{t.scroll}<i className="relative block h-9 w-px overflow-hidden bg-warm/30"><i className="hint absolute inset-x-0 top-0 h-1/2 bg-orange" style={{ animation: "scroll-hint 2.6s cubic-bezier(.7,0,.2,1) infinite" }} /></i></span>
          </div>
        </div>
        <div ref={a} data-tone="light" aria-hidden="true" className="absolute inset-0" style={{ clipPath: lid(0, "top") }} />
        <div ref={b} data-tone="light" aria-hidden="true" className="absolute inset-0" style={{ clipPath: lid(0, "bottom") }} />
      </section>
      {open && film.video && <Player film={film} t={tp} locale={locale} onClose={() => setOpen(false)} />}
    </div>
  );
}
