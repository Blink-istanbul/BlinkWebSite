import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import type { z } from "zod";
import type { LeadInput, metaSchema } from "@/lib/lead-schema";
import { env } from "./env";
import { system, systemTx } from "./db";
import { sendMail } from "./email";
import { pushToCrm } from "./crm/hubspot";
import { inspect, storage } from "./storage";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const makeRef = () => `BL-${new Date().getFullYear() % 100}${[...randomBytes(5)].map((b) => ALPHABET[b % ALPHABET.length]).join("")}`;
export type SafeFile = NonNullable<Awaited<ReturnType<typeof inspect>>>;

/** Stores an inquiry. Resolves only after the database has committed; the caller may then confirm to the visitor. */
export async function createLead(input: LeadInput, meta: z.infer<typeof metaSchema>, files: SafeFile[]): Promise<{ id: string; ref: string; duplicate: boolean }> {
  const [existing] = await system<{ id: string; ref: string }>("select id, ref from leads where submission_key = $1", [meta.key]);
  if (existing) return { ...existing, duplicate: true };

  const id = randomUUID(), ref = makeRef();
  const stored: string[] = [];
  const budget = "budget" in input ? input.budget : null;
  const extra = input.kind === "agency" ? { model: input.model, nda: Boolean(input.nda) } : input.kind === "meeting" ? { preferred: input.preferred, timezone: input.timezone ?? null } : {};
  const g = (k: string) => ((input as Record<string, unknown>)[k] as string | undefined) || null;
  try {
    await systemTx(async (sql) => {
      await sql(
        `insert into leads(id, ref, kind, full_name, email, phone, company, website, industry, market, needs, description, objectives, budget, budget_currency, timeline, reference_links, notes, extra, locale, source, landing_path, utm, privacy_ack_at, submission_key)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,now(),$24)`,
        [id, ref, input.kind, input.fullName, input.email, input.phone || null, g("company"), g("website"), g("industry"), g("market"), "needs" in input ? input.needs : [], g("description"), g("objectives"), budget, budget ? (meta.locale === "tr" ? "TRY" : "USD") : null, g("timeline"), g("links"), g("notes"), JSON.stringify(extra), meta.locale, meta.source || "direct", meta.landing ?? null, JSON.stringify(meta.utm ?? {}), meta.key]);
      for (const f of files) {
        const key = `${id}/${randomUUID()}.${f.ext}`;
        await storage.put(key, f.data, f.mime); stored.push(key);
        await sql("insert into lead_files(lead_id, name, mime, size, storage_key) values ($1,$2,$3,$4,$5)", [id, f.name, f.mime, f.data.length, key]);
      }
    });
  } catch (e) {
    await Promise.all(stored.map((k) => storage.remove(k).catch(() => {})));
    // Two identical requests at the same moment: the other one won, so the inquiry is stored.
    if ((e as { code?: string }).code === "23505") { const [won] = await system<{ id: string; ref: string }>("select id, ref from leads where submission_key = $1", [meta.key]); if (won) return { ...won, duplicate: true }; }
    throw e;
  }
  return { id, ref, duplicate: false };
}

/** Runs after the response. A failing mail or CRM call never loses the inquiry. */
export async function notifyLead(id: string, ref: string, input: LeadInput, locale: "en" | "tr", files: number) {
  const g = (k: string) => (input as Record<string, unknown>)[k] as string | undefined;
  await Promise.allSettled([
    env.leadNotifyTo || env.email === "outbox"
      ? sendMail({ template: "lead_admin", to: env.leadNotifyTo ?? "studio@localhost", locale: "en", replyTo: input.email, data: { leadId: id, ref, kind: input.kind, name: input.fullName, email: input.email, company: g("company"), needs: "needs" in input ? input.needs : [], budget: g("budget"), timeline: g("timeline"), description: g("description"), files } })
      : Promise.resolve(),
    sendMail({ template: "lead_customer", to: input.email, locale, data: { ref, name: input.fullName } }),
    pushToCrm({ ref, kind: input.kind, name: input.fullName, email: input.email, phone: input.phone, company: g("company"), website: g("website") }),
  ]);
}
