#!/usr/bin/env node
/**
 * Everything the live site needs, one step after the other. Without a step it says where things stand.
 *   npm run live
 *   npm run live -- setup
 */
import { Stop, done, state } from "./live/common.mjs";

const day = (d) => (d ? new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "Europe/Istanbul" }).format(new Date(d)) : "");
const STEPS = [
  ["setup", "Supabase projesi, veritabanı, müşteri panelleri, sizin hesabınız", (s) => s.setup, async (a) => (await import("./live/setup.mjs")).setup({ backup: a.includes("--from-backup"), use: a.includes("--project") ? a[a.indexOf("--project") + 1] ?? "" : undefined })],
  ["server", "Sunucuyu hazırlamak", (s) => s.server?.ready, async (a) => (await import("./live/server.mjs")).server(a[0])],
  ["release", "Siteyi derleyip sunucuya göndermek (her yeni sürümde yeniden)", (s) => s.release?.at, async (a) => (await import("./live/release.mjs")).release({ sure: a.includes("--yes"), local: a.includes("--local") })],
  ["domain", "Alan adını bağlamak: önce yalnızca paneller de olur", (s) => s.connected, async () => (await import("./live/server.mjs")).connectDomain()],
  ["mail", "Resend: talep, davet ve şifre e-postaları", (s) => s.mail, async () => (await import("./live/mail.mjs")).mail()],
  ["backups", "Gece yedeklerini bu bilgisayara almak ve sonuncusunu denemek", (s) => s.backup, async () => (await import("./live/server.mjs")).backups()],
  ["open", "Siteyi herkese açmak", (s) => s.open, async () => (await import("./live/server.mjs")).gate(true)],
];
const MORE = {
  close: async () => (await import("./live/server.mjs")).gate(false), check: async () => (await import("./live/server.mjs")).visit(),
  upload: async (a) => (await import("./live/release.mjs")).upload({ sure: a.includes("--yes") }), settings: async () => (await import("./live/release.mjs")).applySettings(), files: async () => (await import("./live/server.mjs")).filesBack(),
  share: async () => (await import("./live/share.mjs")).share(),
};
function overview() {
  const s = state(), open = STEPS.find(([, , at]) => !at(s)), next = open?.[0] === "open" && !s.www ? STEPS.find(([n]) => n === "domain") : open;
  console.log(`\nBLINK, yayına alma${s.domain ? `: ${s.domain}` : ""}\n`);
  for (const [name, what, at] of STEPS) console.log(`  ${at(s) ? "✓" : "·"} ${name.padEnd(9)} ${what}${at(s) ? ` (${day(at(s))}${name === "domain" && !s.www ? ", yalnızca paneller" : ""})` : ""}`);
  console.log(`\n${next ? `Sırada: npm run live -- ${next[0]}${next[0] === "domain" && s.connected ? "\nÖnce www ve kök kaydını bu sunucuya çevirin. Ondan önce okuyun: .data/live/dns-eski-site.md" : ""}` : "Bütün adımlar tamam."}\n
Ayrıca:
  check                  Dışarıdan bakar: site, paneller, veritabanı
  settings               Yalnızca değişen ayarları gönderir
  upload                 Hazır paketi yeniden gönderir
  close                  Siteyi yeniden şifreler
  files                  Yeni bir sunucuya yüklenen dosyaları geri getirir
  share                  Siteyi depodan başka biri yayınlayacaksa: Supabase’i hazırlar, ona verilecek ayar dosyasını yazar
  setup --project <kod>  Sizin açtığınız boş Supabase projesini kullanır
  setup --from-backup    Yeni bir Supabase projesini son yedekten kurar\n`);
}
const [name, ...args] = process.argv.slice(2), step = STEPS.find(([n]) => n === name)?.[3] ?? MORE[name];
try { if (step) await step(args); else if (name) throw new Stop(`“${name}” diye bir adım yok. Liste için: npm run live`); else overview(); }
catch (e) { console.error(e instanceof Stop ? `\n✗ ${e.message}\n` : e); process.exitCode = 1; } finally { done(); }
