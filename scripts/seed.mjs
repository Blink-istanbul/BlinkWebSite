import { createHash, randomBytes, randomUUID, scryptSync } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT, connect } from "./lib-db.mjs";
import { pdf } from "./demo-pdf.mjs";

const content = (f) => import(`../src/content/${f}.ts`);
// Seeded as is_demo: hidden with one switch in Settings. Films for real clients are not demo content.
const DEMO = ["projects", "lab", "articles"], demoRow = (col, d) => DEMO.includes(col) && !(col === "projects" && !/concept/i.test(d.client.en));

/** Fills an empty database. Existing content is never overwritten unless force is set. */
export async function seed(url, { demo = false, force = false } = {}) {
  const c = await connect(url);
  try {
    const { rows: [{ n }] } = await c.query("select count(*)::int n from cms_entries");
    if (!n || force) await seedContent(c, force);
    await seedMedia(c, force);
    const { defaultSettings } = await content("settings");
    for (const [k, v] of Object.entries(defaultSettings)) await c.query("insert into settings(key, value, is_public) values ($1, $2, true) on conflict (key) do nothing", [k, JSON.stringify(v)]);
    if (demo) { await seedDemo(c); await seedPlans(c); }
  } finally { await c.end(); }
}

async function seedContent(c, force) {
  const [{ projects }, { lab }, { services }, { landings }, { articles }, { legal }, { pages }] = await Promise.all(["projects", "lab", "services", "landings", "articles", "legal", "pages"].map(content));
  const rows = [];
  const add = (collection, list, key) => list.forEach((d, i) => rows.push([collection, key(d), i, d]));
  add("projects", projects, (d) => d.slug.en); add("lab", lab, (d) => d.slug.en); add("services", services, (d) => d.key); add("landings", landings, (d) => d.slug.en);
  add("articles", articles, (d) => d.slug.en); add("legal", legal, (d) => d.key);
  Object.entries(pages).forEach(([k, d], i) => rows.push(["pages", k, i, d]));
  for (const [col, key, sort, data] of rows)
    await c.query(`insert into cms_entries(collection, key, status, is_demo, sort, data) values ($1,$2,'published',$3,$4,$5) on conflict (collection, key) do ${force ? "update set data = excluded.data, is_demo = excluded.is_demo, sort = excluded.sort, updated_at = now()" : "nothing"}`, [col, key, demoRow(col, data), sort, JSON.stringify(data)]);
  console.log(`✓ content: ${rows.length} entries`);
}

async function seedMedia(c, force) {
  const { media } = await content("media");
  let added = 0;
  for (const { id, kind, ...data } of media)
    added += (await c.query(`insert into media_assets(id, kind, data, is_demo) values ($1,$2,$3,true) on conflict (id) do ${force ? "update set kind = excluded.kind, data = excluded.data where media_assets.is_demo" : "nothing"}`, [id, kind, JSON.stringify(data)])).rowCount;
  if (added) console.log(`✓ media: ${added} assets`);
}

// ─────────────────────────────────────────── development-only people, clients and files
const hash = (pw) => { const s = randomBytes(16); return `${s.toString("hex")}:${scryptSync(pw, s, 64).toString("hex")}`; };
const demoId = (rel) => `d_${createHash("sha256").update(rel).digest("hex").slice(0, 28)}`; // same rule as src/server/drive/demo.ts
const DRIVE = path.join(ROOT, ".data", "drive"), M = path.join(ROOT, "public", "media");
/** Writes a demo file: a copy from the media library, or the bytes given. */
const put = (rel, src) => { const to = path.join(DRIVE, rel); mkdirSync(path.dirname(to), { recursive: true }); if (typeof src === "string") { if (existsSync(path.join(M, src))) copyFileSync(path.join(M, src), to); } else writeFileSync(to, src); };
const doc = (title, lines) => pdf(title, ["DEMO DOCUMENT. Fictional, for local testing only.", "", ...lines]);
const connectFolder = async (c, cid, pid, category, label, rel) => { mkdirSync(path.join(DRIVE, rel), { recursive: true }); await c.query("insert into folder_mappings(client_id, project_id, category, label, provider, folder_ref) values ($1,$2,$3,$4,'demo',$5)", [cid, pid, category, label, demoId(rel)]); };

