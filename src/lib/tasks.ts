import type { Locale } from "@/content/types";

/** The stages of a project, in this order. Every step of its plan belongs to one of them. */
export const PHASES = ["pre_production", "in_production", "post_production", "delivery"] as const;
/** Where a step stands. "waiting" means that the client is next: with an approval, a file or an answer. */
export const STATES = ["todo", "doing", "waiting", "done"] as const;
export type Phase = (typeof PHASES)[number];
export type State = (typeof STATES)[number];
export type TaskText = { title_en: string | null; title_tr: string | null };
export type TaskNote = { note_en: string | null; note_tr: string | null };
/** A step can be made of pieces, such as fifteen designs of which eight are ready. */
export type Pieces = { total: number | null; ready: number };
export type Task = TaskText & TaskNote & { id: string; project_id: string; phase: Phase; status: State; starts_on: string | null; due_on: string | null; owner: string | null; link: string | null } & Pieces;
export type Update = { id: string; project_id: string; lang: Locale; body: string; created_at: Date };

/** A step is often written in one language only. Whoever reads the other one gets that text, marked for screen readers. */
type Words = { text: string; lang: Locale };
const words = (en: string | null, tr: string | null, locale: Locale): Words | null => {
  const own = locale === "tr" ? tr : en;
  return own ? { text: own, lang: locale } : en ? { text: en, lang: "en" } : tr ? { text: tr, lang: "tr" } : null;
};
export const taskText = (t: TaskText, locale: Locale): Words => words(t.title_en, t.title_tr, locale) ?? { text: "", lang: locale };
export const noteText = (t: TaskNote, locale: Locale) => words(t.note_en, t.note_tr, locale);

/** One step per line, so a list from a mail or a message can be pasted in one go. Bullets go, and so do the numbers of a list that counts from one. The number in "2. kurgu" says something, so it stays. */
export const stepLines = (text: string): string[] => {
  const all = text.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").replace(/^ ?[-–•*☐☑✓] ?/, "").trim()).filter(Boolean), bare = all.map((l) => l.replace(/^\d{1,2}[.)] /, ""));
  const counted = all.length > 1 && all.every((l, i) => Number(/^(\d{1,2})[.)] /.exec(l)?.[1]) === i + 1) && new Set(bare).size === all.length;
  return (counted ? bare : all).map((l) => l.slice(0, 200).trim()).slice(0, 60);
};
/** Where a link of the studio leads, said before anybody follows it. */
export const hostOf = (link: string) => { try { return new URL(link).hostname.replace(/^www\./, ""); } catch { return ""; } };

/** Every step counts the same. One made of pieces counts by those that are ready, and once it is done all of them are. */
const partOf = (t: { status: State } & Pieces) => (t.status === "done" ? 1 : t.total ? t.ready / t.total : 0);
export const piecesOf = (t: { status: State } & Pieces) => (t.total ? `${t.status === "done" ? t.total : t.ready}/${t.total}` : "");
/** In whole percent, and complete only when nothing is left. */
export const rounded = (share: number, over: boolean) => (over ? 1 : Math.min(0.99, Math.round(share * 100) / 100));
export const progress = (list: ({ status: State } & Pieces)[]) => {
  const all = list.length, done = list.filter((t) => t.status === "done").length;
  return { done, all, share: all ? rounded(list.reduce((n, t) => n + partOf(t), 0) / all, done === all) : 0 };
};
/** How many stages a project has behind it, and the one it is in. Before it starts and after it is over it is in none. */
export const stageOf = (status: string): { past: number; now: Phase | null } => {
  const i = PHASES.indexOf(status as Phase);
  return i >= 0 ? { past: i, now: PHASES[i] } : { past: status === "completed" || status === "archived" ? PHASES.length : 0, now: null };
};
/** How far a project is, as the client reads it: by its steps, and while there are none by the stages behind it. Whatever is over is complete. */
export const shareOf = (status: string, own: { all: number; share: number }) => { const { past } = stageOf(status); return past === PHASES.length ? 1 : own.all ? own.share : past / PHASES.length; };
/** Where a whole project stands, in the words of its steps: over, waiting for the client, at work, or not begun. */
export const standOf = (status: string, list: { status: State }[]): State => { const { past, now } = stageOf(status); return past === PHASES.length ? "done" : list.some((t) => t.status === "waiting") ? "waiting" : now || list.some((t) => t.status !== "todo") ? "doing" : "todo"; };
/** What the studio is at. Where it has only ticked what is done, the first open step comes next. */
export const underWay = (list: Task[]) => list.filter((t) => t.status === "doing" || t.status === "waiting");
export const upNext = (list: Task[]) => (underWay(list).length ? undefined : list.find((t) => t.status === "todo"));
export const isLate = (t: Pick<Task, "status" | "due_on">, today: string) => t.status !== "done" && t.due_on !== null && t.due_on < today;
/** Where a project belongs next: into the first later stage with open steps, once its own stage has none left. With nothing open at all it is finished. */
export const moveOn = (status: string, list: Task[]): Phase | "completed" | null => {
  const { past, now } = stageOf(status), open = (k: Phase) => list.some((t) => t.phase === k && t.status !== "done");
  if (!list.length || past === PHASES.length) return null;
  if (list.every((t) => t.status === "done")) return "completed";
  return now && !open(now) ? (PHASES.slice(past + 1).find(open) ?? null) : null;
};

