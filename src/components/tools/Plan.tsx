import type { CSSProperties, ReactNode } from "react";
import { MailLink } from "@/components/site/MailLink";
import type { Locale } from "@/content/types";
import { Arrow, Check } from "@/components/ui/icons";
import { fMonth, fSpan, lState, say } from "@/lib/say";
import { hostOf, noteText, piecesOf, STATES, taskText, timeline, upNext, type State, type Task } from "@/lib/tasks";

/** The plan of a project in three forms, to be read and not touched: the studio writes it in the admin panel. */
type P = { tasks: Task[]; locale: Locale; today: string };
/** "next" is the first open step of a plan in which nothing has been started. */
type Sign = State | "next";
const signs = (list: Task[]) => { const next = upNext(list); return (t: Task): Sign => (t === next ? "next" : t.status); };
const lSign = (l: Locale, k: Sign) => (k === "next" ? say(l)("Next", "Sıradaki") : lState(l, k));

/** A square like the dot of the logo. Empty: to do. With a dot in it: at work, or next. Orange all over: the client is next. Ticked: done. */
const Mark = ({ sign, className = "" }: { sign: Sign; className?: string }) => (
  <span aria-hidden="true" className={`grid size-[1.05rem] shrink-0 place-items-center border ${sign === "done" ? "border-(--fg) bg-(--fg) text-(--bg)" : sign === "todo" ? "border-(--dim)" : sign === "waiting" ? "border-orange bg-orange" : "border-orange"} ${className}`}>{sign === "done" ? <Check size={11} /> : sign === "doing" || sign === "next" ? <i className="size-[0.4rem] bg-orange" /> : null}</span>
);
/** What has to be done, and of how many pieces how many are ready. */
const Title = ({ t, locale }: { t: Task; locale: Locale }) => { const { text, lang } = taskText(t, locale); return <><span lang={lang === locale ? undefined : lang} className="break-words">{text}</span>{t.total && <span className="ml-2.5 whitespace-nowrap font-normal tabular-nums text-(--dim)">{piecesOf(t)}</span>}</>; };
const Hidden = ({ children }: { children: ReactNode }) => <span className="sr-only">{children}: </span>;

