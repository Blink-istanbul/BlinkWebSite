import { randomBytes } from "node:crypto";
import { copyFileSync, existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { LOCAL_URL, ROOT, connect, migrate, startLocalPostgres } from "../lib-db.mjs";
import { BUCKET, Stop, ask, call, env, file, longUrl, parseEnv, setEnv, setState, sleep, state, storage, today, yes } from "./common.mjs";
import { check } from "./backup.mjs";
import { createAdmin, move, saveLogins } from "./move.mjs";
import { restore } from "./restore.mjs";

const API = process.env.SUPABASE_API ?? "https://api.supabase.com", REGION = "eu-central-1";
const CA = process.env.SUPABASE_CA ?? "https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt";
/** Asks for the domain once. The address in the contact settings is the suggestion. */
export async function domain() {
  if (state().domain) return state().domain;
  const { defaultSettings } = await import("../../src/content/settings.ts"), def = defaultSettings.contact.email.split("@")[1];
  const d = (await ask("Sitenin alan adı, www olmadan", { def, check: (v) => (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(v) && !/^www\./i.test(v) ? null : "Yalnızca alan adını yazın, örneğin sirket.com") })).toLowerCase();
  setState({ domain: d }); return d;
}
const TOKENS = "https://supabase.com/dashboard/account/tokens";
/** Copied twice, or together with its name: the token itself is still in there. */
const tokenIn = (v) => v.match(/sbp_(?:(?!sbp_)\w){20,}/)?.[0];
/** What was pasted instead of a token, in words that help. */
export const wrongToken = (v) => (tokenIn(v) ? null
  : /^https?:|supabase\.(co|com)/i.test(v) ? "Bu bir internet adresi. Gereken şey, yukarıdaki sayfada oluşturacağınız, sbp_ ile başlayan anahtar."
  : /^(sb_|eyJ)/.test(v) ? "Bu, projenin kendi anahtarı. Gereken şey hesabınızın erişim anahtarı: yukarıdaki sayfada oluşturulur ve sbp_ ile başlar."
  : "Bu bir erişim anahtarına benzemiyor. sbp_ ile başlayan metnin tamamını kopyalayın.");
/** Asks until Supabase accepts the token. A wrong one changes nothing, so there is no reason to give up. Without `ref` it has to reach the whole account. */
export async function account(ref) {
  // The names of the fields and buttons are the ones of the dashboard.
  console.log(`Bu adım için Supabase hesabınızda bir erişim anahtarı oluşturun. Projenin adresi ya da sb_ ile başlayan proje anahtarı olmaz.
  1. Bu sayfayı açıp “Generate new token” deyin: ${TOKENS}
  2. Name: BLINK, Expires in: 1 day
  ${ref ? "3. Resource access: “Project”. Altında organizasyonunuzu ve yalnızca bu projeyi seçin\n  4. Permissions: listeden “Full access”\n  5. “Review access”, sonra “Create token” deyin" : "3. Hesabın tamamına erişen (legacy) anahtarı seçin, çünkü araç yeni bir proje açabilir\n  4. “Generate token” deyin"}. Çıkan, sbp_ ile başlayan metni kopyalayıp buraya yapıştırın`);
  for (;;) {
    const sb = supabase(tokenIn(await ask("Erişim anahtarı (yapıştırıp Enter’a basın, ekranda görünmez)", { hidden: true, check: wrongToken })));
    try { await sb("GET", ref ? `/projects/${ref}` : "/projects"); console.log("  ✓ Anahtar çalışıyor."); return sb; }
    catch (e) {
      if (e.status === 401) console.log("  Supabase bu anahtarı tanımadı. Tamamını kopyaladığınızdan ve süresinin dolmadığından emin olup yeniden yapıştırın.");
      else if (e.status === 403 || e.status === 404) console.log(ref ? "  Anahtar geçerli ama bu projeye ulaşamıyor. Projeyi açtığınız hesapta yenisini oluşturun; bu projeyi ve “Full access” iznini seçin." : "  Anahtar geçerli ama hesabın tamamına ulaşamıyor. Hesabın tamamına erişen bir anahtar oluşturun.");
      else throw e;
    }
  }
}
export const supabase = (token) => (method, where, body) => call(API, token, method, `/v1${where}`, body);

const PLACES = { "eu-central-1": "Frankfurt", "eu-west-1": "İrlanda", "eu-west-2": "Londra", "eu-west-3": "Paris", "eu-north-1": "Stockholm", "eu-central-2": "Zürih" };
/** Only looks. Nothing in a project may change before it is clear that it is empty. */
const INSIDE = `select (select count(*)::int from pg_catalog.pg_tables where schemaname = 'public') as tables, (select count(*)::int from auth.users) as users, (select count(*)::int from storage.buckets) as buckets`;
/** A project that was opened in the dashboard. Its database password is replaced: this computer doesn't know the old one, and nobody uses an empty project yet. */
export async function existing(sb, ref) {
  const p = await sb("GET", `/projects/${ref}`).catch((e) => { throw e.status === 403 || e.status === 404 ? new Stop("Bu anahtarın açtığı hesapta böyle bir proje yok. Projeyi açtığınız hesapta bir anahtar oluşturun ve yeniden deneyin.") : e; });
  if (/INACTIVE|PAUS/.test(p.status)) throw new Stop(`“${p.name}” projesi durdurulmuş. Supabase’de “Resume project” deyin, birkaç dakika sonra yeniden deneyin.`);
  setState({ use: ref }); console.log(`  “${p.name}” projesi kullanılacak (${PLACES[p.region] ?? p.region}).`); await healthy(sb, ref);
  const no = () => { throw new Stop("Vazgeçildi, projede hiçbir şey değiştirilmedi."); };
  const has = await sb("POST", `/projects/${ref}/database/query/read-only`, { query: INSIDE }).then((r) => (Array.isArray(r) ? r : r?.result)?.[0], (e) => { if (!e.status || e.status === 401) throw e; return null; });
  if (!has && !(await yes(`“${p.name}” projesinin içine bakılamadı. Yeni açıldığından ve boş olduğundan emin misiniz?`))) no();
  if (has && (has.tables || has.users || has.buckets)) throw new Stop(`“${p.name}” projesi boş değil: ${has.tables} tablo, ${has.users} hesap, ${has.buckets} dosya alanı var. Üzerine yazmamak için hiçbir şey değiştirilmedi. Site için yeni ve boş bir proje açın.`);
  console.log(`  ${has ? "İçi boş. " : ""}Bu projede şunlar yapılacak:
  · Sitenin tabloları ve erişim kuralları kurulur, ${state().from ? "yedekteki kayıtlar yüklenir" : "bu bilgisayardaki içerik ve müşteri panelleri kopyalanır"}
  · Dışarıdan üyelik ve Supabase’in veri arayüzü (Data API) kapatılır
  · Yalnızca şifreli bağlantı kabul edilir, veritabanına yeni bir şifre verilir
  · Şifre yenileme ve davet bağlantıları için sitenizin adresleri tanıtılır
  · Yedekler için dışarıya kapalı bir dosya alanı açılır
  · Yönetim paneli için sizin hesabınız açılır`);
  if (!(await yes("Başlansın mı?"))) no();
  const pass = state().supabase?.pass ?? randomBytes(24).toString("hex"); setState({ supabase: { pass } });
  await sb("PATCH", `/projects/${ref}/database/password`, { password: pass });
  return setState({ supabase: { ref, region: p.region, pass } }).supabase;
}
async function project(sb, use) {
  const known = state().supabase, PROJECT = state().project ?? "blink-web";
  if (known?.ref && use && use !== known.ref) throw new Stop(`Kurulum başka bir projede başlamış (${known.ref}). Onu sürdürmek için: npm run live -- setup`);
  if (known?.ref) return known;
  if (use ?? state().use) return existing(sb, use ?? state().use);
  const orgs = await sb("GET", "/organizations"); if (!orgs?.length) throw new Stop("Bu Supabase hesabında henüz bir organizasyon yok. supabase.com/dashboard adresinde bir kez oluşturun, planı Free olsun.");
  let org = orgs[0];
  if (orgs.length > 1) { orgs.forEach((o, i) => console.log(`  ${i + 1}. ${o.name}`)); org = orgs[Number(await ask("Hangi organizasyon? Numarasını yazın", { check: (v) => (orgs[v - 1] ? null : "Listedeki numaralardan birini yazın.") })) - 1]; }
  const { plan } = await sb("GET", `/organizations/${org.slug}`);
  // In a paid organization every further project costs money, and nobody has agreed to that.
  if (plan !== "free") throw new Stop(`“${org.name}” ücretsiz planda değil (${plan ?? "bilinmiyor"}). Orada açılan proje ücretli olabilir, bu yüzden hiçbir şey oluşturulmadı.`);
  const all = (await sb("GET", "/projects")).filter((p) => p.organization_slug === org.slug && !/REMOVED|GOING_DOWN/.test(p.status));
  // Somebody who has just opened a project most likely means that one. After a loss it has to be a new one.
  if (!state().from) for (const p of all.filter((x) => x.name !== PROJECT)) if (await yes(`Bu hesapta “${p.name}” adında bir proje var. Site ona kurulsun mu?`)) return existing(sb, p.ref);
  // An attempt that was cut off may have created it already. Then its password is known here.
  const there = all.find((p) => p.name === PROJECT);
  if (there && !known?.pass) throw new Stop(`Bu hesapta zaten “${PROJECT}” adında bir proje var ve şifresi bu bilgisayarda kayıtlı değil. İçinde önemli bir şey yoksa Supabase’de silin ve yeniden deneyin.`);
  const pass = known?.pass ?? randomBytes(24).toString("hex"); setState({ supabase: { pass } });
  const p = there ?? await sb("POST", "/projects", { name: PROJECT, organization_slug: org.slug, db_pass: pass, region_selection: { type: "specific", code: REGION }, data_api_exposed_schemas: [], data_api_revoke_default_privileges: true });
  return setState({ supabase: { ref: p.ref, region: REGION, pass } }).supabase;
}
async function healthy(sb, ref) {
  for (let i = 0; i < 100; i++) {
    const p = await sb("GET", `/projects/${ref}`).catch((e) => { if (e.status && e.status < 500) throw e; return null; });
    if (p && /FAILED|REMOVED/.test(p.status)) throw new Stop(`Supabase projeyi hazırlayamadı (${p.status}). Birkaç dakika sonra yeniden deneyin.`);
    if (p?.status === "ACTIVE_HEALTHY" && (await sb("GET", `/projects/${ref}/health?services=auth,db,pooler,storage`).catch(() => [{}])).every((s) => s.status === "ACTIVE_HEALTHY")) return;
    await sleep(Number(process.env.BLINK_POLL ?? 5000));
  }
  throw new Stop("Supabase projesi sekiz dakikada hazır olmadı. Aynı komutu biraz sonra yeniden çalıştırın, kaldığı yerden sürer.");
}
async function keys(sb, ref) {
  const all = await sb("GET", `/projects/${ref}/api-keys?reveal=true`), out = {};
  for (const [type, name] of [["publishable", "blink_site"], ["secret", "blink_server"]]) out[type] = (all.find((k) => k.type === type && k.api_key) ?? (await sb("POST", `/projects/${ref}/api-keys?reveal=true`, { type, name }))).api_key;
  return out;
}

/** The site talks to the database itself. Supabase's own data interface gets an empty place to look at, so that nobody can ask it for a table. */
const OFF = "api_closed", CLOSE = `create schema if not exists ${OFF}; comment on schema ${OFF} is 'Empty on purpose: the only schema the data interface shows.';
${["tables", "functions", "sequences"].map((x) => `alter default privileges in schema public revoke all on ${x} from anon, authenticated, service_role;`).join("\n")}`;
/** Looks at the project like a stranger, with the key that every browser gets to see. */
async function outside(live) {
  const get = (where) => fetch(live.NEXT_PUBLIC_SUPABASE_URL + where, { headers: { apikey: live.NEXT_PUBLIC_SUPABASE_ANON_KEY }, signal: AbortSignal.timeout(20_000) }).then(async (r) => ({ ok: r.ok, j: await r.json().catch(() => null) })).catch(() => null);
  const join = await get("/auth/v1/settings"), read = await get("/rest/v1/clients?select=id&limit=1");
  // 42501 is "permission denied": the table is safe, but the interface still knows it.
  return { join: join?.j?.disable_signup === true, read: Boolean(read) && !read.ok && read.j?.code !== "42501" };
}

/** The Supabase project is lost, or shall start afresh: everything comes from the newest backup on this computer, the accounts included. The old project stays as it is. */
async function again() {
  const newest = existsSync(file("yedekler")) && readdirSync(file("yedekler")).filter((f) => f.endsWith(".jsonl.gz")).sort().at(-1); if (!newest) throw new Stop("Bu bilgisayarda yedek yok. Sunucuya ulaşılıyorsa önce: npm run live -- backups");
  const t = await check(file(`yedekler/${newest}`)); console.log(`En yeni yedek: ${new Date(t.at).toLocaleString("tr-TR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Istanbul" })}, ${t.rows} kayıt.`);
  if (!(await yes("Yeni bir Supabase projesi açılsın ve bu yedek oraya yüklensin mi? Eski projeye dokunulmaz."))) throw new Stop("Vazgeçildi, hiçbir şey değişmedi.");
  if (existsSync(file("site.env"))) copyFileSync(file("site.env"), file(`site.env.${today()}`));
  setState({ setup: null, supabase: null, use: null, moved: null, mail: null, project: `blink-web-${today()}`, from: newest });
}

export async function setup({ backup = false, use } = {}) {
  if (use !== undefined && !/^[a-z]{20}$/.test(use)) throw new Stop("Projenin kodu 20 küçük harften oluşur: npm run live -- setup --project abcdefghijklmnopqrst");
  const site = await domain(), www = `https://www.${site}`, step = (t) => console.log(`\n${t}`);
  if (backup && !state().from) await again();
  if (state().setup) { console.log("Supabase tarafı daha önce kurulmuş."); return; }
  const google = existsSync(path.join(ROOT, ".env.local")) ? parseEnv(readFileSync(path.join(ROOT, ".env.local"), "utf8")) : {};

  step("1. Supabase projesi");
  const sb = await account(state().supabase?.ref ?? use ?? state().use), { ref, pass } = await project(sb, use);
  console.log("  Proje hazırlanıyor, bu bir iki dakika sürebilir."); await healthy(sb, ref);

  step("2. Bağlantı ve güvenlik");
  // Our own connections are encrypted and checked anyway. This refuses everybody else's plain ones.
  await sb("PUT", `/projects/${ref}/ssl-enforcement`, { requestedConfig: { database: true } }).catch((e) => console.log(`  ! Şifresiz bağlantılar reddedilemedi: ${e.message}`));
  await sb("PATCH", `/projects/${ref}/config/auth`, {
    site_url: www, uri_allow_list: [www, `https://client.${site}`, `https://admin.${site}`].map((u) => `${u}/api/auth/callback**`).join(","),
    // Accounts are opened in the admin only. A link in an email works for a day, because clients open their mail when they have time.
    disable_signup: true, external_email_enabled: true, external_phone_enabled: false, external_anonymous_users_enabled: false, mailer_autoconfirm: false, mailer_otp_exp: 86400, password_min_length: 12,
  });
  await healthy(sb, ref);
  const k = await keys(sb, ref), pool = (await sb("GET", `/projects/${ref}/config/database/pooler`)).find((p) => p.database_type === "PRIMARY");
  const ca = await fetch(CA).then((r) => (r.ok ? r.text() : "")).catch(() => ""); if (!ca.startsWith("-----BEGIN CERTIFICATE-----")) throw new Stop("Supabase’in sertifikası alınamadı. Aynı komutu yeniden çalıştırın.");
  const user = /pooler\.supabase\.com$/.test(pool.db_host) && !pool.db_user.includes(".") ? `${pool.db_user}.${ref}` : pool.db_user;
  const live = setEnv({
    NEXT_PUBLIC_SITE_URL: www, PANEL_DOMAIN: site,
    DATABASE_URL: `postgresql://${user}:${pass}@${pool.db_host}:${pool.db_port === 5432 ? 6543 : pool.db_port}/${pool.db_name}`, DATABASE_SSL: "verify", DATABASE_CA_BASE64: Buffer.from(ca).toString("base64"),
    AUTH_ADAPTER: "supabase", NEXT_PUBLIC_SUPABASE_URL: process.env.SUPABASE_PROJECT_URL ?? `https://${ref}.supabase.co`, NEXT_PUBLIC_SUPABASE_ANON_KEY: k.publishable, SUPABASE_SERVICE_ROLE_KEY: k.secret,
    APP_SECRET: env().APP_SECRET ?? randomBytes(36).toString("base64url"),
    STORAGE_ADAPTER: "local", UPLOAD_DIR: "/var/lib/blink/uploads",
    DRIVE_ADAPTER: "google", GOOGLE_SERVICE_ACCOUNT_EMAIL: google.GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_KEY_BASE64: google.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64,
    EMAIL_ADAPTER: "resend", EMAIL_FROM: `BLINK <hello@${site}>`, LEAD_NOTIFY_TO: `hello@${site}`,
  });
  if (!live.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64) console.log("  ! Bu bilgisayarda Google Drive anahtarı yok, panellerde dosyalar görünmez.");
  // A new password needs a moment to reach the pooler. After ten refusals within 150 seconds it shuts everybody out for two minutes, so there are never that many.
  const wait = (seconds) => sleep(Number(process.env.BLINK_POLL ?? seconds * 1000));
  let c; for (let i = 0; !c; i++) {
    try { c = await connect(longUrl(live), live); }
    catch (e) { if (i > 14) throw new Stop(`Veritabanına bağlanılamadı: ${e.message}`); if (i === 1) console.log("  Yeni şifrenin yerleşmesi bekleniyor, bu birkaç dakika sürebilir."); await wait(/circuit|temporarily blocked/i.test(e.message) ? 130 : 18); }
  }
  try { await c.query(CLOSE); } finally { await c.end(); }
  await sb("PATCH", `/projects/${ref}/postgrest`, { db_schema: OFF }).catch((e) => console.log(`  ! Supabase’in veri arayüzü kapatılamadı: ${e.message}`));
  await storage(live, "POST", "/bucket", { id: BUCKET, name: BUCKET, public: false }).catch((e) => { if (!/exist/i.test(e.message)) throw e; });
  console.log("  ✓ Şifreli bağlantı çalışıyor, dışarıdan üyelik kapalı.");

  step("3. Veritabanı ve müşteri panelleri");
  const applied = await migrate(longUrl(live), { env: live }); console.log(applied.length ? `  ✓ ${applied.length} adımda yapı kuruldu.` : "  ✓ Yapı zaten kurulu.");
  if (state().from) {
    const c = await connect(longUrl(live), live); let head; try { head = await restore(c, file(`yedekler/${state().from}`)); } finally { await c.end(); }
    setState({ from: null, moved: true, setup: new Date().toISOString() });
    console.log(`  ✓ Yedek yüklendi: ${head.tables["public.clients"]} müşteri, ${head.tables["public.projects"]} proje, ${head.tables["auth.users"]} hesap. Herkes eski şifresiyle girebilir.\n\nSıradaki: npm run live -- release (site yeni projenin adresleriyle derlenir), sonra npm run live -- mail`);
    return;
  }
  if (!state().moved) {
    const from = process.env.BLINK_LOCAL_DB ?? LOCAL_URL, db = process.env.BLINK_LOCAL_DB ? null : await startLocalPostgres();
    try {
      const { counts: n, logins } = await move(live, { from }); saveLogins(site, logins); setState({ moved: true });
      console.log(`  ✓ ${n.clients} müşteri, ${n.projects} proje, ${n.project_tasks} adım ve ${n.folder_mappings} Drive bağlantısı taşındı, ${n.cms_entries} içerik ve ayarlar da. İki taraf karşılaştırıldı, aynı.\n  Müşterilerin yeni şifreleri: ${path.relative(ROOT, file("musteri-girisleri.md"))}`);
    } finally { if (db && !db.reused) await db.stop(); }
  }

  let seen; for (let i = 0; i < 8; i++) { seen = await outside(live); if (seen.join && seen.read) break; await wait(5); }
  console.log(seen.join && seen.read ? "  ✓ Dışarıdan bakıldı: kimse üye olamıyor, hiçbir tablo görünmüyor." : `  ! Dışarıdan bakıldı: ${[seen.join ? "" : "üyelik açık görünüyor", seen.read ? "" : "Supabase’in veri arayüzü (Data API) tabloları hâlâ tanıyor, içlerini satır kuralları koruyor"].filter(Boolean).join("; ")}. Yayından önce birlikte bakın.`);
  for (const l of await sb("GET", `/projects/${ref}/advisors/security`).then((r) => r.lints.filter((x) => x.level === "ERROR"), () => [])) console.log(`  ! Supabase’in güvenlik denetimi: ${l.title}: ${l.detail}`);

  step("4. Yönetim paneli için sizin hesabınız");
  const name = await ask("Adınız soyadınız"), email = (await ask("E-posta adresiniz", { check: (v) => (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v) ? null : "Bu bir e-posta adresine benzemiyor.") })).toLowerCase();
  let password = ""; for (;;) {
    password = await ask("Şifre belirleyin (en az 12 karakter, ekranda görünmez)", { hidden: true, check: (v) => (v.length >= 12 && new Set(v).size > 4 ? null : "En az 12 karakter kullanın, hepsi aynı olmasın.") });
    if (password === await ask("Aynı şifreyi bir kez daha yazın", { hidden: true })) break; console.log("  İki şifre aynı değil, baştan alalım.");
  }
  const username = await createAdmin(live, { name, email, password });
  setState({ setup: new Date().toISOString() });
  console.log(`  ✓ Hesabınız açıldı. Kullanıcı adınız: ${username} (e-posta adresiniz de olur)\n\nSupabase tarafı hazır. Erişim anahtarını artık silebilirsiniz: supabase.com/dashboard/account/tokens`);
}
