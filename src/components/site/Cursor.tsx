"use client";
import { useEffect, useRef } from "react";
import { useFine, useReduced } from "@/lib/motion";
import { aperture } from "@/lib/lids";

/** Over project pictures the pointer becomes an eye with a word in it. It blinks on click. Everywhere else the system cursor stays. */
export function Cursor() {
  const fine = useFine(), still = useReduced(), el = useRef<HTMLDivElement>(null), word = useRef<HTMLSpanElement>(null), on = fine && !still;
  useEffect(() => {
    if (!on) return;
    const s = { x: 0, y: 0, tx: 0, ty: 0, o: 0, to: 0, raf: 0, down: false }, node = el.current!;
    const loop = () => {
      s.x += (s.tx - s.x) * 0.28; s.y += (s.ty - s.y) * 0.28; const goal = s.down ? 0.12 : s.to; s.o += (goal - s.o) * (goal < s.o ? 0.4 : 0.2);
      node.style.transform = `translate3d(${s.x}px,${s.y}px,0) translate(-50%,-50%)`; node.style.clipPath = aperture(1 - s.o * 0.62); node.style.visibility = s.o < 0.02 ? "hidden" : "visible";
      s.raf = s.o > 0.02 || s.to ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => { if (!s.raf) s.raf = requestAnimationFrame(loop); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      s.tx = e.clientX; s.ty = e.clientY; if (s.o < 0.03) { s.x = s.tx; s.y = s.ty; }
      const t = (e.target as Element).closest?.<HTMLElement>("[data-cursor]"); s.to = t ? 1 : 0; if (t && word.current!.textContent !== t.dataset.cursor) word.current!.textContent = t.dataset.cursor!;
      wake();
    };
    const d = () => { s.down = true; wake(); }, u = () => { s.down = false; }, out = () => { s.to = 0; };
    addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", d); addEventListener("pointerup", u); document.documentElement.addEventListener("pointerleave", out); addEventListener("scroll", out, { passive: true });
    document.documentElement.classList.add("has-cursor");
    return () => { cancelAnimationFrame(s.raf); document.documentElement.classList.remove("has-cursor"); removeEventListener("pointermove", move); removeEventListener("pointerdown", d); removeEventListener("pointerup", u); document.documentElement.removeEventListener("pointerleave", out); removeEventListener("scroll", out); };
  }, [on]);
  if (!on) return null;
  return <div ref={el} aria-hidden="true" data-no-tone className="pointer-events-none invisible fixed left-0 top-0 z-[80] grid h-32 w-36 place-items-center bg-orange text-obsidian"><span ref={word} className="text-[1.0625rem] font-semibold tracking-[-0.01em]" /></div>;
}
