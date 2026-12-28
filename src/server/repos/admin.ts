import "server-only";
import { cache } from "react";
import type { LogoInfo } from "@/components/tools/ClientLogo";
import type { L } from "@/content/types";
import type { Task, Update } from "@/lib/tasks";
import type { Role, Session } from "../auth";
import { asUser } from "../db";
import { INORDER, isDone, LOGO, TASK } from "./portal";

/** Read side of the admin panel. Every query runs as the signed-in person, so roles are enforced by the database too. */
export type Lead = { id: string; ref: string; kind: string; stage: string; full_name: string; email: string; phone: string | null; company: string | null; website: string | null; industry: string | null; market: string | null; needs: string[]; description: string | null; objectives: string | null; budget: string | null; budget_currency: string | null; timeline: string | null; reference_links: string | null; notes: string | null; extra: Record<string, unknown>; locale: string; source: string; landing_path: string | null; utm: Record<string, string>; assigned_to: string | null; assignee: string | null; follow_up_on: string | null; is_demo: boolean; created_at: Date; updated_at: Date; files: number };
export type LeadFilter = { q?: string; stage?: string; kind?: string; source?: string; owner?: string; due?: string };
const UUID = /^[0-9a-f-]{36}$/i;

function leadWhere(f: LeadFilter) {
  const p: unknown[] = [], w: string[] = [], add = (sql: string, v: unknown) => { p.push(v); w.push(sql.replaceAll("$?", `$${p.length}`)); };
  if (f.q?.trim()) add("(l.full_name ilike $? or l.email ilike $? or l.company ilike $? or l.ref ilike $? or l.description ilike $?)", `%${f.q.trim().slice(0, 80).replace(/[%_\\]/g, "\\$&")}%`);
  if (f.stage) add("l.stage = $?", f.stage);
  if (f.kind) add("l.kind = $?", f.kind);
  if (f.source) add("l.source = $?", f.source);
  if (f.owner === "none") w.push("l.assigned_to is null"); else if (f.owner && UUID.test(f.owner)) add("l.assigned_to = $?", f.owner);
  if (f.due) w.push("l.follow_up_on <= (now() at time zone 'Europe/Istanbul')::date and l.stage not in ('won','lost')");
  return { sql: w.length ? `where ${w.join(" and ")}` : "", p };
}
export const PAGE = 50;
export async function listLeads(s: Session, f: LeadFilter, page = 1, all = false) {
  const { sql, p } = leadWhere(f);
  return asUser(s.userId, async (q) => {
    const [{ n }] = await q<{ n: number }>(`select count(*)::int n from leads l ${sql}`, p);
    const rows = await q<Lead>(`select l.*, a.full_name assignee, (select count(*)::int from lead_files x where x.lead_id = l.id) files from leads l left join profiles a on a.id = l.assigned_to ${sql} order by l.created_at desc ${all ? "limit 10000" : `limit ${PAGE} offset ${(Math.max(1, page) - 1) * PAGE}`}`, p);
    return { rows, total: n };
  });
}
export const leadSources = (s: Session) => asUser(s.userId, (q) => q<{ source: string }>("select distinct source from leads order by source")).then((r) => r.map((x) => x.source));
export async function getLead(s: Session, id: string) {
  if (!UUID.test(id)) return null;
  return asUser(s.userId, async (q) => {
    const [lead] = await q<Lead>("select l.*, a.full_name assignee, 0 files from leads l left join profiles a on a.id = l.assigned_to where l.id = $1", [id]);
    if (!lead) return null;
    return { lead, files: await q<{ id: string; name: string; size: number }>("select id, name, size::float8 size from lead_files where lead_id = $1 order by created_at", [id]), notes: await q<{ id: string; body: string; author: string | null; created_at: Date }>("select n.id, n.body, p.full_name author, n.created_at from lead_notes n left join profiles p on p.id = n.author_id where lead_id = $1 order by n.created_at desc", [id]) };
  });
}

export type Person = { id: string; email: string; username: string; full_name: string; role: Role; locale: string; active: boolean; created_at: Date; clients: string | null };
export const listPeople = cache((s: Session) => asUser(s.userId, (q) => q<Person>("select p.id, p.email, p.username, p.full_name, p.role, p.locale, p.active, p.created_at, (select string_agg(c.name, ', ' order by c.name) from client_members m join clients c on c.id = m.client_id where m.user_id = p.id) clients from profiles p order by (p.role = 'client'), p.full_name")));
export const listSales = (s: Session) => asUser(s.userId, (q) => q<{ id: string; full_name: string }>("select id, full_name from profiles where active and role in ('super_admin','admin','sales_manager') order by full_name"));

