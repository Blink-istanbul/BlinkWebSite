"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Locale } from "@/content/types";
import { say } from "@/lib/say";

/** New asset, or a new file behind an existing ID. Every page that uses the ID picks up the change. */
export function Upload({ locale, id, max }: { locale: Locale; id?: string; max: number }) {
  const a = say(locale), router = useRouter(), [busy, setBusy] = useState(false), [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null), u = id ?? "new";
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget, data = new FormData(form); setBusy(true); setMsg(null);
    const size = ["image", "film"].reduce((n, k) => n + ((data.get(k) as File | null)?.size ?? 0), 0);
    if (size > max) { setBusy(false); return setMsg({ ok: false, message: a(`Together the files may be ${Math.round(max / 1048576)} MB at most.`, `Dosyalar birlikte en fazla ${Math.round(max / 1048576)} MB olabilir.`) }); }
    const r = await fetch("/api/admin/upload", { method: "POST", body: data }).then((x) => x.json() as Promise<{ ok: boolean; message: string }>).catch(() => null);
    setBusy(false); setMsg(r ?? { ok: false, message: a("The upload didn’t arrive. Please try again.", "Yükleme ulaşmadı. Yeniden deneyin.") }); if (r?.ok) { form.reset(); router.refresh(); }
  }
  return (
    <form onSubmit={send} className="grid gap-4 sm:grid-cols-2" aria-label={id ? a("Replace the file", "Dosyayı değiştir") : a("New file", "Yeni dosya")}>
      {id ? <input type="hidden" name="replace" value={id} /> : <div><label className="lbl" htmlFor="mid">{a("ID (small letters and dashes)", "Kimlik (küçük harf ve tire)")}</label><input id="mid" name="id" required pattern="[a-z0-9][a-z0-9\-]*" maxLength={60} className="inp" /></div>}
      {!id && <><div><label className="lbl" htmlFor="ae">{a("Image description, English", "Görsel açıklaması, İngilizce")}</label><input id="ae" name="alt_en" required className="inp" /></div><div><label className="lbl" htmlFor="at">{a("Image description, Turkish", "Görsel açıklaması, Türkçe")}</label><input id="at" name="alt_tr" required className="inp" /></div><div><label className="lbl" htmlFor="as">{a("Source and rights", "Kaynak ve haklar")}</label><input id="as" name="source" required className="inp" /></div></>}
      <div><label className="lbl" htmlFor={`${u}img`}>{a("Image, or the still frame of a film (JPG, PNG, WebP)", "Görsel ya da filmin durağan karesi (JPG, PNG, WebP)")}</label><input id={`${u}img`} name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!id} className="block min-h-11 w-full" /></div>
      <div><label className="lbl" htmlFor={`${u}film`}>{a("Film (MP4, optional)", "Film (MP4, isteğe bağlı)")}</label><input id={`${u}film`} name="film" type="file" accept="video/mp4" className="block min-h-11 w-full" /></div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2"><button className="btn btn-p" disabled={busy}>{busy ? a("Uploading…", "Yükleniyor…") : a("Upload", "Yükle")}</button><p role="status" className="font-medium">{msg && <><i aria-hidden="true" className={`mr-2 inline-block size-2 ${msg.ok ? "bg-current" : "bg-orange"}`} />{msg.message}</>}</p></div>
    </form>
  );
}
