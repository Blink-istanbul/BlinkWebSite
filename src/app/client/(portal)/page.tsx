import Link from "next/link";
import { MailLink } from "@/components/site/MailLink";
import { Fresh } from "@/components/tools/Fresh";
import { ProjectList } from "@/components/tools/Projects";
import { ArrowRight } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { say } from "@/lib/say";
import { todayIn } from "@/lib/today";
import { requireClient } from "@/server/auth";
import { getSettings } from "@/server/content";
import { isDone, listMappings, listProjects, listTasks, listUpdates, memberships } from "@/server/repos/portal";

/** Nothing but the logo and what is being worked on right now. */
export default async function Overview() {
  const s = await requireClient(), a = say(s.locale);
  const [who, projects, tasks, updates, folders, { contact }] = await Promise.all([memberships(s), listProjects(s), listTasks(s), listUpdates(s), listMappings(s), getSettings()]), live = projects.filter((p) => !isDone(p));
  const mark = <div className="grid min-h-[clamp(13rem,44svh,30rem)] place-items-center pb-[clamp(1.5rem,5svh,3.5rem)]"><Logo className="h-auto w-[min(100%,calc(24svh*2.283),34rem)]" /></div>;
  if (!who.length) return <>{mark}<h1 className="display t1">{a("Almost there.", "Az kaldı.")}</h1><p className="lead mt-6 max-w-xl">{a("Your account isn’t connected to a company yet. Write to us and we’ll fix it:", "Hesabınız henüz bir şirkete bağlı değil. Bize yazın, düzeltelim:")} <MailLink email={contact.email} className="ln" /></p></>;

  return (
    <>
      <Fresh />
      <h1 className="sr-only">{a("Overview", "Genel Bakış")}</h1>
      {mark}
      <section aria-labelledby="live"><h2 id="live" className="state w-full border-b border-(--fg) pb-3 font-medium" data-s="on">{a("Projects in progress", "Devam eden projeler")}</h2>
        {live.length ? <ProjectList list={live} tasks={tasks} updates={updates} folders={folders} locale={s.locale} today={todayIn()} contact={contact.email} several={who.length > 1} /> : <p className="flex flex-wrap items-center gap-x-6 gap-y-2 py-5"><span className="text-(--dim)">{a("Nothing is in progress right now.", "Şu an devam eden bir proje yok.")}</span>{projects.length > 0 && <Link href="/client/projects" className="ln ln-in inline-flex items-center gap-2">{a("Completed projects", "Tamamlanan projeler")}<ArrowRight size={13} /></Link>}</p>}
      </section>
    </>
  );
}
