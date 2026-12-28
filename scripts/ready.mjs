#!/usr/bin/env node
/**
 * Is the real site connected? Looks at the settings, the database, the sign-in, the places for files and the services behind them.
 * It only looks: nothing is written anywhere, and the value of a setting never appears.
 *   npm run check
 */
import { readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, connect, loadEnv } from "./lib-db.mjs";

/** A reason in one sentence, for people. Everything else is a bug and shows its stack. */
export class NotReady extends Error {}

const HERE = /^(localhost|127\.0\.0\.1|\[::1\]|[a-z]+\.localhost)$/, host = (u) => { try { return new URL(u).hostname; } catch { return ""; } };
/** An address on this computer. Everything else is the real thing. */
export const isLocal = (url) => HERE.test(host(url));
/** Supabase has a key for browsers and one that opens everything. Both exist in an old and a new spelling. */
const opensEverything = (key) => { if (/^sb_secret_/.test(key)) return true; try { return JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role === "service_role"; } catch { return false; } };

export const HOW = "Değerler, BLINK’ten alınan ayar dosyasındadır: bilgisayarda bu klasöre .env.local adıyla konur, barındırma hizmetinde ortam değişkenlerine girilir. Adımlar: DEPLOYMENT.md, “Depodan yayınlamak”.";

/** What is missing in the settings or can't be right, one line each. */
export function gaps(e = process.env) {
  const out = [], v = (k) => e[k] ?? "", add = (k, why) => out.push(`${k}: ${why}`);
  for (const k of ["NEXT_PUBLIC_SITE_URL", "DATABASE_URL", "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY", "APP_SECRET"]) if (!v(k)) add(k, "yok");
  const site = v("NEXT_PUBLIC_SITE_URL"), db = v("DATABASE_URL"), open = v("NEXT_PUBLIC_SUPABASE_ANON_KEY"), secret = v("SUPABASE_SERVICE_ROLE_KEY");
  if (site && !isLocal(site) && !/^https:\/\/[^/\s]+$/.test(site)) add("NEXT_PUBLIC_SITE_URL", "https:// ile başlamalı ve sonunda / olmamalı");
  else if (/(^|\.)example\.com$/.test(host(site))) add("NEXT_PUBLIC_SITE_URL", "hâlâ örnek adres");
  if (db && !host(db)) add("DATABASE_URL", "geçerli bir bağlantı adresi değil");
  if (db && !isLocal(db) && !["verify", "require"].includes(v("DATABASE_SSL"))) add("DATABASE_SSL", "verify olmalı, yoksa bağlantı şifresiz kalır");
  if (v("DATABASE_SSL") === "verify" && !v("DATABASE_CA_BASE64")) add("DATABASE_CA_BASE64", "yok, DATABASE_SSL=verify bunu ister");
  if (opensEverything(open)) add("NEXT_PUBLIC_SUPABASE_ANON_KEY", "burada gizli anahtar duruyor ve sayfalarla herkese giderdi. Herkese açık olanı (sb_publishable_) yazın, gizli olanı Supabase’de yenileyin");
  if (/^sb_publishable_/.test(secret)) add("SUPABASE_SERVICE_ROLE_KEY", "burada herkese açık anahtar duruyor, gizli olanı (sb_secret_) yazın");
  if (v("APP_SECRET") && v("APP_SECRET").length < 32) add("APP_SECRET", "en az 32 karakter olmalı");
  if ((e.VERCEL || e.NETLIFY) && v("STORAGE_ADAPTER") === "local") add("STORAGE_ADAPTER", "supabase olmalı, bu barındırma yüklenen dosyaları saklamaz");
  return out;
}

/** What the database says: how much is in it, and which steps of its structure this code has and it doesn't. */
export async function database(e = process.env) {
  let c; try { c = await connect(e.DATABASE_URL, e); } catch (x) { throw new NotReady(`Veritabanına bağlanılamadı: ${x.message}`); }
  try {
    const known = (await c.query("select to_regclass('public.app_migrations') is not null as y")).rows[0].y, have = new Set(known ? (await c.query("select name from app_migrations")).rows.map((r) => r.name) : []);
    const behind = readdirSync(path.join(ROOT, "db/migrations")).filter((f) => f.endsWith(".sql") && !have.has(f)).sort();
    const n = have.has("001_init.sql") ? (await c.query("select (select count(*)::int from cms_entries) texts, (select count(*)::int from clients where not is_demo) clients, (select count(*)::int from projects p join clients k on k.id = p.client_id where not k.is_demo) projects")).rows[0] : { texts: 0, clients: 0, projects: 0 };
    return { ...n, behind };
  } finally { await c.end(); }
}

/** Before a build: a reason to stop, rather than a published site that isn't connected. `next` says that the caller brings the structure up to date itself. */
export async function insist(e = process.env, { next = false } = {}) {
  const bad = gaps(e); if (bad.length) throw new NotReady(`Site gerçek verilere bağlı değil, bu yüzden derlenmedi. Düzeltilecek ayarlar:\n${bad.map((b) => `  · ${b}`).join("\n")}\n\n${HOW}`);
  const d = await database(e);
  if (!d.texts) throw new NotReady("Veritabanına bağlanıldı ama içinde sitenin içeriği yok. DATABASE_URL doğru projeyi mi gösteriyor?");
  if (d.behind.length && !next) throw new NotReady(`Veritabanının yapısı koddan geride: ${d.behind.join(", ")}\nBLINK’e haber verip şunu çalıştırın, sonra yeniden derleyin: npm run db:migrate`);
  return d;
}
export const summary = (d) => `${d.texts} içerik, ${d.clients} müşteri, ${d.projects} proje`;

