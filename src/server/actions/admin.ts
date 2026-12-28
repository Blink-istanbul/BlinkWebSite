"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { Result } from "@/components/tools/ActionForm";
import { leadStage, money, projectStatus } from "@/lib/say";
import { todayIn } from "@/lib/today";
import { audit } from "../audit";
import { act, as, day, get, id, keys, one, optId, Problem, text } from "./kit";

const amount = z.string().trim().transform((v) => v.replace(/\s/g, "")).pipe(z.string().regex(/^\d{0,10}([.,]\d{1,2})?$/)).transform((v) => (v === "" ? null : Number(v.replace(",", "."))));

// ───────────────────────────── leads
export async function updateLead(_: Result, f: FormData): Promise<Result> {
  return act("leads", async (s, a) => {
    const d = z.object({ id, stage: keys(leadStage).optional(), assigned_to: optId.optional(), follow_up_on: day.optional() }).parse(get(f)), { id: lead, ...set } = d, cols = Object.entries(set).filter(([, v]) => v !== undefined);
    if (!cols.length) throw new Problem(a("Nothing to save.", "Kaydedilecek bir şey yok."));
    await as(s, (q) => one(q(`update leads set ${cols.map(([k], i) => `${k} = $${i + 2}`).join(", ")}, updated_at = now() where id = $1 returning id`, [lead, ...cols.map(([, v]) => v)])));
    await audit(s, "lead.update", "leads", lead, Object.fromEntries(cols));
    revalidatePath("/admin", "layout"); return a("Saved.", "Kaydedildi.");
  });
}
export async function addLeadNote(_: Result, f: FormData): Promise<Result> {
  return act("leads", async (s, a) => {
    const d = z.object({ id, body: text(4000).min(1) }).parse(get(f));
    await as(s, (q) => one(q("insert into lead_notes(lead_id, author_id, body) values ($1,$2,$3) returning id", [d.id, s.userId, d.body])));
    revalidatePath(`/admin/leads/${d.id}`); return a("Note added.", "Not eklendi.");
  });
}
/** For privacy requests. Removes the inquiry, its notes and its files for good. */
export async function deleteLead(_: Result, f: FormData): Promise<Result> {
  return act("settings", async (s, a) => {
    const d = z.object({ id, ref: text(20), typed: text(20) }).parse(get(f));
    if (d.ref !== d.typed.toUpperCase()) throw new Problem(a("Type the reference exactly to confirm.", "Onaylamak için referansı aynen yazın."));
    const { storage } = await import("../storage");
    // Files go inside the same transaction: if one can't be removed, the record stays and the person sees an error.
    await as(s, async (q) => { const x = await q<{ storage_key: string }>("select storage_key from lead_files where lead_id = $1", [d.id]); await one(q("delete from leads where id = $1 and ref = $2 returning id", [d.id, d.ref])); await Promise.all(x.map((y) => storage.remove(y.storage_key))); });
    await audit(s, "lead.delete", "leads", d.id, { ref: d.ref });
    revalidatePath("/admin", "layout"); redirect("/admin/leads");
  });
}

