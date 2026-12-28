"use client";
import { useEffect, useRef, useState } from "react";
import type { Locale, Project, WorkCategory } from "@/content/types";
import type { Media } from "@/server/content";
import { prefersReduced } from "@/lib/motion";
import { WorkCard } from "./WorkCard";

export type Item = { project: Project; crops: { wide: Media; tall: Media; square: Media } };
const SLOT = [
  { c: "col-span-12", k: "wide", r: "21:9", s: "100vw" },
  { c: "col-span-12 sm:col-span-7", k: "wide", r: "16:9", s: "(min-width:640px) 58vw, 100vw" },
  { c: "col-span-9 sm:col-span-5 sm:mt-[11vw]", k: "tall", r: "4:5", s: "(min-width:640px) 41vw, 75vw" },
  { c: "col-span-9 col-start-4 sm:col-span-4 sm:col-start-2", k: "square", r: "1:1", s: "(min-width:640px) 33vw, 75vw" },
  { c: "col-span-12 sm:col-span-6 sm:col-start-7 sm:mt-[8vw]", k: "wide", r: "16:9", s: "(min-width:640px) 50vw, 100vw" },
] as const;

type Key = WorkCategory | "all" | "brands" | "concepts";
const fits = (p: Project, k: string) => k === "all" || (k === "brands" || k === "concepts" ? /concept/i.test(p.client.en) === (k === "concepts") : p.categories.includes(k as WorkCategory));

/** Changing the filter is a blink: the wall closes, the pictures are swapped, the wall opens. */
export function WorkGrid({ items, locale, filters, concept, look, label, empty }: { items: Item[]; locale: Locale; filters: { key: Key; label: string }[]; concept: string; look: string; label: string; empty: string }) {
  const [cat, setCat] = useState<string>("all"), [shut, setShut] = useState(false), timer = useRef(0);
  // The page is static, so the filter in the address can only be read in the browser.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { const q = new URLSearchParams(location.search).get("type"); if (q && filters.some((f) => f.key === q)) setCat(q); return () => clearTimeout(timer.current); }, [filters]);
  const choose = (k: string) => {
    if (k === cat) return;
    const u = new URL(location.href); if (k === "all") u.searchParams.delete("type"); else u.searchParams.set("type", k);
    history.replaceState(null, "", u);
    if (prefersReduced()) { setCat(k); return; }
    setShut(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => { setCat(k); setShut(false); }, 300);
  };
  const list = items.filter((i) => fits(i.project, cat));
  return (
    <>
      <div role="group" aria-label={label} className="mb-[clamp(2rem,4vw,4rem)] flex flex-wrap gap-x-6 gap-y-0.5">
        {filters.map((f) => { const n = items.filter((i) => fits(i.project, f.key)).length; return n ? (
          <button key={f.key} type="button" aria-pressed={cat === f.key} onClick={() => choose(f.key)} className="group inline-flex min-h-11 items-center gap-2 text-[1.0625rem] font-medium text-(--dim) transition-colors hover:text-(--fg) aria-pressed:text-(--fg)">
            <i aria-hidden="true" className={`h-[0.45em] w-[0.45em] bg-orange transition-transform duration-300 ${cat === f.key ? "" : "scale-y-0"}`} />{f.label}<span className="text-[0.8125rem] tabular-nums">{n}</span>
          </button>) : null; })}
      </div>
      <p className="sr-only" aria-live="polite">{list.length}</p>
      <div className="grid grid-cols-12 gap-x-5 gap-y-14 transition-[clip-path] duration-300 ease-lid sm:gap-y-[7vw]" style={{ clipPath: shut ? "inset(18svh 0 calc(100% - 18svh) 0)" : "inset(-2% -10% -2% -10%)" }}>
        {list.map((it, i) => { const s = SLOT[i % SLOT.length], m = it.crops[s.k]; return (
          <div key={`${cat}-${it.project.slug.en}`} className={s.c}><WorkCard project={it.project} media={m} ratio={s.r} locale={locale} sizes={s.s} concept={concept} look={look} priority={i === 0} h="h2" /></div>); })}
        {!list.length && <p className="lead col-span-12 py-20">{empty}</p>}
      </div>
    </>
  );
}
