"use client";
import { useEffect, useRef, useState } from "react";
import { useCalm, useReduced } from "@/lib/motion";

/** The end of the sentence keeps changing its mind. One slow blink per question. */
export function Asking({ list }: { list: string[] }) {
  const [i, setI] = useState(0), [shut, setShut] = useState(false), ref = useRef<HTMLSpanElement>(null), still = useReduced(), calm = useCalm();
  useEffect(() => {
    if (still || calm) return;
    let t = 0, u = 0, seen = true;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); io.observe(ref.current!);
    t = window.setInterval(() => { if (!seen) return; setShut(true); u = window.setTimeout(() => { setI((x) => (x + 1) % list.length); setShut(false); }, 320); }, 3200);
    return () => { io.disconnect(); clearInterval(t); clearTimeout(u); };
  }, [still, calm, list.length]);
  return <span ref={ref} aria-hidden="true" className="block transition-[clip-path] duration-300 ease-lid" style={{ clipPath: shut ? "inset(50% -4%)" : "inset(-14% -4%)" }}>{list[i]}</span>;
}
