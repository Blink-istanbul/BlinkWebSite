import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PORT = Number(process.env.BLINK_PG_PORT ?? 54611);
export const LOCAL_URL = `postgresql://blink:blink@127.0.0.1:${PORT}/blink`;

/** Load .env.local without a dependency. Real environment variables win. */
export function loadEnv() {
  for (const f of [".env.local", ".env"]) {
    const p = path.join(ROOT, f);
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && process.env[m[1]] === undefined && m[2] !== "") process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}

/** Starts the bundled PostgreSQL. No Docker, no install, data in .data/postgres. */
export async function startLocalPostgres() {
  const dir = path.join(ROOT, ".data", "postgres");
  const portInUse = await new Promise((done) => { const s = net.connect(PORT, "127.0.0.1", () => { s.destroy(); done(true); }); s.on("error", () => done(false)); });
  if (portInUse) {
    // Only ever reuse OUR server. Another project may be listening on the same port.
    const probe = new pg.Client({ connectionString: LOCAL_URL, connectionTimeoutMillis: 2000 });
    let where = null;
    try { await probe.connect(); where = (await probe.query("show data_directory")).rows[0].data_directory; } catch { /* not ours */ } finally { await probe.end().catch(() => {}); }
    if (where && path.resolve(where) === dir) return { stop: async () => {}, reused: true };
    throw new Error(`Port ${PORT} is used by another program. Set BLINK_PG_PORT to a free port and try again.`);
  }
  const { default: EmbeddedPostgres } = await import("embedded-postgres");
  mkdirSync(path.dirname(dir), { recursive: true });
  const db = new EmbeddedPostgres({
    databaseDir: dir, user: "blink", password: "blink", port: PORT, persistent: true,
    initdbFlags: ["--encoding=UTF8", "--locale=C"], postgresFlags: ["-c", "listen_addresses=127.0.0.1"], onLog: () => {}, onError: (e) => { if (e) console.error("[postgres]", String(e).trim()); },
  });
  if (!existsSync(path.join(dir, "PG_VERSION"))) await db.initialise();
  await db.start();
  const c = db.getPgClient(); await c.connect();
  const { rowCount } = await c.query("select 1 from pg_database where datname = 'blink'");
  if (!rowCount) await c.query("create database blink");
  await c.end();
  return { stop: () => db.stop(), reused: false };
}

/** `env` holds DATABASE_SSL and DATABASE_CA_BASE64. The tools for the live site bring their own, because they talk to two databases at once. */
export async function connect(url, env = process.env) {
  const c = new pg.Client({ connectionString: url, ssl: env.DATABASE_SSL === "verify" ? { ca: Buffer.from(env.DATABASE_CA_BASE64 ?? "", "base64").toString("utf8"), rejectUnauthorized: true } : env.DATABASE_SSL === "require" ? { rejectUnauthorized: false } : undefined });
  await c.connect();
  return c;
}

export async function migrate(url, { demo = false, env } = {}) {
  const c = await connect(url, env);
  const log = [];
  try {
    const { rows } = await c.query("select 1 from pg_roles where rolname = 'authenticated'");
    if (!rows.length) await c.query(readFileSync(path.join(ROOT, "db/dev/000_local_roles.sql"), "utf8"));
    await c.query("create table if not exists app_migrations (name text primary key, checksum text not null, applied_at timestamptz not null default now())");
    await c.query("alter table app_migrations enable row level security");
    const dir = path.join(ROOT, "db/migrations");
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) {
      const sql = readFileSync(path.join(dir, f), "utf8");
      const sum = createHash("sha256").update(sql).digest("hex");
      const done = await c.query("select checksum from app_migrations where name = $1", [f]);
      if (done.rowCount) { if (done.rows[0].checksum !== sum) log.push(`! ${f} changed after it was applied`); continue; }
      await c.query("begin");
      try { await c.query(sql); await c.query("insert into app_migrations(name, checksum) values ($1, $2)", [f, sum]); await c.query("commit"); log.push(`✓ ${f}`); }
      catch (e) { await c.query("rollback"); throw new Error(`${f}: ${e.message}`); }
    }
    if (demo) await c.query(readFileSync(path.join(ROOT, "db/dev/001_demo_auth.sql"), "utf8"));
  } finally { await c.end(); }
  return log;
}
