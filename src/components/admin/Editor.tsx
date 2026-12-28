"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useId, useRef, useState, useTransition } from "react";
import { BLOCKS, blank, type Data, type F } from "@/cms/schema";
import { Close } from "@/components/ui/icons";
import type { Locale } from "@/content/types";
import { say, type Say } from "@/lib/say";
import { DAYS } from "@/lib/today";
import { saveEntry } from "@/server/actions/cms";

type Lib = { id: string; src: string; video: boolean }[];
const Ctx = createContext<{ locale: Locale; a: Say; lib: Lib }>(null!);
type FP = { f: F; v: unknown; set: (v: unknown) => void };
const o = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const s = (v: unknown) => (typeof v === "string" ? v : v === null || v === undefined ? "" : String(v));
const list = (v: unknown) => (Array.isArray(v) ? (v as unknown[]) : []);
const area = "inp [field-sizing:content]";
const Txt = ({ long, code, ...r }: { long: boolean; code?: boolean; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void; id: string; lang?: string }) => (long ? <textarea {...r} rows={3} className={`${area} ${code ? "min-h-96" : ""}`} /> : <input {...r} className="inp" />);

function Field({ f, v, set }: FP) {
  const { locale, a } = useContext(Ctx), id = useId(), i = locale === "tr" ? 1 : 0, label = <>{f.label[i]}{f.opt && <span className="font-normal text-(--dim)"> {a("(optional)", "(isteğe bağlı)")}</span>}</>, hint = f.hint && <p className="small mb-1.5 max-w-[70ch] text-(--dim)">{f.hint[i]}</p>;
  if (f.t === "group") return <fieldset className="min-w-0 border-t border-(--fg) pt-4"><legend className="display t2 pr-4">{label}</legend>{hint}<Fields of={f.of} v={o(v)} set={set} /></fieldset>;
  if (f.t === "list") return <Items f={f} label={label} hint={hint} rows={list(v)} set={set} name={(x) => { const first = f.of[0]; const y = o(x)[first.k]; return s("l" in first && first.l ? o(y)[locale] : y); }} make={() => blank(f.of)} body={(x, up) => <Fields of={f.of} v={o(x)} set={up} />} />;
  if (f.t === "blocks") return <Items f={f} label={label} hint={hint} rows={list(v)} set={set} kinds={Object.entries(BLOCKS).map(([k, b]) => [k, b.label[i]])} name={(x) => BLOCKS[s(o(x).type)]?.label[i] ?? "?"} make={(k) => ({ type: k, ...blank(BLOCKS[k].of) })} body={(x, up) => <Fields of={BLOCKS[s(o(x).type)]?.of ?? []} v={o(x)} set={(n) => up({ ...o(n), type: o(x).type })} />} />;
  if (f.t === "bool") return <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="check" checked={v === true} onChange={(e) => set(e.target.checked)} />{f.label[i]}</label>;
  if (f.t === "multi") return <fieldset><legend className="lbl">{label}</legend>{hint}<div className="flex flex-wrap gap-x-6">{f.options.map(([k, ...t]) => <label key={k} className="flex min-h-11 items-center gap-2.5"><input type="checkbox" className="check" checked={list(v).includes(k)} onChange={(e) => set(f.options.map((x) => x[0]).filter((x) => (x === k ? e.target.checked : list(v).includes(x))))} />{t[i]}</label>)}</div></fieldset>;
  if (f.t === "media") return <div><label className="lbl" htmlFor={id}>{label}</label>{hint}<Picker id={id} v={s(v)} set={set} /></div>;
  if (f.t === "lines" || ("l" in f && f.l)) {
    const lines = f.t === "lines", long = lines || f.t === "area" || f.t === "md", get = (l: Locale) => (lines ? list(o(v)[l]).join("\n") : s(o(v)[l]));
    return <fieldset><legend className="lbl">{label}</legend>{hint}<div className="grid gap-3 lg:grid-cols-2">{(["en", "tr"] as const).map((l) => <div key={l}><label htmlFor={id + l} className="small mb-1 block text-(--dim)">{l === "en" ? a("English", "İngilizce") : a("Turkish", "Türkçe")}</label><Txt id={id + l} lang={l} long={long} code={f.t === "md"} value={get(l)} onChange={(e) => set({ ...{ en: lines ? [] : "", tr: lines ? [] : "" }, ...o(v), [l]: lines ? e.target.value.split("\n") : e.target.value })} /></div>)}</div></fieldset>;
  }
  return <div><label className="lbl" htmlFor={id}>{label}</label>{hint}
    {f.t === "select" ? <select id={id} className="inp max-w-md" value={s(v)} onChange={(e) => set(e.target.value)}>{(f.opt || !f.options.some((x) => x[0] === v)) && <option value="">–</option>}{f.options.map(([k, ...t]) => <option key={k} value={k}>{t[i]}</option>)}</select>
      : f.t === "tags" ? <textarea id={id} rows={2} className={area} value={list(v).join("\n")} onChange={(e) => set(e.target.value.split("\n"))} />
      : f.t === "number" ? <input id={id} type="number" className="inp max-w-40" value={s(v)} onChange={(e) => set(e.target.value === "" ? null : Number(e.target.value))} />
      : f.t === "date" ? <input id={id} type="date" {...DAYS} className="inp max-w-56" value={s(v)} onChange={(e) => set(e.target.value)} />
      : <Txt id={id} long={f.t === "area" || f.t === "md"} value={s(v)} onChange={(e) => set(e.target.value)} />}</div>;
}
const Fields = ({ of, v, set }: { of: F[]; v: Data; set: (v: Data) => void }) => <div className="grid gap-6">{of.map((f) => <Field key={f.k} f={f} v={v[f.k]} set={(x) => set({ ...v, [f.k]: x })} />)}</div>;