export type Client = { id: string; name: string; country: string; notes: string; is_demo: boolean; logo: LogoInfo | null };
/** Real clients first, the made-up ones of the demo behind them. */
export const listClients = cache((s: Session) => asUser(s.userId, (q) => q<Client & { live: number; usernames: string | null }>(`select c.id, c.name, c.country, '' notes, c.is_demo, ${LOGO} logo,
  (select count(*)::int from projects p where p.client_id = c.id and p.status not in ('completed','archived')) live,
  (select string_agg(p.username, ', ' order by m.created_at) from client_members m join profiles p on p.id = m.user_id where m.client_id = c.id) usernames
  from clients c left join client_logos l on l.client_id = c.id order by c.is_demo, lower(c.name)`)));
export type AProject = { id: string; client_id: string; client: string; code: string; title: string; summary: L; status: string; starts_on: string | null; due_on: string | null; delivered_on: string | null; steps: number; ticked: number; share: number; waiting: number; late: number };
const PROJECT = "p.id, p.client_id, c.name client, p.code, p.title, p.summary, p.status, p.starts_on, p.due_on, p.delivered_on, (select count(*)::int from project_tasks t where t.project_id = p.id) steps, (select count(t.done_at)::int from project_tasks t where t.project_id = p.id) ticked, (select coalesce(avg(case when t.status = 'done' then 1 else t.ready::numeric / coalesce(t.total, 1) end), 0)::float8 from project_tasks t where t.project_id = p.id) share, (select count(*)::int from project_tasks t where t.project_id = p.id and t.status = 'waiting') waiting, (select count(*)::int from project_tasks t where t.project_id = p.id and t.status <> 'done' and t.due_on < (now() at time zone 'Europe/Istanbul')::date) late from projects p join clients c on c.id = p.client_id";
export const listAllProjects = (s: Session, f: { q?: string; status?: string; client?: string } = {}) => asUser(s.userId, (q) => q<AProject>(`select ${PROJECT} where ($1 = '' or p.title ilike '%'||$1||'%' or p.code ilike '%'||$1||'%' or c.name ilike '%'||$1||'%') and ($2 = '' or p.status = $2) and ($3::uuid is null or p.client_id = $3) order by (p.status in ('completed','archived')), p.created_at desc, p.code desc`, [(f.q ?? "").trim().slice(0, 80), f.status ?? "", f.client && UUID.test(f.client) ? f.client : null]));
/** What is being worked on right now, for all clients or for one. */
export const listLive = async (s: Session, client?: string) => (await listAllProjects(s, { client })).filter((p) => !isDone(p));
export type AFolder = { id: string; category: string; label: string; provider: string; folder_ref: string; project: string | null };
/** One project with everything the studio does on its page: the plan, the news and the connected folders. */
export const getProject = cache(async (s: Session, id: string) => {
  if (!UUID.test(id)) return null;
  return asUser(s.userId, async (q) => {
    const [project] = await q<AProject>(`select ${PROJECT} where p.id = $1`, [id]);
    return project ? { project, tasks: await q<Task>(`select ${TASK} from project_tasks t where t.project_id = $1 order by ${INORDER}`, [id]), updates: await q<Update>("select id, project_id, lang, body, created_at from project_updates where project_id = $1 order by created_at desc", [id]), folders: await q<AFolder>("select id, category, label, provider, folder_ref, null project from folder_mappings where project_id = $1 order by created_at", [id]) } : null;
  });
});
export type Paper = { id: string; client_id: string; client: string; project_id: string | null; project: string | null; number: string; title: string; status: string; amount: number | null; currency: string; a: string | null; b: string | null };
export const listAllProposals = (s: Session, client?: string) => asUser(s.userId, (q) => q<Paper>("select x.id, x.client_id, c.name client, x.project_id, p.title project, x.number, x.title, x.status, x.amount, x.currency, (x.created_at at time zone 'Europe/Istanbul')::date a, x.valid_until b from proposals x join clients c on c.id = x.client_id left join projects p on p.id = x.project_id where ($1::uuid is null or x.client_id = $1) order by x.created_at desc", [client ?? null]));
export const listAllInvoices = (s: Session, client?: string) => asUser(s.userId, (q) => q<Paper>("select x.id, x.client_id, c.name client, x.project_id, p.title project, x.number, '' title, x.status, x.amount, x.currency, x.issued_on a, x.due_on b from invoices x join clients c on c.id = x.client_id left join projects p on p.id = x.project_id where ($1::uuid is null or x.client_id = $1) order by x.issued_on desc", [client ?? null]));
export const getClient = cache(async (s: Session, id: string) => {
  if (!UUID.test(id)) return null;
  return asUser(s.userId, async (q) => {
    const [client] = await q<Client>(`select c.id, c.name, c.country, coalesce(n.body, '') notes, c.is_demo, ${LOGO} logo from clients c left join client_notes n on n.client_id = c.id left join client_logos l on l.client_id = c.id where c.id = $1`, [id]);
    if (!client) return null;
    return { client, members: await q<{ user_id: string; full_name: string; email: string; username: string; locale: string; active: boolean; can_view_finance: boolean }>("select m.user_id, p.full_name, p.email, p.username, p.locale, p.active, m.can_view_finance from client_members m join profiles p on p.id = m.user_id where m.client_id = $1 order by m.created_at", [id]),
      folders: await q<AFolder>("select f.id, f.category, f.label, f.provider, f.folder_ref, p.title project from folder_mappings f left join projects p on p.id = f.project_id where f.client_id = $1 order by p.title nulls first, f.category", [id]) };
  });
});

