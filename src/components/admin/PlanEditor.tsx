"use client";
import { unstable_rethrow } from "next/navigation";
import { useId, useLayoutEffect, useOptimistic, useRef, useState, useTransition, type PointerEvent as Press, type ReactNode } from "react";
import type { Result } from "@/components/tools/ActionForm";
import type { Locale } from "@/content/types";
import { fSpan, lPhase, lState, say } from "@/lib/say";
import { isLate, noteText, PHASES, piecesOf, progress, STATES, stepLines, taskText, type Phase, type State, type Task } from "@/lib/tasks";
import { DAYS } from "@/lib/today";
import { addTasks, orderTasks, removeTask, saveTask, setTask, startTasks } from "@/server/actions/tasks";

type Act = (prev: Result, f: FormData) => Promise<Result>;
type Change = { add: Task[] } | { set: Partial<Task> & { id: string } } | { drop: string } | { all: Task[] };
/** Stage by stage, as everywhere. Inside a stage the order is the one of the list. */
const staged = (list: Task[]) => PHASES.flatMap((k) => list.filter((t) => t.phase === k));
const change = (list: Task[], c: Change): Task[] => staged("add" in c ? [...list, ...c.add] : "set" in c ? list.map((t) => (t.id === c.set.id ? { ...t, ...c.set } : t)) : "drop" in c ? list.filter((t) => t.id !== c.drop) : c.all);
/** The plan as one line of stages and steps. To move a step is to move it on this line: it belongs to the stage that stands before it. */
const toLine = (list: Task[]) => PHASES.flatMap((k) => [k as string, ...list.filter((t) => t.phase === k).map((t) => t.id)]);
const fromLine = (list: Task[], line: string[]) => { let phase: Phase = PHASES[0]; return line.flatMap((k) => { if (PHASES.includes(k as Phase)) { phase = k as Phase; return []; } const t = list.find((x) => x.id === k); return t ? [{ ...t, phase }] : []; }); };
const same = (x: Task[], y: Task[]) => x.length === y.length && x.every((t, i) => t.id === y[i].id && t.phase === y[i].phase);
/** A step that was just typed has no number of the database yet. */
const isNew = (id: string) => id.startsWith("new-");
const EMPTY = { note_en: null, note_tr: null, owner: null, link: null, starts_on: null, total: null, ready: 0 };

