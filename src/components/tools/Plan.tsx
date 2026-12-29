import type { CSSProperties, ReactNode } from "react";
import { MailLink } from "@/components/site/MailLink";
import type { Locale } from "@/content/types";
import { Arrow, Check, Chevron, Person } from "@/components/ui/icons";
import { fMonth, fPercent, fSpan, langOf, lPhase, lState, say } from "@/lib/say";
import { hostOf, noteText, piecesOf, spanOf, STATES, taskText, timeline, upNext, type Bar, type State, type Task } from "@/lib/tasks";
import type { PProject } from "@/server/repos/portal";
import { Fold, Folds } from "./Fold";

/** The plan in three forms, to be read and not touched: the studio writes it in the admin panel. */
export type Job = { p: PProject; tasks: Task[]; share: number; stand: State };
type P = { jobs: Job[]; locale: Locale; today: string };
/** "next" is the first open step of a plan in which nothing has been started. */
export type Sign = State | "next";
const signs = (list: Task[]) => { const next = upNext(list); return (t: Task): Sign => (t === next ? "next" : t.status); };
const lSign = (l: Locale, k: Sign) => (k === "next" ? say(l)("Next", "Sıradaki") : lState(l, k));

export const Hidden = ({ children }: { children: ReactNode }) => <span className="sr-only">{children}: </span>;
/** A square like the dot of the logo. Empty: to do. A dot in it: next. Filling up: at work, as far as its pieces are ready. Orange: the client is next. Ticked: done. */
export const Mark = ({ sign, part }: { sign: Sign; part?: number }) => <span aria-hidden="true" className="mark" data-s={sign} style={part === undefined ? undefined : ({ "--f": part } as CSSProperties)}>{sign === "done" && <Check size={10} />}</span>;
/** How far something is: a line that fills up, and at its head the dot of the logo. */
export const Meter = ({ share }: { share: number }) => <span aria-hidden="true" className="meter" data-over={share === 1 || undefined} style={{ "--p": share } as CSSProperties}><i /></span>;
/** Where something stands, in words. Only what waits for the client is set off: it is the one thing on the page that asks for something. */
export const Word = ({ sign, children }: { sign: Sign; children: ReactNode }) => <span className={sign === "waiting" ? "tag" : sign === "done" || sign === "todo" ? "text-(--dim)" : undefined}>{children}</span>;
const partOf = (t: Task) => (t.total ? t.ready / t.total : undefined);
const Title = ({ t, locale }: { t: Task; locale: Locale }) => { const { text, lang } = taskText(t, locale); return <span lang={lang === locale ? undefined : lang} className="break-words">{text}</span>; };

