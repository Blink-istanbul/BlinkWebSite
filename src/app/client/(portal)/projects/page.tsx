import { Fresh } from "@/components/tools/Fresh";
import { ProjectList } from "@/components/tools/Projects";
import { say } from "@/lib/say";
import { todayIn } from "@/lib/today";
import { requireClient } from "@/server/auth";
import { getSettings } from "@/server/content";
import { aboutOf, listMappings, listProjects, listTasks, listUpdates, memberships } from "@/server/repos/portal";
import { portalTitled } from "@/server/title";

export const generateMetadata = portalTitled("Projects", "Projeler");
/** From this many projects on, a search is quicker than reading. */
const MANY = 12;

/** Every project as a line that opens downwards: what is under way first, then what is finished. */
export default async function Projects({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const s = await requireClient(), a = say(s.locale), { q = "" } = await searchParams;
  const [who, all, tasks, updates, folders, { contact }] = await Promise.all([memberships(s), listProjects(s), listTasks(s), listUpdates(s), listMappings(s), getSettings()]), n = q.trim().toLocaleLowerCase("tr");
  const list = n ? all.filter((p) => `${p.title} ${p.code} ${aboutOf(p, s.locale)}`.toLocaleLowerCase("tr").includes(n)) : all;
  return (
    <>
      <Fresh />
      <h1 className="display t1">{a("Projects", "Projeler")}</h1>
      {(all.length >= MANY || q) && <form role="search" className="mt-6 flex max-w-md gap-2"><input name="q" type="search" defaultValue={q} aria-label={a("Search the projects", "Projelerde ara")} className="inp" /><button className="btn">{a("Search", "Ara")}</button></form>}
      <div className="mt-8 border-t border-(--fg)">{list.length
        ? <ProjectList list={list} tasks={tasks} updates={updates} folders={folders} locale={s.locale} today={todayIn()} contact={contact.email} several={who.length > 1} />
        : <p className="pt-5 text-(--dim)">{all.length ? a("No project matches.", "Eşleşen proje yok.") : a("Your projects will be listed here.", "Projeleriniz burada listelenecek.")}</p>}</div>
    </>
  );
}