// ── npm run check ────────────────────────────────────────────────────────────
async function check(e) {
  let failed = false; const line = (mark, t) => { if (mark === "✗") failed = true; console.log(`  ${mark} ${t}`); };
  const bad = gaps(e); if (bad.length) { bad.forEach((b) => line("✗", b)); console.log(`\n${HOW}\n`); return 1; }
  line("✓", `Ayarlar tamam, site adresi ${e.NEXT_PUBLIC_SITE_URL}`);
  const d = await database(e).catch((x) => { if (!(x instanceof NotReady)) throw x; line("✗", x.message); return null; });
  if (d) { line(d.texts ? "✓" : "✗", d.texts ? `Veritabanı: ${summary(d)}` : "Veritabanı boş"); if (d.behind.length) line("✗", `Veritabanının yapısı koddan geride: ${d.behind.join(", ")}. Komut: npm run db:migrate`); else line("✓", "Veritabanının yapısı kodla aynı"); }

  const ask = async (where, key) => { try { const r = await fetch(e.NEXT_PUBLIC_SUPABASE_URL + where, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(15_000) }); return r.ok ? await r.json() : null; } catch { return null; } };
  const join = await fetch(`${e.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: e.NEXT_PUBLIC_SUPABASE_ANON_KEY }, signal: AbortSignal.timeout(15_000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  line(join?.external?.email ? "✓" : "✗", join?.external?.email ? "Giriş servisi çalışıyor" : "Giriş servisi yanıt vermedi. NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_ANON_KEY aynı projenin mi?");
  if (join && !join.disable_signup) line("✗", "Dışarıdan üyelik açık. Supabase’de Authentication → Sign In / Providers altında kapatın");
  const areas = await ask("/storage/v1/bucket", e.SUPABASE_SERVICE_ROLE_KEY); if (!areas) line("✗", "Supabase gizli anahtarı kabul etmedi: SUPABASE_SERVICE_ROLE_KEY");
  if (e.STORAGE_ADAPTER === "local") line("✓", "Yüklenen dosyalar sunucunun diskinde duracak: UPLOAD_DIR kalıcı ve yedekli olmalı");
  else if (areas) {
    const want = [e.SUPABASE_BRIEFS_BUCKET || "briefs", e.SUPABASE_MEDIA_BUCKET || "media"], none = want.filter((w) => !areas.some((a) => a.id === w)), open = areas.filter((a) => want.includes(a.id) && a.public).map((a) => a.id);
    if (open.length) line("✗", `Dosya alanı herkese açık: ${open.join(", ")}. Supabase’de özel (private) yapın`);
    if (none.length) line("✗", `Yüklenen dosyaların yeri yok: ${none.join(", ")}. Supabase → Storage’da bu adla özel (private) alan açın`); else if (!open.length) line("✓", "Yüklenen dosyaların yeri hazır ve dışarıya kapalı");
  }

  if (!e.GOOGLE_SERVICE_ACCOUNT_EMAIL || !e.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64) line("!", "Google Drive anahtarı yok: panellerde Arşiv ve Belgeler boş kalır");
  else if (d) {
    const { JWT } = await import("google-auth-library"), g = new JWT({ email: e.GOOGLE_SERVICE_ACCOUNT_EMAIL, key: Buffer.from(e.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64, "base64").toString("utf8"), scopes: ["https://www.googleapis.com/auth/drive.readonly"] });
    const c = await connect(e.DATABASE_URL, e); let refs; try { refs = (await c.query("select distinct folder_ref r from folder_mappings where provider = 'google'")).rows.map((x) => x.r); } finally { await c.end(); }
    try { await g.authorize(); const ok = (await Promise.all(refs.map((r) => g.request({ url: `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(r)}?fields=id&supportsAllDrives=true` }).then(() => true, () => false)))).filter(Boolean).length; line(ok === refs.length ? "✓" : "✗", `Google Drive: ${refs.length} klasörden ${ok} tanesi açılıyor`); }
    catch (x) { line("✗", `Google Drive anahtarı çalışmıyor: ${x.message}`); }
  }
  if (e.RESEND_API_KEY) line("✓", "E-posta anahtarı var"); else line("!", "RESEND_API_KEY yok: talepler panele düşer, e-posta gönderilmez");
  console.log(failed ? "\nİşaretli satırlar düzelmeden yayına almayın.\n" : "\nGerçek veriler bağlı.\n"); return failed ? 1 : 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  loadEnv(); let e = process.env, from = ".env.local ya da ortam değişkenleri";
  // BLINK's own computer works with a local database and keeps the settings of the live site apart.
  if (!e.DATABASE_URL) { const live = (await import("./live/common.mjs")).env(); if (live.DATABASE_URL) { e = live; from = ".data/live/site.env"; } }
  console.log(`\nGerçek veriler bağlı mı? (${from})\n`); process.exitCode = await check(e);
}