// ───────────────────────────── projects, proposals, invoices
/** The number after the highest one so far: nobody has to look it up. */
const NEXT = "'BL-' || (select coalesce(max(substring(code from 4)::int), 100) + 1 from projects where code ~ '^BL-[0-9]{1,6}$')";
export async function saveProject(_: Result, f: FormData): Promise<Result> {
  return act("projects", async (s, a) => {
    const d = z.object({ id: optId.optional(), client_id: id, code: text(30).default(""), title: text(160).min(1), summary_en: text(600).default(""), summary_tr: text(600).default(""), status: keys(projectStatus), starts_on: day.default(null), due_on: day.default(null), delivered_on: day.default(null) }).parse(get(f));
    const v = [d.code || null, d.title, JSON.stringify({ en: d.summary_en, tr: d.summary_tr }), d.status, d.starts_on, d.due_on, d.delivered_on ?? (d.status === "completed" ? todayIn() : null)];
    if (d.starts_on && [d.due_on, d.delivered_on].some((x) => x && x < d.starts_on!)) throw new Problem(a("The delivery can’t be before the start.", "Teslim, başlangıçtan önce olamaz."));
    // The same as below: whoever closes a project without a date has delivered it today.
    const row = await as(s, (q) => one(d.id ? q<{ id: string }>("update projects set code=coalesce($2, code), title=$3, summary=$4, status=$5, starts_on=$6, due_on=$7, delivered_on=$8, updated_at=now() where id=$1 returning id", [d.id, ...v]) : q<{ id: string }>(`insert into projects(client_id, code, title, summary, status, starts_on, due_on, delivered_on) values ($1, coalesce($2, ${NEXT}), $3,$4,$5,$6,$7,$8) returning id`, [d.client_id, ...v])));
    await audit(s, d.id ? "project.update" : "project.create", "projects", row.id, { title: d.title, status: d.status });
    revalidatePath("/admin", "layout"); if (!d.id) redirect(`/admin/projects/${row.id}`); return a("Saved.", "Kaydedildi.");
  });
}
/** The project, its to-do list and the connection to its folder. The files stay in the drive, papers stay with the client. */
export async function deleteProject(_: Result, f: FormData): Promise<Result> {
  return act("projects", async (s) => {
    const d = z.object({ id }).parse(get(f)), p = await as(s, (q) => one(q<{ client_id: string; title: string }>("delete from projects where id = $1 returning client_id, title", [d.id])));
    await audit(s, "project.delete", "projects", d.id, { title: p.title }); revalidatePath("/admin", "layout"); redirect(`/admin/clients/${p.client_id}`);
  });
}
export async function setProjectStatus(_: Result, f: FormData): Promise<Result> {
  return act("projects", async (s, a) => {
    const d = z.object({ id, status: keys(projectStatus) }).parse(get(f));
    await as(s, (q) => one(q("update projects set status = $2, delivered_on = case when $2 = 'completed' then coalesce(delivered_on, $3::date) else delivered_on end, updated_at = now() where id = $1 returning id", [d.id, d.status, todayIn()])));
    await audit(s, "project.status", "projects", d.id, { status: d.status }); revalidatePath("/admin", "layout"); return a("Saved.", "Kaydedildi.");
  });
}
const PROPOSAL = ["draft", "sent", "approved", "declined", "expired"] as const, INVOICE = ["draft", "sent", "paid", "overdue", "void"] as const, CUR = z.enum(["USD", "EUR", "GBP", "TRY"]);
export async function saveProposal(_: Result, f: FormData): Promise<Result> {
  return act("proposals", async (s, a) => {
    const d = z.object({ id: optId.optional(), client_id: id, project_id: optId, number: text(40).min(1), title: text(160).min(1), status: z.enum(PROPOSAL), amount, currency: CUR, valid_until: day }).parse(get(f));
    const row = await as(s, (q) => one(d.id ? q<{ id: string }>("update proposals set project_id=$3, number=$4, title=$5, status=$6, amount=$7, currency=$8, valid_until=$9, updated_at=now() where id=$1 and client_id=$2 returning id", [d.id, d.client_id, d.project_id, d.number, d.title, d.status, d.amount, d.currency, d.valid_until]) : q<{ id: string }>("insert into proposals(client_id, project_id, number, title, status, amount, currency, valid_until) values ($1,$2,$3,$4,$5,$6,$7,$8) returning id", [d.client_id, d.project_id, d.number, d.title, d.status, d.amount, d.currency, d.valid_until])));
    await audit(s, d.id ? "proposal.update" : "proposal.create", "proposals", row.id, { number: d.number, status: d.status }); revalidatePath("/admin", "layout"); return a("Saved.", "Kaydedildi.");
  });
}
export async function saveInvoice(_: Result, f: FormData): Promise<Result> {
  return act("invoices", async (s, a) => {
    const d = z.object({ id: optId.optional(), client_id: id, project_id: optId, number: text(40).min(1), status: z.enum(INVOICE), amount: amount.pipe(z.number()), currency: CUR, issued_on: day.pipe(z.string()), due_on: day }).parse(get(f));
    const row = await as(s, (q) => one(d.id ? q<{ id: string }>("update invoices set project_id=$3, number=$4, status=$5, amount=$6, currency=$7, issued_on=$8, due_on=$9 where id=$1 and client_id=$2 returning id", [d.id, d.client_id, d.project_id, d.number, d.status, d.amount, d.currency, d.issued_on, d.due_on]) : q<{ id: string }>("insert into invoices(client_id, project_id, number, status, amount, currency, issued_on, due_on) values ($1,$2,$3,$4,$5,$6,$7,$8) returning id", [d.client_id, d.project_id, d.number, d.status, d.amount, d.currency, d.issued_on, d.due_on])));
    await audit(s, d.id ? "invoice.update" : "invoice.create", "invoices", row.id, { number: d.number, status: d.status }); revalidatePath("/admin", "layout"); return a("Saved.", "Kaydedildi.");
  });
}
export async function setPaperStatus(_: Result, f: FormData): Promise<Result> {
  const kind = f.get("kind") === "invoices" ? "invoices" : "proposals";
  return act(kind, async (s, a) => {
    const d = z.object({ id, status: keys(money) }).parse(get(f)), ok = (kind === "invoices" ? INVOICE : PROPOSAL) as readonly string[]; if (!ok.includes(d.status)) throw new Problem(a("Not a valid status.", "Geçerli bir durum değil."));
    await as(s, (q) => one(q(`update ${kind} set status = $2 where id = $1 returning id`, [d.id, d.status]))); await audit(s, `${kind.slice(0, -1)}.status`, kind, d.id, { status: d.status }); revalidatePath("/admin", "layout"); return a("Saved.", "Kaydedildi.");
  });
}
