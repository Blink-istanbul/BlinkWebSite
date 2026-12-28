import "server-only";
import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { system } from "../db";
import { demoAllowed, isLoopbackHost, isProd } from "../env";
import { hashPassword, sha256, token, verifyPassword } from "../crypto";
import { sendMail } from "../email";
import type { AuthAdapter, Panel } from "./types";

const COOKIE = { client: "blink_session", admin: "blink_studio" } as const;
const DAYS = 7;

async function guard() {
  const host = (await headers()).get("host");
  if (!demoAllowed() || !isLoopbackHost(host)) throw new Error("The demo login is disabled outside local development.");
}

const link = async (panel: Panel, t: string, locale: string) => `http://${(await headers()).get("host")}/${panel}/reset?token=${t}${locale === "tr" ? "&lang=tr" : ""}`;
async function resetToken(userId: string) {
  const t = token();
  await system("insert into demo_auth.reset_tokens(token_hash, user_id, expires_at) values ($1, $2, now() + interval '2 hours')", [sha256(t), userId]);
  return t;
}

/** Whose password this is. The same work whether or not the account exists. */
async function owner(email: string, password: string) {
  const [row] = await system<{ user_id: string; password_hash: string }>(
    "select c.user_id, c.password_hash from demo_auth.credentials c join profiles p on p.id = c.user_id where p.email = $1 and p.active", [email]);
  const ok = await verifyPassword(password, row?.password_hash ?? (await hashPassword(token(8))));
  return row && ok ? row.user_id : null;
}
const store = async (id: string, hash: string) => {
  await system("insert into demo_auth.credentials(user_id, password_hash) values ($1, $2) on conflict (user_id) do update set password_hash = excluded.password_hash", [id, hash]);
  await system("delete from demo_auth.sessions where user_id = $1", [id]);
};

/** Development login. Credentials live in the demo_auth schema, which production never creates. */
export const demoAuth: AuthAdapter = {
  async signIn(panel, email, password) {
    await guard();
    const id = await owner(email, password);
    if (!id) return { ok: false };
    const t = token();
    await system("insert into demo_auth.sessions(token_hash, user_id, expires_at) values ($1, $2, now() + make_interval(days => $3))", [sha256(t), id, DAYS]);
    (await cookies()).set(COOKIE[panel], t, { httpOnly: true, sameSite: "lax", secure: isProd && !demoAllowed(), path: "/", maxAge: DAYS * 86400 });
    return { ok: true };
  },
  async check(email, password) { await guard(); return { ok: !!(await owner(email, password)) }; },
  async signOut(panel) {
    const jar = await cookies();
    const t = jar.get(COOKIE[panel])?.value;
    if (t) await system("delete from demo_auth.sessions where token_hash = $1", [sha256(t)]);
    jar.delete(COOKIE[panel]);
  },
  async currentUserId(panel) {
    const t = (await cookies()).get(COOKIE[panel])?.value;
    if (!t) return null;
    await guard();
    const [row] = await system<{ user_id: string }>("select user_id from demo_auth.sessions where token_hash = $1 and expires_at > now()", [sha256(t)]);
    return row?.user_id ?? null;
  },
  async requestReset(email, panel, locale) {
    await guard();
    const [u] = await system<{ id: string; username: string }>("select id, username from profiles where email = $1 and active", [email]);
    if (u) await sendMail({ template: "reset", to: email, locale, data: { url: await link(panel, await resetToken(u.id), locale), username: u.username } });
  },
  async setPassword(_panel, password, t) {
    await guard();
    let userId: string | null = null;
    if (t) {
      const [row] = await system<{ user_id: string }>("delete from demo_auth.reset_tokens where token_hash = $1 and expires_at > now() returning user_id", [sha256(t)]);
      userId = row?.user_id ?? null;
    }
    if (!userId) return { ok: false };
    await store(userId, await hashPassword(password));
    return { ok: true };
  },
  async choosingUserId(_panel, t) {
    if (!t) return null;
    await guard();
    const [row] = await system<{ user_id: string }>("select user_id from demo_auth.reset_tokens where token_hash = $1 and expires_at > now()", [sha256(t)]);
    return row?.user_id ?? null;
  },
  async invite(email, panel, locale, username, onCreated) {
    await guard();
    const id = randomUUID();
    await onCreated(id);
    await sendMail({ template: "invite", to: email, locale, data: { url: await link(panel, await resetToken(id), locale), username } });
    return id;
  },
  async create(_email, password, _username, onCreated) {
    await guard();
    const id = randomUUID(), hash = await hashPassword(password);
    await onCreated(id); await store(id, hash);
    return id;
  },
  async assignPassword(id, password) { await guard(); await store(id, await hashPassword(password)); },
  // Password, sessions and links hang on the profile and have gone with it.
  async remove() { await guard(); },
};
