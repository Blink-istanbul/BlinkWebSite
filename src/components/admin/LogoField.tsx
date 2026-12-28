"use client";
import { useRef, useState, type DragEvent } from "react";
import { ClientLogo } from "@/components/tools/ClientLogo";
import type { Locale } from "@/content/types";
import { LOOKS, type Look } from "@/lib/logo";
import { say } from "@/lib/say";

type Shown = Record<Look, string> & { width: number; height: number; look: Look };
/**
 * Chooses a logo and shows at once how it will stand in the corner of the client's panel, in its real size and on the real black.
 * The site proposes the look that can be read, the studio may take another one. Nothing is stored before the form is sent.
 */
export function LogoField({ locale, now = null }: { locale: Locale; now?: Shown | null }) {
  const a = say(locale), [logo, setLogo] = useState(now), [look, setLook] = useState<Look>(now?.look ?? "colour"), [note, setNote] = useState(""), [busy, setBusy] = useState(false), [over, setOver] = useState(false), input = useRef<HTMLInputElement>(null);
  const names: Record<Look, string> = { colour: a("Its own colours", "Kendi renkleri"), white: a("One light colour", "Tek açık renk"), plate: a("On a light plate", "Açık zeminde") };
  const refuse = (why: string) => { if (input.current) input.current.value = ""; setLogo(now); setLook(now?.look ?? "colour"); setNote(why); };
  async function take(file?: File) {
    if (!file) return refuse("");
    if (file.size > 4 * 1024 * 1024) return refuse(a("The logo may be 4 MB at most.", "Logo en fazla 4 MB olabilir."));
    setBusy(true); setNote("");
    const body = new FormData(); body.set("logo", file);
    const r = await fetch("/api/admin/logo", { method: "POST", body }).then((x) => x.json() as Promise<{ ok: true; small: boolean } & Shown | { ok: false; message: string }>).catch(() => null); setBusy(false);
    if (!r?.ok) return refuse(r?.message || a("The file didn’t arrive. Please try again.", "Dosya ulaşmadı. Yeniden deneyin."));
    setLogo(r); setLook(r.look); if (r.small) setNote(a("This file is very small and may look blurred. An SVG or a larger PNG is better.", "Bu dosya çok küçük, bulanık görünebilir. SVG ya da daha büyük bir PNG daha iyi olur."));
  }
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); const file = e.dataTransfer.files[0]; if (!file || !input.current) return; const t = new DataTransfer(); t.items.add(file); input.current.files = t.files; void take(file); };
  return (
    <div className="@container">
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop} className={`block cursor-pointer border border-dashed px-4 py-4 ${over ? "border-orange" : "border-(--dim)"}`}>
        <span className="lbl">{logo ? a("Another file", "Başka bir dosya") : a("Logo file", "Logo dosyası")}</span>
        <input ref={input} type="file" name="logo" accept="image/png,image/svg+xml,image/jpeg,image/webp" onChange={(e) => void take(e.target.files?.[0])} className="block min-h-11 w-full" />
        <span className="small mt-1.5 block text-(--dim)">{a("PNG, SVG, JPG or WebP. White paper around the logo disappears by itself.", "PNG, SVG, JPG ya da WebP. Logonun çevresindeki beyaz zemin kendiliğinden silinir.")}</span>
      </label>
      <p role="status" className={note || busy ? "mt-2 font-medium" : "sr-only"}>{busy ? a("Preparing the logo…", "Logo hazırlanıyor…") : note}</p>
      {logo && (
        <fieldset className="mt-4"><legend className="lbl">{a("How it looks in the panel", "Panelde görünüşü")}</legend>
          <div className="grid gap-x-2 gap-y-3 @xl:grid-cols-3">{LOOKS.map((k) => (
            <label key={k} className="pick"><input type="radio" name="look" value={k} checked={look === k} onChange={() => setLook(k)} className="sr-only" />
              <span data-tone="dark" className="flex h-24 items-center px-4"><ClientLogo src={logo[k]} name="" width={logo.width} height={logo.height} look={k} /></span>
              <span className="state mt-2" data-s={look === k ? "on" : "off"}>{names[k]}</span></label>))}</div>
        </fieldset>)}
    </div>
  );
}
