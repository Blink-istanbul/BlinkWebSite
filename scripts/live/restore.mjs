#!/usr/bin/env node
/**
 * The way back from a backup.
 *   node scripts/live/restore.mjs try <file>        reads it into a database of its own on this computer, shows what is inside, and throws that away again
 *   node scripts/live/restore.mjs live <file>       into the live database, if that is empty: a new Supabase project for example
 *   node tools/live/restore.mjs files <folder>      on a new server: fetches the uploaded files back from Supabase
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LOCAL_URL, connect, migrate, startLocalPostgres } from "../lib-db.mjs";
import { check, each } from "./backup.mjs";
import { BUCKET, Stop, ask, done, env, longUrl, storage } from "./common.mjs";

/** Fills empty tables from a backup, all or nothing, and compares the counts. `people` brings the accounts of Supabase back as well. */
export async function restore(c, file, { people = true } = {}) {
  const head = await check(file), list = Object.keys(head.tables).filter((t) => people || !t.startsWith("auth."));
  const has = new Map((await c.query("select name, checksum from app_migrations")).rows.map((m) => [m.name, m.checksum])), unknown = head.migrations.filter((m) => has.get(m.name) !== m.checksum).map((m) => m.name);
  if (unknown.length) throw new Stop(`Bu yedek daha yeni bir sürümden (${unknown.join(", ")}). Önce veritabanını güncelleyin.`);
  const full = []; for (const t of list) if ((await c.query(`select 1 from ${t} limit 1`)).rowCount) full.push(t);
  if (full.length) throw new Stop(`Veritabanı boş değil (${full.join(", ")}). Üzerine yazmamak için hiçbir şey yüklenmedi.`);
  await c.query("begin");
  try {
    await c.query("set local time zone 'UTC'"); let table = "", rows = []; const columns = {};
    const flush = async () => {
      if (!rows.length) return;
      // Columns that are newer than the backup keep their default, computed ones fill themselves.
      columns[table] ??= (await c.query("select quote_ident(attname) c, attname from pg_attribute where attrelid = $1::regclass and attnum > 0 and not attisdropped and attgenerated = '' order by attnum", [table])).rows.filter((x) => x.attname in rows[0]).map((x) => x.c).join(", ");
      await c.query(`insert into ${table} (${columns[table]}) overriding system value select ${columns[table]} from jsonb_populate_recordset(null::${table}, $1::jsonb)`, [JSON.stringify(rows)]); rows = [];
    };
    await each(file, async (x) => { if (!Array.isArray(x) || !list.includes(x[0])) return; if (x[0] !== table) { await flush(); table = x[0]; } rows.push(x[1]); if (rows.length === 50) await flush(); });
    await flush();
    for (const { t, col } of (await c.query("select attrelid::regclass::text t, quote_ident(attname) col from pg_attribute a join pg_class r on r.oid = a.attrelid join pg_namespace n on n.oid = r.relnamespace where a.attidentity <> '' and n.nspname = 'public'")).rows) await c.query(`select setval(pg_get_serial_sequence($1, $2), coalesce(max(${col}), 1), max(${col}) is not null) from ${t}`, [t, col]);
    for (const t of list) { const { n } = (await c.query(`select count(*)::int n from ${t}`)).rows[0]; if (n !== head.tables[t]) throw new Stop(`${t}: yedekte ${head.tables[t]}, veritabanında ${n} kayıt var. Hiçbir şey yüklenmedi.`); }
    await c.query("commit");
  } catch (x) { await c.query("rollback"); throw x; }
  return head;
}

