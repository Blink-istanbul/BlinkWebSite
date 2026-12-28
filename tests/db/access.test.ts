import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Client, Pool } from "pg";
// @ts-expect-error plain JavaScript helper shared with the scripts
import { connect, LOCAL_URL, migrate, startLocalPostgres } from "../../scripts/lib-db.mjs";
// @ts-expect-error plain JavaScript, the nightly job of the server
import { database } from "../../scripts/live/backup.mjs";
// @ts-expect-error plain JavaScript, the way back from it
import { restore } from "../../scripts/live/restore.mjs";
import { defaultSettings } from "@/content/settings";

vi.mock("next/headers", () => ({ draftMode: async () => ({ isEnabled: false }) }));

/** Row level security, tested on the real database with the real migrations. Application code is only involved where a test says so. */
const NAME = "blink_test", url = (LOCAL_URL as string).replace(/\/blink$/, `/${NAME}`);
let pgServer: { stop: () => Promise<void> }, c: Client;
const u = { super: "", admin: "", editor: "", sales: "", a: "", crew: "", b: "", off: "" } as Record<string, string>, id: Record<string, string> = {};

async function as<T>(who: string, sql: string, params: unknown[] = []): Promise<T[]> {
  await c.query("begin");
  try { await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: u[who], role: "authenticated" })]); await c.query("set local role authenticated"); return (await c.query(sql, params)).rows as T[]; } finally { await c.query("rollback"); }
}
const count = async (who: string, table: string) => (await as<{ n: number }>(who, `select count(*)::int n from ${table}`))[0].n;
const LOGO = "insert into client_logos(client_id, colour, white, plate, width, height) values ($1,$2,$2,$2,400,100)";
const denied = (p: Promise<unknown>) => expect(p).rejects.toMatchObject({ code: "42501" });

beforeAll(async () => {
  pgServer = await startLocalPostgres();
  const root: Client = await connect((LOCAL_URL as string).replace(/\/blink$/, "/postgres"));
  await root.query(`drop database if exists ${NAME} with (force)`); await root.query(`create database ${NAME}`); await root.end();
  await migrate(url, { demo: true }); c = await connect(url);
  const one = async (sql: string, p: unknown[] = []) => (await c.query(sql, p)).rows[0].id as string;
  for (const [k, role] of Object.entries({ super: "super_admin", admin: "admin", editor: "editor", sales: "sales_manager", a: "client", crew: "client", b: "client", off: "client" })) u[k] = await one("insert into profiles(id, email, full_name, role, active) values (gen_random_uuid(), $1, $1, $2, $3) returning id", [`${k}@t.test`, role, k !== "off"]);
  for (const k of ["A", "B"]) {
    const cl = (id[k] = await one("insert into clients(slug, name) values ($1, $1) returning id", [`client-${k.toLowerCase()}`]));
    const p = (id[`p${k}`] = await one("insert into projects(client_id, code, title, summary) values ($1, $2, 'P', '{\"en\":\"\",\"tr\":\"\"}') returning id", [cl, `T-${k}`]));
    for (const cat of ["project", "video", "contract"]) await c.query("insert into folder_mappings(client_id, project_id, category, label, provider, folder_ref) values ($1,$2,$3,$3,'demo',$4)", [cl, p, cat, `${k}-${cat}`]);
    id[`t${k}`] = await one("insert into project_tasks(project_id, phase, title_en, sort) values ($1, 'in_production', $2, 1) returning id", [p, `Step ${k}`]); await c.query("insert into project_updates(project_id, lang, body) values ($1, 'en', $2)", [p, `News ${k}`]);
    for (const st of ["draft", "sent"]) { await c.query("insert into proposals(client_id, project_id, number, title, status, amount, currency) values ($1,$2,$3,'x',$4,1,'USD')", [cl, p, `PR-${k}-${st}`, st]); await c.query("insert into invoices(client_id, project_id, number, issued_on, amount, currency, status) values ($1,$2,$3,now(),1,'USD',$4)", [cl, p, `IN-${k}-${st}`, st]); }
  }
  await c.query("insert into client_members(client_id, user_id, can_view_finance) values ($1,$2,true),($1,$3,false),($4,$5,true),($1,$6,true)", [id.A, u.a, u.crew, id.B, u.b, u.off]);
  for (const k of ["A", "B"]) await c.query(LOGO, [id[k], Buffer.from(`logo ${k}`)]);
  await c.query("insert into leads(ref, kind, stage, full_name, email, description, locale, privacy_ack_at) values ('T1','contact','new','x','x@t.test','x','en',now())");
  await c.query("insert into client_notes(client_id, body) values ($1,'internal')", [id.A]);
  await c.query("insert into cms_entries(collection, key, status, data) values ('projects','t','published','{}')");
});
afterAll(async () => { await c?.end(); await pgServer?.stop(); });

