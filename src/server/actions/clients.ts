"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { slug as slugify } from "@/cms/schema";
import type { Result } from "@/components/tools/ActionForm";
import { LOOKS, type Look } from "@/lib/logo";
import { weakPassword } from "@/lib/password";
import { fileCategory, type Say } from "@/lib/say";
import { tidyUsername, USERNAME } from "@/lib/username";
import { audit } from "../audit";
import { auth, can, type Role, type Session } from "../auth";
import { system, type Sql } from "../db";
import { driveFor } from "../drive/access";
import { demoId } from "../drive/demo";
import { DriveError, googleReady } from "../drive/google";
import { env } from "../env";
import { maxLogoBytes, readLogo, type LogoFile } from "../logo";
import { act, as, get, id, keys, one, optId, Problem, text, usernameTaken } from "./kit";

const Email = z.string().trim().toLowerCase().pipe(z.email()), Lang = z.enum(["en", "tr"]), Username = text(60).default(""), Password = z.string().trim().max(400).default("");
const saved = (a: Say) => { revalidatePath("/admin", "layout"); return a("Saved.", "Kaydedildi."); };

// ───────────────────────────── accounts
/** Capitals, Turkish letters and spaces are put right. Whatever is still no user name is explained, not guessed. */
const readUsername = (typed: string, a: Say) => {
  const name = tidyUsername(typed);
  if (name && !USERNAME.test(name)) throw new Problem(a("A username has 3 to 40 characters: letters, digits, dots, hyphens or underscores.", "Kullanıcı adı 3–40 karakter olur: harf, rakam, nokta, tire ya da alt çizgi."));
  return name;
};
type Person = { email: string; username: string; password: string; full_name: string; role: Role; locale: "en" | "tr" };
/**
 * Opens an account. With a password it is ready at once, and the studio passes the two on itself. Without one an invitation goes out,
 * and the person chooses their own. `also` runs in the same transaction: either everything is there afterwards or nothing.
 */
async function openAccount(s: Session, a: Say, p: Person, also: (q: Sql, uid: string) => Promise<unknown> = async () => {}) {
  // Settled before anything is created, because an invitation already carries the name.
  const username = readUsername(p.username, a) || (await one(system<{ name: string }>("select app.free_username($1::text, $2::text) name", [p.full_name, p.email]))).name;
  const [taken] = await as(s, (q) => q("select 1 from profiles where username = $1", [username])); if (taken) throw new Problem(usernameTaken(a));
  if (!p.password && !p.email) throw new Problem(a("Type a password, or an email address for an invitation.", "Bir şifre yazın ya da davet için bir e-posta adresi girin."));
  const why = p.password && weakPassword(p.password, username, a); if (why) throw new Problem(why);
  const email = p.email || `${username}.${crypto.randomUUID().slice(0, 8)}@panel.invalid`;
  // The insert runs under the rights of the person at the keyboard: an admin can't create staff, whatever the form says.
  const store = (uid: string) => as(s, async (q) => {
    await one(q("insert into profiles(id, email, username, full_name, role, locale) values ($1,$2,$3,$4,$5,$6) returning id", [uid, email, username, p.full_name, p.role, p.locale])); await also(q, uid);
  });
  const uid = p.password ? await auth.create(email, p.password, username, store) : await auth.invite(email, p.role === "client" ? "client" : "admin", p.locale, username, store);
  return { made: { id: uid, username }, message: p.password ? a(`Account created. Username: ${username}.`, `Hesap oluşturuldu. Kullanıcı adı: ${username}.`) : a(`Account created. Username: ${username}. The invitation is prepared.`, `Hesap oluşturuldu. Kullanıcı adı: ${username}. Davet hazırlandı.`) };
}
const join = (q: Sql, client: string, uid: string, contracts: boolean) => one(q("insert into client_members(client_id, user_id, can_view_finance) values ($1,$2,$3) returning user_id", [client, uid, contracts]));

