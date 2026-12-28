#!/usr/bin/env node
/**
 * The nightly backup, started on the server by blink-backup.timer:  node tools/live/backup.mjs /var/lib/blink
 * Where the site runs somewhere else, any computer with the settings file can do it:  npm run backup -- <folder>
 * 1. Every table and the accounts go into one compressed file. The last 14 nights and the first one of 12 months stay.
 * 2. Files that visitors sent or the studio uploaded exist on this server only, so new ones are copied to a private place at Supabase.
 * backup.json says how it went. The admin shows that, and a failure also sends an email to the studio.
 */
import { createReadStream, createWriteStream, existsSync, mkdirSync, openAsBlob, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { createGunzip, createGzip } from "node:zlib";
import { ROOT, connect, loadEnv } from "../lib-db.mjs";
import { BUCKET, call, env, longUrl, storage, today } from "./common.mjs";

const NIGHTS = 14, MONTHS = 12, MAX = 50 * 1024 * 1024, DAY = 864e5;

/** Parents before children: a restore then never meets a project whose client isn't there yet. */
async function tables(c) {
  const name = (n, r) => `${n}.nspname || '.' || ${r}.relname`;
  let rest = (await c.query(`select ${name("n", "r")} t from pg_class r join pg_namespace n on n.oid = r.relnamespace where r.relkind = 'r' and (n.nspname = 'public' and r.relname not in ('app_migrations', 'rate_limits') or n.nspname = 'auth' and r.relname in ('users', 'identities')) order by 1`)).rows.map((r) => r.t);
  const links = (await c.query(`select ${name("cn", "cr")} child, ${name("pn", "pr")} parent from pg_constraint k join pg_class cr on cr.oid = k.conrelid join pg_namespace cn on cn.oid = cr.relnamespace join pg_class pr on pr.oid = k.confrelid join pg_namespace pn on pn.oid = pr.relnamespace where k.contype = 'f' and k.conrelid <> k.confrelid`)).rows, out = [];
  while (rest.length) {
    const free = rest.filter((t) => !links.some((l) => l.child === t && rest.includes(l.parent))); if (!free.length) throw new Error(`Tables depend on each other in a circle: ${rest.join(", ")}`);
    out.push(...free); rest = rest.filter((t) => !free.includes(t));
  }
  return out;
}
async function* lines(c, head) {
  yield `${JSON.stringify(head)}\n`; let n = 0;
  for (const t of Object.keys(head.tables)) {
    await c.query(`declare list no scroll cursor for select to_jsonb(t)::text j from ${t} t`);
    for (let rows; (rows = (await c.query("fetch 100 from list")).rows).length; ) for (const { j } of rows) { n++; yield `["${t}",${j}]\n`; }
    await c.query("close list");
  }
  yield `${JSON.stringify({ end: n })}\n`;
}
/** Hands every line of a backup to `take`. A file that breaks off is an error, not a shorter backup. */
export async function each(file, take) {
  await pipeline(createReadStream(file), createGunzip(), async (src) => {
    let rest = ""; src.setEncoding("utf8");
    for await (const d of src) { const l = (rest + d).split("\n"); rest = l.pop(); for (const x of l) await take(JSON.parse(x)); }
    if (rest) throw new Error("The file breaks off.");
  });
}
/** Reads a backup from beginning to end and counts. Returns what it is made of. */
export async function check(file) {
  let head = null, end = null; const n = {};
  await each(file, (x) => { if (!head) head = x; else if (Array.isArray(x)) n[x[0]] = (n[x[0]] ?? 0) + 1; else end = x.end; });
  const sum = Object.values(n).reduce((a, b) => a + b, 0);
  if (head?.format !== 1 || end !== sum || Object.entries(head.tables).some(([t, k]) => (n[t] ?? 0) !== k)) throw new Error("The backup is not complete.");
  return { ...head, rows: sum };
}

export async function database(dir, e) {
  const c = await connect(longUrl(e), e), file = path.join(dir, `blink-${today()}.jsonl.gz`), half = `${file}.half`;
  try {
    // One moment in time for all tables, however long the writing takes.
    await c.query("begin isolation level repeatable read read only"); await c.query("set local time zone 'UTC'");
    const list = {}; for (const t of await tables(c)) list[t] = (await c.query(`select count(*)::int n from ${t}`)).rows[0].n;
    const head = { format: 1, at: new Date().toISOString(), site: e.NEXT_PUBLIC_SITE_URL, migrations: (await c.query("select name, checksum from app_migrations order by name")).rows, tables: list };
    await pipeline(Readable.from(lines(c, head)), createGzip({ level: 9 }), createWriteStream(half, { mode: 0o600 }));
  } finally { await c.query("rollback").catch(() => {}); await c.end().catch(() => {}); }
  const { rows } = await check(half); renameSync(half, file);
  return { rows, size: statSync(file).size };
}
export function tidy(dir) {
  const all = readdirSync(dir).filter((f) => /^blink-\d{4}-\d\d-\d\d\.jsonl\.gz$/.test(f)).sort(), first = new Map();
  for (const f of all) if (!first.has(f.slice(6, 13))) first.set(f.slice(6, 13), f);
  const keep = new Set([...all.slice(-NIGHTS), ...[...first.values()].slice(-MONTHS)]);
  for (const f of all) if (!keep.has(f)) rmSync(path.join(dir, f));
  return keep.size;
}

/** Copies what is new, and after a move to another Supabase project everything. Whatever is deleted here, with an inquiry for example, leaves the copy 30 days later. */
export async function files(dir, e, now = Date.now()) {
  const list = path.join(dir, "backups", "files.json"), to = e.NEXT_PUBLIC_SUPABASE_URL, known = existsSync(list) ? JSON.parse(readFileSync(list, "utf8")) : {}, sent = known.files && known.to === to ? known.files : {}, here = new Map(), out = { files: 0, sent: 0, big: 0 };
  for (const top of ["uploads", "media"]) for (const f of existsSync(path.join(dir, top)) ? readdirSync(path.join(dir, top), { recursive: true, withFileTypes: true }) : []) if (f.isFile()) { const p = path.join(f.parentPath, f.name); here.set(path.relative(dir, p), p); }
  out.files = here.size;
  try {
    for (const [name, p] of here) {
      const { size, mtimeMs } = statSync(p), tag = `${size}-${Math.round(mtimeMs)}`; if (sent[name]?.tag === tag) { delete sent[name].gone; continue; }
      if (size > MAX) { out.big++; continue; }
      await storage(e, "POST", `/object/${BUCKET}/${name.split("/").map(encodeURIComponent).join("/")}`, await openAsBlob(p), { "Content-Type": "application/octet-stream", "x-upsert": "true" });
      sent[name] = { tag }; out.sent++;
    }
    for (const name of Object.keys(sent)) if (!here.has(name)) {
      if (!sent[name].gone) sent[name].gone = now;
      else if (now - sent[name].gone > 30 * DAY) { await storage(e, "DELETE", `/object/${BUCKET}`, { prefixes: [name] }); delete sent[name]; }
    }
  } finally { writeFileSync(`${list}.new`, JSON.stringify({ to, files: sent }), { mode: 0o600 }); renameSync(`${list}.new`, list); }
  return out;
}

const RESEND = process.env.RESEND_API ?? "https://api.resend.com";
const tell = (e, text) => (e.RESEND_API_KEY && e.LEAD_NOTIFY_TO ? call(RESEND, e.RESEND_API_KEY, "POST", "/emails", { from: e.EMAIL_FROM, to: [e.LEAD_NOTIFY_TO], subject: "BLINK: gece yedeği alınamadı", text }) : null);

async function main(dir, e) {
  mkdirSync(path.join(dir, "backups"), { recursive: true, mode: 0o700 });
  const report = path.join(dir, "backup.json"), before = existsSync(report) ? JSON.parse(readFileSync(report, "utf8")) : {}, now = { at: new Date().toISOString(), ok: false, last: before.last ?? null }, wrong = [];
  try { Object.assign(now, await database(path.join(dir, "backups"), e), { last: now.at }); now.kept = tidy(path.join(dir, "backups")); } catch (x) { wrong.push(`Veritabanı: ${x.message}`); }
  try { Object.assign(now, await files(dir, e)); } catch (x) { wrong.push(`Yüklenen dosyalar: ${x.message}`); }
  now.ok = !wrong.length; if (wrong.length) now.error = wrong.join("\n").slice(0, 600);
  writeFileSync(`${report}.new`, JSON.stringify(now), { mode: 0o640 }); renameSync(`${report}.new`, report);
  if (process.env.npm_lifecycle_event !== "backup") console.log(JSON.stringify(now));
  else console.log(now.ok ? `✓ Yedek alındı: ${path.join(dir, "backups", `blink-${today()}.jsonl.gz`)}, ${now.rows} kayıt. Son 14 gün ve 12 ayın ilk yedeği saklanır.\nİçinde müşteri kayıtları var, kimseye göndermeyin. Supabase’e yüklenen dosyalar (form ekleri, panelden yüklenen görseller) bu yedekte yok.` : `✗ ${now.error}`);
  if (now.ok) return;
  await tell(e, `Bu gece yedek alınırken bir sorun çıktı.\n\n${now.error}\n\nVeritabanının son tam yedeği: ${now.last ? new Date(now.last).toLocaleString("tr-TR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Istanbul" }) : "yok"}\nSite çalışmaya devam ediyor. Durum: ${e.PANEL_DOMAIN ? `https://admin.${e.PANEL_DOMAIN}` : `${e.NEXT_PUBLIC_SITE_URL}/admin`}`)?.catch((x) => console.error(x.message));
  process.exitCode = 1;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  loadEnv(); const e = process.env.DATABASE_URL ? process.env : env(), server = "/var/lib/blink"; // systemd brings the settings on the server, .env.local elsewhere
  if (!e.DATABASE_URL) { console.error("\n✗ Yedeklenecek veritabanı belli değil: BLINK’ten aldığınız ayar dosyasını bu klasöre .env.local adıyla koyun.\n"); process.exit(1); }
  await main(path.resolve(process.argv[2] ?? (existsSync(server) ? server : path.join(ROOT, ".data/yedek"))), e);
}
