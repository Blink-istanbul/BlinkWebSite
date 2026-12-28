import { randomInt, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { LOCAL_URL, ROOT, connect } from "../lib-db.mjs";
import { Stop, longUrl, write } from "./common.mjs";

const REAL = "select id from clients where not is_demo", OF = `client_id in (${REAL})`;
/** What goes to the live site, parents first. Demo people, demo clients, inquiries, logs and counters stay on this computer. */
export const TABLES = [
  ["profiles", `id in (select user_id from client_members where ${OF})`],
  ["clients", "not is_demo"], ["client_members", OF], ["client_notes", OF], ["client_logos", OF], ["projects", OF],
  ["project_tasks", `project_id in (select id from projects where ${OF})`], ["project_updates", `project_id in (select id from projects where ${OF})`],
  ["folder_mappings", `${OF} and provider = 'google'`], ["proposals", OF], ["invoices", OF],
  ["cms_entries", "true"], ["media_assets", "true"], ["settings", "true"],
];
/** The people who edited texts here have no account there. */
const ROW = { cms_entries: "to_jsonb(t) || '{\"updated_by\": null}'", media_assets: "to_jsonb(t) || '{\"updated_by\": null}'" };
const sum = (t, where) => `select count(*)::int n, coalesce(md5(string_agg(md5(j::text), '' order by md5(j::text))), '') sum from (select ${ROW[t] ?? "to_jsonb(t)"} j from public.${t} t where ${where}) x`;

const words = readFileSync(path.join(ROOT, "src/lib/password.ts"), "utf8").match(/WORDS = "([^"]+)"/)[1].split(" ");
/** Three words and a number, like the suggestion in the admin. */
export const newPassword = () => [...Array.from({ length: 3 }, () => words[randomInt(words.length)]), 100 + randomInt(900)].join("-");
export const accounts = (env) => createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } }).auth.admin;

/** Copies content, settings and the real clients with everything in their panels. All of it, or nothing. */
export async function move(env, { from = LOCAL_URL } = {}) {
  const a = await connect(from, {}), b = await connect(longUrl(env), env), made = [], logins = [];
  try {
    for (const c of [a, b]) await c.query("set time zone 'UTC'");
    await a.query("begin isolation level repeatable read read only");
    const full = []; for (const [t] of TABLES) if ((await b.query(`select 1 from public.${t} limit 1`)).rowCount) full.push(t);
    if (full.length) throw new Stop(`Yayındaki veritabanı boş değil (${full.join(", ")}). Üzerine yazmamak için hiçbir şey taşınmadı.`);

    const people = (await a.query(`select p.id, p.email, p.username, string_agg(c.name, ', ') client from profiles p join client_members m on m.user_id = p.id join clients c on c.id = m.client_id where p.${TABLES[0][1]} group by p.id order by 4`)).rows;
    for (const p of people) {
      const password = newPassword(), { error } = await accounts(env).createUser({ id: p.id, email: p.email, password, email_confirm: true, user_metadata: { username: p.username } });
      if (error) throw new Stop(`${p.client} için hesap açılamadı: ${error.message}`);
      made.push(p.id); logins.push({ ...p, password });
    }
    await b.query("begin");
    for (const [t, where] of TABLES) {
      const { rows } = await a.query(`select ${ROW[t] ?? "to_jsonb(t)"} j from public.${t} t where ${where}`);
      // In portions, because a logo or a long article can be large.
      for (let i = 0; i < rows.length; i += 50) await b.query(`insert into public.${t} select * from jsonb_populate_recordset(null::public.${t}, $1::jsonb)`, [JSON.stringify(rows.slice(i, i + 50).map((r) => r.j))]);
    }
    const counts = {};
    for (const [t, where] of TABLES) {
      const [x, y] = (await Promise.all([a.query(sum(t, where)), b.query(sum(t, "true"))])).map((r) => r.rows[0]);
      if (x.n !== y.n || x.sum !== y.sum) throw new Stop(`${t} tablosu iki tarafta aynı değil. Hiçbir şey taşınmadı.`);
      counts[t] = x.n;
    }
    await b.query("commit");
    return { counts, logins };
  } catch (e) {
    await b.query("rollback").catch(() => {});
    for (const id of made) await accounts(env).deleteUser(id).catch(() => {});
    throw e;
  } finally { await a.query("rollback").catch(() => {}); await a.end(); await b.end(); }
}

export const loginSheet = (domain, logins) => `# Müşteri paneli girişleri (yayındaki site)

Adres: https://client.${domain}
${logins.map((l) => `\n## ${l.client}\n\n- Kullanıcı adı: ${l.username}\n- Şifre: ${l.password}\n`).join("")}
Kullanıcı adını ve şifreyi Yönetim → Müşteriler → müşterinin sayfasında değiştirebilirsiniz. O zaman bu dosyadaki eskisi geçersiz olur.
`;
export const saveLogins = (domain, logins) => write("musteri-girisleri.md", loginSheet(domain, logins));

/** The first account of the studio. The password is typed by its owner and goes to Supabase, nowhere else. */
export async function createAdmin(env, { name, email, password }) {
  const id = randomUUID(), { error } = await accounts(env).createUser({ id, email, password, email_confirm: true });
  if (error) throw new Stop(`Yönetici hesabı açılamadı: ${error.message}`);
  const c = await connect(longUrl(env), env);
  try { return (await c.query("insert into profiles(id, email, full_name, role, locale) values ($1, $2, $3, 'super_admin', 'tr') returning username", [id, email, name])).rows[0].username; }
  catch (e) { await accounts(env).deleteUser(id).catch(() => {}); throw e; } finally { await c.end(); }
}
