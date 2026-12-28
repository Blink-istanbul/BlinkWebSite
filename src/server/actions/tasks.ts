"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { Result } from "@/components/tools/ActionForm";
import { PHASES, spread, stageOf, STATES, stepLines, STEPS } from "@/lib/tasks";
import { audit } from "../audit";
import { act, as, day, get, id, one, Problem, text } from "./kit";

/** The plan of a project and the news about it. The studio writes here, the client reads the same rows. */
const phase = z.enum(PHASES), title = text(200), note = text(1000);
const done = (message: string) => { revalidatePath("/admin", "layout"); return message; };
/** What somebody copied from an address bar, also without the "https://" in front. Null when it leads nowhere. */
function address(v: string) {
  try { const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`); return u.protocol === "https:" && u.hostname.includes(".") && !u.username && !u.password && u.href.length <= 500 ? u.href : null; } catch { return null; }
}

export async function addTasks(_: Result, f: FormData): Promise<Result> {
  return act("projects", async (s, a) => {
    const d = z.object({ project_id: id, phase, title: z.string().max(12_000), due_on: day }).parse(get(f));
    const lines = stepLines(d.title);
    if (!lines.length) throw new Problem(a("Write what has to be done.", "Yapılacak işi yazın."));
    const rows = await as(s, (q) => q<{ id: string }>(`insert into project_tasks(project_id, phase, ${s.locale === "tr" ? "title_tr" : "title_en"}, due_on, sort) select $1, $2, t.line, $4, coalesce((select max(sort) from project_tasks where project_id = $1), 0) + t.n from unnest($3::text[]) with ordinality t(line, n) returning id`, [d.project_id, d.phase, lines, d.due_on]));
    await audit(s, "task.add", "projects", d.project_id, { count: rows.length });
    return done(rows.length > 1 ? a(`${rows.length} steps added.`, `${rows.length} iş eklendi.`) : a("Added.", "Eklendi."));
  });
}
/** Puts the studio's usual way of working into an empty plan, in both languages. The stages a project has already left behind are done, and on request every step gets its days between start and delivery. */
export async function startTasks(_: Result, f: FormData): Promise<Result> {
  return act("projects", async (s, a) => {
    const d = z.object({ project_id: id, dated: z.enum(["0", "1"]).default("0") }).parse(get(f));
    const p = await as(s, (q) => one(q<{ status: string; starts_on: string | null; due_on: string | null }>("select status, starts_on, due_on from projects where id = $1", [d.project_id])));
    const days = d.dated === "1" && p.starts_on && p.due_on ? spread(p.starts_on, p.due_on, STEPS.map((x) => x.share)) : null, { past } = stageOf(p.status);
    const rows = await as(s, (q) => q<{ id: string }>(`insert into project_tasks(project_id, title_en, title_tr, phase, status, done_at, starts_on, due_on, sort)
      select $1, t.en, t.tr, t.phase, case when t.past then 'done' else 'todo' end, case when t.past then now() end, t.a, t.b, t.n from unnest($2::text[], $3::text[], $4::text[], $5::bool[], $6::date[], $7::date[]) with ordinality t(en, tr, phase, past, a, b, n)
      where not exists (select 1 from project_tasks where project_id = $1) returning id`, [d.project_id, STEPS.map((x) => x.en), STEPS.map((x) => x.tr), STEPS.map((x) => x.phase), STEPS.map((x) => PHASES.indexOf(x.phase) < past), STEPS.map((_, i) => days?.[i].starts_on ?? null), STEPS.map((_, i) => days?.[i].due_on ?? null)]));
    if (!rows.length) throw new Problem(a("The plan isn’t empty any more.", "Plan artık boş değil."));
    await audit(s, "task.add", "projects", d.project_id, { count: rows.length }); return done(a("Added.", "Eklendi."));
  });
}
export async function setTask(_: Result, f: FormData): Promise<Result> {
  return act("projects", async (s, a) => {
    const d = z.object({ id, status: z.enum(STATES) }).parse(get(f));
    const row = await as(s, (q) => one(q<{ project_id: string }>("update project_tasks set status = $2, done_at = case when $2 = 'done' then coalesce(done_at, now()) end, updated_at = now() where id = $1 returning project_id", [d.id, d.status])));
    await audit(s, `task.${d.status}`, "projects", row.project_id); return done(a("Saved.", "Kaydedildi."));
  });
}
/** How many pieces there are, and how many are ready: whole numbers, or nothing. */
const amount = z.string().trim().default("").transform((v) => (v ? Number(v) : null));
/** A step that changes its stage goes to the end of the new one. */
export async function saveTask(_: Result, f: FormData): Promise<Result> {
  return act("projects", async (s, a) => {
    const d = z.object({ id, title_tr: title, title_en: title, note_tr: note, note_en: note, phase, owner: text(80), starts_on: day, due_on: day, link: z.string().trim().max(500), total: amount.pipe(z.number().int().min(2).max(999).nullable()), ready: amount.pipe(z.number().int().min(0).max(999).nullable()) }).parse(get(f)), link = d.link ? address(d.link) : null, ready = d.total ? (d.ready ?? 0) : 0;
    if (!d.title_tr && !d.title_en) throw new Problem(a("Write what has to be done.", "Yapılacak işi yazın."));
    if (d.starts_on && d.due_on && d.starts_on > d.due_on) throw new Problem(a("The end can’t be before the start.", "Bitiş, başlangıçtan önce olamaz."));
    if (d.total && ready > d.total) throw new Problem(a("More can’t be ready than there are.", "Hazır olan, toplam adetten fazla olamaz."));
    if (d.link && !link) throw new Problem(a("The link has to begin with https://", "Bağlantı https:// ile başlamalı."));
    const row = await as(s, (q) => one(q<{ project_id: string }>(`update project_tasks t set title_tr = nullif($2, ''), title_en = nullif($3, ''), note_tr = nullif($4, ''), note_en = nullif($5, ''), owner = nullif($6, ''), starts_on = $7, due_on = $8, link = $9, phase = $10, total = $11, ready = $12,
      sort = case when t.phase = $10 then t.sort else (select max(x.sort) + 1 from project_tasks x where x.project_id = t.project_id) end, updated_at = now() where t.id = $1 returning t.project_id`, [d.id, d.title_tr, d.title_en, d.note_tr, d.note_en, d.owner, d.starts_on, d.due_on, link, d.phase, d.total, ready])));
    await audit(s, "task.update", "projects", row.project_id); return done(a("Saved.", "Kaydedildi."));
  });
}
/** The new order of the whole plan, and the stage the one that moved has landed in, if it is another one. */
export async function orderTasks(_: Result, f: FormData): Promise<Result> {
  return act("projects", async (s, a) => {
    const d = z.object({ project_id: id, id, phase: phase.optional(), order: z.string().transform((v) => v.split(",")).pipe(z.array(id).min(1).max(500)) }).parse(get(f));
    await as(s, (q) => one(q("update project_tasks t set sort = o.n, phase = case when t.id = $3 then coalesce($4, t.phase) else t.phase end, updated_at = now() from unnest($2::uuid[]) with ordinality o(id, n) where t.id = o.id and t.project_id = $1 returning t.id", [d.project_id, d.order, d.id, d.phase ?? null])));
    await audit(s, "task.move", "projects", d.project_id); return done(a("Saved.", "Kaydedildi."));
  });
}
export async function removeTask(_: Result, f: FormData): Promise<Result> {
  return act("projects", async (s, a) => {
    const d = z.object({ id }).parse(get(f)), row = await as(s, (q) => one(q<{ project_id: string; title: string }>("delete from project_tasks where id = $1 returning project_id, coalesce(title_en, title_tr) title", [d.id])));
    await audit(s, "task.delete", "projects", row.project_id, { title: row.title }); return done(a("Deleted.", "Silindi."));
  });
}

/** News are written in the language the studio works in, and marked with it. */
export async function addUpdate(_: Result, f: FormData): Promise<Result> {
  return act("projects", async (s, a) => {
    const d = z.object({ project_id: id, body: text(2000) }).parse(get(f)); if (!d.body) throw new Problem(a("Write what is new.", "Ne olduğunu yazın."));
    await as(s, (q) => one(q("insert into project_updates(project_id, lang, body) values ($1, $2, $3) returning id", [d.project_id, s.locale, d.body])));
    await audit(s, "update.add", "projects", d.project_id); return done(a("Shared. The client sees it now.", "Paylaşıldı. Müşteri şimdi görüyor."));
  });
}
export async function removeUpdate(_: Result, f: FormData): Promise<Result> {
  return act("projects", async (s, a) => {
    const d = z.object({ id }).parse(get(f)), row = await as(s, (q) => one(q<{ project_id: string }>("delete from project_updates where id = $1 returning project_id", [d.id])));
    await audit(s, "update.delete", "projects", row.project_id); return done(a("Deleted.", "Silindi."));
  });
}