export async function addMember(_: Result, f: FormData): Promise<Result> {
  return act("users", async (s, a) => {
    const d = z.object({ client_id: id, email: Email.or(z.literal("")).default(""), username: Username, password: Password, full_name: text(120).min(1), locale: Lang, finance: z.string().optional() }).parse(get(f));
    const [known] = d.email ? await as(s, (q) => q<{ id: string; role: Role }>("select id, role from profiles where email = $1", [d.email])) : [];
    if (known && known.role !== "client") throw new Problem(a("This address belongs to a team member.", "Bu adres ekipten birine ait."));
    if (known) await as(s, (q) => join(q, d.client_id, known.id, Boolean(d.finance)));
    const made = known ? null : await openAccount(s, a, { ...d, role: "client" }, (q, uid) => join(q, d.client_id, uid, Boolean(d.finance)));
    await audit(s, "member.add", "clients", d.client_id, { user: known?.id ?? made?.made.id });
    revalidatePath("/admin", "layout"); return made ?? a("Added. This person already has an account and keeps their username and password.", "Eklendi. Bu kişinin hesabı zaten var; kullanıcı adı ve şifresi aynı kaldı.");
  });
}
export async function editMember(_: Result, f: FormData): Promise<Result> {
  return act("users", async (s, a) => {
    const d = z.object({ client_id: id, user_id: id, op: z.enum(["finance", "remove"]) }).parse(get(f));
    await as(s, (q) => one(d.op === "remove" ? q("delete from client_members where client_id = $1 and user_id = $2 returning user_id", [d.client_id, d.user_id]) : q("update client_members set can_view_finance = not can_view_finance where client_id = $1 and user_id = $2 returning user_id", [d.client_id, d.user_id])));
    await audit(s, `member.${d.op}`, "clients", d.client_id, { user: d.user_id }); return saved(a);
  });
}
export async function inviteStaff(_: Result, f: FormData): Promise<Result> {
  return act("users", async (s, a) => {
    const d = z.object({ email: Email, username: Username, full_name: text(120).min(1), role: z.enum(["super_admin", "admin", "editor", "sales_manager"]), locale: Lang }).parse(get(f));
    if (s.role !== "super_admin") throw new Problem(a("Only a super admin can add team members.", "Ekip üyesini yalnızca süper yönetici ekleyebilir."));
    const made = await openAccount(s, a, { ...d, password: "" }); await audit(s, "user.invite", "profiles", made.made.id, { role: d.role }); revalidatePath("/admin", "layout"); return made;
  });
}
export async function updatePerson(_: Result, f: FormData): Promise<Result> {
  return act("users", async (s, a) => {
    const d = z.object({ id, op: z.enum(["toggle", "role", "username"]), role: z.enum(["super_admin", "admin", "editor", "sales_manager"]).optional(), username: Username }).parse(get(f));
    if (d.op === "username") {
      const name = readUsername(d.username, a); if (!name) throw new Problem(a("Please type a username.", "Bir kullanıcı adı yazın."));
      await as(s, (q) => one(q("update profiles set username = $2 where id = $1 returning id", [d.id, name])));
      await audit(s, "user.username", "profiles", d.id, { username: name }); revalidatePath("/admin", "layout"); return a(`Saved. The username is now ${name}.`, `Kaydedildi. Yeni kullanıcı adı: ${name}.`);
    }
    if (d.id === s.userId) throw new Problem(a("You can’t change your own access.", "Kendi erişiminizi değiştiremezsiniz."));
    await as(s, (q) => one(d.op === "toggle" ? q("update profiles set active = not active where id = $1 returning id", [d.id]) : q("update profiles set role = $2 where id = $1 and role <> 'client' returning id", [d.id, d.role])));
    await audit(s, `user.${d.op}`, "profiles", d.id, d.role ? { role: d.role } : {}); return saved(a);
  });
}
/** The studio chooses the password of a client, a super admin that of the team, and everybody their own. It is stored as a hash only: afterwards nobody can look it up, only give a new one. */
export async function givePassword(_: Result, f: FormData): Promise<Result> {
  return act("users", async (s, a) => {
    const d = z.object({ id, password: Password }).parse(get(f)), mine = d.id === s.userId;
    // The update changes nothing. It asks the database whether this person may change that account.
    const p = await as(s, (q) => one(q<{ username: string; email: string }>(mine ? "select username, email from profiles where id = $1" : "update profiles set active = active where id = $1 returning username, email", [d.id])));
    const why = weakPassword(d.password, p.username, a); if (why) throw new Problem(why);
    await auth.assignPassword(d.id, d.password); if (mine) await auth.signIn("admin", p.email, d.password);
    await audit(s, "password.set", "profiles", d.id, { username: p.username });
    return mine ? a("Saved. Use the new password from now on.", "Kaydedildi. Bundan sonra yeni şifrenizle girin.") : a("Saved. From now on only the new password works.", "Kaydedildi. Artık yalnızca yeni şifre geçerli.");
  });
}

