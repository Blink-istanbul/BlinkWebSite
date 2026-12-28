import Link from "next/link";
import { AutoSelect } from "@/components/tools/ActionForm";
import type { Locale } from "@/content/types";
import { fDate, fPercent, lStatus, projectStatus, say } from "@/lib/say";
import { rounded, shareOf } from "@/lib/tasks";
import { setProjectStatus } from "@/server/actions/admin";
import type { AProject } from "@/server/repos/admin";
import { isDone } from "@/server/repos/portal";
import { Rows } from "./Rows";

/** Projects one below the other: how far they are, when they are due, and their stage to change right there. Everything else is on the project's own page. */
export function ProjectRows({ rows, locale, client = true, label }: { rows: AProject[]; locale: Locale; client?: boolean; label?: string }) {
  const a = say(locale), opts = Object.keys(projectStatus).map((k) => ({ value: k, label: lStatus(locale, k) })), list = a("Plan", "Plan"), stage = a("Stage", "Aşama"), write = a("Write the plan", "Planı yaz"), edit = a("Edit", "Düzenle");
  return (
    <Rows label={label} className="[--in:minmax(0,1.2fr)_minmax(0,1fr)]" heads={[{ name: a("Project", "Proje") }, { name: list, className: "w-36" }, { name: a("Delivery", "Teslim"), className: "w-28" }, { name: stage, className: "w-48" }, { name: a("Actions", "İşlemler"), hide: true, className: "w-24" }]}
      rows={rows.map((p) => { const to = `/admin/projects/${p.id}`, share = shareOf(p.status, { all: p.steps, share: rounded(p.share, p.ticked === p.steps) }), percent = fPercent(locale, share); return { key: p.id, cells: [
        <><Link href={to} className="row">{p.title}</Link><br /><span className="text-(--dim)">{client && <><Link href={`/admin/clients/${p.client_id}`} className="underline decoration-1 underline-offset-[3px]">{p.client}</Link>, </>}<span className="whitespace-nowrap tabular-nums">{p.code}</span></span></>,
        p.steps ? <><Link href={to} className="block" aria-label={`${list}, ${p.title}: ${percent}, ${p.ticked}/${p.steps}`}><span className="flex justify-between gap-x-3 tabular-nums"><span>{percent}</span><span className="text-(--dim)">{p.ticked}/{p.steps}</span></span><span aria-hidden="true" className="mt-1.5 block h-1 bg-(--line)"><span className="block h-full bg-orange" style={{ width: `${share * 100}%` }} /></span></Link>{!isDone(p) && (p.late > 0 || p.waiting > 0) && <span className="small mt-1.5 block">{p.late > 0 && <span className="state" data-s="on">{a(`${p.late} overdue`, `${p.late} gecikti`)}</span>}{p.waiting > 0 && <span className="block text-(--dim)">{a(`${p.waiting} waiting for the client`, `${p.waiting} müşteriyi bekliyor`)}</span>}</span>}</> : <Link href={to} className="ln" aria-label={`${write}: ${p.title}`}>{write}</Link>,
        <>{fDate(locale, p.delivered_on ?? p.due_on)}{!p.delivered_on && p.due_on && <><br /><span className="text-(--dim)">{a("planned", "planlanan")}</span></>}</>,
        <AutoSelect key="stage" action={setProjectStatus} name="status" value={p.status} hidden={{ id: p.id }} label={`${stage}: ${p.title}`} options={opts} />,
        <Link key="edit" href={`${to}#details`} className="btn" aria-label={`${edit}: ${p.title}`}>{edit}</Link>] }; })} />
  );
}
