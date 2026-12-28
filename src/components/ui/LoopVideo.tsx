"use client";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/server/content";
import { useCalm, useReduced } from "@/lib/motion";

type Props = { video: NonNullable<Media["video"]>; mode?: "view" | "hover"; className?: string; active?: boolean; focus?: string };
const lite = () => { const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection; return Boolean(c?.saveData || /2g|3g/.test(c?.effectiveType ?? "")); };

/**
 * A silent loop on top of its poster. Nothing downloads until it is on screen (or hovered),
 * playback stops when it leaves, and if the browser refuses to play the poster simply stays.
 */
export function LoopVideo({ video, mode = "view", className = "", active, focus }: Props) {
  const ref = useRef<HTMLVideoElement>(null), [ready, setReady] = useState(false);
  const still = useReduced(), calm = useCalm();

  useEffect(() => {
    const v = ref.current;
    if (!v || still || calm) { v?.pause(); return; }
    const host = v.closest<HTMLElement>("[data-loop]") ?? v.parentElement!;
    let visible = false, hover = false;
    const wanted = () => visible && (active ?? (mode === "view" || hover));
    const sync = () => {
      if (!wanted()) { v.pause(); return; }
      if (lite() && mode === "view") return;
      // A film that fills an upright screen is cropped hard, so the light version would look soft there.
      if (!v.src) v.src = lite() || (innerWidth < 720 && v.clientHeight <= v.clientWidth) ? video.sd : video.hd;
      v.play().catch(() => {});
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { rootMargin: "80px 0px" });
    io.observe(host);
    const on = () => { hover = true; sync(); }, off = () => { hover = false; sync(); };
    const touch = !matchMedia("(hover: hover)").matches;
    let io2: IntersectionObserver | null = null;
    if (mode === "hover") {
      host.addEventListener("pointerenter", on); host.addEventListener("pointerleave", off); host.addEventListener("focusin", on); host.addEventListener("focusout", off);
      // No hover on touch: play the one that sits in the middle of the screen.
      if (touch) { io2 = new IntersectionObserver(([e]) => { hover = e.isIntersecting; sync(); }, { rootMargin: "-38% 0px -38% 0px" }); io2.observe(host); }
    }
    return () => { io.disconnect(); io2?.disconnect(); host.removeEventListener("pointerenter", on); host.removeEventListener("pointerleave", off); host.removeEventListener("focusin", on); host.removeEventListener("focusout", off); v.pause(); };
  }, [video, mode, still, calm, active]);

  if (still) return null;
  return <video ref={ref} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} disablePictureInPicture onPlaying={() => setReady(true)} style={{ objectPosition: focus }} className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${ready && !calm ? "opacity-100" : "opacity-0"} ${className}`} />;
}
