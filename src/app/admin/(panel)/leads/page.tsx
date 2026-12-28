import Link from "next/link";
import { AutoSelect } from "@/components/tools/ActionForm";
import { fDate, fTime, leadKind, leadStage, lKind, lStage, say } from "@/lib/say";
import { updateLead } from "@/server/actions/admin";
import { requireStaff } from "@/server/auth";
import { leadLabels } from "@/server/labels";
import { leadSources, listLeads, listSales, PAGE, type LeadFilter } from "@/server/repos/admin";
import { titled } from "@/server/title";

export const generateMetadata = titled("Leads", "Talepler");
export default async function Leads({ searchParams }: { searchParams: Promise<LeadFilter & { page?: string }> }) {
  const s = await requireStaff("leads"), a = say(s.locale), { page: pg, ...raw } = await searchParams, page = Math.max(1, Number(pg) || 1);
  const f = Object.fromEntries((["q", "stage", "kind", "source", "owner", "due"] as const).map((k) => [k, typeof raw[k] === "string" ? raw[k] : ""])) as Required<LeadFilter>;
  const [{ rows, total }, sales, sources, w] = await Promise.all([listLeads(s, f, page), listSales(s), leadSources(s), leadLabels(s.locale)]);
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)), to = (p: number) => { const x = new URLSearchParams(qs); x.set("page", String(p)); return `/admin/leads?${x}`; };
  const sel = (name: keyof LeadFilter, label: string, opts: [string, string][]) => <div><label className="lbl" htmlFor={name}>{label}</label><select id={name} name={name} defaultValue={f[name]} className="inp"><option value="">{a("All", "Tümü")}</option>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4"><h1 className="display t1">{a("Leads", "Talepler")}</h1><a href={`/api/admin/leads.csv?${qs}`} className="btn" download>{a("Export CSV", "CSV olarak indir")}</a></div>
      <form className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-[1.6fr_1fr_1fr_1fr_1fr_auto] 2xl:items-end">
        <div><label className="lbl" htmlFor="q">{a("Search", "Ara")}</label><input id="q" name="q" type="search" defaultValue={f.q} placeholder={a("Name, company, email, text", "Ad, şirket, e-posta, metin")} className="inp" /></div>
        {sel("stage", a("Stage", "Aşama"), Object.keys(leadStage).map((k) => [k, lStage(s.locale, k)]))}
        {sel("kind", a("Type", "Tür"), Object.keys(leadKind).map((k) => [k, lKind(s.locale, k)]))}
        {sel("source", a("Source", "Kaynak"), sources.map((x) => [x, x]))}
        {sel("owner", a("Owner", "Sorumlu"), [["none", a("Nobody", "Atanmamış")], ...sales.map((x): [string, string] => [x.id, x.full_name])])}
        <div className="flex flex-wrap items-end gap-x-4 gap-y-2"><label className="inline-flex min-h-11 items-center gap-2.5 whitespace-nowrap"><input type="checkbox" name="due" value="1" defaultChecked={Boolean(f.due)} className="check" />{a("Follow-up due", "Takip zamanı gelen")}</label><button className="btn">{a("Filter", "Filtrele")}</button></div>
      </form>
      <p className="mt-8 text-(--dim)" role="status">{total} {a(total === 1 ? "lead" : "leads", "talep")}</p>
      <div className="mt-2 overflow-x-auto"><table className="tbl min-w-[62rem]"><thead><tr><th scope="col">{a("Who", "Kim")}</th><th scope="col">{a("What", "Ne")}</th><th scope="col">{a("Budget", "Bütçe")}</th><th scope="col">{a("Source", "Kaynak")}</th><th scope="col">{a("Owner", "Sorumlu")}</th><th scope="col">{a("Follow-up", "Takip")}</th><th scope="col">{a("Received", "Geliş")}</th><th scope="col" className="w-52">{a("Stage", "Aşama")}</th></tr></thead>
        <tbody>{rows.map((l) => <tr key={l.id}><td><Link href={`/admin/leads/${l.id}`} className="row">{l.full_name}</Link><br /><span className="text-(--dim)">{l.company ?? l.email}</span></td><td>{lKind(s.locale, l.kind)}<br /><span className="text-(--dim)">{l.needs.map(w.need).join(", ") || l.ref}</span></td><td className="whitespace-nowrap">{w.budget(l.budget, l.budget_currency)}</td><td>{l.source}</td><td>{l.assignee ?? "–"}</td><td className="whitespace-nowrap">{l.follow_up_on ? fDate(s.locale, l.follow_up_on) : "–"}</td><td className="whitespace-nowrap">{fTime(s.locale, l.created_at)}</td><td><AutoSelect action={updateLead} name="stage" value={l.stage} hidden={{ id: l.id }} label={`${a("Stage", "Aşama")}: ${l.full_name}`} options={Object.keys(leadStage).map((k) => ({ value: k, label: lStage(s.locale, k) }))} /></td></tr>)}</tbody></table></div>
      {!rows.length && <p className="py-6">{a("No lead matches these filters.", "Bu filtrelere uyan talep yok.")}</p>}
      {total > PAGE && <nav aria-label={a("Pages", "Sayfalar")} className="mt-6 flex items-center gap-4">{page > 1 && <Link href={to(page - 1)} className="btn">{a("Previous", "Önceki")}</Link>}<span>{page} / {Math.ceil(total / PAGE)}</span>{page * PAGE < total && <Link href={to(page + 1)} className="btn">{a("Next", "Sonraki")}</Link>}</nav>}
    </>
  );
}
