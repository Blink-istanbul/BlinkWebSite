import { existsSync } from "node:fs";
import path from "node:path";
import { LOCAL_URL, ROOT, connect, loadEnv, migrate, startLocalPostgres } from "./lib-db.mjs";
import { gaps, isLocal } from "./ready.mjs";
import { seed } from "./seed.mjs";

const say = (text) => { console.error(`\n${text}\n`); process.exit(1); };
/** The database of this computer, if somebody has worked with it before. After `npm test` there is one too, but an empty one. */
export async function localDb() {
  if (!existsSync(path.join(ROOT, ".data/postgres/PG_VERSION"))) return null;
  const db = await startLocalPostgres(), c = await connect(LOCAL_URL, {});
  const { y } = (await c.query("select to_regclass('public.cms_entries') is not null as y")).rows[0], full = y && (await c.query("select 1 from cms_entries limit 1")).rowCount > 0; await c.end();
  if (full) return db; if (!db.reused) await db.stop(); return null;
}
/**
 * Decides which data the site opens with, and says so.
 *   the settings of the live site in .env.local → the real content and the real clients
 *   a local database that has content already → that one
 *   neither → nothing starts. Invented data only comes to those who ask for it: npm run demo
 */
export async function prepare({ demo = false } = {}) {
  loadEnv(); const url = process.env.DATABASE_URL;
  if (url) {
    if (demo) say("Bu klasörde gerçek ayarlar var (.env.local), demo veriler onlarla karışmasın diye açılmadı. Demo için dosyayı bir süreliğine başka yere taşıyın.");
    if (!isLocal(url)) { const bad = gaps(); if (bad.length) say(`Ayarlarda eksik var:\n${bad.map((b) => `  · ${b}`).join("\n")}\n\nHepsine birden bakmak için: npm run check`); console.log("Veriler: yayındaki veritabanı. Panelde yaptığınız her değişiklik gerçektir."); }
    return { stop: async () => {} };
  }
  const own = await localDb();
  if (!own && !demo) say("Bu kopyaya henüz veri bağlanmadı.\n\nGerçek siteyi açmak için BLINK’ten aldığınız ayar dosyasını bu klasöre .env.local adıyla koyun ve komutu yeniden çalıştırın.\nBağlantıyı denetlemek için: npm run check\n\nYalnızca koda bakacaksanız uydurma müşterilerle de açılır: npm run demo");
  const db = own ?? await startLocalPostgres();
  process.env.DATABASE_URL = LOCAL_URL;
  (await migrate(LOCAL_URL, { demo: true })).forEach((l) => console.log(l));
  await seed(LOCAL_URL, { demo: true });
  console.log("Veriler: bu bilgisayardaki yerel veritabanı. Yayındaki siteye bağlı değil.");
  return db;
}