// ───────────────────────────── logos
/** The file from the form, ready for the dark panel, or null when none was chosen. */
async function logoFrom(f: FormData, a: Say): Promise<LogoFile | null> {
  const file = f.get("logo"), look = f.get("look"); if (!(file instanceof File) || !file.size) return null;
  const l = file.size > maxLogoBytes ? null : await readLogo(Buffer.from(await file.arrayBuffer()));
  if (!l) throw new Problem(a("This logo can’t be read. Use a PNG, SVG, JPG or WebP of 4 MB at most.", "Bu logo okunamıyor. En fazla 4 MB’lık bir PNG, SVG, JPG ya da WebP kullanın."));
  return { ...l, look: LOOKS.includes(look as Look) ? (look as Look) : l.look };
}
const putLogo = (q: Sql, client: string, l: LogoFile) => one(q("insert into client_logos(client_id, colour, white, plate, width, height, look) values ($1,$2,$3,$4,$5,$6,$7) on conflict (client_id) do update set colour = excluded.colour, white = excluded.white, plate = excluded.plate, width = excluded.width, height = excluded.height, look = excluded.look, updated_at = now() returning client_id", [client, l.colour, l.white, l.plate, l.width, l.height, l.look]));
export async function saveLogo(_: Result, f: FormData): Promise<Result> {
  return act("clients", async (s, a) => {
    const d = z.object({ id, op: z.enum(["save", "remove"]), look: z.enum(LOOKS).optional() }).parse(get(f)), l = d.op === "save" ? await logoFrom(f, a) : null;
    await as(s, async (q) => {
      if (l) return putLogo(q, d.id, l);
      if (d.op === "remove") return one(q("delete from client_logos where client_id = $1 returning client_id", [d.id]));
      const [x] = await q("update client_logos set look = coalesce($2, look), updated_at = now() where client_id = $1 returning client_id", [d.id, d.look ?? null]); if (!x) throw new Problem(a("Choose a file first.", "Önce bir dosya seçin.")); return x;
    });
    await audit(s, `logo.${d.op}`, "clients", d.id); revalidatePath("/admin", "layout");
    return d.op === "remove" ? a("Removed. The panel shows the name again.", "Kaldırıldı. Panelde yeniden ad görünüyor.") : a("Saved. The logo is in the client’s panel.", "Kaydedildi. Logo müşterinin panelinde.");
  });
}

