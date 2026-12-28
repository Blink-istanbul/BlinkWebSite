import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { env } from "../env";
import { system } from "../db";
import { demoAuth } from "./demo";
import { supabaseAuth } from "./supabase";
import { panelOf, type AuthAdapter, type Panel, type Role, type Session } from "./types";

export { noMail, panelOf } from "./types";
export type { Panel, Role, Session } from "./types";
export const auth: AuthAdapter = env.auth === "demo" ? demoAuth : supabaseAuth;

/** Who is signed in to this panel, read once per request. Deactivated accounts have no session. */
export const getSession = cache(async (panel: Panel): Promise<Session | null> => {
  const id = await auth.currentUserId(panel).catch(() => null);
  if (!id) return null;
  const [p] = await system<{ email: string; full_name: string; role: Role; locale: "en" | "tr" }>("select email, full_name, role, locale from profiles where id = $1 and active", [id]);
  // The role has the last word: an account opens its own panel and never the other one.
  return p && panelOf(p.role) === panel ? { userId: id, email: p.email, fullName: p.full_name, role: p.role, locale: p.locale } : null;
});

const STAFF: Role[] = ["super_admin", "admin", "editor", "sales_manager"];
/** Which roles may open which admin area. RLS enforces the same rules in the database. */
export const AREAS = {
  overview: STAFF,
  leads: ["super_admin", "admin", "sales_manager"],
  clients: ["super_admin", "admin", "sales_manager"],
  projects: ["super_admin", "admin", "sales_manager"],
  proposals: ["super_admin", "admin", "sales_manager"],
  invoices: ["super_admin", "admin"],
  content: ["super_admin", "admin", "editor"],
  media: ["super_admin", "admin", "editor"],
  settings: ["super_admin", "admin"],
  users: ["super_admin", "admin"],
  audit: ["super_admin", "admin"],
} satisfies Record<string, Role[]>;
export type Area = keyof typeof AREAS;
export const can = (s: Session, area: Area) => (AREAS[area] as Role[]).includes(s.role);

/** The site never guesses a language. Somebody who is sent to the door hasn’t had the chance to choose one yet, so there the browser may say which. */
const door = async (panel: Panel) => `/${panel}/login${/^tr\b/i.test((await headers()).get("accept-language") ?? "") ? "?lang=tr" : ""}`;

export async function requireStaff(area: Area = "overview"): Promise<Session> {
  const s = await getSession("admin");
  if (!s) redirect(await door("admin"));
  if (!can(s, area)) notFound();
  return s;
}
export async function requireClient(): Promise<Session> {
  const s = await getSession("client");
  if (!s) redirect(await door("client"));
  return s;
}
