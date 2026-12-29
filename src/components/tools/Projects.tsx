import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/content/types";
import { Chevron, ViewBoard, ViewList, ViewTimeline } from "@/components/ui/icons";
import { fDate, fDay, fPercent, langOf, lStand, lStatus, say } from "@/lib/say";
import { daysBetween, progress, shareOf, standOf, taskText, upNext, type Task, type Update } from "@/lib/tasks";
import { aboutOf, inArchive, inPapers, isDone, type PProject } from "@/server/repos/portal";
import { Fold, Folds } from "./Fold";
import { JobLink } from "./JobLink";
import { Board, Hidden, Mark, Meter, Steps, Timeline, Word, type Job } from "./Plan";
import { Views, type View } from "./Views";

type Shared = { tasks: Task[]; updates: Update[]; folders?: { project_id: string | null; category: string }[]; locale: Locale; today: string; contact: string };
const jobsOf = (list: PProject[], tasks: Task[]): Job[] => list.map((p) => { const own = tasks.filter((t) => t.project_id === p.id); return { p, tasks: own, share: shareOf(p.status, progress(own)), stand: standOf(p.status, own) }; });

/** What is new: the latest words of the studio, and the earlier ones on request. */
function News({ list, locale, today }: { list: Update[]; locale: Locale; today: string }) {
  const a = say(locale), [first, ...rest] = list, one = (u: Update) => { const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(u.created_at); return <><p className="tabular-nums text-(--dim)"><time dateTime={u.created_at.toISOString()}>{fDay(locale, day, today)}</time></p><p lang={u.lang === locale ? undefined : u.lang} className="max-w-[68ch] whitespace-pre-line break-words">{u.body}</p></>; };
  return (
    <section aria-label={a("Updates", "Güncellemeler")} className="job-news">{one(first)}
      {rest.length > 0 && <details className="more"><summary><Chevron />{a(`Earlier updates (${rest.length})`, `Önceki güncellemeler (${rest.length})`)}</summary><ol className="grid gap-y-3 pb-1">{rest.map((u) => <li key={u.id} className="job-news">{one(u)}</li>)}</ol></details>}</section>
  );
}

/** Everything about one project: what it is, its days, what is new, its steps in the columns of the list, and the way to its files. The day of delivery stands in the line above already; only where the columns have no headings it is named here (`job-day`). */
function Details({ job: { p, tasks }, updates, folders = [], locale, today, contact }: Omit<Shared, "tasks"> & { job: Job }) {
  const a = say(locale), over = isDone(p), left = !over && p.due_on ? daysBetween(today, p.due_on) : -1, about = aboutOf(p, locale), own = folders.filter((f) => f.project_id === p.id);
  const facts = ([
    [p.starts_on && p.starts_on > today ? a("Starts", "Başlangıç") : a("Started", "Başlangıç"), p.starts_on && fDate(locale, p.starts_on)],
    [a("Time left", "Kalan süre"), left >= 0 && (left === 0 ? a("Today", "Bugün") : a(left === 1 ? "1 day" : `${left} days`, `${left} gün`))],
  ] as [string, ReactNode][]).filter(([, v]) => v), some = about || facts.length > 0 || updates.length > 0, day = over ? p.delivered_on : p.due_on;
  return (
    <div className="job">
      {(some || day) && <div className={`job-top ${some ? "" : "job-day"}`}>
        {about && <p className="max-w-[68ch]">{about}</p>}
        {(facts.length > 0 || day) && <dl className={facts.length ? undefined : "job-day"}>{day && <div className="job-day"><dt>{over ? a("Delivered", "Teslim") : a("Planned delivery", "Planlanan teslim")}</dt><dd>{fDate(locale, day)}</dd></div>}{facts.map(([name, v]) => <div key={name}><dt>{name}</dt><dd>{v}</dd></div>)}</dl>}
        {updates.length > 0 && <News list={updates} locale={locale} today={today} />}</div>}
      {tasks.length > 0 ? <Steps tasks={tasks} locale={locale} today={today} ask={over ? undefined : { email: contact, title: p.title }} /> : !over && <p className="job-none">{a("The steps of this project will appear here.", "Bu projenin adımları burada görünecek.")}</p>}
      {own.length > 0 && <p className="job-files"><span className="text-(--dim)">{a("Files of this project", "Bu projenin dosyaları")}</span>{own.some(inArchive) && <Link href="/client/archive" className="inline-flex min-h-11 items-center"><span className="ln">{a("Archive", "Arşiv")}</span></Link>}{own.some(inPapers) && <Link href="/client/documents" className="inline-flex min-h-11 items-center"><span className="ln">{a("Documents", "Belgeler")}</span></Link>}</p>}
    </div>
  );
}

