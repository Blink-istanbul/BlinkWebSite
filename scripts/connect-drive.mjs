#!/usr/bin/env node
/**
 * Connects the client panel to a real Google Drive.
 *   npm run drive:connect            asks for the key file (drag it into the window)
 *   npm run drive:connect -- key.json
 * Takes the JSON key of a Google service account, asks Google whether it works, and only then writes it to .env.local.
 * The key is never printed and never sent anywhere but to Google.
 */
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { JWT } from "google-auth-library";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/** What the terminal makes of a dragged file: quotes, or a backslash before every space. */
export const cleanPath = (s) => { const v = s.trim(); return /^(['"]).*\1$/.test(v) ? v.slice(1, -1) : v.replace(/\\(.)/g, "$1"); };

/** Reads the file and says in words what is wrong with it. */
export function readKey(file) {
  if (!existsSync(file)) return { error: "Bu dosya bulunamadı. Dosyayı pencereye yeniden sürükleyin." };
  let k; try { k = JSON.parse(readFileSync(file, "utf8")); } catch { return { error: "Bu bir JSON anahtar dosyası değil. Google’dan inen, adı .json ile biten dosyayı kullanın." }; }
  if (k?.type !== "service_account" || !k.client_email || !/BEGIN (RSA )?PRIVATE KEY/.test(k.private_key ?? "")) return { error: "Bu dosya bir hizmet hesabı anahtarı değil. Google Cloud’da Hizmet Hesapları → Anahtarlar → Yeni anahtar oluştur → JSON yolunu izleyin." };
  return { email: k.client_email, key: k.private_key, project: k.project_id ?? "" };
}
/** Puts two lines into .env.local and leaves every other line as it is. */
export function withKey(env, { email, key }) {
  const set = { GOOGLE_SERVICE_ACCOUNT_EMAIL: email, GOOGLE_SERVICE_ACCOUNT_KEY_BASE64: Buffer.from(key).toString("base64") };
  const kept = env.split("\n").filter((l) => !Object.keys(set).some((k) => new RegExp(`^\\s*${k}\\s*=`).test(l))).join("\n").replace(/\n+$/, "");
  return `${kept ? `${kept}\n` : ""}${Object.entries(set).map(([k, v]) => `${k}=${v}`).join("\n")}\n`;
}
/** Google's own answer: does this key open the Drive, and what is already shared with it? */
export async function tryKey({ email, key }, get = fetch) {
  let token; try { ({ token } = await new JWT({ email, key, scopes: ["https://www.googleapis.com/auth/drive.readonly"] }).getAccessToken()); } catch { return { error: "Google bu anahtarı kabul etmedi. Anahtar silinmiş olabilir ya da internet bağlantısı yok." }; }
  const q = new URLSearchParams({ q: "mimeType = 'application/vnd.google-apps.folder' and trashed = false", fields: "files(name)", pageSize: "20", supportsAllDrives: "true", includeItemsFromAllDrives: "true" });
  const r = await get(`https://www.googleapis.com/drive/v3/files?${q}`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null);
  if (!r) return { error: "Google yanıt vermedi. İnternet bağlantınızı denetleyip yeniden deneyin." };
  if (r.ok) return { folders: (await r.json()).files.map((f) => f.name) };
  return { error: /accessNotConfigured|SERVICE_DISABLED/.test(await r.text()) ? "Google Drive API kapalı. Google Cloud’da API’ler ve Hizmetler → Kitaplık → Google Drive API → Etkinleştir, birkaç dakika sonra yeniden deneyin." : `Google beklenmeyen bir yanıt verdi (${r.status}). Biraz sonra yeniden deneyin.` };
}

async function main() {
  let file = process.argv[2];
  if (!file) {
    console.log("\nBLINK müşteri panelini Google Drive’a bağlar.\n\nGoogle Cloud’dan indirdiğiniz .json anahtar dosyasını bu pencereye sürükleyip bırakın, sonra Enter’a basın.\n");
    const ask = createInterface({ input: process.stdin, output: process.stdout }); file = await ask.question("Anahtar dosyası: "); ask.close();
  }
  const k = readKey(path.resolve(cleanPath(file))); if (k.error) { console.error(`\n✗ ${k.error}\n`); process.exit(1); }
  console.log("\nGoogle’a soruluyor…"); const t = await tryKey(k); if (t.error) { console.error(`\n✗ ${t.error}\nHiçbir ayar değiştirilmedi.\n`); process.exit(1); }
  const env = path.join(ROOT, ".env.local"); writeFileSync(env, withKey(existsSync(env) ? readFileSync(env, "utf8") : "", k), { mode: 0o600 }); chmodSync(env, 0o600);
  console.log(`\n✓ Google Drive bağlandı.\n\nHizmet hesabının adresi:\n  ${k.email}\n`);
  console.log(t.folders.length ? `Bu adresle paylaşılmış klasörler:\n${t.folders.map((f) => `  ${f}`).join("\n")}\n` : "Bu adresle henüz hiçbir klasör paylaşılmamış.\n");
  console.log(`Sırada:
  1. Siteyi kapatıp yeniden açın. Bağlantı o zaman başlar.
  2. Drive’da projenin klasörünü bu adresle “Görüntüleyen” olarak paylaşın. Herkese açmayın.
  3. Yönetim → Projeler → proje sayfasında klasörün bağlantısını yapıştırın.

İndirdiğiniz .json dosyası bir şifredir. Kimseye göndermeyin; işiniz bitince silin ya da şifre kasanızda saklayın.\n`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
