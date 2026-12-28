import { after, NextResponse } from "next/server";
import { leadSchema, metaSchema } from "@/lib/lead-schema";
import { DbUnavailable } from "@/server/db";
import { createLead, notifyLead, type SafeFile } from "@/server/leads";
import { rateLimitIp, sameOrigin } from "@/server/request";
import { inspect, MAX_FILES, maxUploadBytes } from "@/server/storage";

export const runtime = "nodejs";
const fail = (error: string, status: number, fields?: Record<string, string>) => NextResponse.json({ ok: false, error, fields }, { status });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("origin", 403);
  if (Number(req.headers.get("content-length") ?? 0) > maxUploadBytes() * 1.1 + 200_000) return fail("tooLarge", 413);
  try {
    if (!(await rateLimitIp("inquiry", 8, 3600))) return fail("rate", 429);
    const form = await req.formData();
    const parse = (k: string) => { try { return JSON.parse(String(form.get(k))); } catch { return null; } };

    const meta = metaSchema.safeParse(parse("meta"));
    // Honeypot filled, or the form was completed faster than a person can read it.
    if (!meta.success || Date.now() - meta.data.startedAt < 2500) return fail("spam", 400);

    const input = leadSchema.safeParse(parse("data"));
    if (!input.success) return fail("invalid", 422, Object.fromEntries(input.error.issues.map((i) => [i.path.join("."), i.message])));

    const raw = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
    if (raw.length > MAX_FILES || raw.reduce((n, f) => n + f.size, 0) > maxUploadBytes()) return fail("tooLarge", 413);
    const files: SafeFile[] = [];
    for (const f of raw) { const ok = await inspect(f); if (!ok) return fail("fileType", 415, { files: "fileType" }); files.push(ok); }

    const { id, ref, duplicate } = await createLead(input.data, meta.data, files);
    if (!duplicate) after(() => notifyLead(id, ref, input.data, meta.data.locale, files.length));
    return NextResponse.json({ ok: true, ref }, { status: duplicate ? 200 : 201 });
  } catch (e) {
    if (!(e instanceof DbUnavailable)) console.error("[inquiry]", e instanceof Error ? e.message : e);
    return fail("unavailable", 503);
  }
}
