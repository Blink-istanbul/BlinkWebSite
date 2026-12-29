import "server-only";
import { siteUrl } from "@/lib/routes";

const e = process.env;
export const isProd = e.NODE_ENV === "production";

/**
 * Demo mode = local Postgres, demo login, demo files, e-mail outbox.
 * It can only be active when EVERY condition holds, so it cannot be switched on
 * by accident in a deployment:
 *   1. not running on a hosting platform
 *   2. the public site URL is a loopback address (or unset)
 *   3. the database is on this machine
 *   4. in a production build, BLINK_LOCAL_PREVIEW must be set by scripts/start-local.mjs
 * Requests are additionally refused when their Host header is not a loopback host.
 */
const LOOPBACK = /^(localhost|127\.0\.0\.1|\[::1\]|[a-z]+\.localhost)$/;
const hostOf = (u?: string) => { try { return u ? new URL(u).hostname : null; } catch { return "invalid"; } };

export function demoAllowed(): boolean {
  if (e.VERCEL || e.FLY_APP_NAME || e.RENDER || e.RAILWAY_ENVIRONMENT || e.K_SERVICE) return false;
  const site = hostOf(e.NEXT_PUBLIC_SITE_URL);
  if (site && !LOOPBACK.test(site)) return false;
  const db = hostOf(e.DATABASE_URL);
  if (!db || !LOOPBACK.test(db)) return false;
  if (isProd && e.BLINK_LOCAL_PREVIEW !== "1") return false;
  return true;
}
export const isLoopbackHost = (host: string | null) => LOOPBACK.test((host ?? "").replace(/:\d+$/, ""));

type Adapter<T extends string> = T;
/** An explicit value wins, except that a demo adapter named in a real deployment is ignored. `safe` = usable in production too. */
const pick = <T extends string>(v: string | undefined, allowed: readonly T[], demo: T, prod: T, safe = false): Adapter<T> => {
  if (v && (allowed as readonly string[]).includes(v) && (v !== demo || safe || demoAllowed())) return v as T;
  return demoAllowed() ? demo : prod;
};

export const env = {
  databaseUrl: e.DATABASE_URL || null,
  /** require = encrypted; verify = encrypted and checked against DATABASE_CA_BASE64 (recommended). */
  databaseSsl: e.DATABASE_SSL === "verify" ? { ca: Buffer.from(e.DATABASE_CA_BASE64 ?? "", "base64").toString("utf8"), rejectUnauthorized: true } : e.DATABASE_SSL === "require" ? { rejectUnauthorized: false } : undefined,
  auth: pick(e.AUTH_ADAPTER, ["supabase", "demo"] as const, "demo", "supabase"),
  storage: pick(e.STORAGE_ADAPTER, ["supabase", "local"] as const, "local", "supabase", true),
  drive: pick(e.DRIVE_ADAPTER, ["google", "demo"] as const, "demo", "google"),
  email: pick(e.EMAIL_ADAPTER, ["resend", "outbox"] as const, "outbox", "resend"),
  supabaseUrl: e.NEXT_PUBLIC_SUPABASE_URL || null,
  supabaseAnonKey: e.NEXT_PUBLIC_SUPABASE_ANON_KEY || null,
  supabaseServiceKey: e.SUPABASE_SERVICE_ROLE_KEY || null,
  briefsBucket: e.SUPABASE_BRIEFS_BUCKET || "briefs",
  uploadDir: e.UPLOAD_DIR || ".data/uploads",
  /** No answer of the site is longer than this, in bytes. What is larger travels in pieces: hosters refuse long answers, Hostinger every one over 10 GiB (measured on 29 December 2026). */
  most: (Number(e.DOWNLOAD_LIMIT_GB) || 9) * 1e9,
  googleEmail: e.GOOGLE_SERVICE_ACCOUNT_EMAIL || null,
  googleKey: e.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64 ? Buffer.from(e.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64, "base64").toString("utf8") : null,
  resendKey: e.RESEND_API_KEY || null,
  emailFrom: e.EMAIL_FROM || "BLINK <no-reply@localhost>",
  leadNotifyTo: e.LEAD_NOTIFY_TO || null,
  hubspotToken: e.HUBSPOT_ACCESS_TOKEN || null,
};

/** Where the links in emails lead. With addresses of their own (client.example.com) the panels don't need the public site to be online. */
export const panelUrl = (panel: "client" | "admin") => (e.PANEL_DOMAIN ? `https://${panel}.${e.PANEL_DOMAIN}` : siteUrl);

/** Secret for signatures and salts. Production refuses to run without a real one. */
export function appSecret(): string {
  if (e.APP_SECRET && e.APP_SECRET.length >= 32) return e.APP_SECRET;
  if (demoAllowed()) return "local-development-only-secret-not-for-production";
  throw new Error("APP_SECRET is missing or shorter than 32 characters.");
}
