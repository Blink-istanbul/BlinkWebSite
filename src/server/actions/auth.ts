"use server";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { weakPassword } from "@/lib/password";
import { say } from "@/lib/say";
import { audit } from "../audit";
import { auth, getSession, noMail, panelOf } from "../auth";
import { findAccount, limitKey, login, whoChooses } from "../auth/login";
import { system } from "../db";
import { rateLimit, rateLimitIp } from "../request";
import type { Result } from "@/components/tools/ActionForm";

const Area = z.enum(["client", "admin"]), Loc = z.enum(["en", "tr"]).catch("en");
const read = (f: FormData) => ({ area: Area.parse(f.get("area")), locale: Loc.parse(f.get("locale")) });
const text = (f: FormData, k: string) => { const v = f.get(k); return typeof v === "string" ? v : ""; };

export async function signIn(_: Result, f: FormData): Promise<Result> {
  const { area, locale } = read(f), r = await login(text(f, "username"), text(f, "password"), locale, area);
  if (!r.ok) return { ok: false, message: r.message };
  redirect(r.to);
}

export async function signOut(f: FormData) {
  const { area } = read(f), s = await getSession(area);
  await auth.signOut(area);
  if (s) await audit(s, "logout", "profiles", s.userId);
  redirect(`/${area}/login${s?.locale === "tr" ? "?lang=tr" : ""}`);
}

export async function forgot(_: Result, f: FormData): Promise<Result> {
  const { locale } = read(f), a = say(locale), typed = text(f, "username");
  if (!typed.trim() || typed.length > 200) return { ok: false, message: a("Please type your username or email.", "Kullanıcı adınızı ya da e-postanızı yazın.") };
  if (!(await rateLimitIp("reset", 10, 3600))) return { ok: false, message: a("Too many requests. Please try again later.", "Çok fazla istek. Lütfen daha sonra deneyin.") };
  const p = await findAccount(typed);
  // The link opens the panel of the account, wherever it was asked for. Sent after the answer: neither the words nor the time it takes tell whether an account exists.
  if (p && !noMail(p.email) && (await rateLimit("reset-who", limitKey(p, typed), 3, 3600))) after(() => auth.requestReset(p.email, panelOf(p.role), locale).catch((e) => console.error("[auth]", e instanceof Error ? e.message : e)));
  return { ok: true, message: a("If we know this account, a link is on its way to its email address. Nothing arrived? Write to us and we’ll give you a new password.", "Böyle bir hesap varsa bağlantı, hesabın e-posta adresine yola çıktı. Gelmezse bize yazın, size yeni bir şifre verelim.") };
}

export async function resetPassword(_: Result, f: FormData): Promise<Result> {
  const { area, locale } = read(f), a = say(locale), p = String(f.get("password") ?? "");
  const why = weakPassword(p, (await whoChooses(area, text(f, "token") || undefined))?.username ?? "", a); if (why) return { ok: false, message: why };
  if (p !== String(f.get("again") ?? "")) return { ok: false, message: a("The two passwords are different.", "İki şifre birbirinden farklı.") };
  if (!(await rateLimitIp("set-password", 10, 3600))) return { ok: false, message: a("Too many attempts.", "Çok fazla deneme.") };
  const { ok } = await auth.setPassword(area, p, text(f, "token") || undefined).catch(() => ({ ok: false }));
  if (!ok) return { ok: false, message: a("This link has expired. Please ask for a new one.", "Bağlantının süresi dolmuş. Lütfen yenisini isteyin.") };
  await audit(null, "password.changed", "profiles");
  redirect(`/${area}/login?changed=1${locale === "tr" ? "&lang=tr" : ""}`);
}

export async function setLocale(f: FormData) {
  const { area, locale } = read(f), s = await getSession(area); if (!s) return;
  await system("update profiles set locale = $2 where id = $1", [s.userId, locale]);
  redirect(z.string().regex(/^\/(client|admin)(\/[\w\-/]*)?$/).catch(`/${area}`).parse(f.get("back")));
}