/** Films and pictures for the demo clients, always in the version the site shows today. */
function demoMedia() {
  const D = "Maison Desir/BL-101", B = "Halo Motors/BL-108";
  put(`${D}/Films/The Art of Desire - Master.mp4`, "perfume-hero.mp4"); put(`${D}/Films/Social/The Art of Desire - Social.mp4`, "perfume-hero-sd.mp4");
  put(`${D}/Stills/Desire_KV_01.jpg`, "perfume-hero.jpg"); put(`${D}/Stills/Desire_KV_02.jpg`, "perfume-tall.jpg"); put(`${D}/Stills/Desire_KV_03.jpg`, "perfume-detail.jpg");
  put("Maison Desir/BL-114/Stills/Winter_WIP_01.jpg", "perfume-detail.jpg");
  put(`${B}/Films/Beyond Gravity - Offline.mp4`, "car-hero.mp4"); put(`${B}/Stills/Gravity_01.jpg`, "car-hero.jpg"); put(`${B}/Stills/Gravity_02.jpg`, "car-detail.jpg");
  put("Halo Motors/BL-097/Films/Showroom Loop.mp4", "car-hero-sd.mp4");
}

async function seedDemo(c) {
  const file = path.join(ROOT, ".data", "demo-accounts.json");
  // Once is enough. Whoever deletes the demo clients in the admin panel doesn't want them back with the next start, and a password set there stays.
  const { rows: here } = await c.query("select email from profiles where email like '%.test'"), has = (email) => here.some((p) => p.email === email), before = has("super@blink.test");
  // [key, user name, email, full name, role, language]
  const people = [
    ["super", "super", "super@blink.test", "Demo Super Admin", "super_admin", "tr"], ["admin", "admin", "admin@blink.test", "Demo Admin", "admin", "en"],
    ["editor", "editor", "editor@blink.test", "Demo Editor", "editor", "en"], ["sales", "sales", "sales@blink.test", "Demo Sales", "sales_manager", "en"],
    ["maison", "maison", "client@maison-desir.test", "Demo Client, Maison Désir", "client", "en"], ["maisonCrew", "maison.crew", "crew@maison-desir.test", "Demo Crew, Maison Désir", "client", "en"],
    ["halo", "halo", "client@halo-motors.test", "Demo Client, Halo Motors", "client", "tr"],
  ];
  if (before && existsSync(file)) {
    // Accounts from before there were user names get theirs. Their passwords stay as they are.
    const old = JSON.parse(readFileSync(file, "utf8"));
    if (old.accounts.every((x) => x.username)) return;
    for (const [k, username, email] of people) {
      await c.query("update profiles set username = $2 where email = $1 and not exists (select 1 from profiles where username = $2)", [email, username]);
      const { rows: [p] } = await c.query("select username from profiles where email = $1", [email]), x = old.accounts.find((y) => y.key === k);
      if (p && x) x.username = p.username;
    }
    writeFileSync(file, JSON.stringify({ note: old.note, accounts: old.accounts.map(({ key, role, username, email, password, area }) => ({ key, role, username, email, password, area })) }, null, 2), { mode: 0o600 });
    console.log("✓ demo accounts have user names now: .data/demo-accounts.json"); return;
  }

  const ids = {}, accounts = [];
  for (const [k, username, email, name, role, locale] of people) {
    if (before && !has(email)) continue;
    const password = `${randomBytes(9).toString("base64url")}-7k`;
    const { rows: [{ id }] } = await c.query("insert into profiles(id, email, username, full_name, role, locale) values ($1,$2,$3,$4,$5,$6) on conflict (email) do update set full_name = excluded.full_name, username = excluded.username returning id", [randomUUID(), email, username, name, role, locale]);
    await c.query("insert into demo_auth.credentials(user_id, password_hash) values ($1,$2) on conflict (user_id) do update set password_hash = excluded.password_hash", [id, hash(password)]);
    ids[k] = id; accounts.push({ key: k, role, username, email, password, area: role === "client" ? "/client" : "/admin" });
  }
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ note: "Local demo accounts. Generated on this machine, valid only here.", accounts }, null, 2), { mode: 0o600 });

  if (before) { console.log("✓ demo accounts refreshed: .data/demo-accounts.json"); return; }
  const client = async (slug, name, country) => (await c.query("insert into clients(slug, name, country, is_demo) values ($1,$2,$3,true) returning id", [slug, name, country])).rows[0].id;
  const maison = await client("maison-desir", "Maison Désir (demo)", "France"), halo = await client("halo-motors", "Halo Motors (demo)", "Germany");
  await c.query("insert into client_members(client_id, user_id, can_view_finance) values ($1,$2,true), ($1,$3,false), ($4,$5,true)", [maison, ids.maison, ids.maisonCrew, halo, ids.halo]);

  const project = async (cid, code, title, status, cover, starts, delivered, en, tr) => (await c.query("insert into projects(client_id, code, title, status, cover_asset, starts_on, delivered_on, summary, is_demo) values ($1,$2,$3,$4,$5,$6,$7,$8,true) returning id", [cid, code, title, status, cover, starts, delivered, JSON.stringify({ en, tr })])).rows[0].id;
  const P = {
    desire: await project(maison, "BL-101", "The Art of Desire", "completed", "perfume-hero", "2026-06-01", "2026-09-14", "Launch film, key visuals and cut-downs.", "Lansman filmi, ana görseller ve kısa versiyonlar."),
    winter: await project(maison, "BL-114", "Winter Edition", "post_production", "perfume-tall", "2026-10-05", null, "Seasonal stills and a 20-second film.", "Sezon görselleri ve 20 saniyelik bir film."),
    gravity: await project(halo, "BL-108", "Beyond Gravity", "in_production", "car-hero", "2026-09-20", null, "Reveal film for the new electric sedan.", "Yeni elektrikli sedan için lansman filmi."),
    retail: await project(halo, "BL-097", "Showroom Loops", "archived", "car-top", "2026-02-10", "2026-04-02", "Silent loops for showroom screens.", "Showroom ekranları için sessiz döngüler."),
  };

  const map = (...x) => connectFolder(c, ...x);
  demoMedia();
  put("Maison Desir/BL-101/Documents/Usage Guide.pdf", doc("Usage Guide", ["Master film: 16:9, sound on.", "Social film: silent, loops.", "Key visual 02 is cropped for portrait placements."]));
  put("Maison Desir/Contracts/Master Agreement.pdf", doc("Master Agreement", ["Between BLINK and Maison Desir (fictional)."]));
  await map(maison, P.desire, "video", "Films", "Maison Desir/BL-101/Films"); await map(maison, P.desire, "photo", "Stills", "Maison Desir/BL-101/Stills"); await map(maison, P.desire, "document", "Documents", "Maison Desir/BL-101/Documents");
  await map(maison, P.winter, "photo", "Work in progress", "Maison Desir/BL-114/Stills"); await map(maison, null, "contract", "Contracts", "Maison Desir/Contracts");

  await map(halo, P.gravity, "video", "Offline edit", "Halo Motors/BL-108/Films"); await map(halo, P.gravity, "photo", "Stills", "Halo Motors/BL-108/Stills"); await map(halo, P.retail, "video", "Loops", "Halo Motors/BL-097/Films");

  // Proposals and invoices are for the admin panel only.
  const pr = (...x) => c.query("insert into proposals(client_id, project_id, number, title, status, amount, currency, valid_until) values ($1,$2,$3,$4,$5,$6,$7,$8)", x);
  await pr(maison, P.winter, "PR-2026-018", "Winter Edition", "approved", 18400, "USD", "2026-10-31"); await pr(maison, null, "PR-2026-027", "Spring Launch", "sent", 26500, "USD", "2027-01-31"); await pr(maison, null, "PR-2026-029", "Travel Retail (internal draft)", "draft", 8000, "USD", null);
  await pr(halo, P.gravity, "PR-2026-012", "Beyond Gravity", "approved", 42000, "EUR", "2026-09-30");
  const inv = (...x) => c.query("insert into invoices(client_id, project_id, number, issued_on, due_on, amount, currency, status) values ($1,$2,$3,$4,$5,$6,$7,$8)", x);
  await inv(maison, P.desire, "INV-2026-031", "2026-09-15", "2026-10-15", 18400, "USD", "paid"); await inv(maison, P.winter, "INV-2026-044", "2026-12-01", "2026-12-31", 9200, "USD", "sent"); await inv(halo, P.gravity, "INV-2026-039", "2026-10-02", "2026-11-01", 21000, "EUR", "paid");

  const lead = (o) => c.query("insert into leads(ref, kind, stage, full_name, email, company, needs, description, budget, budget_currency, timeline, locale, source, extra, privacy_ack_at, follow_up_on, assigned_to, is_demo, created_at) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,now(),$15,$16,true, now() - make_interval(days => $17))", [o.ref, o.kind, o.stage, o.name, o.email, o.company, o.needs ?? [], o.text, o.budget ?? null, o.budget ? o.cur ?? "USD" : null, o.time ?? null, o.locale ?? "en", o.source, JSON.stringify(o.extra ?? {}), o.follow ?? null, o.assign ? ids.sales : null, o.age]);
  await lead({ ref: "BL-26DEMO1", kind: "project", stage: "new", name: "Demo Person One", email: "one@example.com", company: "Example Beverages", needs: ["ai-commercial", "campaign"], text: "Demo inquiry. A launch film for a sparkling tea, plus social cut-downs.", budget: "25000-50000", time: "three-months", source: "google", age: 1 });
  await lead({ ref: "BL-26DEMO2", kind: "agency", stage: "contacted", name: "Demo Person Two", email: "two@example.com", company: "Example Agency LLC", text: "Demo inquiry. Pitch visuals for an automotive account, under NDA.", source: "linkedin", extra: { model: "white-label", nda: true }, follow: "2026-12-30", assign: true, age: 4 });
  await lead({ ref: "BL-26DEMO3", kind: "project", stage: "proposal_sent", name: "Demo Kişi Üç", email: "uc@example.com", company: "Örnek Kozmetik", needs: ["product-photography"], text: "Demo talep. Yeni cilt bakım serisi için ürün görselleri.", budget: "try-3", cur: "TRY", time: "month", locale: "tr", source: "instagram", assign: true, age: 9 });
  await lead({ ref: "BL-26DEMO4", kind: "contact", stage: "won", name: "Demo Person Four", email: "four@example.com", company: "Example Hotels", text: "Demo message. A film for a hotel that is mostly corridors.", source: "direct", age: 24 });
  console.log("✓ demo clients, projects, files and leads. Accounts: .data/demo-accounts.json");
}