// ───────────────────────────── folders
type Ref = { provider: "demo" | "google"; ref: string };
/** A Google Drive link or id. On this machine also a path below .data/drive, side by side with real folders. */
const parseRef = (v: string): Ref => {
  const x = v.trim(), found = x.match(/(?:folders|d)\/([A-Za-z0-9_-]{10,})/)?.[1] ?? x.match(/[?&]id=([A-Za-z0-9_-]{10,})/)?.[1];
  return /^https?:\/\//i.test(x) || env.drive === "google" ? { provider: "google", ref: found ?? x } : { provider: "demo", ref: demoId(x.replace(/^\/+|\/+$/g, "")) };
};
/** Google's reasons in words that say what to do. */
const driveSays = (e: unknown, a: Say) => {
  const why = e instanceof DriveError ? e.why : "down";
  return why === "key" ? (googleReady() ? a("Google doesn’t accept the key. Connect the key file again.", "Google anahtarı kabul etmedi. Anahtar dosyasını yeniden bağlayın.") : a("Google Drive isn’t connected yet. The steps are in Settings.", "Google Drive henüz bağlı değil. Adımlar Ayarlar sayfasında."))
    : why === "api" ? a("The Google Drive API is switched off in your Google Cloud project. Enable it and try again.", "Google Cloud projenizde Google Drive API kapalı. Açıp yeniden deneyin.")
    : why === "busy" ? a("Google is busy. Please try again in a minute.", "Google şu an yoğun. Bir dakika sonra yeniden deneyin.") : a("Google Drive didn’t answer. Please try again.", "Google Drive yanıt vermedi. Yeniden deneyin.");
};
const folderAt = async (r: Ref, a: Say) => {
  const hit = await driveFor(r).get(r.ref).catch((e) => { throw new Problem(driveSays(e, a)); });
  if (!hit?.folder) throw new Problem(r.provider === "google" ? a("Google finds no folder there. Share it with the site’s address first.", "Google orada bir klasör bulamadı. Önce klasörü sitenin adresiyle paylaşın.") : a("There is no such folder.", "Böyle bir klasör yok."));
  return hit;
};
type Connected = { client_id: string; client: string; project: string | null; category: string; folder_ref: string };
/** A folder belongs to one place only, so nobody can open it to a second client by accident. Neither directly, nor because one folder lies inside the other. */
async function standsAlone(s: Session, r: Ref, d: { client_id: string | null; category: string }, a: Say) {
  const all = await as(s, (q) => q<Connected>("select f.client_id, c.name client, p.title project, f.category, f.folder_ref from folder_mappings f join clients c on c.id = f.client_id left join projects p on p.id = f.project_id where f.provider = $1", [r.provider]));
  const taken = all.find((o) => o.folder_ref === r.ref), drive = driveFor(r);
  if (taken) throw new Problem(`${a("This folder is already connected", "Bu klasör zaten bağlı")}: ${[taken.client, taken.project].filter(Boolean).join(", ")}`);
  const nested = await Promise.all(all.map(async (o) => (await drive.isInside(r.ref, o.folder_ref)) || (await drive.isInside(o.folder_ref, r.ref)))).catch((e) => { throw new Problem(driveSays(e, a)); }), near = all.filter((_o, i) => nested[i]);
  const other = near.find((o) => o.client_id !== d.client_id);
  if (other) throw new Problem(a(`Not connected: this folder and a folder of ${other.client} lie one inside the other. One client would see the other’s files.`, `Bağlanmadı: bu klasör, ${other.client} için bağlı bir klasörle iç içe. Bir müşteri diğerinin dosyalarını görürdü.`));
  if (near.some((o) => (o.category === "contract") !== (d.category === "contract"))) throw new Problem(a("Not connected: contracts need a folder outside of those that everybody of this client sees.", "Bağlanmadı: sözleşmeler, bu müşteriden herkesin gördüğü klasörlerin dışında bir klasörde durmalı."));
}
export async function addFolder(_: Result, f: FormData): Promise<Result> {
  return act("users", async (s, a) => {
    const d = z.object({ client_id: id, project_id: optId, category: keys(fileCategory), label: text(80).default(""), folder: text(400).min(2) }).parse(get(f)), r = parseRef(d.folder), hit = await folderAt(r, a);
    if (d.category === "project" && !d.project_id) throw new Problem(a("Choose the project. For a whole client, choose “Archive”.", "Projeyi seçin. Tüm müşteri için “Arşiv”i seçin."));
    await standsAlone(s, r, d, a);
    await as(s, async (q) => {
      if (d.project_id) { const [p] = await q("select 1 from projects where id = $1 and client_id = $2", [d.project_id, d.client_id]); if (!p) throw new Problem(a("That project belongs to another client.", "Bu proje başka bir müşteriye ait.")); } await one(q("insert into folder_mappings(client_id, project_id, category, label, provider, folder_ref) values ($1,$2,$3,$4,$5,$6) returning id", [d.client_id, d.project_id, d.category, d.label || (["project", "archive"].includes(d.category) ? "" : hit.name), r.provider, r.ref]));
    });
    await audit(s, "folder.map", "clients", d.client_id, { category: d.category, folder: hit.name });
    revalidatePath("/admin", "layout"); return `${a("Connected", "Bağlandı")}: ${hit.name}`;
  });
}
export async function removeFolder(_: Result, f: FormData): Promise<Result> {
  return act("users", async (s, a) => {
    const d = z.object({ id, client_id: id }).parse(get(f));
    await as(s, (q) => one(q("delete from folder_mappings where id = $1 returning id", [d.id]))); await audit(s, "folder.unmap", "clients", d.client_id);
    revalidatePath("/admin", "layout"); return a("Disconnected. The files themselves are untouched.", "Bağlantı kaldırıldı. Dosyaların kendisine dokunulmadı.");
  });
}
/** Settings screen: can the site reach this folder, and what would it make of it? */
export async function testDrive(_: Result, f: FormData): Promise<Result> {
  return act("settings", async (_s, a) => {
    const r = parseRef(z.string().trim().min(2).max(400).parse(f.get("folder"))), hit = await folderAt(r, a), { files, folders, more } = await driveFor(r).tree(r.ref).catch((e) => { throw new Problem(driveSays(e, a)); });
    const media = files.filter((x) => /^(image|video)\//.test(x.mime)).length, rest = files.length - media, n = folders.length;
    return `${hit.name}: ${[n && a(`${n} ${n === 1 ? "folder" : "folders"}`, `${n} klasör`), files.length ? a(`${media} films and photos, ${rest} other files`, `${media} film ve fotoğraf, ${rest} başka dosya`) : a("no files yet", "henüz dosya yok")].filter(Boolean).join(", ")}${more ? "+" : ""}`;
  });
}

// ───────────────────────────── clients
/** Everything a new client needs in one go: the company, its logo, somebody who can sign in and, if there is one already, the folder with its archive. */
export async function openPanel(_: Result, f: FormData): Promise<Result> {
  return act("clients", async (s, a) => {
    const d = z.object({ name: text(120).min(1), country: text(80).default(""), username: Username, password: Password, email: Email.or(z.literal("")).default(""), locale: Lang.default(s.locale), folder: text(400).default("") }).parse(get(f)), admin = can(s, "users"), slug = slugify(d.name) || crypto.randomUUID().slice(0, 8);
    // Whatever can go wrong is looked at first, so that nothing is left half done.
    const [same] = await as(s, (q) => q("select 1 from clients where slug = $1 or lower(name) = lower($2)", [slug, d.name])); if (same) throw new Problem(a("There is already a client with this name.", "Bu adla bir müşteri zaten var."));
    if (admin && !d.username) throw new Problem(a("Please type a username.", "Bir kullanıcı adı yazın.")); if (admin && !d.password) throw new Problem(a("Please type a password.", "Bir şifre yazın."));
    if (admin && d.email) { const [known] = await as(s, (q) => q("select 1 from profiles where email = $1", [d.email])); if (known) throw new Problem(a("This email address already belongs to an account.", "Bu e-posta adresiyle açılmış bir hesap zaten var.")); }
    const logo = await logoFrom(f, a), r = admin && d.folder ? parseRef(d.folder) : null; if (r) { await folderAt(r, a); await standsAlone(s, r, { client_id: null, category: "archive" }, a); }
    let client = "";
    const store = async (q: Sql, uid?: string) => {
      client = (await one(q<{ id: string }>("insert into clients(slug, name, country) values ($1,$2,$3) returning id", [slug, d.name, d.country]))).id; await q("insert into client_notes(client_id, body) values ($1,'')", [client]);
      if (logo) await putLogo(q, client, logo); if (r) await one(q("insert into folder_mappings(client_id, category, provider, folder_ref) values ($1,'archive',$2,$3) returning id", [client, r.provider, r.ref])); if (uid) await join(q, client, uid, false);
    };
    const made = admin ? await openAccount(s, a, { ...d, full_name: d.name, role: "client" }, store) : void (await as(s, (q) => store(q)));
    await audit(s, "client.create", "clients", client, { name: d.name, ...(made ? { username: made.made.username } : {}) });
    revalidatePath("/admin", "layout"); return { message: a("The panel is ready", "Panel hazır"), made: { id: client, username: made?.made.username } };
  });
}
export async function saveClient(_: Result, f: FormData): Promise<Result> {
  return act("clients", async (s, a) => {
    const d = z.object({ id, name: text(120).min(1), country: text(80).default(""), notes: text(4000).default("") }).parse(get(f));
    await as(s, async (q) => { await one(q("update clients set name = $2, country = $3 where id = $1 returning id", [d.id, d.name, d.country])); await q("insert into client_notes(client_id, body) values ($1,$2) on conflict (client_id) do update set body = excluded.body, updated_at = now()", [d.id, d.notes]); });
    await audit(s, "client.update", "clients", d.id, { name: d.name }); return saved(a);
  });
}
/** Takes a client away for good, with its projects, lists, papers and logo. Accounts that belong to no other client go too. Files in the drive are never touched. */
export async function deleteClient(_: Result, f: FormData): Promise<Result> {
  return act("users", async (s, a) => {
    const d = z.object({ id, typed: text(160) }).parse(get(f)), plain = (v: string) => v.toLocaleLowerCase("tr").replace(/\s+/g, " ").trim(), c = await as(s, (q) => one(q<{ name: string }>("select name from clients where id = $1", [d.id])));
    if (plain(d.typed) !== plain(c.name)) throw new Problem(a("Type the company name exactly to confirm.", "Onaylamak için şirket adını aynen yazın."));
    const own = await as(s, async (q) => {
      const people = await q<{ id: string }>("select p.id from client_members m join profiles p on p.id = m.user_id and p.role = 'client' where m.client_id = $1 and not exists (select 1 from client_members o where o.user_id = m.user_id and o.client_id <> $1)", [d.id]);
      await one(q("delete from clients where id = $1 returning id", [d.id])); return people;
    });
    for (const p of own) { await system("delete from profiles where id = $1 and role = 'client'", [p.id]); await auth.remove(p.id).catch((e) => console.error("[auth]", e instanceof Error ? e.message : e)); }
    await audit(s, "client.delete", "clients", d.id, { name: c.name, accounts: own.length }); revalidatePath("/admin", "layout"); redirect("/admin/clients");
  });
}
