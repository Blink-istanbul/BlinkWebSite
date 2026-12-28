import Link from "next/link";
import { ClientCards } from "@/components/admin/ClientCards";
import { ProjectRows } from "@/components/admin/ProjectRows";
import { fDate, fTime, leadStage, lKind, lStage, say } from "@/lib/say";
import { can, requireStaff } from "@/server/auth";
import { launchList } from "@/server/launch";
import { countEntries, listClients, listLive, overview } from "@/server/repos/admin";
import { COLLECTIONS } from "@/cms/schema";

export default async function Overview() {
  const s = await requireStaff(), a = say(s.locale), sales = can(s, "clients"), content = can(s, "content");
  const [clients, live, o, checks, counts] = await Promise.all([sales ? listClients(s) : null, sales ? listLive(s) : null, can(s, "leads") ? overview(s) : null, can(s, "settings") ? launchList(s, a) : null, content ? countEntries(s) : null]);
  const total = o ? Object.values(o.stages).reduce((x, y) => x + y, 0) : 0, max = o ? Math.max(6, ...Object.values(o.stages)) : 1, todo = checks?.filter((c) => !c.ok) ?? [];
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4"><h1 className="display t1">{a("Overview", "Genel bakış")}</h1>{sales && <div className="flex flex-wrap gap-2"><Link href="/admin/clients/new" className="btn btn-p">{a("New client portal", "Yeni müşteri paneli")}</Link><Link href="/admin/projects/new" className="btn">{a("Add a project", "Proje ekle")}</Link></div>}</div>
      {live && <section className="mt-10" aria-labelledby="live"><h2 id="live" className="display t2 pb-2">{a("Projects in progress", "Devam eden projeler")}</h2>{live.length ? <ProjectRows rows={live} locale={s.locale} label={a("Projects in progress", "Devam eden projeler")} /> : <p className="border-t border-(--line) pt-4 text-(--dim)">{a("Nothing is in progress right now.", "Şu an devam eden proje yok.")}</p>}</section>}
      {clients && <section className="mt-14" aria-labelledby="panels"><h2 id="panels" className="display t2 pb-4">{a("Client portals", "Müşteri panelleri")}</h2><ClientCards list={clients} locale={s.locale} />{!clients.length && <p className="text-(--dim)">{a("No clients yet.", "Henüz müşteri yok.")}</p>}</section>}
      {o && (
        <section className="mt-16" aria-labelledby="pipe">
          <div className="flex flex-wrap items-baseline justify-between gap-4"><h2 id="pipe" className="display t2">{a("Leads", "Talepler")}</h2><p className="text-(--dim)">{total} {a("in total", "toplam")}, {o.week} {a("in the last 7 days", "son 7 günde")}</p></div>
          <ol className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4 xl:grid-cols-8">{Object.keys(leadStage).map((k) => { const n = o.stages[k] ?? 0; return <li key={k}><Link href={`/admin/leads?stage=${k}`} className="group block"><span className="flex h-9 items-end sm:h-20 border-b border-(--fg)"><i aria-hidden="true" className={`block w-full ${k === "new" ? "bg-orange" : "bg-(--fg)"}`} style={{ height: `${n ? Math.max(6, (n / max) * 100) : 0}%` }} /></span><span className="display mt-2 block text-3xl tabular-nums">{n}</span><span className="group-hover:underline">{lStage(s.locale, k)}</span></Link></li>; })}</ol>
          <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-12 xl:grid-cols-2">
            <div className="overflow-x-auto"><table className="tbl"><caption className="display t2 pb-2 text-left">{a("Latest", "Son gelenler")}</caption><tbody>{o.latest.map((l) => <tr key={l.id}><td><Link href={`/admin/leads/${l.id}`} className="row">{l.full_name}</Link><br /><span className="text-(--dim)">{l.company ?? l.ref}</span></td><td>{lKind(s.locale, l.kind)}</td><td><span className="state" data-s={l.stage === "new" ? "on" : ""}>{lStage(s.locale, l.stage)}</span></td><td className="whitespace-nowrap text-right text-(--dim)">{fTime(s.locale, l.created_at)}</td></tr>)}</tbody></table>{!o.latest.length && <p className="text-(--dim)">{a("No leads yet.", "Henüz talep yok.")}</p>}</div>
            <div className="overflow-x-auto"><table className="tbl"><caption className="display t2 pb-2 text-left">{a("Follow up", "Takip")}</caption><tbody>{o.due.map((l) => <tr key={l.id}><td><Link href={`/admin/leads/${l.id}`} className="row">{l.full_name}</Link><br /><span className="text-(--dim)">{l.company ?? l.ref}</span></td><td>{lStage(s.locale, l.stage)}</td><td className="whitespace-nowrap text-right">{fDate(s.locale, l.follow_up_on)}</td></tr>)}</tbody></table>{!o.due.length && <p className="text-(--dim)">{a("Nobody is waiting for a call.", "Arama bekleyen kimse yok.")}</p>}</div>
          </div>
        </section>)}
      {counts && !o && <section className="mt-10"><h2 className="display t2">{a("Content", "İçerik")}</h2><ul className="mt-3 border-t border-(--line)">{counts.map((c) => <li key={c.collection} className="border-b border-(--line)"><Link href={`/admin/content/${c.collection}`} className="flex min-h-14 items-center justify-between font-medium hover:underline"><span>{COLLECTIONS[c.collection as keyof typeof COLLECTIONS]?.name[s.locale === "tr" ? 1 : 0]}</span><span className="font-normal tabular-nums">{c.n}{c.drafts ? `, ${c.drafts} ${a("drafts", "taslak")}` : ""}</span></Link></li>)}</ul></section>}
      {checks && (
        <section className="mt-16" aria-labelledby="launch"><h2 id="launch" className="display t2">{a("Before launch", "Yayından önce")}</h2><p className="mt-2 text-(--dim)">{checks.length - todo.length} / {checks.length} {a("ready", "hazır")}</p>
          <ul className="mt-4 grid border-t border-(--fg) xl:grid-cols-2 xl:gap-x-10">{[...todo, ...checks.filter((c) => c.ok)].map((c) => <li key={c.title} className="flex items-start gap-4 border-b border-(--line) py-3.5"><span className="state mt-1.5" data-s={c.ok ? "done" : "on"}><span className="sr-only">{c.ok ? a("Ready", "Hazır") : a("Open", "Açık")}</span></span><div className="flex-1"><p className="font-medium">{c.title}</p>{!c.ok && <p className="text-(--dim)">{c.text}</p>}</div>{c.href && !c.ok && <Link href={c.href} className="ln shrink-0">{a("Open", "Aç")}</Link>}</li>)}</ul></section>)}
    </>
  );
}
