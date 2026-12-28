import "server-only";
import { Pool, types, type PoolClient, type QueryResultRow } from "pg";
import { env } from "../env";

types.setTypeParser(1082, (v) => v); // date → "YYYY-MM-DD", no timezone surprises
types.setTypeParser(1700, (v) => (v === null ? null : Number(v))); // numeric

const g = globalThis as unknown as { __blinkPool?: Pool };
export const hasDb = () => Boolean(env.databaseUrl);

function pool(): Pool {
  if (!env.databaseUrl) throw new DbUnavailable();
  if (!g.__blinkPool) {
    g.__blinkPool = new Pool({
      connectionString: env.databaseUrl,
      max: 8,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 5_000,
      ssl: env.databaseSsl,
    });
    // A connection that breaks while nobody uses it, because the database restarts for example. The pool opens another one by itself; without a listener it would count as a crash.
    g.__blinkPool.on("error", (e) => console.error("[db]", e.message));
  }
  return g.__blinkPool;
}

export class DbUnavailable extends Error {
  constructor() { super("Database is not configured"); this.name = "DbUnavailable"; }
}

export type Sql = <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<T[]>;
const wrap = (c: Pool | PoolClient): Sql => async <T extends QueryResultRow>(text: string, params: unknown[] = []) => (await c.query<T>(text, params as never[])).rows;

/**
 * Trusted server access. Bypasses row level security: use it only for public
 * content reads, storing inquiries, rate limits, audit entries and auth plumbing.
 */
export const system: Sql = (text, params) => wrap(pool())(text, params);

export async function systemTx<T>(fn: (sql: Sql) => Promise<T>): Promise<T> {
  const c = await pool().connect();
  try {
    await c.query("begin");
    const out = await fn(wrap(c));
    await c.query("commit");
    return out;
  } catch (err) { await c.query("rollback").catch(() => {}); throw err; } finally { c.release(); }
}

/** Every portal and admin query runs here: a transaction as role `authenticated`, with the user's id, under RLS. */
export async function asUser<T>(userId: string, fn: (sql: Sql) => Promise<T>): Promise<T> {
  const c = await pool().connect();
  try {
    await c.query("begin");
    await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: userId, role: "authenticated" })]);
    await c.query("set local role authenticated");
    const out = await fn(wrap(c));
    await c.query("commit");
    return out;
  } catch (err) { await c.query("rollback").catch(() => {}); throw err; } finally { c.release(); }
}
