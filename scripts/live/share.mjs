import path from "node:path";
import { ROOT, migrate } from "../lib-db.mjs";
import { database } from "../ready.mjs";
import { Stop, env, longUrl, read, state, storage, write, yes } from "./common.mjs";

/** Where form attachments and pictures from the panel go when the site runs somewhere without a disk of its own. The site looks for these names. */
const AREAS = ["briefs", "media"];
export const FILE = "yayin-ayarlari.env";
/** The settings of the live site, for a place that keeps no files: uploads go to Supabase instead of a folder on the server. */
export const forOthers = (text) => `# BLINK, yayındaki sitenin ayarları. Müşteri kayıtlarının ve Drive klasörlerinin anahtarıdır.
# Yalnızca siteyi yayınlayacak kişiye verin, GitHub’a koymayın. Bilgisayarda projenin klasörüne .env.local adıyla konur.
${text.split("\n").filter((l) => l && !/^(#|UPLOAD_DIR=|STORAGE_ADAPTER=)/.test(l)).join("\n")}
STORAGE_ADAPTER=supabase
`;

/** Somebody else publishes the site from the code on GitHub. Brings the real project up to date with that code and puts the settings into one file to hand over. */
export async function share() {
  if (!state().setup) throw new Stop("Önce Supabase tarafını kurun: npm run live -- setup");
  const e = env(), { behind } = await database({ ...e, DATABASE_URL: longUrl(e) }), there = await storage(e, "GET", "/bucket");
  const open = there.filter((b) => AREAS.includes(b.id) && b.public).map((b) => b.id), fresh = AREAS.filter((a) => !there.some((b) => b.id === a));
  if (open.length) throw new Stop(`Supabase’de herkese açık dosya alanı var: ${open.join(", ")}. Storage sayfasında özel (private) yapın, sonra yeniden çalıştırın.`);
  if (behind.length || fresh.length) {
    console.log(`Supabase’de yapılacaklar:\n${[...behind.map((f) => `Yapı adımı ${f}`), ...(fresh.length ? [`Dışarıya kapalı, boş dosya alanı: ${fresh.join(", ")}`] : [])].map((t) => `  · ${t}`).join("\n")}`);
    if (!(await yes("Yapılsın mı?"))) throw new Stop("Vazgeçildi, hiçbir şey değişmedi.");
    (await migrate(longUrl(e), { env: e })).forEach((l) => console.log(`  ${l}`));
    for (const id of fresh) { await storage(e, "POST", "/bucket", { id, name: id, public: false }); console.log(`  ✓ ${id}`); }
  }
  console.log("✓ Supabase, depodaki kodla aynı düzeyde.");
  const at = path.relative(ROOT, write(FILE, forOthers(read("site.env"))));
  console.log(`✓ Ayar dosyası hazır: ${at}\n\nİçinde müşteri kayıtlarının ve Drive klasörlerinin anahtarları var. Yalnızca siteyi yayınlayacak kişiye, AirDrop gibi doğrudan bir yolla verin; WhatsApp grubuna, e-postaya ya da GitHub’a koymayın. Ne yapacağı DEPLOYMENT.md, “Depodan yayınlamak” bölümünde.`);
}
