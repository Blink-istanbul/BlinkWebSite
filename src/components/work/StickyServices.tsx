"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Media } from "@/server/content";
import { useReduced } from "@/lib/motion";

/** The picture stays, the text moves. Each new discipline is a blink of the same eye. */
export function StickyServices({ media, children }: { media: Media[]; children: ReactNode[] }) {
  const list = useRef<HTMLDivElement>(null), [on, setOn] = useState(0), [shown, setShown] = useState(0), [shut, setShut] = useState(false), still = useReduced();
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setOn(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: "-48% 0px -48% 0px" });
    list.current!.querySelectorAll("[data-i]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (on === shown || still) return;
    const shutAt = requestAnimationFrame(() => setShut(true)), t = setTimeout(() => { setShown(on); setShut(false); }, 260);
    return () => { cancelAnimationFrame(shutAt); clearTimeout(t); };
  }, [on, shown, still]);
  return (
    <div className="wrap grid gap-x-6 lg:grid-cols-12">
      <div className="hidden lg:col-span-6 lg:block">
        <div aria-hidden="true" className="sticky top-[calc(var(--head)+3svh)] h-[calc(94svh-var(--head)-3svh)] overflow-hidden transition-[clip-path] duration-[260ms] ease-lid" style={{ clipPath: shut && !still ? "inset(49.8% 0)" : "inset(0% 0)" }}>
          {media.map((m, i) => <Image key={m.id + i} src={m.src} alt="" fill sizes="50vw" style={{ objectPosition: m.focus }} className={`object-cover ${i === (still ? on : shown) ? "visible" : "invisible"}`} />)}
        </div>
      </div>
      <div ref={list} className="lg:col-span-5 lg:col-start-8">
        {children.map((c, i) => (
          <div key={i} data-i={i} className="flex flex-col justify-center border-t border-(--line) py-14 first:border-t-0 lg:min-h-[86svh] lg:border-0 lg:py-10">
            <div className="relative mb-8 aspect-[16/10] overflow-hidden lg:hidden"><Image src={media[i].src} alt={media[i].alt} fill sizes="92vw" className="object-cover" style={{ objectPosition: media[i].focus }} /></div>
            {c}
          </div>
        ))}
      </div>
    </div>
  );
}
