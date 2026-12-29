"use client";
import { Fragment, useEffect, type CSSProperties } from "react";
import type { Locale } from "@/content/types";
import { belongsTo, closeSaving, goOn, stopSaving, useSaving, type Saving } from "@/lib/saver";
import { fPercent, fSize, langOf, say, type Say } from "@/lib/say";

/** What is going on, in one sentence. */
function sentence(s: Saving, a: Say) {
  if (s.state === "counting") return a("Looking at the files…", "Dosyalara bakılıyor…");
  if (s.state === "waiting") return a("Waiting for the connection. It goes on by itself.", "Bağlantı bekleniyor, gelince kendiliğinden sürer.");
  if (s.state === "running") return `${s.into ? a(`Saving into “${s.into}”.`, `“${s.into}” klasörüne iniyor.`) : a("Saving.", "İniyor.")} ${a("Keep this tab open.", "Bu sekme açık kalsın.")}`;
  if (s.state === "done") {
    const some = s.lost.slice(0, 3).map((x) => x.slice(x.lastIndexOf("/") + 1)).join(", "), more = s.lost.length - 3;
    return s.lost.length ? a(`Saved, except for ${some}${more > 0 ? ` and ${more} more` : ""}.`, `İndi, şunlar dışında: ${some}${more > 0 ? ` ve ${more} dosya daha` : ""}.`) : s.into ? a(`Saved into “${s.into}”.`, `İndi, “${s.into}” klasöründe.`) : a("Saved.", "İndi.");
  }
  return {
    none: a("Stopped.", "Durduruldu."),
    session: a("You have been signed out. Sign in again in another tab, then continue here.", "Oturumunuz kapandı. Başka bir sekmede yeniden giriş yapıp buradan sürdürün."),
    disk: a("There is no room left on the disk. Make some, then continue.", "Diskte yer kalmadı. Yer açıp sürdürün."),
    access: a("The browser wants to be asked again before it writes into this folder.", "Tarayıcı bu klasöre yazmak için yeniden izin istiyor."),
    folder: a("This folder can’t be written to any more. It may have been moved or deleted.", "Bu klasöre artık yazılamıyor. Taşınmış ya da silinmiş olabilir."),
    gone: a("The files can’t be reached right now.", "Dosyalara şu an ulaşılamıyor."),
  }[s.why ?? "none"];
}
function left(s: Saving, a: Say) {
  if (s.seconds === null) return ""; const m = Math.ceil(s.seconds / 60), h = Math.floor(m / 60), r = Math.floor((m % 60) / 5) * 5;
  return m < 2 ? a("about a minute left", "yaklaşık bir dakika kaldı") : m < 60 ? a(`about ${m} minutes left`, `yaklaşık ${m} dakika kaldı`) : a(`about ${h} h${r ? ` ${r} min` : ""} left`, `yaklaşık ${h} saat${r ? ` ${r} dakika` : ""} kaldı`);
}

/** The folder that is being saved to the computer. It lies at the lower edge of every tab, because the saving goes on while somebody looks at another one. `who` is the person it belongs to. */
export function SaveBar({ locale, who }: { locale: Locale; who: string }) {
  const s = useSaving(), a = say(locale); useEffect(() => belongsTo(who), [who]);
  if (!s || s.who !== who) return null;
  const num = (n: number) => n.toLocaleString(locale), over = s.state === "done", all = over && !s.lost.length, p = all ? 1 : s.size ? Math.min(0.99, s.got / s.size) : 0, text = sentence(s, a), again = over || s.why === "folder" || s.why === "gone", part = all ? "" : `${num(s.ready)} / `;
  const facts = s.files ? [`${all ? "" : `${s.got ? fSize(locale, s.got) : 0} / `}${fSize(locale, s.size)}`, s.files > 1 ? a(`${part}${num(s.files)} files`, `${part}${num(s.files)} dosya`) : "", left(s, a)].filter(Boolean) : [];
  return (
    <section aria-label={a("Download", "İndirme")} className="save" data-s={s.state}>
      <span className="meter" role="progressbar" aria-label={s.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(p * 100)} style={{ "--p": p } as CSSProperties}><i /></span>
      <p className="save-n"><b lang={langOf(s.name)}>{s.name}</b><span>{text}</span></p>
      {facts.length > 0 && <p className="save-f">{facts.map((x, i) => <Fragment key={i}>{i > 0 && ", "}<span>{x}</span></Fragment>)}</p>}
      <div className="save-a">
        {s.files > 0 && <p>{fPercent(locale, p)}</p>}
        {/* The way out stands in front: whoever clicks "Stop" twice then finds "Continue" below the mouse, not the end of it. */}
        {(over || s.state === "held") && <button type="button" onClick={closeSaving} className="btn btn-x">{over ? a("Close", "Kapat") : a("Give up", "Vazgeç")}</button>}
        {s.state === "held" || (over && !all) ? <button type="button" onClick={goOn} className="btn btn-p">{again ? a("Try again", "Yeniden dene") : a("Continue", "Sürdür")}</button> : !over && <button type="button" onClick={stopSaving} className="btn">{a("Stop", "Durdur")}</button>}
      </div>
      <p role="status" className="sr-only">{s.name}: {text}</p>
    </section>
  );
}
