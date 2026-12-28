import Image from "next/image";
import type { CSSProperties } from "react";
import type { Media } from "@/server/content";
import { LoopVideo } from "./LoopVideo";

export const RATIO: Record<string, string> = { "16:9": "16 / 9", "4:5": "4 / 5", "1:1": "1 / 1", "21:9": "21 / 9", "9:16": "9 / 16" };
type Props = {
  media: Media; sizes: string; ratio?: string; className?: string; priority?: boolean; video?: "view" | "hover" | false;
  open?: boolean; decorative?: boolean; fit?: "cover" | "contain"; position?: string; delay?: number; quality?: 60 | 72 | 82;
};

/** One visual: still first, optional loop above it, optional eyelid reveal. Reserves its space, so nothing jumps. */
export function Frame({ media: m, sizes, ratio, className = "", priority, video = false, open = false, decorative, fit = "cover", position, delay, quality = 72 }: Props) {
  return (
    <div className={`relative ${className}`} data-ap={open ? (priority ? "now" : "") : undefined} style={delay ? ({ "--d": `${delay}s` } as CSSProperties) : undefined}>
      <div className="relative size-full overflow-hidden bg-charcoal" style={{ aspectRatio: ratio ? RATIO[ratio] ?? ratio : className.includes("absolute") || className.includes("h-") ? undefined : `${m.w} / ${m.h}` }}>
        <Image src={m.src} alt={decorative ? "" : m.alt} fill sizes={sizes} priority={priority} quality={quality} className={fit === "cover" ? "object-cover" : "object-contain"} style={{ objectPosition: position ?? m.focus }} />
        {video && m.video && <LoopVideo video={m.video} mode={video} focus={position ?? m.focus} />}
      </div>
    </div>
  );
}