/** Proves that a backup can be brought back, without touching anything that exists. */
export async function tryOut(file) {
  const db = process.env.BLINK_LOCAL_DB ? null : await startLocalPostgres(), base = process.env.BLINK_LOCAL_DB ?? LOCAL_URL, name = `blink_deneme_${process.pid}`, at = (n) => base.replace(/\/[^/]+$/, `/${n}`);
  const root = await connect(at("postgres"), {});
  try {
    await root.query(`create database ${name}`);
    try {
      await migrate(at(name), { env: {} }); const c = await connect(at(name), {});
      try {
        const head = await restore(c, file, { people: false });
        const clients = (await c.query("select c.name, (select count(*)::int from projects p where p.client_id = c.id) projects, (select count(*)::int from client_members m where m.client_id = c.id) people, (select count(*)::int from folder_mappings f where f.client_id = c.id) folders from clients c order by 1")).rows;
        return { at: head.at, rows: head.rows, accounts: head.tables["auth.users"] ?? 0, clients, leads: head.tables["public.leads"] ?? 0 };
      } finally { await c.end(); }
    } finally { await root.query(`drop database if exists ${name} with (force)`); }
  } finally { await root.end(); if (db && !db.reused) await db.stop(); }
}
export function describe(t) {
  return `${new Date(t.at).toLocaleString("tr-TR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Istanbul" })} yedeği eksiksiz geri yüklendi: ${t.rows} kayıt, ${t.accounts} hesap, ${t.leads} talep.\n${t.clients.map((c) => `  ${c.name}: ${c.projects} proje, ${c.people} kişi, ${c.folders} Drive klasörü`).join("\n")}`;
}

async function live(file) {
  const e = env(); if (!e.DATABASE_URL) throw new Stop("Yayındaki sitenin ayarları bu bilgisayarda yok.");
  const head = await check(file); console.log(`Yedek: ${head.at}, ${head.rows} kayıt.\nHedef: ${new URL(e.DATABASE_URL).host}`);
  if ((await ask("Bu yedeği yayındaki boş veritabanına yüklemek için YÜKLE yazın")) !== "YÜKLE") throw new Stop("Vazgeçildi, hiçbir şey değişmedi.");
  await migrate(longUrl(e), { env: e }); const c = await connect(longUrl(e), e);
  try { await restore(c, file); } finally { await c.end(); }
  console.log("✓ Yedek yüklendi, sayılar tutuyor. Müşteriler eski şifreleriyle girebilir.");
}
/** Walks through the private place at Supabase and writes back every file that is missing here. */
export async function files(dir, e) {
  let n = 0; const walk = async (prefix) => {
    for (let offset = 0; ; offset += 100) {
      const list = await storage(e, "POST", `/object/list/${BUCKET}`, { prefix, limit: 100, offset, sortBy: { column: "name", order: "asc" } });
      for (const f of list) {
        const name = prefix ? `${prefix}/${f.name}` : f.name, to = path.join(dir, name); if (!f.id) { await walk(name); continue; }
        if (existsSync(to)) continue;
        const r = await fetch(`${e.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/${BUCKET}/${name.split("/").map(encodeURIComponent).join("/")}`, { headers: { apikey: e.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${e.SUPABASE_SERVICE_ROLE_KEY}` } });
        if (!r.ok) throw new Stop(`${name} alınamadı (${r.status}).`);
        mkdirSync(path.dirname(to), { recursive: true, mode: 0o750 }); writeFileSync(to, Buffer.from(await r.arrayBuffer()), { mode: 0o600 }); n++;
      }
      if (list.length < 100) return;
    }
  };
  await walk(""); return n;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , what, where] = process.argv;
  try {
    if (!where || !["try", "live", "files"].includes(what)) throw new Stop("Kullanım: restore.mjs try <yedek> | live <yedek> | files <klasör>");
    if (what === "try") console.log(describe(await tryOut(path.resolve(where)))); else if (what === "live") await live(path.resolve(where)); else console.log(`✓ ${await files(path.resolve(where), process.env)} dosya geri geldi.`);
  } catch (e) { console.error(e instanceof Stop ? `\n✗ ${e.message}` : e); process.exitCode = 1; } finally { done(); }
}