/**
 * To-do lists, planned deliveries and one more finished project for the demo clients.
 * On its own, because demo databases from before there were lists get them as well. Runs once.
 */
async function seedPlans(c) {
  const { rows } = await c.query("select id, client_id, code from projects where is_demo"), p = Object.fromEntries(rows.map((x) => [x.code, x]));
  if (p["BL-118"] || !["BL-097", "BL-101", "BL-108", "BL-114"].every((k) => p[k])) return;
  // Golden Hour is missing, but there are plans: somebody deleted it in the admin panel.
  if ((await c.query("select 1 from project_tasks t join projects p on p.id = t.project_id where p.is_demo limit 1")).rowCount) return;
  const maison = p["BL-101"].client_id, { rows: [golden] } = await c.query("insert into projects(client_id, code, title, status, starts_on, due_on, delivered_on, summary, is_demo) values ($1,'BL-118','Golden Hour','completed','2026-11-16','2026-12-18','2026-12-18',$2,true) returning id", [maison, JSON.stringify({ en: "A skin care film and three stills.", tr: "Cilt bakım serisi için bir film ve üç görsel." })]);
  await c.query("update projects set due_on = case code when 'BL-114' then date '2027-01-29' when 'BL-108' then date '2027-02-12' else delivered_on end where is_demo and code in ('BL-097','BL-101','BL-108','BL-114')");

  // Stage by stage: [English, Turkish, first day, last day, where it stands, what else there is to say]
  const plan = async (pid, stages) => {
    const steps = Object.entries(stages).flatMap(([phase, list]) => list.map(([title_en, title_tr, starts_on, due_on, status = "done", more = {}]) => ({ phase, title_en, title_tr, starts_on, due_on, status, owner: "BLINK", ...more }))).map((x, n) => ({ ...x, n }));
    await c.query(`insert into project_tasks(project_id, phase, status, title_en, title_tr, note_en, note_tr, owner, link, starts_on, due_on, done_at, sort)
      select $1, t.phase, t.status, t.title_en, t.title_tr, t.note_en, t.note_tr, t.owner, t.link, t.starts_on, t.due_on, case when t.status = 'done' then t.due_on + time '15:00' end, t.n
      from jsonb_to_recordset($2::jsonb) t(phase text, status text, title_en text, title_tr text, note_en text, note_tr text, owner text, link text, starts_on date, due_on date, n int)`, [pid, JSON.stringify(steps)]);
  };
  const news = async (pid, lang, list) => { for (const [day, body] of list) await c.query("insert into project_updates(project_id, lang, body, created_at) values ($1,$2,$3,$4)", [pid, lang, body, `${day}T12:00:00Z`]); };
  await plan(p["BL-114"].id, {
    pre_production: [["Brief and schedule", "Brief ve takvim", "2026-10-05", "2026-10-07"], ["Concept and storyboard", "Konsept ve storyboard", "2026-10-08", "2026-10-21"]],
    in_production: [["Light and lens tests", "Işık ve lens testleri", "2026-11-02", "2026-11-06"], ["Stills, first selection", "Fotoğraflar, ilk seçki", "2026-11-09", "2026-11-27"]],
    post_production: [["First cut of the film", "Filmin ilk kurgusu", "2026-11-30", "2026-12-11"], ["Color grading", "Renk düzenleme", "2026-12-14", "2026-12-22"],
      ["Choice of music", "Müzik seçimi", "2026-12-22", "2026-12-30", "waiting", { owner: "Maison Désir", link: "https://example.com/winter-edition-music", note_en: "Two versions are ready, one with strings and one with a piano only. Which one is your winter?", note_tr: "İki versiyon hazır: biri yaylılarla, biri yalnızca piyanoyla. Sizin kışınız hangisi?" }],
      ["Sound design", "Ses tasarımı", "2026-12-21", "2027-01-08", "doing", { note_en: "Glass, breath and frost, recorded up close.", note_tr: "Cam, nefes ve buz sesleri, çok yakından kaydedildi." }]],
    delivery: [["Final approval", "Son onay", "2027-01-15", "2027-01-15", "todo", { owner: "Maison Désir" }], ["Masters and delivery", "Master dosyalar ve teslim", "2027-01-18", "2027-01-29", "todo"]] });
  await news(p["BL-114"].id, "en", [["2026-11-27", "The first selection of stills is in your archive."], ["2026-12-11", "The first cut runs 24 seconds. With the music it comes down to 20."], ["2026-12-22", "Color grading is finished. The film now has the cold morning light from the storyboard. Next comes the music: two versions are waiting for your ear."]]);
  await plan(golden.id, {
    pre_production: [["Brief and casting", "Brief ve oyuncu seçimi", "2026-11-16", "2026-11-18"], ["Storyboard", "Storyboard", "2026-11-19", "2026-11-25"]], in_production: [["Filming", "Çekim", "2026-11-30", "2026-12-04"]],
    post_production: [["Edit, color and sound", "Kurgu, renk ve ses", "2026-12-07", "2026-12-14"]], delivery: [["Delivery", "Teslim", "2026-12-18", "2026-12-18"]] });
  await plan(p["BL-101"].id, {
    pre_production: [["Brief and schedule", "Brief ve takvim", "2026-06-01", "2026-06-05"], ["Concept", "Konsept", "2026-06-08", "2026-06-19"], ["Storyboard", "Storyboard", "2026-06-22", "2026-07-03"]], in_production: [["Filming", "Çekim", "2026-07-20", "2026-08-07"]],
    post_production: [["Edit, color and sound", "Kurgu, renk ve ses", "2026-08-10", "2026-09-01"]], delivery: [["Delivery", "Teslim", "2026-09-14", "2026-09-14"]] });
  await plan(p["BL-108"].id, {
    pre_production: [["Brief and schedule", "Brief ve takvim", "2026-09-21", "2026-09-25"], ["Concept", "Konsept", "2026-09-28", "2026-10-09"], ["Script and storyboard", "Senaryo ve storyboard", "2026-10-12", "2026-10-30"]],
    in_production: [["Fabric and floating tests", "Kumaş ve süzülme testleri", "2026-11-09", "2026-11-27"], ["Light and camera", "Işık ve kamera", "2026-12-14", "2027-01-08", "doing"]],
    post_production: [["First cut", "İlk kurgu", "2027-01-11", "2027-01-20", "todo"], ["Color, sound and finishing", "Renk, ses ve son rötuş", "2027-01-21", "2027-02-03", "todo"]],
    delivery: [["Final approval", "Son onay", "2027-02-05", "2027-02-05", "todo", { owner: "Halo Motors" }], ["Masters and delivery", "Master dosyalar ve teslim", "2027-02-08", "2027-02-12", "todo"]] });
  await news(p["BL-108"].id, "tr", [["2026-11-27", "Kumaş ve süzülme testleri tamamlandı. Örtü artık ağır çekimde de gerçek gibi düşüyor."], ["2026-12-21", "Işık provaları sürüyor. Araç karanlıktan tek bir ışık çizgisiyle çıkacak."]]);
  await plan(p["BL-097"].id, { pre_production: [["Brief", "Brief", "2026-02-10", "2026-02-13"]], in_production: [["Filming", "Çekim", "2026-02-23", "2026-03-20"]], delivery: [["Delivery", "Teslim", "2026-04-02", "2026-04-02"]] });

  // A folder without a heading speaks both languages. Golden Hour shows the short way: one folder for the whole project.
  await c.query("update folder_mappings f set label = '' from clients c where c.id = f.client_id and c.is_demo and f.provider = 'demo'");
  demoMedia();
  const G = "Maison Desir/BL-118", W = "Maison Desir/BL-114", B = "Halo Motors/BL-108";
  put(`${G}/Film/Golden Hour - Master.mp4`, "skin-hero.mp4"); put(`${G}/Film/Golden Hour - Social.mp4`, "skin-hero-sd.mp4");
  put(`${G}/Stills/Golden_Hour_Portrait.jpg`, "skin-tall.jpg"); put(`${G}/Stills/Golden_Hour_Drop.jpg`, "skin-detail.jpg"); put(`${G}/Stills/Golden_Hour_Horizon.jpg`, "skin-hero.jpg");
  [1, 2, 3].forEach((n) => { put(`${G}/Storyboard/Golden_Hour_Board_0${n}.jpg`, `skin-board-${n}.jpg`); put(`${W}/Storyboard/Winter_Board_0${n}.jpg`, `perfume-board-${n}.jpg`); put(`${B}/Storyboard/Gravity_Board_0${n}.jpg`, `car-board-${n}.jpg`); });
  put(`${G}/Shot List.pdf`, doc("Shot List", ["Golden Hour", "1. Horizon of skin, first light.", "2. A single drop lands.", "3. Portrait, eyes closed."]));
  put(`${G}/Delivery Notes.pdf`, doc("Delivery Notes", ["Golden Hour", "Master film: 16:9, sound on.", "Social film: silent, loops."]));
  put(`${W}/Documents/Production Schedule.pdf`, doc("Production Schedule", ["Winter Edition", "Choice of music: December 30, 2026", "Final approval: January 15, 2027", "Delivery: January 29, 2027"]));
  put(`${B}/Documents/Shot List.pdf`, doc("Shot List", ["Beyond Gravity", "1. The covered car, still.", "2. The cloth lifts, the car floats.", "3. From above."]));
  await connectFolder(c, maison, golden.id, "project", "", G);
  await connectFolder(c, maison, p["BL-114"].id, "photo", "Storyboard", `${W}/Storyboard`); await connectFolder(c, maison, p["BL-114"].id, "document", "", `${W}/Documents`);
  await connectFolder(c, p["BL-108"].client_id, p["BL-108"].id, "photo", "Storyboard", `${B}/Storyboard`); await connectFolder(c, p["BL-108"].client_id, p["BL-108"].id, "document", "", `${B}/Documents`);
  console.log("✓ demo projects have plans, news and more files now");
}
