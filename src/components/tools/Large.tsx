"use client";
import { useEffect, useId, useRef, useState } from "react";
import type { Locale } from "@/content/types";
import { Check, Close, Download } from "@/components/ui/icons";
import { canSave, saveFile, saveFolder, useSaving } from "@/lib/saver";
import { fSize, langOf, say } from "@/lib/say";
import { keep, useKept } from "./Fold";

/**
 * Asks whether the download is there before the browser begins it. Whatever is wrong is then said on the page, in words;
 * the browser would only show a file with a strange name that it can't save. Returns the answer's number, 0 without a line.
 */
export async function fetched(href: string): Promise<number> {
  const r = await fetch(href, { method: "HEAD", cache: "no-store" }).catch(() => null);
  if (r?.ok) { const x = Object.assign(document.createElement("a"), { href, download: "" }); document.body.append(x); x.click(); x.remove(); }
  return r ? (r.ok ? 200 : r.status) : 0;
}
export const trouble = (locale: Locale, status: number) => { const a = say(locale); return status === 401 ? a("You have been signed out. Please sign in again.", "Oturumunuz kapandı. Lütfen yeniden giriş yapın.") : status === 0 ? a("There is no connection right now. Please try again.", "Şu an bağlantı yok. Lütfen yeniden deneyin.") : a("This can’t be reached right now. Please try again in a few minutes.", "Buna şu an ulaşılamıyor. Lütfen birkaç dakika sonra yeniden deneyin."); };

/** What is too large for one download: a folder with its `key`, or a single `file`. */
export type LargeOne = { key?: string; file?: string; name: string; count: number; size: number };
type Pieces = { pieces: { count: number; size: number; mark: string }[]; alone: string[] };

