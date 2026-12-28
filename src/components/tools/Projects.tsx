import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { Locale } from "@/content/types";
import { Chevron } from "@/components/ui/icons";
import { fDate, fDay, fPercent, langOf, lStatus, say } from "@/lib/say";
import { daysBetween, progress, shareOf, type Task, type Update } from "@/lib/tasks";
import { aboutOf, inArchive, inPapers, isDone, type PProject } from "@/server/repos/portal";
import { Fold, Folds } from "./Fold";
import { Board, List, Timeline } from "./Plan";
import { Views } from "./Views";

type Shared = { tasks: Task[]; updates: Update[]; folders?: { project_id: string | null; category: string }[]; locale: Locale; today: string; contact: string };
/** With fewer steps than this, one look at the list says it all. */
const VIEWS = 4;

/** What is new: the latest words of the studio, and the earlier ones on request. */
function News({ list, locale, today }: { list: Update[]; locale: Locale; today: string }) {
  const a = say(locale), [first, ...rest] = list, one = (u: Update) => { const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(u.created_at); return <><p className="tabular-nums text-(--dim)"><time dateTime={u.created_at.toISOString()}>{fDay(locale, day, today)}</time></p><p lang={u.lang === locale ? undefined : u.lang} className="max-w-[68ch] whitespace-pre-line break-words">{u.body}</p></>; };
  return (
    <section aria-label={a("Updates", "Güncellemeler")} className="job-news">{one(first)}
      {rest.length > 0 && <details><summary><Chevron />{a(`Earlier updates (${rest.length})`, `Önceki güncellemeler (${rest.length})`)}</summary><ol className="grid gap-y-3 pb-1">{rest.map((u) => <li key={u.id} className="job-news">{one(u)}</li>)}</ol></details>}</section>
  );
}

/** Everything about one project, in the small type of the archive: its days, what is new, and its steps. */
function Details({ p, tasks, updates, folders = [], locale, today, contact }: Shared & { p: PProject }) {
  const a = say(locale), over = isDone(p), left = !over && p.due_on ? daysBetween(today, p.due_on) : -1, about = aboutOf(p, locale), own = folders.filter((f) => f.project_id === p.id), has = tasks.some((t) => t.starts_on || t.due_on);
  const facts = ([
    [a("Stage", "Aşama"), !tasks.length && lStatus(locale, p.status)],
    [p.starts_on && p.starts_on > today ? a("Starts", "Başlangıç") : a("Started", "Başlangıç"), p.starts_on && fDate(locale, p.starts_on)],
    over ? [a("Delivered", "Teslim"), p.delivered_on && fDate(locale, p.delivered_on)] : [a("Planned delivery", "Planlanan teslim"), p.due_on && fDate(locale, p.due_on)],
    [a("Time left", "Kalan süre"), left >= 0 && (left === 0 ? a("Today", "Bugün") : a(left === 1 ? "1 day" : `${left} days`, `${left} gün`))],
  ] as [string, ReactNode][]).filter(([, v]) => v);
  const list = <List tasks={tasks} locale={locale} today={today} ask={over ? undefined : { email: contact, title: p.title }} />;
  return (
    <div className="job">
      {about && <p className="max-w-[68ch]">{about}</p>}
      {facts.length > 0 && <dl className="flex flex-wrap gap-x-8 gap-y-1">{facts.map(([name, v]) => <div key={name} className="flex gap-x-2"><dt className="text-(--dim)">{name}</dt><dd>{v}</dd></div>)}</dl>}
      {updates.length > 0 && <News list={updates} locale={locale} today={today} />}
      {tasks.length >= VIEWS && !over
        ? <Views id={p.id} label={a(`Views of the plan: ${p.title}`, `Planın görünümleri: ${p.title}`)} tabs={[{ key: "list", name: a("List", "Liste"), body: list }, { key: "board", name: a("Board", "Pano"), body: <Board tasks={tasks} locale={locale} today={today} /> }, ...(has ? [{ key: "timeline", name: a("Timeline", "Zaman çizelgesi"), body: <Timeline p={p} tasks={tasks} locale={locale} today={today} /> }] : [])]} />
        : tasks.length > 0 ? <div className={about || facts.length || updates.length ? "border-t border-(--line)" : "-mt-[1.05rem]"}>{list}</div> : !over && <p className="text-(--dim)">{a("The steps of this project will appear here.", "Bu projenin adımları burada görünecek.")}</p>}
      {own.length > 0 && <p className="flex flex-wrap items-center gap-x-5"><span className="text-(--dim)">{a("Files of this project", "Bu projenin dosyaları")}</span>{own.some(inArchive) && <Link href="/client/archive" className="inline-flex min-h-11 items-center"><span className="ln">{a("Archive", "Arşiv")}</span></Link>}{own.some(inPapers) && <Link href="/client/documents" className="inline-flex min-h-11 items-center"><span className="ln">{a("Documents", "Belgeler")}</span></Link>}</p>}
    </div>
  );
}

/**
 * Projects as lines that open downwards, like the folders of the archive. Closed, a project is its name and how far it is.
 * `open` shows them unrolled, for the studio's look at a single one. `several` says whose they are, for people of more than one company.
 */
export function ProjectList({ list, open = false, several = false, ...x }: Shared & { list: PProject[]; open?: boolean; several?: boolean }) {
  return (
    <Folds className="tree-l jobs"><ul role="list" style={{ "--n": 0 } as CSSProperties}>{list.map((p) => {
      const tasks = x.tasks.filter((t) => t.project_id === p.id), share = shareOf(p.status, progress(tasks));
      return <li key={p.id} data-over={isDone(p) || undefined} style={{ "--p": share } as CSSProperties}><Fold id={`${open ? "preview/" : "project/"}${p.id}`} first={open} head={<span className="dir-t"><span lang={langOf(p.title)} className="dir-n">{p.title}</span>{several && <span className="dir-f">{p.client}</span>}<span className="dir-p">{fPercent(x.locale, share)}</span></span>}><Details {...x} p={p} tasks={tasks} updates={x.updates.filter((u) => u.project_id === p.id)} /></Fold></li>; })}</ul></Folds>
  );
}
