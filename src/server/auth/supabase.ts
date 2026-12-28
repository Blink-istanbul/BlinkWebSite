import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { system } from "../db";
import { env, panelUrl } from "../env";
import { sessionCookie, sessionName } from "./cookie";
import type { AuthAdapter, Panel } from "./types";

function place(): [url: string, key: string] {
  if (!env.supabaseUrl || !env.supabaseAnonKey) throw new Error("Supabase is selected as auth adapter but its URL or anon key is missing.");
  return [env.supabaseUrl, env.supabaseAnonKey];
}
export async function supabaseServer(panel: Panel) {
  const jar = await cookies();
  return createServerClient(...place(), {
    cookieOptions: { ...sessionCookie, name: sessionName[panel] },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => { try { list.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch { /* read-only context: refreshed on the next action */ } },
    },
  });
}
const admin = () => {
  if (!env.supabaseUrl || !env.supabaseServiceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY is required to invite users.");
  return createClient(env.supabaseUrl, env.supabaseServiceKey, { auth: { persistSession: false, autoRefreshToken: false } });
};
const callback = (panel: Panel) => `${panelUrl(panel)}/api/auth/callback?next=/${panel}/reset`;

export const supabaseAuth: AuthAdapter = {
  async signIn(panel, email, password) { const { error } = await (await supabaseServer(panel)).auth.signInWithPassword({ email, password }); return { ok: !error }; },
  // This one never sees the cookies, so whatever is open in the browser stays open. The session it needs for a moment ends right away.
  async check(email, password) {
    const { auth } = createClient(...place(), { auth: { persistSession: false, autoRefreshToken: false } }), { error } = await auth.signInWithPassword({ email, password });
    if (!error) await auth.signOut({ scope: "local" });
    return { ok: !error };
  },
  // Without "local" it would end every session of this account, on every device.
  async signOut(panel) { await (await supabaseServer(panel)).auth.signOut({ scope: "local" }); },
  // getUser() verifies the token with Supabase; getSession() would trust the cookie.
  async currentUserId(panel) { const { data } = await (await supabaseServer(panel)).auth.getUser(); return data.user?.id ?? null; },
  async requestReset(email, panel) { await (await supabaseServer(panel)).auth.resetPasswordForEmail(email, { redirectTo: callback(panel) }); },
  async setPassword(panel, password) { const { error } = await (await supabaseServer(panel)).auth.updateUser({ password }); return { ok: !error }; },
  // The link in the email has already opened a session when the password screen appears.
  async choosingUserId(panel) { return this.currentUserId(panel); },
  async invite(email, panel, _locale, username, onCreated) {
    // Supabase sends this one. Its template can greet people with {{ .Data.username }}.
    const { data, error } = await admin().auth.admin.inviteUserByEmail(email, { redirectTo: callback(panel), data: { username } });
    if (error || !data.user) throw new Error(error?.message ?? "Invitation failed");
    await onCreated(data.user.id);
    return data.user.id;
  },
  async create(email, password, username, onCreated) {
    const { data, error } = await admin().auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { username } });
    if (error || !data.user) throw new Error(error?.message ?? "The account could not be created");
    // Without its profile an identity is good for nothing and would only block the address.
    try { await onCreated(data.user.id); } catch (e) { await admin().auth.admin.deleteUser(data.user.id).catch(() => {}); throw e; }
    return data.user.id;
  },
  async assignPassword(id, password) {
    const { error } = await admin().auth.admin.updateUserById(id, { password }); if (error) throw new Error(error.message);
    // Supabase ends the open sessions by itself when an admin sets a password. This is the second lock: if the database role may not do it, the new password still stands.
    await system("delete from auth.sessions where user_id = $1", [id]).catch((e: Error) => console.error("[auth]", e.message));
  },
  async remove(id) { const { error } = await admin().auth.admin.deleteUser(id); if (error) throw new Error(error.message); },
};