/** Two ways to take it along: straight into a folder on the computer, where the browser can do that, or in several ZIP files. */
export function Large({ what, locale, onClose }: { what: LargeOne | null; locale: Locale; onClose: () => void }) {
  const a = say(locale), num = (n: number) => n.toLocaleString(locale), id = useId(), dlg = useRef<HTMLDialogElement>(null), taken = useKept(), busy = useSaving();
  const [got, setGot] = useState<(Pieces & { of: string }) | null>(null), [bad, setBad] = useState(""), [wait, setWait] = useState<string[]>([]), [turn, setTurn] = useState(0), key = what?.key, list = got?.of === key ? got : null, one = list?.alone.length === 1;
  useEffect(() => { const d = dlg.current!; if (what && !d.open) d.showModal(); if (!what && d.open) d.close(); }, [what]);
  useEffect(() => {
    if (!key) return; const stop = new AbortController();
    fetch(`/api/client/folders/${key}?pieces`, { signal: stop.signal, cache: "no-store" }).then(async (r) => { if (r.ok) setGot({ of: key, ...((await r.json()) as Pieces) }); else setBad(trouble(locale, r.status)); }).catch(() => { if (!stop.signal.aborted) setBad(trouble(locale, 0)); });
    return () => stop.abort();
  }, [key, turn, locale]);

  const saves = !!what && canSave(), going = !!busy && busy.state !== "done", close = () => { setBad(""); onClose(); };
  const choose = () => (key ? saveFolder(key, what!.name) : saveFile(what!.file!, what!.name, what!.size)).then((yes) => { if (yes) close(); }, () => setBad(a("Your browser didn’t allow saving there.", "Tarayıcınız oraya kaydetmeye izin vermedi.")));
  const place = <><button type="button" onClick={choose} disabled={going} className="btn btn-p">{a("Choose a place and download", "Yer seç ve indir")}</button>
    <p className="sheet-q">{going ? a("There is another download that isn’t finished yet. This one can start after it.", "Henüz bitmemiş bir indirme var. Bunu ondan sonra başlatabilirsiniz.") : key && a("Downloads, Desktop and Documents can’t be chosen themselves. Choose a folder inside them, or make a new one. If the browser asks whether it may write there, allow it.", "İndirilenler, Masaüstü ve Belgeler’in kendisi seçilemez. İçlerinden bir klasör seçin ya da yenisini açın. Tarayıcı oraya yazmak için izin isterse onaylayın.")}</p></>;
  const piece = async (href: string, mark: string) => {
    if (wait.includes(mark)) return; // clicked twice
    setBad(""); setWait((w) => [...w, mark]); const status = await fetched(href); setWait((w) => w.filter((m) => m !== mark));
    if (status === 200) { keep({ [`piece/${mark}`]: true }); return; }
    // Files were replaced or taken away since the list was made, so the pieces are different ones now.
    if (status === 409) { setTurn((n) => n + 1); setBad(a("The folder has changed in the meantime, so the ZIP files are divided anew. Please begin with the first one again.", "Klasör bu arada değişti, ZIP dosyaları yeniden bölündü. Lütfen baştan, ilkinden başlayın.")); } else setBad(trouble(locale, status));
  };
  return (
    <dialog ref={dlg} onClose={close} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} data-tone="dark" className="sheet" aria-labelledby={id}>
      {what && <div>
        <div className="sheet-h"><h2 id={id} lang={langOf(what.name)}>{what.name}</h2><p>{[key ? a(`${num(what.count)} ${what.count === 1 ? "file" : "files"}`, `${num(what.count)} dosya`) : "", fSize(locale, what.size)].filter(Boolean).join(", ")}</p><button type="button" onClick={close} aria-label={a("Close", "Kapat")}><Close size={15} /></button></div>
        {!key && <section><p>{saves ? a("This file is too large for an ordinary download. Choose where it should go, and it is saved there. If the connection breaks off, it goes on by itself.", "Bu dosya alışılmış bir indirme için fazla büyük. Nereye ineceğini seçin, doğrudan oraya kaydedilir. Bağlantı kesilirse kendiliğinden sürer.") : a("This file is too large for this browser. Please download it on a computer, in Chrome or Edge.", "Bu dosya bu tarayıcıyla inemeyecek kadar büyük. Lütfen bilgisayarda, Chrome ya da Edge ile indirin.")}</p>{saves && place}</section>}
        {key && saves && <section>
          <h3>{a("As a folder", "Klasör olarak")}</h3>
          <p>{a("Choose a place, and the folder is saved straight into it. There is nothing to unpack. If the connection breaks off it goes on by itself, and what you already have isn’t downloaded again.", "Bir yer seçin, klasör doğrudan oraya iner. ZIP açmanız gerekmez. Bağlantı kesilirse kendiliğinden sürer, inmiş dosyalar yeniden inmez.")}</p>
          {place}
        </section>}
        {key && <section>
          <h3>{a("As ZIP files", "ZIP olarak")}{list && list.pieces.length > 0 && <span>{a(`${num(list.pieces.length)} ${list.pieces.length === 1 ? "part" : "parts"}`, `${num(list.pieces.length)} parça`)}</span>}</h3>
          <p>{list && !list.pieces.length ? a("The files in here are too large for a ZIP file.", "Buradaki dosyalar bir ZIP’e sığmayacak kadar büyük.") : list?.pieces.length === 1 ? a("Everything that fits into a ZIP file.", "Bir ZIP’e sığanların tümü.") : a("Download them one after the other. Each of them holds a part of the folder.", "Sırayla indirin. Her birinde klasörün bir bölümü var.")}{!saves && ` ${a("On a computer with Chrome or Edge the whole folder comes in one go, without ZIP files.", "Bilgisayarda Chrome ya da Edge ile klasörün tamamı ZIP’siz, tek seferde iner.")}`}</p>
          {list ? list.pieces.length > 0 && <ol className="bags">{list.pieces.map((p, i) => { const href = `/api/client/folders/${key}?piece=${i + 1}&mark=${p.mark}`, has = !!taken[`piece/${p.mark}`], now = wait.includes(p.mark); return (
            <li key={p.mark}><a href={href} download onClick={(e) => { e.preventDefault(); piece(href, p.mark); }} data-has={has || undefined} aria-label={`${a("Download ZIP", "ZIP indir")} ${i + 1}, ${fSize(locale, p.size)}${has ? a(", started already", ", indirildi") : ""}`}><b>{i + 1}</b><span>{now ? a("Preparing…", "Hazırlanıyor…") : fSize(locale, p.size)}</span>{!now && (has ? <Check /> : <Download />)}</a></li>); })}</ol> : !bad && <p className="sheet-q">{a("Counting the parts…", "Parçalar hesaplanıyor…")}</p>}
          {list && list.alone.length > 0 && <p className="sheet-q">{a("Too large for a ZIP file:", "Bir ZIP’e sığmayan:")} {list.alone.join(", ")}. {saves ? a(`As a folder ${one ? "it comes" : "they come"} along.`, `Klasör olarak indirirseniz ${one ? "o da" : "onlar da"} iner.`) : a(`Please download ${one ? "it" : "them"} on a computer, in Chrome or Edge.`, `${one ? "Onu" : "Onları"} bilgisayarda, Chrome ya da Edge ile indirin.`)}</p>}
        </section>}
        <p role="status" className="sr-only">{wait.length > 0 && a("Preparing the download…", "İndirme hazırlanıyor…")}</p><p role="alert" className="sheet-w">{bad}</p>
      </div>}
    </dialog>
  );
}