/** One line per step: what, where it stands, who, when. Where the client is next, `ask` says who answers and under which name. */
export function List({ tasks, locale, today, ask }: P & { ask?: { email: string; title: string } }) {
  const a = say(locale), sign = signs(tasks), who = tasks.some((t) => t.owner), when = tasks.some((t) => t.starts_on || t.due_on);
  return (
    <ul className="steps" style={{ "--cols": ["8.5rem", who && "minmax(0, 11rem)", when && "10.5rem"].filter(Boolean).join(" ") } as CSSProperties}>{tasks.map((t) => {
      const s = sign(t), quiet = s === "done" || s === "todo", span = fSpan(locale, t.starts_on, t.due_on, today), note = noteText(t, locale), asked = ask && t.status === "waiting", dim = quiet ? "text-(--dim)" : "";
      return (
        <li key={t.id} className="step">
          <Mark sign={s} className="mt-[0.28rem]" />
          <p className={`step-n ${s === "done" ? "text-(--dim)" : "font-medium"}`}><Title t={t} locale={locale} /></p>
          <div className="step-f">
            <p className={`${dim} ${who || when ? "" : "lg:text-right"}`}><Hidden>{a("Status", "Durum")}</Hidden>{lSign(locale, s)}</p>
            {who && <p className={`min-w-0 break-words text-(--dim) ${t.owner ? "" : "max-lg:hidden"}`}>{t.owner && <><Hidden>{a("Responsible", "Sorumlu")}</Hidden>{t.owner}</>}</p>}
            {span && <p className={`whitespace-nowrap tabular-nums lg:text-right ${dim}`}><Hidden>{a("Dates", "Tarih")}</Hidden>{span}</p>}
          </div>
          {(note || t.link || asked) && <div className="step-t">
            {note && <p lang={note.lang === locale ? undefined : note.lang} className="max-w-[64ch] whitespace-pre-line break-words">{note.text}</p>}
            {(t.link || asked) && <p className="flex flex-wrap gap-x-6">{t.link && <a href={t.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 flex-wrap items-center gap-x-2 text-(--fg)"><span className="ln">{a("Open the link", "Bağlantıyı aç")}</span><Arrow size={11} /><span className="text-(--dim)">{hostOf(t.link)}</span></a>}{asked && <MailLink email={ask.email} subject={`${ask.title}: ${taskText(t, locale).text}`} className="inline-flex min-h-11 items-center text-(--fg)"><span className="ln">{a("Reply by email", "E-postayla yanıtlayın")}</span></MailLink>}</p>}</div>}
        </li>); })}</ul>
  );
}

/** One column per state, one card per step. */
export function Board({ tasks, locale, today }: P) {
  const a = say(locale), sign = signs(tasks);
  return (
    <div className="grid gap-x-4 gap-y-7 pt-5 sm:grid-cols-2 xl:grid-cols-4">
      {STATES.map((k) => { const own = tasks.filter((t) => t.status === k); return (
        <section key={k} aria-label={lState(locale, k)}>
          <h3 className="flex items-center gap-x-2.5 border-b border-(--line) pb-2 font-medium"><Mark sign={k} />{lState(locale, k)}<span className="ml-auto font-normal tabular-nums text-(--dim)"><Hidden>{a("Steps", "İş sayısı")}</Hidden>{own.length}</span></h3>
          <ul className="grid gap-2 pt-2">{own.map((t) => { const span = fSpan(locale, t.starts_on, t.due_on, today); return (
            <li key={t.id} className={`border px-3.5 py-3 ${k === "waiting" ? "border-orange" : "border-(--line)"}`}>
              <p className={k === "done" ? "text-(--dim)" : "font-medium"}><Title t={t} locale={locale} /></p>
              {sign(t) === "next" && <p className="small text-(--dim)">{lSign(locale, "next")}</p>}
              {(t.owner || span) && <p className="small flex flex-wrap justify-between gap-x-4 text-(--dim)"><span className="min-w-0 break-words">{t.owner}</span><span className="whitespace-nowrap tabular-nums">{span}</span></p>}
            </li>); })}</ul>
        </section>); })}
    </div>
  );
}

/** Every step as a bar on a line of days. A step with a single day is a square, like the dot of the logo. */
export function Timeline({ p, tasks, locale, today }: P & { p: { starts_on: string | null; due_on: string | null; delivered_on: string | null } }) {
  const a = say(locale), sign = signs(tasks), line = timeline(p, tasks, today, (d) => fMonth(locale, d)); if (!line) return null;
  const without = tasks.filter((t) => !line.bar(t)), rows = tasks.flatMap((t) => { const bar = line.bar(t); return bar ? [{ t, bar, s: sign(t) }] : []; });
  return (
    <div className="gantt">
      <div aria-hidden="true" className="gantt-top">{line.months.map((m) => <span key={`m${m.at}`} style={{ left: `min(${m.at}%, 100% - ${m.year && line.weeks.length ? 4.2 : 2}rem)` }}>{m.label}{m.year && <> <span className={line.weeks.length ? "" : "gantt-w"}>{m.year}</span></>}</span>)}{line.weeks.map((w) => <span key={`w${w.at}`} style={{ left: `min(${w.at}%, 100% - 1.1rem)` }} className="gantt-w">{w.label}</span>)}</div>
      <div className="relative">
        <div aria-hidden="true" className="gantt-lines">{line.months.map((m) => m.at > 0 && <i key={`m${m.at}`} style={{ left: `${m.at}%` }} />)}{line.today !== null && <i data-now="" data-end={line.today > 75 || undefined} style={{ left: `${line.today}%` }}><b>{a("Today", "Bugün")}</b></i>}</div>
        <ul>{rows.map(({ t, bar, s }) => { const span = fSpan(locale, t.starts_on, t.due_on, today); return (
          <li key={t.id} className="gantt-row">
            <p className="gantt-n"><span className={s === "done" ? "text-(--dim)" : "font-medium"}><Title t={t} locale={locale} /></span><span className="whitespace-nowrap tabular-nums text-(--dim)">{span}</span><span className="sr-only">, {lSign(locale, s)}</span></p>
            <div aria-hidden="true" className="gantt-t"><i data-s={s} data-point={bar.point || undefined} title={`${taskText(t, locale).text}, ${span}, ${lSign(locale, s)}`} style={{ left: `${bar.left}%`, width: bar.point ? undefined : `${bar.width}%` }} /></div>
          </li>); })}</ul>
      </div>
      <ul aria-hidden="true" className="gantt-key">{(["done", "doing", "next", "waiting", "todo"] as Sign[]).filter((s) => rows.some((r) => r.s === s)).map((s) => <li key={s}><i data-s={s} />{lSign(locale, s)}</li>)}</ul>
      {without.length > 0 && <p className="mt-4 max-w-[80ch] text-(--dim)">{a("Without a date yet", "Henüz tarihi olmayanlar")}: {without.map((t, i) => <span key={t.id}>{i > 0 && ", "}<Title t={t} locale={locale} /></span>)}</p>}
    </div>
  );
}
