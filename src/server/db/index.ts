import "server-only";
import { Pool, types, type PoolClient, type QueryResultRow } from "pg";
import { env } from "../env";

types.setTypeParser(1082, (v) => v); // date → "YYYY-MM-DD", no timezone surprises
types.setTypeParser(1700, (v) => (v === null ? null : Number(v))); // numeric

const g = globalThis as unknown as { __blinkPool?: Pool };
export const hasDb = () => Boolean(env.databaseUrl);
/** `next build`, as opposed to the running site. */
const building = process.env.NEXT_PHASE === "phase-production-build";

function pool(): Pool {
  if (!env.databaseUrl) throw new DbUnavailable();
  if (!g.__blinkPool) {
    g.__blinkPool = new Pool({
      connectionString: env.databaseUrl,
      max: building ? 2 : process.env.VERCEL ? 3 : 8, // a hosting platform runs many copies of the site side by side
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: building ? 60_000 : 5_000,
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

/**
 * Reads for the public pages. A build makes all of them at once, in many processes, and each one wants the same few rows. With a database
 * in another country the queue would outlast every timeout, so while building, a process asks each question once.
 */
const answers = new Map<string, Promise<QueryResultRow[]>>();
export const published: Sql = async <T extends QueryResultRow>(text: string, params: unknown[] = []) => {
  if (!building) return system<T>(text, params);
  const q = JSON.stringify([text, params]); if (!answers.has(q)) answers.set(q, system(text, params));
  return structuredClone(await answers.get(q)!) as T[]; // a copy, so that no page can change what the next one reads
};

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
