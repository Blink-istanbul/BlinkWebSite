"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { Media } from "@/server/content";
import { Play } from "@/components/ui/icons";

const Player = dynamic(() => import("@/components/home/Player").then((m) => m.Player), { ssr: false });
export type FilmText = Record<"title" | "watch" | "play" | "pause" | "mute" | "unmute" | "volume" | "seek" | "fullscreen" | "exitFullscreen" | "captions" | "close" | "error" | "retry", string>;
type P = { film: Media; name: string; t: FilmText; locale: string };
const length = (s: number | null) => (s ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "");

function Open({ film, name, t, locale, className, children }: P & { className: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  if (!film.video) return null;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`${[t.watch, length(film.duration)].filter(Boolean).join(" ")}: ${name}`} className={className}>{children}</button>
      {open && <Player film={film} t={{ ...t, title: name }} locale={locale} reel={false} onClose={() => setOpen(false)} />}
    </>
  );
}

/** Button in the page header. */
export const WatchFilm = (p: P) => <Open {...p} className="cta cta-solid"><Play size={13} />{p.t.watch}{" "}<span className="tabular-nums opacity-70">{length(p.film.duration)}</span></Open>;

/** The film as a picture with a play mark. The full film with its sound loads only when somebody asks for it. */
export const FilmFrame = (p: P) => (
  <Open {...p} className="group relative block w-full overflow-hidden bg-charcoal text-left focus-visible:outline-offset-8">
    <span className="relative block aspect-video"><Image src={p.film.src} alt={p.film.alt} fill sizes="(min-width:1600px) 1500px, 100vw" quality={82} className="object-cover transition-[scale] duration-1000 ease-out group-hover:scale-[1.02]" /></span>
    <span aria-hidden="true" className="absolute left-0 bottom-0 flex min-h-14 items-center gap-3 bg-warm px-5 font-medium text-obsidian transition-colors duration-300 group-hover:bg-orange sm:min-h-16 sm:px-7"><Play size={16} />{p.t.watch}{" "}<span className="tabular-nums opacity-70">{length(p.film.duration)}</span></span>
  </Open>
);
