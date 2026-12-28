import Image from "next/image";
import Link from "next/link";
import { Upload } from "@/components/admin/Upload";
import { ActionForm, Submit } from "@/components/tools/ActionForm";
import { say } from "@/lib/say";
import { saveMedia } from "@/server/actions/cms";
import { requireStaff } from "@/server/auth";
import { maxMediaBytes } from "@/server/storage/media";
import { listMedia } from "@/server/repos/admin";
import { titled } from "@/server/title";

export const generateMetadata = titled("Media", "Medya");
const In = ({ k, label, v, ...r }: { k: string; label: string; v?: unknown } & React.ComponentProps<"input">) => <div><label className="lbl" htmlFor={k}>{label}</label><input id={k} name={k} defaultValue={v === null || v === undefined ? "" : String(v)} className="inp" {...r} /></div>;
export default async function Media({ searchParams }: { searchParams: Promise<{ q?: string; approval?: string; id?: string }> }) {
  const s = await requireStaff("media"), a = say(s.locale), { q = "", approval = "", id = "" } = await searchParams, all = await listMedia(s), list = all.filter((m) => m.id.includes(q.toLowerCase().trim()) && (!approval || m.data.approval === approval)), sel = all.find((m) => m.id === id);
  const state = (v: string) => (v === "approved" ? a("Approved", "Onaylı") : v === "pending" ? a("Waiting for approval", "Onay bekliyor") : a("Demo", "Demo")), keep = (x: Record<string, string>) => `?${new URLSearchParams(Object.entries({ q, approval, ...x }).filter(([, v]) => v))}`, d = sel?.data as Record<string, unknown> | undefined, video = d?.video as { hd: string; sd: string } | null | undefined;
  return (
    <>
      <h1 className="display t1">{a("Media", "Medya")}</h1>
      <details className="mt-8 border-y border-(--line)"><summary className="flex min-h-14 cursor-pointer items-center font-medium">{a("New file", "Yeni dosya")}</summary><div className="max-w-3xl pb-8 pt-2"><Upload locale={s.locale} max={maxMediaBytes()} /></div></details>
      {sel && d && (
        <section key={sel.id} className="mt-10 grid grid-cols-1 gap-8 border-b border-(--fg) pb-12 xl:grid-cols-[minmax(0,26rem)_1fr]" aria-label={sel.id}>
          <div><h2 lang="en" className="display t2 break-words">{sel.id}</h2><div className="relative mt-4 aspect-video bg-charcoal">{sel.kind === "video" && video ? <video src={video.sd} poster={sel.data.path} controls muted playsInline preload="none" className="size-full object-contain" /> : <Image src={sel.data.path} alt={sel.data.alt[s.locale]} fill sizes="420px" className="object-contain" />}</div><p className="small mt-2 text-(--dim)">{sel.data.width} × {sel.data.height}, {sel.data.path}</p><h3 className="mt-8 font-medium">{a("Replace the file", "Dosyayı değiştir")}</h3><p className="mb-4 text-(--dim)">{a("Same ID, new picture. Every page that uses it changes at once.", "Aynı kimlik, yeni görsel. Kullanan her sayfa anında değişir.")}</p><Upload locale={s.locale} id={sel.id} max={maxMediaBytes()} /></div>
          <ActionForm action={saveMedia} className="grid content-start gap-4 sm:grid-cols-2" label={sel.id}><input type="hidden" name="id" value={sel.id} />
            <In k="alt_en" label={a("Description, English", "Açıklama, İngilizce")} v={sel.data.alt.en} required /><In k="alt_tr" label={a("Description, Turkish", "Açıklama, Türkçe")} v={sel.data.alt.tr} required /><In k="source" label={a("Source", "Kaynak")} v={d.source} /><In k="license" label={a("Rights", "Haklar")} v={d.license} />
            <div><label className="lbl" htmlFor="ap">{a("Approval", "Onay")}</label><select id="ap" name="approval" defaultValue={sel.data.approval} className="inp">{["demo", "pending", "approved"].map((k) => <option key={k} value={k}>{state(k)}</option>)}</select></div>
            <div><label className="lbl" htmlFor="pr">{a("Film comes from", "Film kaynağı")}</label><select id="pr" name="provider" defaultValue={sel.kind === "video" ? String(d.provider ?? "local") : ""} className="inp"><option value="">{a("No film", "Film yok")}</option><option value="local">{a("This site", "Bu site")}</option><option value="mux">Mux</option><option value="cloudflare">Cloudflare Stream</option></select></div>
            <In k="playbackId" label={a("Playback ID (Mux, Cloudflare)", "Playback ID (Mux, Cloudflare)")} v={d.playbackId} /><In k="duration" label={a("Length in seconds", "Süre (saniye)")} v={d.duration} inputMode="decimal" /><In k="hd" label={a("File, large", "Dosya, büyük")} v={video?.hd} /><In k="sd" label={a("File, small", "Dosya, küçük")} v={video?.sd} /><In k="captions" label={a("Captions (VTT address)", "Altyazı (VTT adresi)")} v={d.captions} />
            <div className="sm:col-span-2"><Submit>{a("Save", "Kaydet")}</Submit></div></ActionForm>
        </section>)}
      <form className="mt-10 grid gap-4 sm:grid-cols-[1fr_16rem_auto] sm:items-end"><div><label className="lbl" htmlFor="q">{a("Search by ID", "Kimlikte ara")}</label><input id="q" name="q" type="search" defaultValue={q} className="inp" /></div><div><label className="lbl" htmlFor="approval">{a("Approval", "Onay")}</label><select id="approval" name="approval" defaultValue={approval} className="inp"><option value="">{a("All", "Tümü")}</option>{["demo", "pending", "approved"].map((k) => <option key={k} value={k}>{state(k)}</option>)}</select></div><button className="btn">{a("Filter", "Filtrele")}</button></form>
      <p className="mt-6 text-(--dim)">{list.length} {a("files", "dosya")}</p>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 2xl:grid-cols-5">{list.map((m) => <li key={m.id}><Link href={`/admin/media${keep({ id: m.id })}`} className="group block" aria-current={m.id === id || undefined}><span className={`relative block aspect-video bg-charcoal ${m.id === id ? "outline-3 outline-orange" : ""}`}><Image src={m.data.path} alt="" fill sizes="(min-width:1536px) 17vw, 30vw" className="object-contain" /></span><span className="mt-1.5 block break-words font-medium group-hover:underline">{m.id}</span><span className="small text-(--dim)">{m.kind === "video" ? "Film" : a("Image", "Görsel")}, {state(m.data.approval)}</span></Link></li>)}</ul>
    </>
  );
}
