import "server-only";
import { unstable_rethrow } from "next/navigation";
import { z, ZodError } from "zod";
import type { Made, Result } from "@/components/tools/ActionForm";
import { say, type Say } from "@/lib/say";
import { isDay } from "@/lib/today";
import { requireStaff, type Area, type Session } from "../auth";
import { asUser, type Sql } from "../db";

/** What the forms of the panel are made of. */
export const id = z.uuid(), optId = id.or(z.literal("")).transform((v) => v || null), day = z.string().refine(isDay).or(z.literal("")).transform((v) => v || null);
export const text = (n: number) => z.string().trim().max(n), keys = (o: object) => z.enum(Object.keys(o) as [string, ...string[]]);
export const get = (f: FormData) => Object.fromEntries([...f.entries()].filter(([, v]) => typeof v === "string"));
/** Every change runs under the rights of the person who makes it. No row back means that the database refused. */
export const as = <T,>(s: Session, fn: (q: Sql) => Promise<T>) => asUser(s.userId, fn);
export const one = async <T,>(rows: Promise<T[]>): Promise<T> => { const [r] = await rows; if (!r) throw Object.assign(new Error("not allowed"), { code: "42501" }); return r; };

export class Problem extends Error {}
export const usernameTaken = (a: Say) => a("This username is taken. Please choose another one.", "Bu kullanıcı adı alınmış. Başka bir ad seçin.");
/** Wraps every admin action: checks the role again, turns failures into a sentence, never leaks database errors. */
export async function act(area: Area, run: (s: Session, a: Say) => Promise<string | { message: string; made?: Made }>): Promise<Result> {
  const s = await requireStaff(area), a = say(s.locale);
  try { const r = await run(s, a); return { ok: true, ...(typeof r === "string" ? { message: r } : r), at: Date.now() }; } catch (e) {
    unstable_rethrow(e);
    if (e instanceof Problem) return { ok: false, message: e.message, at: Date.now() };
    if (e instanceof ZodError) { const bad = [...new Set(e.issues.map((i) => i.path.join(".") || i.message))]; return { ok: false, message: bad.some((k) => /_(on|until)$/.test(k)) ? a("Please check the dates. A year has four digits, like 2027.", "Tarihleri kontrol edin. Yıl, 2027 gibi dört haneli olmalı.") : `${a("Please check", "Kontrol edin")}: ${bad.join(", ")}`, at: Date.now() }; }
    const { code, constraint } = e as { code?: string; constraint?: string };
    if (constraint === "profiles_username_key") return { ok: false, message: usernameTaken(a), at: Date.now() };
    if (code === "23505") return { ok: false, message: a("This already exists.", "Bu kayıt zaten var."), at: Date.now() };
    if (code === "42501") return { ok: false, message: a("Your role can’t do this.", "Rolünüz bu işleme yetkili değil."), at: Date.now() };
    console.error("[admin]", e instanceof Error ? e.message : e);
    return { ok: false, message: a("That didn’t work. Nothing was changed.", "İşlem yapılamadı. Hiçbir şey değişmedi."), at: Date.now() };
  }
}