/** Everything about one step. Stays open, with what was typed, until it is saved, and is only out of sight while its step is being dragged. */
function StepForm({ t, uid, locale, busy, away, refused, ends, onSave, onClose, onShift, onDelete }: { t: Task; uid: string; locale: Locale; busy: boolean; away: boolean; refused?: string; ends: [boolean, boolean]; onSave: (v: Record<string, string>) => void; onClose: () => void; onShift: (by: number) => void; onDelete: () => void }) {
  const a = say(locale), id = (k: string) => `${uid}${k}${t.id}`, own = locale, other = locale === "tr" ? "en" : "tr", there = locale === "tr" ? t.title_en : t.title_tr;
  const words = (l: Locale, first: boolean) => <><div className="col-span-full"><label className="lbl" htmlFor={id(`t${l}`)}>{l === own ? a("What has to be done", "Yapılacak iş") : a("The same in Turkish", "İngilizcesi")}</label><input id={id(`t${l}`)} name={`title_${l}`} lang={l} maxLength={200} defaultValue={t[`title_${l}`] ?? ""} autoFocus={first} className="inp" /></div><div className="col-span-full"><label className="lbl" htmlFor={id(`n${l}`)}>{l === own ? a("Description for the client, optional", "Müşteri için açıklama, isteğe bağlı") : a("Description in Turkish", "Açıklamanın İngilizcesi")}</label><textarea id={id(`n${l}`)} name={`note_${l}`} lang={l} maxLength={1000} rows={2} defaultValue={t[`note_${l}`] ?? ""} className="inp" /></div></>;
  return (
    <form hidden={away} aria-label={a("Edit the step", "İşi düzenle")} className="grid gap-x-3 gap-y-4 pb-7 pt-2 sm:grid-cols-2 sm:pl-[4.45rem] lg:grid-cols-4" onSubmit={(e) => { e.preventDefault(); onSave(Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).trim()]))); }}>
      {words(own, true)}
      <div><label className="lbl" htmlFor={id("o")}>{a("Responsible", "Sorumlu")}</label><input id={id("o")} name="owner" maxLength={80} autoComplete="off" list={`${uid}who`} defaultValue={t.owner ?? ""} className="inp" /></div>
      <div><label className="lbl" htmlFor={id("p")}>{a("Stage", "Aşama")}</label><select key={t.phase} id={id("p")} name="phase" defaultValue={t.phase} className="inp">{PHASES.map((k) => <option key={k} value={k}>{lPhase(locale, k)}</option>)}</select></div>
      <div><label className="lbl" htmlFor={id("a")}>{a("Start", "Başlangıç")}</label><input id={id("a")} name="starts_on" type="date" {...DAYS} defaultValue={t.starts_on ?? ""} className="inp" /></div>
      <div><label className="lbl" htmlFor={id("b")}>{a("End", "Bitiş")}</label><input id={id("b")} name="due_on" type="date" {...DAYS} defaultValue={t.due_on ?? ""} className="inp" /></div>
      <div><label className="lbl" htmlFor={id("c")}>{a("How many pieces, optional", "Kaç adet, isteğe bağlı")}</label><input id={id("c")} name="total" type="number" inputMode="numeric" min={2} max={999} placeholder={a("such as 15 designs", "15 tasarım gibi")} defaultValue={t.total ?? ""} className="inp" /></div>
      <div><label className="lbl" htmlFor={id("r")}>{a("Ready so far", "Şu ana kadar hazır olan")}</label><input id={id("r")} name="ready" type="number" inputMode="numeric" min={0} max={999} defaultValue={t.total ? t.ready : ""} className="inp" /></div>
      <div className="col-span-full lg:col-span-2"><label className="lbl" htmlFor={id("l")}>{a("Link, optional: a cut to watch, a file to check", "Bağlantı, isteğe bağlı: izlenecek kurgu, bakılacak dosya")}</label><input id={id("l")} name="link" inputMode="url" autoComplete="off" maxLength={500} placeholder="https://" defaultValue={t.link ?? ""} className="inp" /></div>
      <details className="col-span-full"><summary className="flex min-h-11 cursor-pointer items-center gap-x-4 border-y border-(--line)"><span className="font-medium">{other === "en" ? "İngilizcesi" : "In Turkish"}</span><span lang={other} className="min-w-0 truncate text-(--dim)">{there ?? a("Empty: the same text is shown", "Boş: aynı metin görünür")}</span></summary><div className="grid gap-4 pt-4">{words(other, false)}</div></details>
      {refused && <p role="alert" className="state col-span-full font-medium" data-s="on">{refused}</p>}
      <div className="col-span-full flex flex-wrap items-center gap-2"><button disabled={busy} className="btn btn-p">{a("Save", "Kaydet")}</button><button type="button" onClick={onClose} className="btn">{a("Cancel", "Vazgeç")}</button><span className="grow max-sm:basis-full" /><button type="button" data-go="up" disabled={ends[0]} onClick={() => onShift(-1)} className="btn">{a("Up", "Yukarı")}</button><button type="button" data-go="down" disabled={ends[1]} onClick={() => onShift(1)} className="btn">{a("Down", "Aşağı")}</button><button type="button" onClick={onDelete} className="btn">{a("Delete", "Sil")}</button></div>
    </form>
  );
}

