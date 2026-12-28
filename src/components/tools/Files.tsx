"use client";
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { Player } from "@/components/home/Player";
import type { Locale } from "@/content/types";
import { ArrowLeft, ArrowRight, Close, Download, FolderIcon } from "@/components/ui/icons";
import { fSize, langOf, say } from "@/lib/say";
import { Fold, Folds } from "./Fold";

/** `id` is the connected folder and the file. `look` says how the file can be shown here; without it there is only the download. */
export type FileItem = { id: string; title: string; facts: string[]; look: "film" | "photo" | "paper" | null; thumb: boolean; seconds: number | null };
export type FileGroup = { label: string; files: FileItem[] };
/** A folder with everything in it. `count` and `size` are those of all its files, however deep they lie. By `key` the browser remembers whether it was open, and asks for it as a download. */
export type Folder = { key: string; name: string; count: number; size: number; folders: Folder[]; files: FileItem[] };
/** Either `tree`, folders that open downwards, or `groups`, files under quiet headings. Without a title the page itself says what this is. */
export type FileSection = { title: string; groups: FileGroup[]; tree: Folder | null; failed: boolean; more: boolean };
const url = (f: FileItem, q = "") => `/api/client/files/${f.id}${q}`;
/** A folder with more files than this shows the first ones, and the rest on request. */
const LONG = 40, FIRST = 30;

