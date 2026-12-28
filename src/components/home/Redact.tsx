"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReduced } from "@/lib/motion";

/** A black bar over a word: a shut eyelid. It opens for a moment when it comes into view, and on hover or focus. */
export function Redact({ children, delay = 500, hold = 0, className = "" }: { children: ReactNode; delay?: number; hold?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null), [open, setOpen] = useState(false), still = useReduced();
  useEffect(() => {
    if (hold < 0) return;
    let a = 0, b = 0;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); a = window.setTimeout(() => { setOpen(true); if (hold) b = window.setTimeout(() => setOpen(false), hold); }, delay); }, { rootMargin: "0px 0px -25% 0px" });
    io.observe(ref.current!);
    return () => { io.disconnect(); clearTimeout(a); clearTimeout(b); };
  }, [delay, hold]);
  const up = open || still;
  return (
    <span ref={ref} onPointerEnter={() => setOpen(true)} onPointerLeave={() => { if (hold !== 0) setOpen(false); }} className={`relative inline-block ${className}`}>
      {children}
      <span aria-hidden="true" className="absolute inset-x-[-0.06em] inset-y-[0.05em] grid grid-rows-2">
        <i className={`origin-top bg-obsidian transition-transform ease-lid ${up ? "scale-y-0 duration-700" : "duration-300"}`} /><i className={`origin-bottom bg-obsidian transition-transform ease-lid ${up ? "scale-y-0 duration-700" : "duration-300"}`} />
      </span>
    </span>
  );
}