/** The way a film usually goes through the studio, and how much of the time each step takes. One click puts these into an empty plan, then they are edited like any other. */
export const STEPS: { en: string; tr: string; phase: Phase; share: number }[] = [
  { en: "Brief and schedule", tr: "Brief ve takvim", phase: "pre_production", share: 1 }, { en: "Concept", tr: "Konsept", phase: "pre_production", share: 2 },
  { en: "Script and storyboard", tr: "Senaryo ve storyboard", phase: "pre_production", share: 2 }, { en: "Casting, locations and crew", tr: "Oyuncu, mekân ve ekip hazırlığı", phase: "pre_production", share: 2 },
  { en: "Filming", tr: "Çekim", phase: "in_production", share: 2 },
  { en: "First cut", tr: "İlk kurgu", phase: "post_production", share: 3 }, { en: "Color, sound and finishing", tr: "Renk, ses ve son rötuş", phase: "post_production", share: 3 },
  { en: "Final approval", tr: "Son onay", phase: "delivery", share: 1 }, { en: "Delivery", tr: "Teslim", phase: "delivery", share: 0 },
];

const DAY = 864e5, plus = (d: string, n: number) => new Date(Date.parse(d) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
/** Lays steps one after the other between two days, each as long as its share. A step without a share is a day by itself: the last one. */
export function spread(from: string, to: string, shares: number[]): { starts_on: string; due_on: string }[] {
  const last = Math.max(0, daysBetween(from, to)), sum = shares.reduce((x, y) => x + y, 0) || 1; let before = 0;
  return shares.map((n) => {
    const a = Math.min(last, Math.round((before / sum) * last)); before += n;
    return { starts_on: plus(from, a), due_on: plus(from, n ? Math.max(a, Math.min(last, Math.round((before / sum) * last)) - 1) : a) };
  });
}

/** From one day to another. A step can have only one of them, or none yet. */
export type Span = { starts_on: string | null; due_on: string | null };
export type Bar = { left: number; width: number; point: boolean };
export type Tick = { at: number; label: string; year?: string };
/** From the first day of anything to the last one: a project reaches as far as its steps do, also where they lie outside its own days. */
export function spanOf(list: Span[]): Span { const days = list.flatMap((x) => [x.starts_on, x.due_on]).filter((d) => d !== null).sort(); return { starts_on: days[0] ?? null, due_on: days.at(-1) ?? null }; }
/** Where everything stands on a line of days that is as wide as the page, in percent. Null when nothing has a day yet. */
export function timeline(list: Span[], today: string, month: (day: string) => string) {
  const { starts_on: from, due_on: to } = spanOf(list); if (!from || !to) return null; const n = daysBetween(from, to) + 1;
  const at = (d: string) => (daysBetween(from, d) / n) * 100, inside = (d: string) => d >= from && d <= to;
  // The first day of every month. With many of them only some are named, and the month the line begins in only when there is room for its name. The year stands where it changes, and at the beginning when it isn't this one.
  const firsts: string[] = []; for (let d = new Date(`${from.slice(0, 7)}-01`); d.toISOString().slice(0, 10) <= to; d.setUTCMonth(d.getUTCMonth() + 1)) firsts.push(d.toISOString().slice(0, 10));
  const every = Math.ceil(firsts.length / 7), named = firsts.map((_, i) => i % every === 0), second = named.indexOf(true, 1); let year = today.slice(0, 4);
  if (second > 0 && at(firsts[second]) < (from.slice(0, 4) === year ? 12 : 20)) named[0] = false;
  const months: Tick[] = firsts.map((d, i) => { const y = d.slice(0, 4), tick = { at: Math.max(0, at(d)), label: named[i] ? month(d) : "", ...(named[i] && y !== year ? { year: y } : {}) }; if (named[i]) year = y; return tick; });
  // Mondays, as long as their numbers have room.
  const step = n <= 62 ? 7 : n <= 124 ? 14 : 0, weeks: Tick[] = [];
  if (step) for (let d = plus(from, (8 - new Date(from).getUTCDay()) % 7); d <= to; d = plus(d, step)) weeks.push({ at: at(d), label: String(Number(d.slice(8))) });
  const bar = (t: Span): Bar | null => {
    const a = t.starts_on ?? t.due_on, b = t.due_on ?? t.starts_on; if (!a || !b) return null;
    return a === b ? { left: at(a) + 50 / n, width: 0, point: true } : { left: at(a), width: ((daysBetween(a, b) + 1) / n) * 100, point: false };
  };
  return { from, to, months, weeks, today: inside(today) ? at(today) + 50 / n : null, bar };
}
