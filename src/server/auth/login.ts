import "server-only";
import { cache } from "react";
import { say } from "@/lib/say";
import { tidyUsername } from "@/lib/username";
import { audit } from "../audit";
import { sign } from "../crypto";
import { system } from "../db";
import { rateLimit, rateLimitClear, rateLimitIp } from "../request";
import { auth, panelOf, type Panel, type Role } from "./index";

type Locale = "en" | "tr";
type Account = { id: string; username: string; email: string; role: Role; full_name: string; locale: Locale };
export type Login = { ok: true; to: `/${Panel}` } | { ok: false; status: 401 | 403 | 429 | 503; message: string };

/** The account behind a user name or an email address. Names never contain an "@", so one question answers both. */
export async function findAccount(typed: string): Promise<Account | null> {
  const [p] = await system<Account>("select id, username, email, role, full_name, locale from profiles where active and (username = $1 or email = $2)", [tidyUsername(typed), typed.trim().toLowerCase()]);
  return p ?? null;
}
/** A limit belongs to the account, whichever way it is named. Only a signature is stored: people do type a password into the wrong field. */
export const limitKey = (p: Account | null, typed: string) => sign(`who:${p?.email ?? tidyUsername(typed)}`);

/** Signing in, for the panel on the site and for the login pages. The account decides which panel opens. The door is the login page somebody stands at. */
export async function login(typed: string, password: string, locale: Locale, door: Panel = "client"): Promise<Login> {
  const a = say(locale), late = { ok: false, status: 429, message: a("Too many attempts. Please wait 15 minutes.", "Çok fazla deneme yapıldı. Lütfen 15 dakika bekleyin.") } as const;
  const bad = { ok: false, status: 401, message: typed.includes("@") ? a("Email and password don’t match.", "E-posta ve şifre eşleşmiyor.") : a("Username and password don’t match.\nYour email address works too.", "Kullanıcı adı ve şifre eşleşmiyor.\nE-postanızla da girebilirsiniz.") } as const;
  if (!typed.trim() || !password || typed.length > 200 || password.length > 200) return bad;
  try {
    if (!(await rateLimitIp("login", 30, 900))) return late;
    const p = await findAccount(typed), key = limitKey(p, typed), panel = p ? panelOf(p.role) : door;
    if (!(await rateLimit("login-who", key, 10, 900))) return late;
    // Whoever asks for the studio with a client’s account would find themselves in a panel they didn’t ask for. A client’s panel that is open in this browser stays open.
    const wrongDoor = door === "admin" && panel === "client", email = p?.email ?? "nobody@unknown.invalid";
    // An unknown name costs the same work and gets the same answer as a wrong password.
    const { ok } = await (wrongDoor ? auth.check(email, password) : auth.signIn(panel, email, password));
    if (!p || !ok) { await audit(null, "login.failed", "profiles"); return bad; }
    // Only somebody who knows the password gets to read this.
    if (wrongDoor) { await audit(null, "login.failed", "profiles"); return { ok: false, status: 403, message: a("This is a client account.\nThe admin panel opens with an account of the BLINK team.", "Bu bir müşteri hesabı.\nYönetim paneline BLINK ekibinin hesabıyla girilir.") }; }
    await rateLimitClear("login-who", key);
    await audit({ userId: p.id, email: p.email, role: p.role, fullName: p.full_name, locale }, "login", "profiles", p.id);
    // English is where everybody arrives, Turkish is a choice: whoever signs in in Turkish goes on in Turkish.
    if (locale === "tr" && p.locale !== "tr") await system("update profiles set locale = 'tr' where id = $1", [p.id]);
    return { ok: true, to: `/${panel}` };
  } catch (e) {
    console.error("[auth]", e instanceof Error ? e.message : e);
    return { ok: false, status: 503, message: a("Signing in isn’t possible right now. Please try again later.", "Şu anda giriş yapılamıyor. Lütfen daha sonra yeniden deneyin.") };
  }
}

/** Who is about to choose a password. Shown on that screen, so everybody knows their user name before they need it. */
export const whoChooses = cache(async (panel: Panel, token?: string): Promise<{ username: string; locale: Locale } | null> => {
  const id = await auth.choosingUserId(panel, token).catch(() => null);
  if (!id) return null;
  const [p] = await system<{ username: string; locale: Locale }>("select username, locale from profiles where id = $1 and active", [id]).catch(() => []);
  return p ?? null;
});