describe("clients", () => {
  it("see only their own company, projects and folders", async () => {
    for (const [who, own] of [["a", "A"], ["b", "B"]] as const) {
      expect(await as(who, "select id from clients")).toEqual([{ id: id[own] }]); expect(await as(who, "select id from projects")).toEqual([{ id: id[`p${own}`] }]);
      const rows = await as<{ client_id: string }>(who, "select client_id from folder_mappings"); expect(rows).toHaveLength(3); expect(rows.every((r) => r.client_id === id[own])).toBe(true);
    }
  });
  it("cannot reach another client even with the exact id", async () => { expect(await as("a", "select 1 from projects where id = $1", [id.pB])).toEqual([]); expect(await as("a", "select 1 from folder_mappings where client_id = $1", [id.B])).toEqual([]); });
  it("never see proposals and invoices, not even their own", async () => { for (const w of ["a", "crew", "b"]) for (const t of ["proposals", "invoices"]) expect(await count(w, t), `${w} ${t}`).toBe(0); expect(await count("admin", "invoices")).toBe(4); expect(await count("sales", "proposals")).toBe(4); });
  it("see contracts only with the permission for them", async () => { const own = "select category from folder_mappings order by category"; expect(await as("a", own)).toEqual([{ category: "contract" }, { category: "project" }, { category: "video" }]); expect(await as("crew", own)).toEqual([{ category: "project" }, { category: "video" }]); });
  it("can't be shown a folder with proposals or invoices at all", async () => { for (const cat of ["invoice", "proposal"]) await expect(as("admin", "insert into folder_mappings(client_id, category, provider, folder_ref) values ($1,$2,'demo','x')", [id.A, cat])).rejects.toMatchObject({ code: "23514" }); });
  it("read the plans of their own projects, and only the studio writes them", async () => {
    for (const [who, own] of [["a", "A"], ["crew", "A"], ["b", "B"]] as const) expect(await as(who, "select title_en from project_tasks")).toEqual([{ title_en: `Step ${own}` }]);
    for (const w of ["a", "crew", "b"]) { await denied(as(w, "insert into project_tasks(project_id, phase, title_en, sort) values ($1,'delivery','x',2)", [id.pA])); expect(await as(w, "update project_tasks set status = 'done', done_at = now() returning id")).toEqual([]); expect(await as(w, "delete from project_tasks returning id")).toEqual([]); }
    expect(await as("sales", "update project_tasks set status = 'done', done_at = now() returning id")).toHaveLength(2); expect(await as("admin", "insert into project_tasks(project_id, phase, title_tr, sort) values ($1,'post_production','Kurgu',2) returning id", [id.pA])).toHaveLength(1); expect(await as("admin", "delete from project_tasks where id = $1 returning id", [id.tA])).toHaveLength(1);
    // Without words, ticked but not done, done but not ticked, over before it begins, a link that isn't one, a stage that doesn't exist.
    for (const x of ["title_en = null", "status = 'done'", "done_at = now()", "starts_on = '2026-12-02', due_on = '2026-12-01'", "link = 'http://example.com'", "link = 'https://a b'", "link = 'javascript:alert(1)'", "phase = 'proposal'", "status = 'late'", "total = 1", "total = 1000", "ready = 1", "total = 15, ready = 16", "total = 15, ready = -1"]) await expect(as("admin", `update project_tasks set ${x}`), x).rejects.toMatchObject({ code: "23514" });
  });
  it("read the news about their own projects, and only the studio writes them", async () => {
    for (const [who, own] of [["a", "A"], ["crew", "A"], ["b", "B"]] as const) expect(await as(who, "select body from project_updates")).toEqual([{ body: `News ${own}` }]);
    for (const w of ["a", "crew", "b", "editor"]) { await denied(as(w, "insert into project_updates(project_id, lang, body) values ($1,'en','x')", [id.pA])); expect(await as(w, "update project_updates set body = 'x' returning id")).toEqual([]); expect(await as(w, "delete from project_updates returning id")).toEqual([]); }
    for (const w of ["sales", "admin", "super"]) expect(await as(w, "insert into project_updates(project_id, lang, body) values ($1,'tr','Kurgu bitti.') returning id", [id.pA]), w).toHaveLength(1); await expect(as("admin", "insert into project_updates(project_id, lang, body) values ($1,'tr','')", [id.pA])).rejects.toMatchObject({ code: "23514" });
  });
  it("see their own logo, and only the studio changes it", async () => {
    for (const [who, own] of [["a", "A"], ["crew", "A"], ["b", "B"]] as const) expect((await as<{ client_id: string; colour: Buffer }>(who, "select client_id, colour from client_logos")).map((l) => [l.client_id, l.colour.toString()])).toEqual([[id[own], `logo ${own}`]]);
    expect(await count("editor", "client_logos")).toBe(0); expect(await as("a", "select 1 from client_logos where client_id = $1", [id.B])).toEqual([]);
    for (const w of ["a", "crew", "b", "editor"]) { await denied(as(w, "insert into client_logos(client_id, colour, white, plate, width, height) values (gen_random_uuid(),'x','x','x',1,1)")); expect(await as(w, "update client_logos set look = 'plate' returning client_id"), w).toEqual([]); expect(await as(w, "delete from client_logos returning client_id"), w).toEqual([]); }
    for (const w of ["sales", "admin", "super"]) { expect(await as(w, "update client_logos set look = 'plate' returning client_id"), w).toHaveLength(2); expect(await as(w, "delete from client_logos where client_id = $1 returning client_id", [id.A]), w).toHaveLength(1); }
    await expect(as("admin", "update client_logos set look = 'neon'")).rejects.toMatchObject({ code: "23514" }); await expect(as("admin", "update client_logos set colour = ''")).rejects.toMatchObject({ code: "23514" });
  });
  it("take everything of theirs along when the studio deletes them, and nothing of anybody else", async () => {
    await c.query("begin");
    try {
      await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: u.admin, role: "authenticated" })]); await c.query("set local role authenticated"); await c.query("delete from clients where id = $1", [id.A]); await c.query("reset role");
      for (const t of ["projects", "folder_mappings", "client_members", "client_logos", "client_notes", "proposals", "invoices"]) expect((await c.query(`select client_id from ${t}`)).rows.every((r) => r.client_id === id.B), t).toBe(true);
      for (const t of ["project_tasks", "project_updates"]) expect((await c.query(`select project_id from ${t}`)).rows, t).toEqual([{ project_id: id.pB }]); expect((await c.query("select 1 from client_logos")).rows).toHaveLength(1);
    } finally { await c.query("rollback"); }
  });
  it("cannot change anything or read internal tables", async () => {
    for (const t of ["leads", "cms_entries", "settings", "audit_log", "email_log"]) expect(await count("a", t), t).toBe(0);
    await denied(as("a", "insert into client_members(client_id, user_id, can_view_finance) values ($1,$2,true)", [id.B, u.a])); await denied(as("a", "insert into projects(client_id, code, title, summary) values ($1,'X','X','{}')", [id.A]));
    expect(await as("a", "update projects set title = 'hacked' returning id")).toEqual([]); expect(await as("a", "update profiles set role = 'super_admin' returning id")).toEqual([]); expect(await as("crew", "update client_members set can_view_finance = true returning user_id")).toEqual([]); expect(await as("a", "delete from invoices returning id")).toEqual([]);
  });
  it("never see what the studio writes about them", async () => {
    for (const w of ["a", "crew", "editor"]) expect(await count(w, "client_notes"), w).toBe(0);
    expect(await count("sales", "client_notes")).toBe(1); await denied(as("a", "insert into client_notes(client_id, body) values ($1,'x')", [id.B]));
    expect(await c.query("select column_name from information_schema.columns where table_name = 'clients'").then((r) => r.rows.map((x: { column_name: string }) => x.column_name).sort())).toEqual(["country", "created_at", "id", "is_demo", "name", "slug"]); // a new column here is visible to clients
  });
  it("lose access the moment the account is switched off", async () => { for (const t of ["clients", "projects", "project_tasks", "project_updates", "folder_mappings", "invoices", "client_logos"]) expect(await count("off", t), t).toBe(0); });
  it("see nothing without an identity", async () => { u.none = ""; for (const t of ["profiles", "clients", "projects", "project_tasks", "project_updates", "leads", "client_logos"]) expect(await count("none", t), t).toBe(0); });
});

