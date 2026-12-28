import Link from "next/link";
import { ProjectRows } from "@/components/admin/ProjectRows";
import { lStatus, projectStatus, say } from "@/lib/say";
import { requireStaff } from "@/server/auth";
import { listAllProjects, listClients } from "@/server/repos/admin";
import { isDone } from "@/server/repos/portal";
import { titled } from "@/server/title";

export const generateMetadata = titled("Projects", "Projeler");
export default async function Projects({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; client?: string }> }) {
  const s = await requireStaff("projects"), a = say(s.locale), f = await searchParams, [rows, clients] = await Promise.all([listAllProjects(s, f), listClients(s)]);
  const parts = [[a("In progress", "Devam eden projeler"), rows.filter((p) => !isDone(p))], [a("Completed", "Tamamlanan projeler"), rows.filter(isDone)]] as const;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4"><h1 className="display t1">{a("Projects", "Projeler")}</h1><Link href={`/admin/projects/new${f.client ? `?client=${encodeURIComponent(f.client)}` : ""}`} className="btn btn-p">{a("Add a project", "Proje ekle")}</Link></div>
      <form className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto] lg:items-end"><div><label className="lbl" htmlFor="q">{a("Search", "Ara")}</label><input id="q" name="q" type="search" defaultValue={f.q} className="inp" /></div>
        <div><label className="lbl" htmlFor="client">{a("Client", "Müşteri")}</label><select id="client" name="client" defaultValue={f.client ?? ""} className="inp"><option value="">{a("All", "Tümü")}</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label className="lbl" htmlFor="status">{a("Stage", "Aşama")}</label><select id="status" name="status" defaultValue={f.status ?? ""} className="inp"><option value="">{a("All", "Tümü")}</option>{Object.keys(projectStatus).map((k) => <option key={k} value={k}>{lStatus(s.locale, k)}</option>)}</select></div><button className="btn">{a("Filter", "Filtrele")}</button></form>
      {parts.map(([name, list]) => list.length > 0 && <section key={name} className="mt-12"><h2 className="display t2 pb-2">{name}</h2><ProjectRows rows={list} locale={s.locale} label={name} /></section>)}
      {!rows.length && <p className="py-10 text-(--dim)">{f.q || f.status || f.client ? a("No project matches.", "Eşleşen proje yok.") : a("No projects yet.", "Henüz proje yok.")}</p>}
    </>
  );
}