/** The plan as a table whose lines open downwards. Closed, a project says what it is, where it stands, when it is due and how far it is. */
function List({ jobs, at, open, several, ...x }: Omit<Shared, "tasks"> & { jobs: Job[]; at: string; open: boolean; several: boolean }) {
  const { locale } = x, a = say(locale), parts = ([[a("In progress", "Devam eden"), jobs.filter((j) => !isDone(j.p))], [a("Completed", "Tamamlanan"), jobs.filter((j) => isDone(j.p))]] as [string, Job[]][]).filter(([, own]) => own.length);
  return (
    <div className="plan"><Folds>
      <p aria-hidden="true" className="row row-h"><span className="row-n">{a("Project", "Proje")}</span><span className="row-i"><span className="row-g">{a("Stage", "Aşama")}</span><span className="row-s">{a("Status", "Durum")}</span><span className="row-d">{a("Delivery", "Teslim")}</span></span><span className="row-p">{a("Progress", "İlerleme")}</span></p>
      {parts.map(([name, own]) => (
        <section key={name} aria-label={name}>{!open && <h2 className="part">{name} <span>{own.length}</span></h2>}
          <ul role="list">{own.map((j) => { const { p, share, stand } = j, over = isDone(p), day = over ? p.delivered_on : p.due_on; return (
            <li key={p.id} id={open ? undefined : `p-${p.id}`} data-over={over || undefined}>
              <Fold id={`${at}${p.id}`} first={open} line="row job-h" head={<>
                <span className="row-n"><span className="min-w-0"><span lang={langOf(p.title)} className="row-t">{p.title}</span>{several && <span className="block text-(--dim)">{p.client}</span>}</span></span>
                <span className="row-i">
                  <span className="row-g">{!over && <><Hidden>{a("Stage", "Aşama")}</Hidden>{lStatus(locale, p.status)}</>}</span>
                  <span className="row-s" data-s={stand}><Hidden>{a("Status", "Durum")}</Hidden><Word sign={stand}>{over ? lStatus(locale, p.status) : lStand(locale, stand)}</Word></span>
                  <span className="row-d">{day && <><Hidden>{over ? a("Delivered", "Teslim") : a("Planned delivery", "Planlanan teslim")}</Hidden>{fDate(locale, day)}</>}</span></span>
                <span className="row-p"><Meter share={share} /><span className="row-x"><Hidden>{a("Progress", "İlerleme")}</Hidden>{fPercent(locale, share)}</span></span></>}>
                <Details {...x} job={j} updates={x.updates.filter((u) => u.project_id === p.id)} /></Fold>
            </li>); })}</ul>
        </section>))}
    </Folds></div>
  );
}

/**
 * The work of the studio as in a program for tracking it: a list, a board and a line of days, over all projects. The board and the days are for what is under way.
 * `open` shows them unrolled, for the studio's look at a single one. `several` says whose they are, for people of more than one company.
 */
export function Projects({ list, tasks, open = false, several = false, head, search, ...x }: Shared & { list: PProject[]; open?: boolean; several?: boolean; head?: ReactNode; search?: ReactNode }) {
  const { locale, today } = x, a = say(locale), jobs = jobsOf(list, tasks), live = jobs.filter((j) => !isDone(j.p)), steps = live.flatMap((j) => j.tasks), at = open ? "preview/" : "project/", waits = steps.filter((t) => t.status === "waiting").length, over = jobs.length - live.length;
  const tabs: View[] = [
    { key: "list", name: a("List", "Liste"), icon: <ViewList size={14} />, body: <List {...x} jobs={jobs} at={at} open={open} several={several} /> },
    ...(steps.length ? [{ key: "board", name: a("Board", "Pano"), icon: <ViewBoard size={14} />, body: <Board jobs={live} locale={locale} today={today} /> }] : []),
    ...(steps.length && [...steps, ...live.map((j) => j.p)].some((t) => t.starts_on || t.due_on) ? [{ key: "timeline", name: a("Timeline", "Zaman çizelgesi"), icon: <ViewTimeline size={14} />, body: <Timeline jobs={live} locale={locale} today={today} at={at} first={open} /> }] : []),
  ];
  return (
    <>
      {!open && <div className="page-h">{head}<ul className="sums">{([["doing", live.length, a("in progress", "devam ediyor")], ["waiting", waits, a("waiting for you", "sizi bekliyor")], ["done", over, a("completed", "tamamlandı")]] as const).filter(([, n]) => n).map(([s, n, name]) => <li key={s} data-s={s}><Mark sign={s} /><b>{n}</b> {name}</li>)}</ul></div>}
      <Views id={open ? `preview/${list[0]?.id}` : "projects"} label={a("Views of the plan", "Planın görünümleri")} tabs={tabs}>{search}</Views>
    </>
  );
}

/** What is under way, for the first page: one field per project, and a click leads to it in the list. */
export function Tiles({ list, tasks, several = false, locale, today }: Pick<Shared, "tasks" | "locale" | "today"> & { list: PProject[]; several?: boolean }) {
  const a = say(locale);
  return (
    <ul role="list" className="tiles">{jobsOf(list, tasks).map(({ p, tasks: own, share }) => {
      const waits = own.filter((t) => t.status === "waiting"), t = waits[0] ?? own.find((x) => x.status === "doing") ?? upNext(own), sign = t && (t.status === "todo" ? "next" : t.status), { text, lang } = t ? taskText(t, locale) : { text: "", lang: locale };
      return (
        <li key={p.id}><JobLink id={p.id} className="tile">
          <span className="tile-h"><span className="text-(--dim)">{lStatus(locale, p.status)}</span><span className="tile-x">{fPercent(locale, share)}</span></span>
          <span className="tile-n"><span lang={langOf(p.title)}>{p.title}</span>{several && <span className="tile-c">{p.client}</span>}</span>
          <Meter share={share} />
          <span className="tile-f">{t && sign ? <span className="tile-t"><Mark sign={sign} /><span className="min-w-0"><span className="text-(--dim)">{sign === "waiting" ? a("Waiting for you", "Sizi bekliyor") : sign === "doing" ? a("In progress", "Devam ediyor") : a("Next", "Sıradaki")}: </span><span lang={lang === locale ? undefined : lang}>{text}</span>{waits.length > 1 && <span className="text-(--dim)"> +{waits.length - 1}</span>}</span></span> : <span />}{p.due_on && <span className="tile-d"><Hidden>{a("Planned delivery", "Planlanan teslim")}</Hidden>{fDay(locale, p.due_on, today)}</span>}</span>
        </JobLink></li>); })}</ul>
  );
}