/** One line per step, in the columns of the projects: what, in which stage, where it stands, when, and how many of its pieces are ready. Where the client is next, `ask` says who answers and under which name. */
export function Steps({ tasks, locale, today, ask }: { tasks: Task[]; locale: Locale; today: string; ask?: { email: string; title: string } }) {
  const a = say(locale), sign = signs(tasks), staged = new Set(tasks.map((t) => t.phase)).size > 1;
  return (
    <ul className="steps">{tasks.map((t, i) => {
      const s = sign(t), span = fSpan(locale, t.starts_on, t.due_on, today), note = noteText(t, locale), asked = ask && t.status === "waiting";
      return (
        <li key={t.id} className="row step" data-s={s}>
          {staged && t.phase !== tasks[i - 1]?.phase && <p className="row-g"><Hidden>{a("Stage", "Aşama")}</Hidden>{lPhase(locale, t.phase)}</p>}
          <p className="row-n"><Mark sign={s} part={partOf(t)} /><span className="row-t"><Title t={t} locale={locale} /></span></p>
          <div className="row-i"><p className="row-s"><Hidden>{a("Status", "Durum")}</Hidden><Word sign={s}>{lSign(locale, s)}</Word></p>{span && <p className="row-d"><Hidden>{a("Dates", "Tarih")}</Hidden>{span}</p>}</div>
          {t.total && <p className="row-p"><Meter share={t.status === "done" ? 1 : t.ready / t.total} /><span className="row-x"><Hidden>{a("Ready", "Hazır olan")}</Hidden>{piecesOf(t)}</span></p>}
          {(t.owner || note || t.link || asked) && <div className="row-m">
            {t.owner && <p className="flex items-center gap-1.5"><Person size={12} className="shrink-0" /><Hidden>{a("Responsible", "Sorumlu")}</Hidden><span className="min-w-0 break-words">{t.owner}</span></p>}
            {note && <p lang={note.lang === locale ? undefined : note.lang} className="max-w-[68ch] whitespace-pre-line break-words">{note.text}</p>}
            {(t.link || asked) && <p className="flex flex-wrap gap-x-6 text-(--fg)">{t.link && <a href={t.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 flex-wrap items-center gap-x-2"><span className="ln">{a("Open the link", "Bağlantıyı aç")}</span><Arrow size={11} /><span className="text-(--dim)">{hostOf(t.link)}</span></a>}{asked && <MailLink email={ask.email} subject={`${ask.title}: ${taskText(t, locale).text}`} className="inline-flex min-h-11 items-center"><span className="ln">{a("Reply by email", "E-postayla yanıtlayın")}</span></MailLink>}</p>}</div>}
        </li>); })}</ul>
  );
}

/** From this many cards on, a column shows the first ones and the rest on request. */
const LONG = 14, FIRST = 10;
/** One column per state, one card per step, over all projects at once. What comes first stands on top, and in the last column what was finished last. */
export function Board({ jobs, locale, today }: P) {
  const a = say(locale), day = (t: Task) => t.due_on ?? t.starts_on ?? "9999", all = jobs.flatMap((j) => { const sign = signs(j.tasks); return j.tasks.map((t) => ({ t, j, s: sign(t) })); });
  const card = ({ t, j, s }: (typeof all)[number]) => { const span = fSpan(locale, t.starts_on, t.due_on, today); return (
    <li key={t.id} className="card" data-s={s}>
      {jobs.length > 1 && <p lang={langOf(j.p.title)} className="card-p">{j.p.title}</p>}
      <p className="card-n"><Title t={t} locale={locale} /></p>
      {t.owner && <p className="flex items-center gap-1.5 text-(--dim)"><Person size={12} className="shrink-0" /><Hidden>{a("Responsible", "Sorumlu")}</Hidden><span className="min-w-0 break-words">{t.owner}</span></p>}
      {(span || t.total || s === "next") && <p className="card-f"><span>{[s === "next" && lSign(locale, s), span].filter(Boolean).join(", ")}</span>{t.total && <span><Hidden>{a("Ready", "Hazır olan")}</Hidden>{piecesOf(t)}</span>}</p>}
      {t.total && <Meter share={t.status === "done" ? 1 : t.ready / t.total} />}
    </li>); };
  return (
    <div className="board"><div className="lanes">
      {STATES.map((k) => {
        const own = all.filter((x) => x.t.status === k).sort((x, y) => (k === "done" ? (day(y.t) === "9999" ? "" : day(y.t)).localeCompare(day(x.t) === "9999" ? "" : day(x.t)) : day(x.t).localeCompare(day(y.t)))), cut = own.length > LONG ? FIRST : own.length;
        return (
          <section key={k} aria-label={lState(locale, k)} className="lane" data-s={k} data-none={!own.length || undefined}>
            <h2 className="lane-h"><Mark sign={k} />{lState(locale, k)}<span className="ml-auto font-normal tabular-nums text-(--dim)"><Hidden>{a("Steps", "İş sayısı")}</Hidden>{own.length}</span></h2>
            {own.length > 0 && <ul>{own.slice(0, cut).map(card)}</ul>}
            {own.length > cut && <details className="more"><summary><Chevron />{a(`${own.length - cut} more`, `${own.length - cut} iş daha`)}</summary><ul>{own.slice(cut).map(card)}</ul></details>}
          </section>); })}
    </div></div>
  );
}

/** Every project as a bar on one line of days, and opened its steps below it. What has a single day is a square, like the dot of the logo. `at` is what the open ones are remembered under. */
export function Timeline({ jobs, locale, today, at, first = false }: P & { at: string; first?: boolean }) {
  const a = say(locale), all = jobs.map((j) => ({ ...j, span: spanOf([j.p, ...j.tasks]) })), dated = all.filter((j) => j.span.starts_on), without = all.filter((j) => !j.span.starts_on);
  const line = timeline([...dated.map((j) => j.span), { starts_on: today, due_on: today }], today, (d) => fMonth(locale, d)); if (!line || !dated.length) return null;
  const place = (b: Bar, p?: number) => ({ left: `${b.left}%`, width: b.point ? undefined : `${b.width}%`, ...(p === undefined ? {} : { "--p": p }) }) as CSSProperties, used = new Set<Sign>();
  const rows = dated.map(({ p, tasks, share, span }) => { const sign = signs(tasks), bar = line.bar(span)!; return (
    <li key={p.id}>
      <Fold id={`${at}${p.id}`} first={first} line="g-row" head={<><span className="g-n"><span lang={langOf(p.title)} className="min-w-0 break-words font-medium">{p.title}</span><span className="tabular-nums text-(--dim)">{fPercent(locale, share)}</span><span className="sr-only">, {fSpan(locale, span.starts_on, span.due_on, today)}</span></span><span aria-hidden="true" className="g-t"><i className="g-p" data-point={bar.point || undefined} title={`${p.title}, ${fSpan(locale, span.starts_on, span.due_on, today)}`} style={place(bar, share)} /></span></>}>
        <ul>{tasks.map((t) => { const s = sign(t), b = line.bar(t), days = fSpan(locale, t.starts_on, t.due_on, today); if (b) used.add(s); return (
          <li key={t.id} className="g-row g-s" data-s={s}>
            <p className="g-n"><span className="min-w-0"><Title t={t} locale={locale} /></span><span className="tabular-nums text-(--dim)">{days || a("No date yet", "Tarihi yok")}</span><span className="sr-only">, {lSign(locale, s)}</span></p>
            <div aria-hidden="true" className="g-t">{b && <i data-s={s} data-point={b.point || undefined} title={`${taskText(t, locale).text}, ${days}, ${lSign(locale, s)}`} style={place(b)} />}</div>
          </li>); })}</ul>
      </Fold>
    </li>); });
  return (
    <div className="gantt">
      <div aria-hidden="true" className="g-top"><div>{line.months.map((m) => <span key={`m${m.at}`} style={{ left: `${m.at}%` }} data-end={m.at > 94 || undefined}>{m.label}{m.year && <> {m.year}</>}</span>)}{line.weeks.map((w) => { const far = Math.abs(w.at - (line.today ?? 99)); return far > 5 && <span key={`w${w.at}`} style={{ left: `${w.at}%` }} data-end={w.at > 97 || undefined} data-near={far < 12 || undefined} className="g-w">{w.label}</span>; })}{line.today !== null && <b style={{ left: `${line.today}%` }} data-end={line.today > 88 || undefined} data-start={line.today < 6 || undefined}>{a("Today", "Bugün")}</b>}</div></div>
      <div className="relative">
        <div aria-hidden="true" className="g-lines">{line.months.map((m) => m.at > 0 && <i key={`m${m.at}`} style={{ left: `${m.at}%` }} />)}{line.today !== null && <i data-now="" style={{ left: `${line.today}%` }} />}</div>
        <Folds><ul role="list">{rows}</ul></Folds>
      </div>
      <div className="g-foot">
        <ul aria-hidden="true">{(["done", "doing", "next", "waiting", "todo"] as Sign[]).filter((s) => used.has(s)).map((s) => <li key={s}><i data-s={s} />{lSign(locale, s)}</li>)}</ul>
        {without.length > 0 && <p>{a("Without a date yet", "Henüz tarihi olmayanlar")}: {without.map(({ p }, i) => <span key={p.id} lang={langOf(p.title)}>{i > 0 && ", "}{p.title}</span>)}</p>}
      </div>
    </div>
  );
}