describe("staff", () => {
  it("editors work on content and nothing else", async () => { expect(await count("editor", "cms_entries")).toBe(1); expect(await as("editor", "update cms_entries set sort = 2 returning id")).toHaveLength(1); for (const t of ["leads", "clients", "projects", "project_tasks", "project_updates", "invoices", "proposals", "folder_mappings"]) expect(await count("editor", t), t).toBe(0); expect(await as("editor", "update settings set value = '{}' returning key")).toEqual([]); });
  it("sales sees leads, clients and proposals, not invoices, content or logs", async () => { expect(await count("sales", "leads")).toBe(1); expect(await count("sales", "clients")).toBe(2); expect(await count("sales", "proposals")).toBe(4); for (const t of ["invoices", "cms_entries", "audit_log"]) expect(await count("sales", t), t).toBe(0); await denied(as("sales", "insert into folder_mappings(client_id, category, label, provider, folder_ref) values ($1,'video','x','demo','x')", [id.A])); });
  it("admins create client accounts but never staff", async () => {
    await as("admin", "insert into profiles(id, email, full_name, role) values (gen_random_uuid(),'n@t.test','n','client')"); await denied(as("admin", "insert into profiles(id, email, full_name, role) values (gen_random_uuid(),'n@t.test','n','admin')"));
    await denied(as("admin", "update profiles set role = 'admin' where id = $1", [u.a])); expect(await as("admin", "update profiles set role = 'super_admin' where id = $1 returning id", [u.admin])).toEqual([]);
  });
  it("super admins manage staff", async () => { expect(await as("super", "update profiles set role = 'editor' where id = $1 returning id", [u.sales])).toHaveLength(1); });
  it("nobody can write or erase the activity log", async () => { await c.query("insert into audit_log(actor_id, action, entity) values ($1,'t','t')", [u.super]); await denied(as("super", "delete from audit_log")); await denied(as("super", "insert into audit_log(actor_id, action, entity) values ($1,'t','t')", [u.super])); });
});