export type Entry = { id: string; collection: string; key: string; status: "draft" | "published"; is_demo: boolean; sort: number; data: Record<string, unknown>; updated_at: Date; editor: string | null };
export const listEntries = (s: Session, collection: string) => asUser(s.userId, (q) => q<Entry>("select e.id, e.collection, e.key, e.status, e.is_demo, e.sort, e.data, e.updated_at, p.full_name editor from cms_entries e left join profiles p on p.id = e.updated_by where e.collection = $1 order by e.sort, e.created_at", [collection]));
export const getEntry = async (s: Session, id: string) => (UUID.test(id) ? (await asUser(s.userId, (q) => q<Entry>("select e.id, e.collection, e.key, e.status, e.is_demo, e.sort, e.data, e.updated_at, p.full_name editor from cms_entries e left join profiles p on p.id = e.updated_by where e.id = $1", [id])))[0] ?? null : null);
export const countEntries = (s: Session) => asUser(s.userId, (q) => q<{ collection: string; n: number; drafts: number }>("select collection, count(*)::int n, count(*) filter (where status = 'draft')::int drafts from cms_entries group by collection"));
export type MediaRow = { id: string; kind: "image" | "video"; data: Record<string, unknown> & { path: string; width: number; height: number; alt: L; approval: string }; is_demo: boolean; updated_at: Date };
export const listMedia = (s: Session) => asUser(s.userId, (q) => q<MediaRow>("select id, kind, data, is_demo, updated_at from media_assets order by id"));

export async function overview(s: Session) {
  return asUser(s.userId, async (q) => ({
    stages: Object.fromEntries((await q<{ stage: string; n: number }>("select stage, count(*)::int n from leads group by stage")).map((r) => [r.stage, r.n])) as Record<string, number>,
    week: (await q<{ n: number }>("select count(*)::int n from leads where created_at > now() - interval '7 days'"))[0]?.n ?? 0,
    due: await q<{ id: string; ref: string; full_name: string; company: string | null; follow_up_on: string; stage: string }>("select id, ref, full_name, company, follow_up_on, stage from leads where follow_up_on <= (now() at time zone 'Europe/Istanbul')::date + 2 and stage not in ('won','lost') order by follow_up_on limit 8"),
    latest: await q<{ id: string; ref: string; kind: string; full_name: string; company: string | null; stage: string; created_at: Date }>("select id, ref, kind, full_name, company, stage, created_at from leads order by created_at desc limit 6"),
  }));
}
/** What still stands between this installation and a public launch. */
export async function launchFacts(s: Session) {
  return asUser(s.userId, async (q) => {
    const [r] = await q<{ demo: number; facts: number; logos: number; pending: number; permission: number; demo_clients: number }>(`select
      (select count(*)::int from cms_entries where is_demo and status = 'published' and collection in ('projects','lab')) demo,
      (select count(*)::int from cms_entries where collection = 'articles' and status = 'published' and jsonb_array_length(coalesce(data->'factChecks','[]')) > 0) facts,
      (select count(*)::int from cms_entries where collection = 'logos' and status = 'published' and (data->>'approved')::boolean) logos,
      (select count(*)::int from media_assets where data->>'approval' = 'demo') pending,
      (select count(*)::int from media_assets where data->>'approval' = 'pending') permission,
      (select count(*)::int from clients where is_demo) demo_clients`);
    return r;
  });
}
/** The number is sorted as a number: a bare "id" would mean the text beside it, and as text 999 comes after 1000. */
export const recentAudit = (s: Session, page = 1, term = "") => asUser(s.userId, (q) => q<{ id: string; who: string | null; action: string; entity: string; entity_id: string | null; meta: Record<string, unknown>; created_at: Date }>("select g.id::text, case when g.actor_email like '%@panel.invalid' then coalesce(p.username, split_part(g.actor_email, '@', 1)) else g.actor_email end who, g.action, g.entity, g.entity_id, g.meta, g.created_at from audit_log g left join profiles p on p.id = g.actor_id where ($2 = '' or g.action ilike '%'||$2||'%' or g.actor_email ilike '%'||$2||'%' or p.username ilike '%'||$2||'%' or g.entity ilike '%'||$2||'%') order by g.id desc limit 100 offset $1", [(Math.max(1, page) - 1) * 100, term.trim().slice(0, 60)]));
export const recentMail = (s: Session) => asUser(s.userId, (q) => q<{ id: string; template: string; recipient_masked: string; provider: string; status: string; detail: string | null; created_at: Date }>("select id, template, recipient_masked, provider, status, detail, created_at from email_log order by created_at desc limit 30"));