/** The studio's side of a plan. Every change shows at once and is saved in the background; a refusal puts it back. */
export function PlanEditor({ project, client, tasks, days, locale, today }: { project: string; client: string; tasks: Task[]; days: { from: string; to: string } | null; locale: Locale; today: string }) {
  const a = say(locale), uid = useId(), [list, show] = useOptimistic(tasks, change), [busy, start] = useTransition(), [said, setSaid] = useState<Result>(null);
  const [edit, setEdit] = useState<string | null>(null), [held, setHeld] = useState<string | null>(null), [draft, setDraft] = useState<Task[] | null>(null), ul = useRef<HTMLUListElement>(null), back = useRef<{ id: string; at: string } | null>(null), closed = useRef<string | null>(null);
  const rows = draft ?? list, line = toLine(rows), order = line.join();
  const run = (act: Act, data: Record<string, string>, now?: Change, then?: (ok: boolean) => void) => start(async () => {
    if (now) show(now); const f = new FormData(); Object.entries(data).forEach(([k, v]) => f.set(k, v)); let r: Result;
    try { r = await act(null, f); } catch (e) { unstable_rethrow(e); r = { ok: false, message: a("That didn’t work. Check your connection and try again.", "İşlem yapılamadı. Bağlantınızı kontrol edip yeniden deneyin.") }; } // the network is gone, or the site has just been renewed
    start(() => { setSaid(r); then?.(Boolean(r?.ok)); }); // together with the new list, never a moment before it
  });
  const row = (id?: string) => ul.current?.querySelector<HTMLElement>(`[data-at="${id}"]`);
  // Whoever moves a step with the keyboard keeps hold of it, wherever it goes. At the end of the plan its other button takes over.
  useLayoutEffect(() => { const b = back.current; if (!b) return; back.current = null; const li = row(b.id); (li?.querySelector<HTMLElement>(`[data-go="${b.at}"]:enabled`) ?? li?.querySelector<HTMLElement>("[data-go]:enabled"))?.focus(); }, [order]);

  // A form that closes gives the keyboard back to the line it belongs to. Saving takes a moment: whoever is already busy with another step is left alone.
  const close = (id: string) => { if (row(id)?.querySelector("form")) closed.current = id; setEdit((e) => (e === id ? null : e)); };
  useLayoutEffect(() => { const id = closed.current, now = document.activeElement; if (!id || edit === id) return; closed.current = null; const li = row(id); if (!now || now === document.body || li?.contains(now)) li?.querySelector<HTMLElement>("[aria-expanded]")?.focus(); }, [edit, order]);

  /** The stage is only sent when the step has left it. So a move never undoes a change that is still on its way. */
  const place = (id: string, to: string[]) => { const all = fromLine(list, to), stage = (l: Task[]) => l.find((t) => t.id === id)!.phase; if (!same(all, list)) run(orderTasks, { project_id: project, id, ...(stage(all) !== stage(list) && { phase: stage(all) }), order: all.flatMap((t) => (isNew(t.id) ? [] : t.id)).join(",") }, { all }); };
  const shift = (id: string, by: number, at = "grip") => { const next = toLine(list), from = next.indexOf(id), to = from + by; if (to < 1 || to >= next.length) return; next.splice(to, 0, ...next.splice(from, 1)); back.current = { id, at }; place(id, next); };
  /** Grab the handle and move, also into another stage. The rows make room right away, the new order is saved on release, and Escape puts everything back. */
  const grab = (id: string) => (e: Press<HTMLElement>) => {
    if (e.button || held) return;
    let now = toLine(list); setHeld(id);
    const to = (ev: PointerEvent) => {
      // Near the edge of the window the page comes along, so a long plan can be sorted in one go.
      const near = ev.clientY < 72 ? -1 : ev.clientY > innerHeight - 72 ? 1 : 0; if (near) scrollBy(0, near * 18);
      const rest = now.filter((k) => k !== id), below = rest.findIndex((k) => { const b = row(k)?.getBoundingClientRect(); return b && ev.clientY < b.top + b.height / 2; });
      rest.splice(Math.max(1, below < 0 ? rest.length : below), 0, id); if (rest.join() !== now.join()) { now = rest; setDraft(fromLine(list, now)); }
    };
    const end = (keep: boolean) => { stop.abort(); setHeld(null); setDraft(null); if (keep) place(id, now); }, stop = new AbortController(), { signal } = stop;
    addEventListener("pointermove", to, { signal }); addEventListener("pointerup", () => end(true), { signal }); addEventListener("pointercancel", () => end(false), { signal }); addEventListener("keydown", (ev) => { if (ev.key === "Escape") end(false); }, { signal });
  };
  /** A refusal gives back what was typed. */
  const add = (phase: Phase, text: string, due: string, from: HTMLInputElement) => { const all = stepLines(text); if (all.length) run(addTasks, { project_id: project, phase, title: text, due_on: due }, { add: all.map((l, i) => ({ ...EMPTY, id: `new-${Date.now()}-${i}`, project_id: project, phase, status: "todo", title_en: locale === "en" ? l : null, title_tr: locale === "tr" ? l : null, due_on: due || null })) }, (ok) => { if (!ok && !from.value) from.value = all.join(", ").slice(0, 200); }); };
  const state = (t: Task, status: State) => run(setTask, { id: t.id, status }, { set: { id: t.id, status } });
  const save = (t: Task, v: Record<string, string>) => {
    if (!v.title_tr && !v.title_en) return setSaid({ ok: false, message: a("Write what has to be done.", "Yapılacak işi yazın.") });
    if (v.starts_on && v.due_on && v.starts_on > v.due_on) return setSaid({ ok: false, message: a("The end can’t be before the start.", "Bitiş, başlangıçtan önce olamaz.") });
    if (v.total && Number(v.ready) > Number(v.total)) return setSaid({ ok: false, message: a("More can’t be ready than there are.", "Hazır olan, toplam adetten fazla olamaz.") });
    if (!v.total && Number(v.ready)) return setSaid({ ok: false, message: a("Say how many pieces there are in all.", "Toplam kaç adet olduğunu da yazın.") });
    run(saveTask, { id: t.id, ...v }, undefined, (ok) => { if (ok) close(t.id); });
  };

  const step = (t: Task) => {
    const { text, lang } = taskText(t, locale), note = noteText(t, locale), fresh = isNew(t.id), late = isLate(t, today), done = t.status === "done", here = line.indexOf(t.id);
    return (
      <li key={t.id} data-at={t.id} className={`border-b border-(--line) ${held === t.id ? "relative z-10 bg-(--fg) text-(--bg)" : ""}`}>
        <div className="grid grid-cols-[1.7rem_2.75rem_minmax(0,1fr)] items-center @xl:grid-cols-[1.7rem_2.75rem_minmax(0,1fr)_15rem]">
          <button type="button" data-go="grip" disabled={fresh} onPointerDown={grab(t.id)} onKeyDown={(e) => { const by = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0; if (by) { e.preventDefault(); shift(t.id, by); } }} className="-ml-2.5 grid h-12 w-8 cursor-grab touch-none place-items-center active:cursor-grabbing" aria-label={`${a("Move with the arrow keys", "Ok tuşlarıyla taşı")}: ${text}`}><svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" aria-hidden="true" className="opacity-55">{[2, 7, 12].flatMap((y) => [1, 6].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="2.5" height="2.5" />))}</svg></button>
          <label className="grid size-11 cursor-pointer place-items-center"><input type="checkbox" className="check" disabled={fresh} checked={done} onChange={(e) => state(t, e.target.checked ? "done" : "todo")} aria-label={text} /></label>
          <button type="button" disabled={fresh} aria-expanded={edit === t.id} onClick={() => { setSaid(null); setEdit(edit === t.id ? null : t.id); }} className="group grid min-h-12 min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 py-2 text-left @4xl:grid-cols-[minmax(0,1fr)_9rem_8.5rem_4.25rem]">
            <span className="min-w-0"><span className="block break-words"><span lang={lang === locale ? undefined : lang} className={done ? "text-(--dim) line-through decoration-1" : "font-medium"}>{text}</span>{t.total && <span className="ml-3 whitespace-nowrap tabular-nums text-(--dim)">{piecesOf(t)}</span>}</span>{note && <span lang={note.lang === locale ? undefined : note.lang} className="small block truncate text-(--dim)">{note.text}</span>}</span>
            <span className="col-start-1 row-start-2 flex flex-wrap gap-x-4 @4xl:contents"><span className="min-w-0 break-words text-(--dim) @max-4xl:empty:hidden">{t.owner}</span>
              <span className={`whitespace-nowrap tabular-nums ${late ? "font-medium" : "text-(--dim)"}`}>{fSpan(locale, t.starts_on, t.due_on, today)}{late && <span className="state small @max-4xl:ml-2 @4xl:flex" data-s="on">{a("overdue", "gecikti")}</span>}</span></span>
            <span className="ln ln-in @max-4xl:col-start-2 @max-4xl:row-span-2 @max-4xl:row-start-1 @4xl:justify-self-end">{a("Edit", "Düzenle")}</span>
          </button>
          <div className="@max-xl:col-start-3 @max-xl:-ml-2 @max-xl:w-56 @max-xl:pb-2.5 @xl:pl-4"><select disabled={fresh} value={t.status} onChange={(e) => state(t, e.target.value as State)} aria-label={`${a("Status", "Durum")}: ${text}`} data-s={t.status} className="inp inp-s">{STATES.map((k) => <option key={k} value={k}>{lState(locale, k, true)}</option>)}</select></div>
        </div>
        {edit === t.id && <StepForm t={t} uid={uid} locale={locale} busy={busy} away={held === t.id} refused={said && !said.ok ? said.message : undefined} ends={[here < 2, here === line.length - 1]} onSave={(v) => save(t, v)} onClose={() => close(t.id)} onShift={(by) => shift(t.id, by, by < 0 ? "up" : "down")} onDelete={() => { if (window.confirm(a(`Delete “${text}”?`, `“${text}” silinsin mi?`))) { setEdit(null); row([line[here + 1], line[here - 1]].find((k) => list.some((x) => x.id === k)))?.querySelector<HTMLElement>("[aria-expanded]")?.focus(); run(removeTask, { id: t.id }, { drop: t.id }); } }} />}
      </li>
    );
  };

  // One flat list: a step that moves into another stage stays the same element, so it can be dragged all the way.
  const all: ReactNode[] = PHASES.flatMap((k) => {
    const own = rows.filter((t) => t.phase === k), p = progress(own), name = lPhase(locale, k);
    return [
      <li key={k} data-at={k} className="flex items-baseline justify-between gap-x-6 border-b border-(--fg) pb-2 pt-9 first:pt-5"><h3 className="display text-[1.3rem]">{name}</h3>{p.all > 0 && <span className="tabular-nums text-(--dim)">{p.done}/{p.all}</span>}</li>,
      ...own.map(step),
      <li key={`${k}+`} className="border-b border-(--line)">
        <form aria-label={`${a("New step", "Yeni iş")}: ${name}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 pl-[4.45rem] sm:grid-cols-[minmax(0,1fr)_auto_auto]" onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget, f = new FormData(form); const first = form.querySelector("input")!; add(k, String(f.get("title")), String(f.get("due_on")), first); form.reset(); first.focus(); }}>
          <input name="title" required maxLength={200} autoComplete="off" enterKeyHint="done" aria-label={a("What has to be done", "Yapılacak iş")} placeholder={a("New step", "Yeni iş")} className="min-h-12 w-full bg-transparent py-2 placeholder:text-(--dim) focus:shadow-[inset_0_-2px_0_0_var(--color-orange)] focus:outline-none" onPaste={(e) => { const text = e.clipboardData.getData("text"); if (stepLines(text).length > 1) { e.preventDefault(); add(k, text, "", e.currentTarget); } }} />
          <input name="due_on" type="date" {...DAYS} aria-label={a("End", "Bitiş")} className="min-h-11 bg-(--bg) text-(--dim) focus:text-(--fg) max-sm:hidden" /><button className="btn btn-x">{a("Add", "Ekle")}</button>
        </form>
      </li>,
    ];
  });
  return (
    <div>
      <p role="status" className={`small min-h-6 ${said && !said.ok ? "font-medium" : "text-(--dim)"}`}>{busy ? a("Saving…", "Kaydediliyor…") : said?.message ?? a("The client sees every change at once. Paste several lines to add several steps.", "Müşteri her değişikliği hemen görür. Birkaç satır yapıştırırsanız her satır ayrı iş olur.")}</p>
      {!rows.length && (
        <div className="my-5 border border-(--line) px-5 py-5"><p className="max-w-[64ch]">{a("The plan is empty. Begin with the studio’s usual steps and change them, or write your own below.", "Plan boş. Stüdyonun her zamanki adımlarıyla başlayıp değiştirin ya da aşağıya kendi işlerinizi yazın.")}</p>
          <div className="mt-4 flex flex-wrap gap-2">{days && <button type="button" disabled={busy} onClick={() => run(startTasks, { project_id: project, dated: "1" })} className="btn btn-p">{a("Usual steps with dates", "Standart adımları tarihleriyle ekle")}</button>}<button type="button" disabled={busy} onClick={() => run(startTasks, { project_id: project })} className="btn">{days ? a("Without dates", "Tarihsiz ekle") : a("Begin with the usual steps", "Standart adımlarla başla")}</button></div>
          <p className="small mt-3 max-w-[72ch] text-(--dim)">{days ? a(`The dates are spread between ${fSpan(locale, days.from, days.to, today)}, as a suggestion. Steps of stages that are over come ticked.`, `Tarihler ${fSpan(locale, days.from, days.to, today)} arasına öneri olarak yayılır. Geride kalan aşamaların işleri tamamlanmış gelir.`) : a("Steps of stages that are over come ticked. With a start and a planned delivery in the details, the steps can also come with dates.", "Geride kalan aşamaların işleri tamamlanmış gelir. Bilgiler bölümünde başlangıç ve planlanan teslim yazılıysa adımlar tarihleriyle de eklenebilir.")}</p></div>)}
      <ul ref={ul} className="@container">{all}</ul>
      <datalist id={`${uid}who`}>{[...new Set(["BLINK", client, ...list.flatMap((t) => t.owner ?? [])])].map((o) => <option key={o} value={o} />)}</datalist>
    </div>
  );
}