describe("user names", () => {
  const free = async (name: string, email: string) => (await c.query("select app.free_username($1::text, $2::text) n", [name, email])).rows[0].n as string;
  const add = async (name: string, username: string | null = null) => (await c.query("insert into profiles(id, email, full_name, role, username) values (gen_random_uuid(), gen_random_uuid() || '@t.test', $1, 'client', $2) returning username", [name, username])).rows[0].username as string;
  /** Whatever happens inside is undone, also after a refusal. */
  const undone = async (f: () => Promise<void>) => { await c.query("begin"); try { await f(); } finally { await c.query("rollback"); } };
  it("come from the person's name, or else from the address", async () => { expect(await free("Ayşe Yılmaz", "x@t.test")).toBe("ayse.yilmaz"); expect(await free("ŞÜKRÜ ÇAĞLAR İnanç", "")).toBe("sukru.caglar.inanc"); expect(await free("李", "li.wei@t.test")).toBe("li.wei"); expect(await free("", "x@t.test")).toMatch(/^user\d*$/); });
  it("are given to everybody, and never twice", () => undone(async () => { expect([await add("Ayşe Yılmaz"), await add("Ayse Yilmaz"), await add("AYŞE YILMAZ")]).toEqual(["ayse.yilmaz", "ayse.yilmaz2", "ayse.yilmaz3"]); await expect(add("Somebody", "ayse.yilmaz")).rejects.toMatchObject({ code: "23505" }); }));
  it.each(["Ayşe", "a@b.com", "ab", ".abc", "a b c", ""])("refuse “%s”", (n) => undone(async () => { await expect(add("Somebody", n)).rejects.toMatchObject({ code: "23514" }); }));
  it("are the studio's business: clients can't look for free names or take another one", async () => { for (const w of ["a", "sales", "super"]) await denied(as(w, "select app.free_username('x')")); expect(await as("a", "update profiles set username = 'boss' where id = $1 returning id", [u.a])).toEqual([]); expect(await as("sales", "update profiles set username = 'boss' where id = $1 returning id", [u.a])).toEqual([]); });
  it("admins change the names of clients, only super admins those of the team", async () => { expect(await as("admin", "update profiles set username = 'new.name' where id = $1 returning username", [u.a])).toEqual([{ username: "new.name" }]); expect(await as("admin", "update profiles set username = 'new.name' where id = $1 returning id", [u.editor])).toEqual([]); expect(await as("super", "update profiles set username = 'new.name' where id = $1 returning id", [u.editor])).toHaveLength(1); });
});

