"use client";
import { Fragment, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { Player } from "@/components/home/Player";
import type { Locale } from "@/content/types";
import { ArrowLeft, ArrowRight, Close, Download, FileIcon, FilmIcon, FolderIcon, PaperIcon, PhotoIcon } from "@/components/ui/icons";
import { canSave, isSaving, saveFile } from "@/lib/saver";
import { fSize, langOf, say } from "@/lib/say";
import { Fold, Folds } from "./Fold";
import { fetched, Large, trouble, type LargeOne } from "./Large";

/** `id` is the connected folder and the file. `look` says how the file can be shown here; without it there is only the download. `large` is one that no single download can hold. */
export type FileItem = { id: string; title: string; facts: string[]; look: "film" | "photo" | "paper" | null; thumb: boolean; seconds: number | null; large?: { name: string; size: number } };
export type FileGroup = { label: string; files: FileItem[] };
/** A folder with everything in it. `count` and `size` are those of all its files, however deep they lie. By `key` the browser remembers whether it was open, and asks for it as a download. A `large` one is more than a single download can hold. */
export type Folder = { key: string; name: string; count: number; size: number; large: boolean; folders: Folder[]; files: FileItem[] };
/** Either `tree`, folders that open downwards, or `groups`, files under quiet headings. Without a title the page itself says what this is. */
export type FileSection = { title: string; groups: FileGroup[]; tree: Folder | null; failed: boolean; more: boolean };
const url = (f: FileItem, q = "") => `/api/client/files/${f.id}${q}`;
/** A folder with more files than this shows the first ones, and the rest on request. */
const LONG = 40, FIRST = 30;

const SIGN = { film: FilmIcon, photo: PhotoIcon, paper: PaperIcon };

/** Files as a list of names. No pictures on the page: each file can be previewed or downloaded, a folder be taken along as a whole, and that is all. */
export function Files({ sections, locale, player }: { sections: FileSection[]; locale: Locale; player: Record<string, string> }) {
  const a = say(locale), num = (n: number) => n.toLocaleString(locale), uid = useId(), [open, setOpen] = useState<{ f: FileItem; among: FileItem[] } | null>(null), film = open?.f.look === "film" ? open.f : null, still = film ? null : (open?.f ?? null);
  // A folder takes the drive a moment, and until then the browser shows nothing. The page says that the click arrived, and what is wrong when nothing comes.
  const [note, setNote] = useState<{ key: string; text: string; now: "wait" | "sent" | "bad" } | null>(null), [large, setLarge] = useState<LargeOne | null>(null);
  useEffect(() => { if (note?.now !== "sent") return; const t = setTimeout(() => setNote(null), 4000); return () => clearTimeout(t); }, [note]);
  const pack = async (d: Folder) => {
    const { key } = d; if (note?.key === key && note.now !== "bad") return; // clicked twice
    const text = a("Preparing the download…", "İndirme hazırlanıyor…"); setNote({ key, text, now: "wait" }); const status = await fetched(`/api/client/folders/${key}`);
    if (status === 413) { setNote(null); setLarge(d); return; } // it has grown since the page was opened
    setNote((n) => (n?.key !== key ? n : status === 200 ? { key, text, now: "sent" } : { key, text: trouble(locale, status), now: "bad" }));
  };
  /** A file that no single download can hold: the browser asks where to, and it comes in slices. */
  const slice = (f: FileItem) => (e: MouseEvent) => { e.preventDefault(); const { name, size } = f.large!, ask = () => { setOpen(null); setLarge({ file: f.id, name, count: 1, size }); }; if (canSave() && !isSaving()) saveFile(f.id, name, size).then((yes) => { if (yes) setOpen(null); }, ask); else ask(); };
  // From one photo to the next, as far as the folder goes.
  const photos = open?.among.filter((f) => f.look === "photo") ?? [], at = photos.findIndex((f) => f.id === still?.id), step = (d: number) => setOpen({ f: photos[(at + d + photos.length) % photos.length], among: photos });
  // Phones show a PDF best on their own, in a tab. On a large screen it opens right here.
  const read = (f: FileItem) => (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey || innerWidth < 1024) return; e.preventDefault(); setOpen({ f, among: [] }); };
  const row = (f: FileItem, among: FileItem[]) => { const Sign = f.look ? SIGN[f.look] : FileIcon, see = { className: "file-o", "aria-label": `${a("Preview", "Önizle")}: ${f.title}`, children: <span className="ln ln-in">{a("Preview", "Önizle")}</span> }; return (
    <li key={f.id} className="file" data-look={f.look ?? undefined}>
      <span lang={langOf(f.title)} className="file-n"><Sign />{f.title}</span>
      <span className="file-f">{f.facts.map((x, i) => <span key={i}>{x}</span>)}</span>
      <span className="file-a">{f.look === "paper" ? <a href={url(f)} target="_blank" onClick={read(f)} {...see} /> : f.look && <button type="button" onClick={() => setOpen({ f, among })} {...see} />}<a href={url(f, "?download=1")} download onClick={f.large && slice(f)} className="file-d" aria-label={`${a("Download", "İndir")}: ${f.title}`}><span className="ln ln-in">{a("Download", "İndir")}</span><Download /></a></span>
    </li>); };
  const rows = (all: FileItem[]) => { const cut = all.length > LONG ? FIRST : all.length, rest = all.length - cut; return <>{all.slice(0, cut).map((f) => row(f, all))}{rest > 0 && <li><details><summary className="rest">{a(`${num(rest)} more files`, `${num(rest)} dosya daha`)}</summary><ul>{all.slice(cut).map((f) => row(f, all))}</ul></details></li>}</>; };
  /** One level of folders. `n` says how deep it lies, `on` whether its folders are open until somebody closes them. */
  const level = (d: Folder, n: number, on: boolean): ReactNode => <ul role="list" style={{ "--n": n } as CSSProperties}>{d.folders.map((x) => dir(x, n, on))}{rows(d.files)}</ul>;
  const dir = (d: Folder, n: number, first: boolean) => {
    const said = note?.key === d.key ? note : null, about = said ? [said.text] : d.count ? [a(`${num(d.count)} ${d.count === 1 ? "file" : "files"}`, `${num(d.count)} dosya`), d.size ? fSize(locale, d.size) : ""] : [a("No files yet", "Henüz dosya yok")], line = <><span lang={langOf(d.name)} className="dir-n"><FolderIcon />{d.name}</span><span className="dir-f" data-now={said?.now}>{about.map((x, i) => <span key={i}>{x}</span>)}</span></>, sign = { className: "dir-d", "aria-label": `${a("Download folder", "Klasörü indir")}: ${d.name}`, children: <Download /> };
    return d.folders.length + d.files.length === 0 ? <li key={d.key} className="dir">{line}</li> : <li key={d.key}>{d.count > 0 && (d.large ? <button type="button" aria-haspopup="dialog" onClick={() => setLarge(d)} {...sign} /> : <a href={`/api/client/folders/${d.key}`} download onClick={(e) => { e.preventDefault(); pack(d); }} {...sign} />)}<Fold id={d.key} first={first} head={line}>{level(d, n + 1, false)}</Fold></li>;
  };

  const head = <p aria-hidden="true" className="files-h"><span>{a("Name", "Ad")}</span><span>{a("Kind", "Tür")}</span><span>{a("Size", "Boyut")}</span><span>{a("Date", "Tarih")}</span></p>;
  return (
    <>
      {sections.map((s, i) => { const { tree } = s, some = s.groups.length > 0 || !!tree && tree.folders.length + tree.files.length > 0, body = (
        <div className="grid gap-y-4">
          {s.failed && <p className="state empty" data-s="on">{some ? a("Some files can’t be reached right now. Please try again in a few minutes.", "Bazı dosyalara şu an ulaşılamıyor. Lütfen birkaç dakika sonra yeniden deneyin.") : a("These files can’t be reached right now. Please try again in a few minutes.", "Bu dosyalara şu an ulaşılamıyor. Lütfen birkaç dakika sonra yeniden deneyin.")}</p>}
          {tree && some && <div className="files">{head}<Folds>{level(tree, 0, tree.folders.length === 1 && !tree.files.length)}</Folds></div>}
          {s.groups.length > 0 && <div className="files">{head}{s.groups.map((g, k) => <Fragment key={k}>{g.label && <h3 lang={langOf(g.label)} className="files-g">{g.label}</h3>}<ul>{rows(g.files)}</ul></Fragment>)}</div>}
          {s.more && <p className="text-(--dim)">{a("There are more files here than one page can show. Ask us for the rest.", "Burada bir sayfaya sığandan fazla dosya var. Kalanını bizden isteyin.")}</p>}
        </div>); return s.title ? <section key={i} aria-labelledby={`${uid}${i}`} className="mt-9 first-of-type:mt-0"><h2 id={`${uid}${i}`} className="part-h">{s.title}</h2>{body}</section> : <Fragment key={i}>{body}</Fragment>; })}

      <p role="status" className="sr-only">{note?.text}</p>
      <Large what={large} locale={locale} onClose={() => setLarge(null)} />
      <Stage file={still} locale={locale} onClose={() => setOpen(null)} onKey={(e) => { if (at >= 0 && photos.length > 1 && e.key === "ArrowRight") step(1); if (at >= 0 && photos.length > 1 && e.key === "ArrowLeft") step(-1); }}>
        {still && (at < 0
          /* Only the pages. Chrome and Edge leave out their own bar and side column this way. */
          ? <iframe src={`${url(still)}#toolbar=0&navpanes=0&view=FitH`} title={still.title} className="mx-auto mb-(--gut) w-[min(100%-2*var(--gut),64rem)] flex-1 border-0 bg-warm" />
          : <>
            <div className="flex min-h-0 flex-1 items-center justify-center px-(--gut)">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={still.id} src={url(still, still.thumb ? "?thumb=2400" : "")} alt={still.title} className="max-h-full max-w-full object-contain" /></div>
            <div className="flex min-h-16 items-center justify-center gap-4 pb-2">{photos.length > 1 && <><button type="button" onClick={() => step(-1)} className="grid size-11 place-items-center hover:text-orange" aria-label={a("Previous photo", "Önceki fotoğraf")}><ArrowLeft size={18} /></button><span className="min-w-16 text-center text-(--dim) tabular-nums">{num(at + 1)} / {num(photos.length)}</span><button type="button" onClick={() => step(1)} className="grid size-11 place-items-center hover:text-orange" aria-label={a("Next photo", "Sonraki fotoğraf")}><ArrowRight size={18} /></button></>}</div></>)}
      </Stage>
      {film && <Player film={{ id: film.id, src: film.thumb ? url(film, "?thumb=1600") : "", video: { hd: url(film), sd: url(film), hls: null }, duration: film.seconds, captions: null }} t={{ ...player, title: film.title, error: a("This film can’t be played in the browser. Download it to watch it.", "Bu film tarayıcıda oynatılamıyor. İzlemek için indirin.") }} locale={locale} reel={false} quiet save={{ href: url(film, "?download=1"), text: a("Download", "İndir"), onClick: film.large && slice(film) }} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Black from edge to edge: the name, the download, the way out, and below them one photo or one document. */
function Stage({ file: f, locale, onClose, onKey, children }: { file: FileItem | null; locale: Locale; onClose: () => void; onKey: (e: KeyboardEvent) => void; children: ReactNode }) {
  const a = say(locale), dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = dlg.current!; if (f && !d.open) d.showModal(); if (!f && d.open) d.close(); document.documentElement.style.overflow = f ? "hidden" : ""; return () => { document.documentElement.style.overflow = ""; }; }, [f]);
  return (
    <dialog ref={dlg} onClose={onClose} onKeyDown={onKey} data-tone="dark" className="h-dvh w-screen" aria-label={f?.title}>
      {f && (
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-5 px-(--gut) py-3"><p className="mr-auto min-w-0 truncate font-medium" lang={langOf(f.title)}>{f.title}</p><a href={url(f, "?download=1")} download className="ln ln-in">{a("Download", "İndir")}</a><button type="button" onClick={onClose} className="-mr-3 grid size-11 place-items-center hover:text-orange" aria-label={a("Close", "Kapat")}><Close size={17} /></button></div>
          {children}
        </div>)}
    </dialog>
  );
}