function Items({ f, label, hint, rows, set, name, make, body, kinds }: { f: F; label: React.ReactNode; hint: React.ReactNode; rows: unknown[]; set: (v: unknown) => void; name: (x: unknown) => string; make: (k: string) => unknown; body: (x: unknown, up: (v: unknown) => void) => React.ReactNode; kinds?: string[][] }) {
  const { a } = useContext(Ctx), [open, setOpen] = useState<number | null>(null), [kind, setKind] = useState(kinds?.[0][0] ?? "");
  const move = (i: number, d: number) => { const n = [...rows]; [n[i], n[i + d]] = [n[i + d], n[i]]; set(n); setOpen(open === i ? i + d : open === i + d ? i : open); };
  return (
    // Without min-w-0 a fieldset is never narrower than its longest line, and the long name of a part pushes the page off a phone.
    <fieldset className="min-w-0 border-t border-(--fg) pt-4"><legend className="display t2 pr-4">{label}</legend>{hint}
      <ol>{rows.map((x, i) => (
        <li key={i} className="border-b border-(--line)">
          <div className="flex min-h-14 flex-wrap items-center gap-x-2 gap-y-1 py-1.5"><button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="min-h-11 min-w-0 flex-1 truncate text-left font-medium hover:underline"><span className="mr-3 inline-block w-5 tabular-nums text-(--dim)">{i + 1}</span>{name(x) || a("Untitled", "Adsız")}</button>
            <button type="button" className="btn btn-x" disabled={i === 0} onClick={() => move(i, -1)}>{a("Up", "Yukarı")}</button><button type="button" className="btn btn-x" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>{a("Down", "Aşağı")}</button><button type="button" className="btn btn-x" onClick={() => { if (window.confirm(a("Remove this part?", "Bu bölüm kaldırılsın mı?"))) { set(rows.filter((_, j) => j !== i)); setOpen(null); } }}>{a("Remove", "Kaldır")}</button></div>
          {open === i && <div className="border-l-2 border-orange py-5 pl-5">{body(x, (v) => set(rows.map((y, j) => (j === i ? v : y))))}</div>}
        </li>))}</ol>
      <div className="mt-4 flex flex-wrap gap-3">{kinds && <select aria-label={a("Kind of part", "Bölüm türü")} className="inp max-w-sm" value={kind} onChange={(e) => setKind(e.target.value)}>{kinds.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>}<button type="button" className="btn" onClick={() => { set([...rows, make(kind)]); setOpen(rows.length); }}>{a("Add", "Ekle")}</button></div>
      <span hidden>{f.k}</span>
    </fieldset>
  );
}

function Picker({ id, v, set }: { id: string; v: string; set: (v: string) => void }) {
  const { a, lib } = useContext(Ctx), dlg = useRef<HTMLDialogElement>(null), [on, setOn] = useState(false), [q, setQ] = useState(""), hit = lib.find((m) => m.id === v), shown = lib.filter((m) => m.id.includes(q.toLowerCase().trim()));
  return (
    <div className="flex flex-wrap items-start gap-4">
      <button type="button" onClick={() => { setOn(true); dlg.current?.showModal(); }} className="relative block aspect-video w-52 shrink-0 bg-charcoal text-warm" aria-label={a("Choose from the library", "Kütüphaneden seç")}>{hit ? <Image src={hit.src} alt="" fill sizes="210px" className="object-contain" /> : <span className="grid size-full place-items-center px-3 text-center">{v ? a("Not in the library", "Kütüphanede yok") : a("Choose", "Seç")}</span>}</button>
      <div className="min-w-52 flex-1"><input id={id} className="inp" value={v} onChange={(e) => set(e.target.value.trim())} /><p className="small mt-1 text-(--dim)">{hit?.video ? a("Has a film version.", "Film sürümü var.") : a("Media ID", "Medya kimliği")}</p></div>
      <dialog ref={dlg} onClose={() => setOn(false)} data-tone="light" className="m-auto h-[min(48rem,92dvh)] w-[min(72rem,94vw)] flex-col p-5 open:flex" aria-label={a("Media library", "Medya kütüphanesi")}>
        <div className="flex items-center gap-3 pb-4"><input type="search" aria-label={a("Search", "Ara")} placeholder={a("Search", "Ara")} className="inp" value={q} onChange={(e) => setQ(e.target.value)} /><button type="button" className="btn" onClick={() => dlg.current?.close()} aria-label={a("Close", "Kapat")}><Close size={13} /></button></div>
        {on && <ul className="grid flex-1 auto-rows-min grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-4 lg:grid-cols-5">{shown.map((m) => <li key={m.id}><button type="button" onClick={() => { set(m.id); dlg.current?.close(); }} className="w-full text-left"><span className={`relative block aspect-video bg-charcoal ${m.id === v ? "outline-3 outline-orange" : ""}`}><Image src={m.src} alt="" fill sizes="220px" className="object-contain" /></span><span className="small block break-words">{m.id}{m.video ? ", film" : ""}</span></button></li>)}</ul>}
      </dialog>
    </div>
  );
}

export function Editor({ id, collection, entryKey, status, fields, initial, locale, lib, preview }: { id: string | null; collection: string; entryKey: string; status: "draft" | "published"; fields: F[]; initial: Data; locale: Locale; lib: Lib; preview: string | null }) {
  const a = say(locale), router = useRouter(), [data, setData] = useState(initial), [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null), [busy, start] = useTransition(), [dirty, setDirty] = useState(false), [now, setNow] = useState(status);
  useEffect(() => { if (!dirty) return; const h = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener("beforeunload", h); return () => removeEventListener("beforeunload", h); }, [dirty]);
  const save = (next: "draft" | "published") => start(async () => {
    const r = await saveEntry({ id, collection: collection as never, key: entryKey, status: next, data }).catch(() => null);
    setMsg(r ? { ok: r.ok, message: r.message } : { ok: false, message: a("No connection. Your text is still here, please try again.", "Bağlantı yok. Metniniz burada duruyor, yeniden deneyin.") });
    if (r?.ok) { setDirty(false); setNow(next); if (!id && r.id) router.replace(`/admin/content/${collection}/${r.id}`); else router.refresh(); }
  });
  const fixed = collection === "pages" || collection === "legal";
  return (
    <Ctx.Provider value={{ locale, a, lib }}>
      <div className="sticky top-0 z-20 -mx-1 mb-8 flex flex-wrap items-center gap-3 border-b border-(--fg) bg-(--bg) px-1 py-3">
        <span className="state mr-2" data-s={dirty ? "on" : now === "published" ? "done" : "off"}>{dirty ? a("Unsaved changes", "Kaydedilmemiş değişiklik") : now === "published" ? a("On the site", "Yayında") : a("Draft", "Taslak")}</span>
        <button type="button" className="btn btn-p" disabled={busy} onClick={() => save("published")}>{now === "published" ? a("Save", "Kaydet") : a("Publish", "Yayınla")}</button>
        {!fixed && <button type="button" className="btn" disabled={busy} onClick={() => save("draft")}>{now === "published" ? a("Take offline", "Yayından kaldır") : a("Save draft", "Taslağı kaydet")}</button>}
        {preview && id && <a href={preview} target="_blank" className={`btn ${dirty ? "pointer-events-none opacity-45" : ""}`} aria-disabled={dirty}>{a("Preview", "Önizle")}</a>}
        <p role="status" className="min-w-0 flex-1 basis-60 font-medium">{busy ? a("Saving…", "Kaydediliyor…") : msg && <span className="inline-flex items-baseline gap-2"><i aria-hidden="true" className={`size-2 shrink-0 ${msg.ok ? "bg-current" : "bg-orange"}`} />{msg.message}</span>}</p>
      </div>
      <Fields of={fields} v={data} set={(v) => { setData(v); setDirty(true); }} />
    </Ctx.Provider>
  );
}
