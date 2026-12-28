"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Locale } from "@/content/types";
import type { Media } from "@/server/content";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { TLink } from "@/components/ui/TLink";
import { COVER } from "@/lib/cover";

export type Brand = { slug: string; name: string; lang: Locale; kind: string; line: string; href: string; media: Media };

/**
 * Every brand as one line of large type. Point at a name and the whole section opens on its film, like an eye.
 * A picture is only fetched once its name has been touched. Without a mouse the names are simply links.
 */
export function BrandIndex({ items, idle, hint, children }: { items: Brand[]; idle: string; hint: string; children: React.ReactNode }) {
  const [on, setOn] = useState<number | null>(null), [seen, setSeen] = useState<number[]>([]), wait = useRef(0);
  // A short pause before opening: sweeping across the list must not turn into a flicker.
  const open = (i: number | null, ms: number) => { clearTimeout(wait.current); wait.current = window.setTimeout(() => { setOn(i); if (i !== null) setSeen((s) => (s.includes(i) ? s : [...s, i])); }, ms); };
  const now = on === null ? null : items[on];

  return (
    <div className="relative overflow-hidden" onPointerLeave={() => open(null, 120)}>
      <div aria-hidden="true" className="absolute inset-0 hidden [@media(hover:hover)]:block">
        {seen.map((i) => (
          <div key={items[i].slug} data-loop className={`absolute inset-0 transition-[clip-path] duration-500 ease-lid starting:[clip-path:inset(50%_0)] motion-reduce:transition-none ${on === i ? "[clip-path:inset(0)]" : "[clip-path:inset(50%_0)]"}`}>
            <Image src={items[i].media.src} alt="" fill sizes={COVER} className="object-cover" style={{ objectPosition: items[i].media.focus }} />
            {items[i].media.video && <LoopVideo video={items[i].media.video!} active={on === i} focus={items[i].media.focus} />}
          </div>
        ))}
        <div className={`absolute inset-0 bg-obsidian/55 transition-opacity duration-500 ${now ? "opacity-100" : "opacity-0"}`} />
      </div>
      <div className="sec wrap relative">
        {children}
        <ul className="mt-[clamp(2.25rem,4.4vw,5rem)] flex flex-wrap gap-x-[0.42em] text-[clamp(2.25rem,min(5.5vw,10vh),7rem)] sm:gap-x-[0.5em]">
          {items.map((b, i) => (
            <li key={b.slug} onPointerEnter={(e) => { if (e.pointerType === "mouse") open(i, on === null ? 60 : 110); }}>
              <TLink href={b.href} label={b.name} onFocus={() => open(i, 0)} onBlur={() => open(null, 0)} aria-label={`${b.name}, ${b.kind}`}
                className={`display block py-[0.06em] text-[1em] leading-[1]! transition-opacity duration-300 ${now && on !== i ? "opacity-30" : ""}`}><span lang={b.lang}>{b.name}</span></TLink>
            </li>
          ))}
        </ul>
        <p aria-hidden="true" className="mt-[clamp(1.75rem,2.8vw,3rem)] flex min-h-[3.2em] flex-wrap items-start gap-x-4 sm:min-h-[1.6em]">{now ? <><span className="font-medium">{now.kind}</span><span className="opacity-80">{now.line}</span></> : <span className="dim">{idle}<span className="hidden [@media(hover:hover)]:inline"> {hint}</span></span>}</p>
      </div>
    </div>
  );
}
