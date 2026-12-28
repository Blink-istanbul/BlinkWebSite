import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteProject, FolderForm, FolderTable, ProjectForm } from "@/components/admin/forms";
import { PlanEditor } from "@/components/admin/PlanEditor";
import { ActionForm, AutoSelect, Submit } from "@/components/tools/ActionForm";
import { fDate, fTime, langOf, lPhase, lStatus, projectStatus, say } from "@/lib/say";
import { moveOn } from "@/lib/tasks";
import { todayIn } from "@/lib/today";
import { setProjectStatus } from "@/server/actions/admin";
import { addUpdate, removeUpdate } from "@/server/actions/tasks";
import { can, requireStaff } from "@/server/auth";
import { getProject } from "@/server/repos/admin";
import { named } from "@/server/title";

export const generateMetadata = named(async (s, id) => { const x = await getProject(s, id); return x?.project.title; });
/** Everything about one project on one page. What is written here is what the client reads in the client portal. */
export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireStaff("projects"), a = say(s.locale), { id } = await params, x = await getProject(s, id); if (!x) notFound();
  const p = x.project, admin = can(s, "users"), to = moveOn(p.status, x.tasks), dates: [string, string | null][] = [[a("Starts", "Başlangıç"), p.starts_on], p.delivered_on ? [a("Delivered on", "Teslim edildi"), p.delivered_on] : [a("Planned delivery", "Planlanan teslim"), p.due_on]];
  return (
    <>
      <Link href="/admin/projects" className="inline-flex min-h-11 items-center"><span className="ln ln-in">{a("All projects", "Tüm projeler")}</span></Link>
      <h1 lang={langOf(p.title)} className="display t1 mt-3 break-words">{p.title}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-10 gap-y-4">
        <p><Link href={`/admin/clients/${p.client_id}`} className="ln">{p.client}</Link><span className="text-(--dim)">, {p.code}</span></p>
        {dates.map(([k, d]) => <p key={k}><span className="text-(--dim)">{k}: </span>{fDate(s.locale, d)}</p>)}
        <div className="flex items-center gap-x-3"><span aria-hidden="true" className="text-(--dim)">{a("Stage", "Aşama")}:</span><AutoSelect action={setProjectStatus} name="status" value={p.status} hidden={{ id: p.id }} label={a("Stage", "Aşama")} options={Object.keys(projectStatus).map((k) => ({ value: k, label: lStatus(s.locale, k) }))} className="w-52" /></div>
        <div className="flex flex-wrap gap-2"><Link href={`/admin/projects/${p.id}/preview`} className="btn btn-p">{a("What the client sees", "Müşterinin gördüğü")}</Link><a href="#details" className="btn">{a("Edit the details", "Bilgileri düzenle")}</a></div>
      </div>

      <section aria-labelledby="plan" className="mt-12"><h2 id="plan" className="display t2 pb-2">{a("Project plan", "Proje planı")}</h2>
        {to && <ActionForm action={setProjectStatus} label={a("Next stage", "Sonraki aşama")} className="my-4 flex flex-wrap items-center gap-x-6 gap-y-3 border border-orange px-5 py-3"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="status" value={to} /><p className="state" data-s="on">{to === "completed" ? a("Every step is done.", "Bütün işler tamam.") : a("Every step of this stage is done.", "Bu aşamanın bütün işleri tamam.")}</p><Submit className="btn">{to === "completed" ? a("Mark the project as completed", "Projeyi tamamlandı yap") : a(`Next stage: ${lPhase(s.locale, to)}`, `Sonraki aşamaya geçir: ${lPhase(s.locale, to)}`)}</Submit></ActionForm>}
        <PlanEditor project={p.id} client={p.client} tasks={x.tasks} days={p.starts_on && p.due_on ? { from: p.starts_on, to: p.due_on } : null} locale={s.locale} today={todayIn()} /></section>

      <section aria-labelledby="news" className="mt-16 border-t border-(--fg) pt-5"><h2 id="news" className="display t2">{a("Updates for the client", "Müşteriye güncellemeler")}</h2>
        <p className="mt-2 max-w-[68ch] text-(--dim)">{a("A few words about where the project stands. Whoever opens the project in the client portal finds the newest one at the top.", "Projenin ne durumda olduğunu birkaç cümleyle yazın. Müşteri projeyi açtığında en yenisini en üstte görür.")}</p>
        <ActionForm action={addUpdate} reset label={a("New update", "Yeni güncelleme")} className="mt-4 grid max-w-3xl gap-3"><input type="hidden" name="project_id" value={p.id} /><textarea name="body" required maxLength={2000} rows={3} aria-label={a("What is new?", "Ne oldu, sırada ne var?")} placeholder={a("What is new?", "Ne oldu, sırada ne var?")} className="inp" /><div><Submit>{a("Share with the client", "Müşteriyle paylaş")}</Submit></div></ActionForm>
        {x.updates.length > 0 && <ul aria-label={a("Shared updates", "Paylaşılan güncellemeler")} className="mt-6 max-w-3xl border-t border-(--line)">{x.updates.map((u) => <li key={u.id} className="flex items-start justify-between gap-x-6 border-b border-(--line) py-3.5"><div className="min-w-0"><p className="small text-(--dim)">{fTime(s.locale, u.created_at)}</p><p lang={u.lang} className="whitespace-pre-line break-words">{u.body}</p></div><ActionForm action={removeUpdate} label={a("Delete the update", "Güncellemeyi sil")}><input type="hidden" name="id" value={u.id} /><Submit className="btn" confirm={a("Delete this update? It disappears from the client portal.", "Bu güncelleme silinsin mi? Müşteri panelinden de kalkar.")}>{a("Delete", "Sil")}</Submit></ActionForm></li>)}</ul>}</section>

      <section id="details" className="mt-16 scroll-mt-6 border-t border-(--fg) pt-5"><h2 className="display t2 pb-5">{a("Details", "Bilgiler")}</h2><div className="max-w-3xl"><ProjectForm locale={s.locale} clients={[]} p={p} /></div></section>

      <section id="folders" className="mt-16 border-t border-(--fg) pt-5"><h2 className="display t2"><span lang="en">Google Drive</span> {a("folder", "klasörü")}</h2>
        <p className="mt-2 max-w-[68ch] text-(--dim)">{a("Connect the project’s folder once. Films and photos then appear in the client’s Archive, everything else in Documents. Keep contracts in a folder of their own and proposals and invoices out of here: every person of this client sees everything in this one.", "Projenin klasörünü bir kez bağlayın. Film ve fotoğraflar müşterinin Arşiv sekmesinde, kalan her şey Belgeler’de görünür. Sözleşmeleri ayrı bir klasörde tutun, teklif ve faturaları buraya koymayın: bu klasördeki her şeyi, müşteriye bağlı herkes görür.")}</p>
        <FolderTable locale={s.locale} client={p.client_id} folders={x.folders} admin={admin} projects={false} />
        {admin && <div className="mt-6 max-w-3xl"><FolderForm locale={s.locale} client={p.client_id} project={p.id} /></div>}</section>

      <div className="mt-16 border-t border-(--line) pt-5"><DeleteProject locale={s.locale} p={p} /></div>
    </>
  );
}
