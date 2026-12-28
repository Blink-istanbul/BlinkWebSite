"use client";
import Image from "next/image";
import { useState } from "react";
import type { Media } from "@/server/content";
import { COVER } from "@/lib/cover";

/** One frame, five stages of its life. Drag (or use arrow keys) to pull the finished picture off its own sketch. */
export function FrameScrub({ layers, labels, label }: { layers: Media[]; labels: string[]; label: string }) {
  const max = layers.length - 1, [v, setV] = useState(max * 0.55), i = Math.min(max - 1, Math.floor(v)), f = v - i, now = Math.round(v);
  return (
    <div>
      <div className="relative aspect-video overflow-hidden bg-charcoal max-sm:aspect-[4/5]">
        {layers.map((m, k) => (
          <Image key={m.id} src={m.src} alt={k === now ? m.alt : ""} aria-hidden={k !== now} fill sizes={COVER} className="object-cover object-[30%_50%]" style={{ clipPath: k <= i ? undefined : k === i + 1 ? `inset(0 ${100 - f * 100}% 0 0)` : "inset(0 100% 0 0)" }} />
        ))}
        <i aria-hidden="true" className="absolute inset-y-0 w-px bg-orange" style={{ left: `${f * 100}%` }} />
        <input type="range" min={0} max={max} step={0.01} value={v} aria-label={label} aria-valuetext={labels[now]} onChange={(e) => setV(Number(e.target.value))}
          onKeyDown={(e) => { const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0; if (d) { e.preventDefault(); setV((x) => Math.min(max, Math.max(0, Math.round(x + d * 0.51)))); } }}
          className="absolute inset-0 size-full cursor-ew-resize appearance-none bg-transparent opacity-0 [touch-action:pan-y]" />
      </div>
      <ol className="mt-4 flex flex-wrap justify-between gap-x-3">
        {labels.map((l, k) => <li key={l}><button type="button" onClick={() => setV(k)} aria-pressed={k === now} className="group min-h-11 text-left font-medium text-(--dim) aria-pressed:text-(--fg)"><span className="flex items-center gap-2"><i aria-hidden="true" className={`size-2 transition-transform duration-300 ${k === now ? "bg-orange" : "scale-y-[.25] bg-current"}`} /><span className="max-sm:text-[0.8125rem]">{l}</span></span></button></li>)}
      </ol>
    </div>
  );
}