describe("what search engines are told", () => {
  it("is when an entry came and when it last changed, without drafts and demo entries", async () => {
    // Here the site's own question to the database is asked, so the site is pointed at this one.
    vi.stubEnv("DATABASE_URL", url); vi.resetModules();
    const [came, changed] = ["2026-01-02T03:04:05.000Z", "2026-02-03T04:05:06.000Z"], add = (key: string, status: string, demo: boolean, slug: string | null, at: string) => c.query("insert into cms_entries(collection, key, status, is_demo, data, created_at, updated_at) values ('lab',$1,$2,$3,$4,$5,$6)", [key, status, demo, slug ? { slug: { en: slug, tr: "x" } } : {}, came, at]);
    await add("k1", "published", false, "seen", came); await add("k2", "published", false, null, changed); await add("k3", "draft", false, "draft", "2027-01-01T00:00:00Z"); await add("k4", "published", true, "demo", "2027-01-01T00:00:00Z");
    await c.query("insert into settings(key, value, is_public, updated_at) values ('visibility', '{\"demo\":false}', true, $1), ('private', '1', false, $1)", [changed]);
    try {
      const { getDates } = await import("@/server/content"), when = await getDates();
      expect([when.of("lab", "seen"), when.of("lab", "k2"), when.of("lab", "draft"), when.of("lab", "demo"), when.of("settings", "private")]).toEqual([{ added: came, changed: came }, { added: came, changed }, undefined, undefined, undefined]);
      expect([when.latest("lab"), when.latest("lab:seen"), when.latest("settings"), when.latest("la")]).toEqual([changed, came, changed, undefined]);
    } finally { await (globalThis as { __blinkPool?: Pool }).__blinkPool?.end(); vi.unstubAllEnvs(); vi.resetModules(); await c.query("delete from cms_entries where collection = 'lab'"); await c.query("delete from settings"); }
  });
  it("names the city in the title of the home page, unless somebody wrote a title of their own", async () => {
    const sql = readFileSync(path.join(process.cwd(), "db/migrations/011_home_title.sql"), "utf8"), old = { en: "BLINK | Independent Creative Agency & AI Production Studio", tr: "BLINK | Bağımsız Kreatif Ajans ve Yapay Zekâ Prodüksiyon Stüdyosu" }, own = { ...old, en: "BLINK, our own words" };
    for (const [title, want] of [[old, defaultSettings.seo.title], [own, own]]) {
      await c.query("insert into settings(key, value, is_public) values ('seo', $1, true)", [{ title, description: { en: "a", tr: "b" } }]);
      try { await c.query(sql); expect((await c.query("select value from settings where key = 'seo'")).rows[0].value).toEqual({ title: want, description: { en: "a", tr: "b" } }); } finally { await c.query("delete from settings"); }
    }
  });
});

