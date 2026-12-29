"use client";
/* eslint-disable react-hooks/immutability -- the <video> element is controlled directly */
import { useCallback, useEffect, useRef, useState, type MouseEventHandler } from "react";
import type { Media } from "@/server/content";
import { track } from "@/lib/analytics";
import { hushMusic } from "@/lib/music";
import { Captions, Close, Expand, Pause, Play, SoundOff, SoundOn } from "@/components/ui/icons";

type T = Record<string, string>;
/** Does this film have a sound track? Each engine tells in its own way, Chrome only once it is playing. */
const hasSound = (el: HTMLVideoElement) => { const e = el as HTMLVideoElement & { webkitAudioDecodedByteCount?: number; mozHasAudio?: boolean; audioTracks?: { length: number } }; return e.audioTracks ? e.audioTracks.length > 0 : e.mozHasAudio ?? (e.webkitAudioDecodedByteCount ?? 1) > 0; };
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Full-screen player for the showreel and for client films. Space/K play, arrows seek and change volume, M mute, F full screen, C captions, Esc close. */
export function Player({ film, t, onClose, locale, reel = true, quiet = false, save }: { film: Pick<Media, "id" | "src" | "video" | "duration" | "captions">; t: T; onClose: () => void; locale: string; reel?: boolean; /** Films in the client panel are nobody's business but the client's: nothing is measured. */ quiet?: boolean; save?: { href: string; text: string; onClick?: MouseEventHandler } }) {
  const dlg = useRef<HTMLDialogElement>(null), v = useRef<HTMLVideoElement>(null), shut = useRef<HTMLButtonElement>(null), idle = useRef(0), told = useRef(false);
  const [s, set] = useState({ playing: false, muted: false, volume: 1, at: 0, len: film.duration ?? 0, error: false, ui: true, full: false, cc: false, line: "", sound: !reel });
  const up = useCallback((p: Partial<typeof s>) => set((x) => ({ ...x, ...p })), []);

  useEffect(() => hushMusic(), []);
  useEffect(() => {
    const d = dlg.current!, el = v.current!; d.showModal(); shut.current?.focus();
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis; lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    let hls: { destroy(): void } | null = null;
    (async () => {
      const src = film.video!;
      if (src.hls && !el.canPlayType("application/vnd.apple.mpegurl")) {
        const { default: Hls } = await import("hls.js");
        if (Hls.isSupported()) { const h = new Hls(); h.loadSource(src.hls); h.attachMedia(el); hls = h; } else el.src = src.hd;
      } else el.src = src.hls ?? (innerWidth < 720 ? src.sd : src.hd);
      el.play().catch(() => { /* the big play button stays */ });
    })();
    const fs = () => up({ full: Boolean(document.fullscreenElement) });
    document.addEventListener("fullscreenchange", fs);
    return () => { hls?.destroy(); document.removeEventListener("fullscreenchange", fs); document.documentElement.style.overflow = ""; lenis?.start(); };
  }, [film, up]);

  // Closing the dialog itself, not just removing it, is what hands the focus back to the button that opened it.
  const end = () => { dlg.current?.close(); onClose(); };
  const toggle = () => { const el = v.current!; if (el.paused) el.play().catch(() => up({ error: true })); else el.pause(); };
  const seek = (to: number) => { const el = v.current!; el.currentTime = Math.min(el.duration || 0, Math.max(0, to)); };
  const vol = (n: number) => { const el = v.current!, x = Math.min(1, Math.max(0, n)); el.volume = x; el.muted = x === 0; };
  const full = () => (document.fullscreenElement ? document.exitFullscreen() : dlg.current!.requestFullscreen?.())?.catch(() => {});
  // The browser only reads the caption file ("hidden"); the line is drawn below, because browsers place and wrap captions differently.
  const read = () => { const tr = v.current?.textTracks[0]; up({ line: tr?.mode === "hidden" ? [...(tr.activeCues ?? [])].map((c) => (c as VTTCue).text).join("\n") : "" }); };
  const cc = () => { const tr = v.current?.textTracks[0]; if (tr) { const on = tr.mode !== "hidden"; tr.mode = on ? "hidden" : "disabled"; tr.oncuechange = on ? read : null; up({ cc: on }); read(); } };
  const wake = () => { clearTimeout(idle.current); if (!s.ui) up({ ui: true }); idle.current = window.setTimeout(() => { if (!v.current?.paused && !dlg.current?.querySelector(":focus-visible")) up({ ui: false }); }, 2600); };
  const keys = (e: React.KeyboardEvent) => {
    wake();
    const el = v.current!, onRange = (e.target as HTMLElement).tagName === "INPUT", onButton = (e.target as HTMLElement).tagName === "BUTTON";
    const map: Record<string, () => void> = { k: toggle, m: () => { el.muted = !el.muted; }, f: full, c: cc, ...(onButton ? {} : { " ": toggle }), ...(onRange ? {} : { ArrowRight: () => seek(el.currentTime + 5), ArrowLeft: () => seek(el.currentTime - 5), ArrowUp: () => vol(el.volume + 0.1), ArrowDown: () => vol(el.volume - 0.1) }) };
    const fn = map[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (fn && !e.metaKey && !e.ctrlKey) { e.preventDefault(); fn(); }
  };
  const lang = /\.(tr|en)\.vtt/.exec(film.captions ?? "")?.[1] ?? locale;
  const btn = "grid size-11 place-items-center hover:text-orange";

  return (
    <dialog ref={dlg} data-tone="dark" aria-label={t.title} onKeyDown={keys} onPointerMove={wake} onPointerDown={wake} onCancel={(e) => { e.preventDefault(); if (document.fullscreenElement) document.exitFullscreen(); end(); }} className="fixed inset-0 h-dvh w-screen overflow-hidden backdrop:bg-obsidian">
      <video ref={v} playsInline poster={film.src || undefined} onClick={toggle} className="absolute inset-0 size-full object-contain"
        onPlay={() => { up({ playing: true, error: false }); if (document.activeElement === document.body || (document.activeElement as HTMLElement)?.dataset.big) shut.current?.focus(); if (!told.current) { told.current = true; if (!quiet) { if (reel) track("showreel_played"); else track("film_played", { id: film.id }); } } wake(); }} onPause={() => up({ playing: false, ui: true })}
        onEnded={() => { up({ playing: false, ui: true }); if (quiet) return; if (reel) track("showreel_completed"); else track("film_completed", { id: film.id }); }} onError={() => up({ error: true })}
        onTimeUpdate={(e) => { const el = e.currentTarget; up({ at: el.currentTime, ...(el.currentTime > 0.3 && { sound: hasSound(el) }) }); if (s.cc) read(); }} onLoadedMetadata={(e) => up({ len: e.currentTarget.duration })} onVolumeChange={(e) => up({ muted: e.currentTarget.muted, volume: e.currentTarget.volume })}>
        {film.captions && <track kind="captions" src={film.captions} srcLang={lang} label={t.captions} />}
      </video>
      {s.line && <p lang={lang} data-caption="" className={`pointer-events-none absolute inset-x-0 px-[var(--gut)] text-center text-[clamp(1.0625rem,1.7vw,1.75rem)] leading-[1.35] transition-[bottom] portrait:bottom-auto! portrait:top-[calc(50%+28.125vw+1rem)] ${s.ui ? "bottom-28" : "bottom-10"}`}><span className="bg-obsidian/80 box-decoration-clone px-2.5 py-1 whitespace-pre-line">{s.line}</span></p>}
      {!s.playing && !s.error && <button type="button" onClick={toggle} aria-label={t.play} data-big="1" className="absolute left-1/2 top-1/2 grid size-24 -translate-1/2 place-items-center bg-warm text-obsidian hover:bg-orange"><Play size={30} /></button>}
      {s.error && <div role="alert" className="absolute inset-0 grid place-content-center gap-5 bg-obsidian/80 px-6 text-center"><p className="lead max-w-md">{t.error}</p>{save ? <a href={save.href} download onClick={save.onClick} className="cta mx-auto">{save.text}</a> : <button type="button" className="cta mx-auto" onClick={() => { up({ error: false }); v.current!.load(); toggle(); }}>{t.retry}</button>}</div>}
      <div className={`absolute inset-x-0 top-0 flex items-center justify-end gap-x-2 p-[var(--gut)] transition-opacity ${s.ui ? "" : "opacity-0"} ${save ? "bg-linear-to-b from-obsidian/85 to-transparent" : ""}`}>{save && <><p className="mr-auto min-w-0 truncate font-medium">{t.title}</p><a href={save.href} download onClick={save.onClick} className="inline-flex min-h-11 items-center px-3 font-medium hover:text-orange">{save.text}</a></>}<button type="button" ref={shut} onClick={end} className="inline-flex min-h-11 items-center gap-3 bg-obsidian/60 px-3 font-medium hover:text-orange"><span>{t.close}</span><Close /></button></div>
      <div className={`absolute inset-x-0 bottom-0 bg-linear-to-t from-obsidian/85 to-transparent px-[var(--gut)] pb-5 pt-20 transition-opacity ${s.ui ? "" : "opacity-0"}`}>
        <input type="range" min={0} max={s.len || 1} step={0.1} value={s.at} onChange={(e) => seek(Number(e.target.value))} aria-label={t.seek} aria-valuetext={`${clock(s.at)} / ${clock(s.len)}`} className="block h-6 w-full cursor-pointer accent-orange" />
        <div className="mt-1 flex items-center gap-1">
          <button type="button" onClick={toggle} aria-label={s.playing ? t.pause : t.play} className={`${btn} -ml-3`}>{s.playing ? <Pause /> : <Play />}</button>
          {s.sound && <><button type="button" onClick={() => { v.current!.muted = !v.current!.muted; }} aria-label={s.muted ? t.unmute : t.mute} className={btn}>{s.muted ? <SoundOff /> : <SoundOn />}</button>
          <input type="range" min={0} max={1} step={0.05} value={s.muted ? 0 : s.volume} onChange={(e) => vol(Number(e.target.value))} aria-label={t.volume} className="hidden h-6 w-24 accent-orange sm:block" /></>}
          <span className="small ml-3 tabular-nums">{clock(s.at)} / {clock(s.len)}</span>
          <span className="grow" />
          {film.captions && <button type="button" onClick={cc} aria-pressed={s.cc} aria-label={t.captions} className={`${btn} aria-pressed:text-orange`}><Captions /></button>}
          <button type="button" onClick={full} aria-label={s.full ? t.exitFullscreen : t.fullscreen} className={`${btn} -mr-3`}><Expand /></button>
        </div>
      </div>
    </dialog>
  );
}
