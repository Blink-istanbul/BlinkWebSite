import { lKind, lStage } from "@/lib/say";
import { can, getSession } from "@/server/auth";
import { audit } from "@/server/audit";
import { leadLabels } from "@/server/labels";
import { listLeads, type LeadFilter } from "@/server/repos/admin";

export const dynamic = "force-dynamic";
/** A leading =, +, - or @ would run as a formula when the file is opened in a spreadsheet. */
const cell = (v: unknown) => { const t = v === null || v === undefined ? "" : String(v); return `"${(/^[=+\-@\t\r]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`; };
export async function GET(req: Request) {
  const s = await getSession("admin"); if (!s || !can(s, "leads")) return new Response(null, { status: 404 });
  const p = new URL(req.url).searchParams, f = Object.fromEntries(["q", "stage", "kind", "source", "owner", "due"].map((k) => [k, p.get(k) ?? ""])) as LeadFilter, [{ rows }, w] = await Promise.all([listLeads(s, f, 1, true), leadLabels(s.locale)]);
  const head = ["Reference", "Received", "Type", "Stage", "Name", "Email", "Phone", "Company", "Website", "Industry", "Market", "Needs", "Budget", "Currency", "Timeline", "Message", "Goals", "Source", "Owner", "Follow-up", "Language"];
  const body = rows.map((l) => [l.ref, new Date(l.created_at).toISOString(), lKind(s.locale, l.kind), lStage(s.locale, l.stage), l.full_name, l.email, l.phone, l.company, l.website, l.industry, l.market, l.needs.map(w.need).join("; "), l.budget ? w.budget(l.budget, l.budget_currency) : "", l.budget_currency, l.timeline ? w.timeline(l.timeline) : "", l.description, l.objectives, l.source, l.assignee, l.follow_up_on, l.locale].map(cell).join(","));
  await audit(s, "lead.export", "leads", null, { count: rows.length });
  return new Response(`\ufeff${[head.map(cell).join(","), ...body].join("\r\n")}`, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="blink-leads-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "private, no-store" } });
}