describe("a backup", () => {
  const BACK = `${NAME}_back`, back = url.replace(/[^/]+$/, BACK), sums = async (x: Client) => {
    await x.query("set time zone 'UTC'"); const out: Record<string, string> = {};
    for (const { t } of (await x.query("select relname t from pg_class r join pg_namespace n on n.oid = r.relnamespace where n.nspname = 'public' and relkind = 'r' and relname not in ('rate_limits', 'app_migrations') order by 1")).rows) out[t] = (await x.query(`select count(*) || ' ' || coalesce(md5(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text))), '') s from ${t} t`)).rows[0].s;
    return out;
  };
  it("brings every row back exactly, and only into an empty database", async () => {
    // What gets lost on the way first: a tenth of a cent, a microsecond, a quote inside a quote, a line break, an empty text beside no text.
    await c.query("update invoices set amount = 1234567.89 where number = 'IN-A-sent'"); await c.query("update clients set created_at = '2026-10-25 00:30:00.123456+03'"); await c.query("update cms_entries set data = $1", [{ q: "“İğne \"deliği\"”\n\\ 🎬", empty: "", none: null, n: 0.1 }]);
    await c.query("insert into audit_log(action, entity, meta) values ('x','y','{\"a\":[1,2]}')"); await c.query("insert into lead_notes(lead_id, body) select id, 'line\nbreak' from leads");
    const dir = mkdtempSync(path.join(tmpdir(), "blink-backup-")), root: Client = await connect(url.replace(/[^/]+$/, "postgres")); let d: Client | undefined;
    try {
      const { rows } = await database(dir, { DATABASE_URL: url }), file = path.join(dir, readdirSync(dir)[0]); expect(rows).toBeGreaterThan(40);
      await root.query(`drop database if exists ${BACK} with (force)`); await root.query(`create database ${BACK}`); await migrate(back); d = (await connect(back)) as Client;
      await restore(d, file); expect(await sums(d)).toEqual(await sums(c));
      const last = (await d.query("select max(id)::int n from audit_log")).rows[0].n; expect((await d.query("insert into audit_log(action, entity) values ('next','x') returning id::int")).rows[0].id).toBe(last + 1);
      await expect(restore(d, file)).rejects.toThrow(/boş değil/);
      // A database that is older than the backup would lose what it doesn't know.
      await d.query("truncate profiles, clients, cms_entries, media_assets, settings, leads, audit_log, email_log cascade"); await d.query("delete from app_migrations where name = (select max(name) from app_migrations)"); await expect(restore(d, file)).rejects.toThrow(/daha yeni/);
    } finally { await d?.end(); await root.query(`drop database if exists ${BACK} with (force)`); await root.end(); rmSync(dir, { recursive: true, force: true }); }
  });
});
