import "server-only";
import { headers } from "next/headers";
import { system } from "./db";
import { ipHash } from "./crypto";

export async function clientIp(): Promise<string> {
  const h = await headers();
  // Vercel and most proxies append the real client address first in this header.
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
}

/** Fixed-window limiter stored in Postgres, so it holds across server instances. */
export async function rateLimit(name: string, key: string, max: number, windowSec: number): Promise<boolean> {
  const bucket = `${name}:${key}`;
  const [row] = await system<{ hits: number }>(
    `insert into rate_limits(bucket, window_start) values ($1, to_timestamp(floor(extract(epoch from now()) / $2::int) * $2::int))
     on conflict (bucket, window_start) do update set hits = rate_limits.hits + 1 returning hits`, [bucket, windowSec]);
  if (Math.random() < 0.02) await system("delete from rate_limits where window_start < now() - interval '1 day'");
  return row.hits <= max;
}
/** After a success the earlier attempts of this account no longer count. */
export const rateLimitClear = (name: string, key: string) => system("delete from rate_limits where bucket = $1", [`${name}:${key}`]);
export const rateLimitIp = async (name: string, max: number, windowSec: number) => rateLimit(name, ipHash(await clientIp()), max, windowSec);

/** Rejects cross-site form posts. Browsers always send Origin on POST. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host")); } catch { return false; }
}