/** Files as a list of names. No pictures on the page: each file can be previewed or downloaded, a folder be taken along as a whole, and that is all. */
export function Files({ sections, locale, player }: { sections: FileSection[]; locale: Locale; player: Record<string, string> }) {
  const a = say(locale), num = (n: number) => n.toLocaleString(locale), uid = useId(), [open, setOpen] = useState<{ f: FileItem; among: FileItem[] } | null>(null), film = open?.f.look === "film" ? open.f : null, still = film ? null : (open?.f ?? null);
  // A large folder takes the drive a moment, and until then the browser shows nothing. The page says that the click arrived.
  const [asked, setAsked] = useState(""), wait = a("Preparing the download…", "İndirme hazırlanıyor…");
  useEffect(() => { if (!asked) return; const t = setTimeout(() => setAsked(""), 5000); return () => clearTimeout(t); }, [asked]);
  // From one photo to the next, as far as the folder goes.
  const photos = open?.among.filter((f) => f.look === "photo") ?? [], at = photos.findIndex((f) => f.id === still?.id), step = (d: number) => setOpen({ f: photos[(at + d + photos.length) % photos.length], among: photos });
  // Phones show a PDF best on their own, in a tab. On a large screen it opens right here.
  const read = (f: FileItem) => (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey || innerWidth < 1024) return; e.preventDefault(); setOpen({ f, among: [] }); };
  const row = (f: FileItem, among: FileItem[]) => { const see = { className: "file-o", "aria-label": `${a("Preview", "Önizle")}: ${f.title}`, children: <span className="ln ln-in">{a("Preview", "Önizle")}</span> }; return (
    <li key={f.id} className="file" data-look={f.look ?? undefined}>
      <span lang={langOf(f.title)} className="file-n">{f.title}</span>
      <span className="file-f">{f.facts.map((x, i) => <span key={i}>{x}</span>)}</span>
      <span className="file-a">{f.look === "paper" ? <a href={url(f)} target="_blank" onClick={read(f)} {...see} /> : f.look && <button type="button" onClick={() => setOpen({ f, among })} {...see} />}<a href={url(f, "?download=1")} download className="file-d" aria-label={`${a("Download", "İndir")}: ${f.title}`}><span className="ln ln-in">{a("Download", "İndir")}</span></a></span>
    </li>); };
  const rows = (all: FileItem[]) => { const cut = all.length > LONG ? FIRST : all.length, rest = all.length - cut; return <>{all.slice(0, cut).map((f) => row(f, all))}{rest > 0 && <li><details><summary className="rest flex min-h-12 cursor-pointer items-center font-medium">{a(`${num(rest)} more files`, `${num(rest)} dosya daha`)}</summary><ul>{all.slice(cut).map((f) => row(f, all))}</ul></details></li>}</>; };
  /** One level of folders. `n` says how deep it lies, `on` whether its folders are open until somebody closes them. */
  const level = (d: Folder, n: number, on: boolean): ReactNode => <ul role="list" style={{ "--n": n } as CSSProperties}>{d.folders.map((x) => dir(x, n, on))}{rows(d.files)}</ul>;
  const dir = (d: Folder, n: number, first: boolean) => {
    const about = d.count ? [a(`${num(d.count)} ${d.count === 1 ? "file" : "files"}`, `${num(d.count)} dosya`), d.size && fSize(locale, d.size)].filter(Boolean).join(", ") : a("No files yet", "Henüz dosya yok"), line = <><FolderIcon /><span className="dir-t"><span lang={langOf(d.name)} className="dir-n">{d.name}</span><span className="dir-f">{asked === d.key ? wait : about}</span></span></>;
    return d.folders.length + d.files.length === 0 ? <li key={d.key} className="dir">{line}</li> : <li key={d.key}>{d.count > 0 && <a href={`/api/client/folders/${d.key}`} download className="dir-d" aria-label={`${a("Download folder", "Klasörü indir")}: ${d.name}`} onClick={() => setAsked(d.key)}><Download /></a>}<Fold id={d.key} first={first} head={line}>{level(d, n + 1, false)}</Fold></li>;
  };

  return (
    <>
      {sections.map((s, i) => { const { tree } = s, some = s.groups.length > 0 || !!tree && tree.folders.length + tree.files.length > 0, body = (
        <>
          {s.failed && <p className="state" data-s="on">{some ? a("Some files can’t be reached right now. Please try again in a few minutes.", "Bazı dosyalara şu an ulaşılamıyor. Lütfen birkaç dakika sonra yeniden deneyin.") : a("These files can’t be reached right now. Please try again in a few minutes.", "Bu dosyalara şu an ulaşılamıyor. Lütfen birkaç dakika sonra yeniden deneyin.")}</p>}
          {tree && some && <Folds className="tree-l">{level(tree, 0, tree.folders.length === 1 && !tree.files.length)}</Folds>}
          {s.groups.map((g, k) => (
            <div key={k}>
              {g.label && <h3 className="border-b border-(--line) pb-2.5 text-(--dim)">{g.label}</h3>}
              <ul className={g.label ? "" : "max-lg:border-t max-lg:border-(--line) lg:-mt-2.5"}>{rows(g.files)}</ul>
            </div>))}
          {s.more && <p className="text-(--dim)">{a("There are more files here than one page can show. Ask us for the rest.", "Burada bir sayfaya sığandan fazla dosya var. Kalanını bizden isteyin.")}</p>}
        </>); return s.title ? (
        <section key={i} aria-labelledby={`${uid}${i}`} className="mt-12 grid gap-x-10 gap-y-4 border-t border-(--fg) pt-5 first-of-type:mt-8 lg:mt-16 lg:grid-cols-12">
          <div className="self-start lg:sticky lg:top-24 lg:col-span-3"><h2 id={`${uid}${i}`} className="display t2">{s.title}</h2></div>
          <div className="grid gap-y-9 lg:col-span-9">{body}</div>
        </section>) : <div key={i} className="mt-8 grid gap-y-6 border-t border-(--fg)">{body}</div>; })}

      <p role="status" className="sr-only">{asked && wait}</p>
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
      {film && <Player film={{ id: film.id, src: film.thumb ? url(film, "?thumb=1600") : "", video: { hd: url(film), sd: url(film), hls: null }, duration: film.seconds, captions: null }} t={{ ...player, title: film.title, error: a("This film can’t be played in the browser. Download it to watch it.", "Bu film tarayıcıda oynatılamıyor. İzlemek için indirin.") }} locale={locale} reel={false} quiet save={{ href: url(film, "?download=1"), text: a("Download", "İndir") }} onClose={() => setOpen(null)} />}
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
          <div className="flex items-center gap-5 px-(--gut) py-3"><p className="mr-auto min-w-0 truncate font-medium" lang={langOf(f.title)}>{f.title}</p><a href={url(f, "?download=1")} className="ln ln-in">{a("Download", "İndir")}</a><button type="button" onClick={onClose} className="-mr-3 grid size-11 place-items-center hover:text-orange" aria-label={a("Close", "Kapat")}><Close size={17} /></button></div>
          {children}
        </div>)}
    </dialog>
  );
}
