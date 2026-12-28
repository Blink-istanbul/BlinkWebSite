"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/server/content";
import { TLink } from "@/components/ui/TLink";
import { Arrow, Plus } from "@/components/ui/icons";
import { aperture } from "@/lib/lids";
import { useReduced } from "@/lib/motion";

export type Cap = { key: string; number: string; title: string; headline: string; promise: string; href: string; media: Media };

/** Desktop: the hovered line widens and an eye opens on the work behind it. Touch: a plain accordion. */
export function Capabilities({ items, more }: { items: Cap[]; more: string }) {
  const [on, setOn] = useState<number | null>(null), [shown, setShown] = useState(0), box = useRef<HTMLDivElement>(null), eye = useRef<HTMLDivElement>(null), still = useReduced();
  const st = useRef({ x: 0, y: 0, tx: 0, ty: 0, o: 0, to: 0, raf: 0, next: 0 });

  useEffect(() => {
    const s = st.current;
    const loop = () => {
      s.x += (s.tx - s.x) * 0.13; s.y += (s.ty - s.y) * 0.13;
      s.o += (s.to - s.o) * (s.to < s.o ? 0.3 : 0.15);
      if (s.to === 0 && s.o < 0.05 && on !== null) { setShown(s.next); s.to = 1; } // eye is shut: swap the picture, open again
      if (eye.current) { eye.current.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) translate(-50%, -50%)`; eye.current.style.clipPath = aperture(1 - s.o); eye.current.style.visibility = s.o < 0.01 ? "hidden" : "visible"; }
      if (on !== null || s.o > 0.01) s.raf = requestAnimationFrame(loop);
    };
    s.raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(s.raf);
  }, [on]);

  const enter = (i: number) => { const s = st.current; s.next = i; if (on === null) { setShown(i); s.to = 1; if (s.o < 0.05) { s.x = s.tx; s.y = s.ty; } } else if (i !== shown) s.to = 0; setOn(i); };
  const leave = () => { st.current.to = 0; setOn(null); };
  const move = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); st.current.tx = e.clientX - r.left + r.width * 0.1; st.current.ty = e.clientY - r.top; };

  return (
    <>
      <div ref={box} className="relative hidden [@media(hover:hover)_and_(min-width:64rem)]:block" onPointerMove={move} onPointerLeave={leave}>
        <ol className="rule">
          {items.map((c, i) => (
            <li key={c.key} className="border-b border-(--line)" onPointerEnter={() => enter(i)}>
              <TLink href={c.href} label={c.title} onFocus={() => { const r = box.current!.getBoundingClientRect(), t = document.activeElement!.getBoundingClientRect(); st.current.tx = r.width * 0.72; st.current.ty = t.top - r.top + t.height / 2; enter(i); }} onBlur={leave}
                className={`group flex items-baseline gap-[2.2vw] py-[0.55vw] transition-opacity duration-300 ${on !== null && on !== i ? "opacity-25" : ""}`}>
                <span className="small w-9 tabular-nums">{c.number}</span>
                <span className="display text-[clamp(2.5rem,4.5vw,5rem)] leading-[1]! transition-[font-stretch] duration-500 ease-out" style={{ fontStretch: on === i && !still ? "86%" : undefined }}>{c.title}</span>
                <Arrow className="ml-auto size-[2.2vw] self-center opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
              </TLink>
            </li>
          ))}
        </ol>
        <div ref={eye} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 z-10 aspect-[16/10] w-[min(34vw,36rem)] overflow-hidden">
          {items.map((c, i) => <Image key={c.key} src={c.media.src} alt="" fill sizes="34vw" style={{ objectPosition: c.media.focus }} className={`object-cover ${shown === i ? "opacity-100" : "opacity-0"}`} />)}
        </div>
      </div>
      <div className="rule [@media(hover:hover)_and_(min-width:64rem)]:hidden">
        {items.map((c) => (
          <details key={c.key} name="cap" className="group border-b border-(--line)">
            <summary className="flex min-h-16 list-none items-center gap-4 py-3 [&::-webkit-details-marker]:hidden">
              <span className="small w-7 shrink-0 tabular-nums">{c.number}</span><span className="display text-[clamp(1.6rem,6.8vw,2.7rem)]">{c.title}</span><Plus className="ml-auto shrink-0 transition-transform duration-300 group-open:rotate-45" size={18} />
            </summary>
            <div className="pb-8 pl-11">
              <p className="lead">{c.promise}</p>
              <div className="relative mt-5 aspect-[16/10] overflow-hidden bg-charcoal"><Image src={c.media.src} alt="" fill sizes="(min-width:640px) 80vw, 90vw" className="object-cover" style={{ objectPosition: c.media.focus }} /></div>
              <TLink href={c.href} label={c.title} className="ln mt-5 inline-flex min-h-11 items-center gap-2 font-medium">{more}: {c.title}<Arrow size={12} /></TLink>
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
