import { Fresh } from "@/components/tools/Fresh";
import { Projects as Work } from "@/components/tools/Projects";
import { Search } from "@/components/ui/icons";
import { say } from "@/lib/say";
import { todayIn } from "@/lib/today";
import { requireClient } from "@/server/auth";
import { getSettings } from "@/server/content";
import { aboutOf, listMappings, listProjects, listTasks, listUpdates, memberships } from "@/server/repos/portal";
import { portalTitled } from "@/server/title";

export const generateMetadata = portalTitled("Projects", "Projeler");
/** From this many projects on, a search is quicker than reading. */
const MANY = 12;

/** All projects as a list, a board and a line of days. */
export default async function Projects({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const s = await requireClient(), a = say(s.locale), { q = "" } = await searchParams;
  const [who, all, tasks, updates, folders, { contact }] = await Promise.all([memberships(s), listProjects(s), listTasks(s), listUpdates(s), listMappings(s), getSettings()]), n = q.trim().toLocaleLowerCase("tr");
  const list = n ? all.filter((p) => `${p.title} ${p.code} ${aboutOf(p, s.locale)}`.toLocaleLowerCase("tr").includes(n)) : all;
  const head = <h1 className="display t1">{a("Projects", "Projeler")}</h1>, search = (all.length >= MANY || q) && <form role="search" className="find"><input name="q" type="search" defaultValue={q} placeholder={a("Search", "Ara")} aria-label={a("Search the projects", "Projelerde ara")} /><button aria-label={a("Search", "Ara")}><Search size={15} /></button></form>;
  return (
    <>
      <Fresh />
      {list.length
        ? <Work head={head} search={search} list={list} tasks={tasks} updates={updates} folders={folders} locale={s.locale} today={todayIn()} contact={contact.email} several={who.length > 1} />
        : <><div className="page-h">{head}{search}</div><p className="empty">{all.length ? a("No project matches.", "Eşleşen proje yok.") : a("Your projects will be listed here.", "Projeleriniz burada listelenecek.")}</p></>}
    </>
  );
}
