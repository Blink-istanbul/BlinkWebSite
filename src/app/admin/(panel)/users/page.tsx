import { PasswordForm } from "@/components/admin/Access";
import { UsernameField, UsernameForm } from "@/components/admin/forms";
import { Rows } from "@/components/admin/Rows";
import { ActionForm, Submit } from "@/components/tools/ActionForm";
import { lRole, say } from "@/lib/say";
import { inviteStaff, updatePerson } from "@/server/actions/clients";
import { noMail, requireStaff } from "@/server/auth";
import { listPeople } from "@/server/repos/admin";
import { titled } from "@/server/title";

export const generateMetadata = titled("People", "Kişiler");
const ROLES = ["super_admin", "admin", "editor", "sales_manager"];
export default async function People() {
  const s = await requireStaff("users"), a = say(s.locale), all = await listPeople(s), boss = s.role === "super_admin";
  const what = { super_admin: a("Everything, including team roles", "Ekip rolleri dahil her şey"), admin: a("Everything except team roles", "Ekip rolleri dışında her şey"), editor: a("Content and media", "İçerik ve medya"), sales_manager: a("Leads, clients, projects, proposals", "Talepler, müşteriler, projeler, teklifler") };
  const table = (title: string, list: typeof all, staff: boolean) => (
    <section><Rows className="[--in:minmax(0,1fr)] [--min:66rem]" caption={<caption className="display t2 pb-2 text-left">{title}</caption>}
      heads={[{ name: a("Person", "Kişi") }, { name: a("Username", "Kullanıcı adı") }, { name: a("Password", "Şifre") }, { name: staff ? a("Role", "Rol") : a("Client", "Müşteri") }, { name: a("Access", "Erişim") }, { name: a("Actions", "İşlemler"), hide: true }]}
      rows={list.map((p) => { const mine = p.id === s.userId, edit = !mine && (boss || p.role === "client"); return { key: p.id, cells: [
        <><span className="font-medium">{p.full_name}</span><br /><span className="text-(--dim) [overflow-wrap:anywhere]">{noMail(p.email) ? a("No email address", "E-posta adresi yok") : p.email}</span></>,
        boss || p.role === "client" ? <UsernameForm key="name" locale={s.locale} id={p.id} person={p.full_name} username={p.username} /> : p.username,
        boss || mine || p.role === "client" ? <PasswordForm key="pass" locale={s.locale} id={p.id} person={p.full_name} username={p.username} lang={p.locale} staff={staff} mine={mine} /> : "–",
        staff && boss && !mine ? <ActionForm key="role" action={updatePerson} className="flex gap-2" label={p.full_name}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="op" value="role" /><select name="role" defaultValue={p.role} key={p.role} aria-label={a("Role", "Rol")} className="inp max-w-52">{ROLES.map((r) => <option key={r} value={r}>{lRole(s.locale, r)}</option>)}</select><Submit className="btn">{a("Save", "Kaydet")}</Submit></ActionForm> : staff ? lRole(s.locale, p.role) : p.clients ?? "–",
        <span key="state" className="state" data-s={p.active ? "done" : "off"}>{p.active ? a("Active", "Etkin") : a("Deactivated", "Devre dışı")}</span>,
        edit && <ActionForm key="toggle" action={updatePerson} label={p.full_name}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="op" value="toggle" /><Submit className="btn" confirm={p.active ? a(`${p.full_name} is signed out and can’t come back in. Continue?`, `${p.full_name} oturumu kapanır ve yeniden giremez. Devam edilsin mi?`) : undefined}>{p.active ? a("Deactivate", "Devre dışı bırak") : a("Activate", "Etkinleştir")}</Submit></ActionForm>] }; })} /></section>);
  return (
    <>
      <h1 className="display t1">{a("People", "Kişiler")}</h1>
      <div className="mt-10 grid grid-cols-1 gap-y-14">{table(a("Team", "Ekip"), all.filter((p) => p.role !== "client"), true)}
        {boss && <section><h2 className="display t2">{a("Add a team member", "Ekip üyesi ekle")}</h2><ActionForm action={inviteStaff} reset className="mt-4 grid max-w-3xl gap-4 sm:grid-cols-2" label={a("Add a team member", "Ekip üyesi ekle")}><div><label className="lbl" htmlFor="n">{a("Full name", "Ad soyad")}</label><input id="n" name="full_name" required className="inp" /></div><div><label className="lbl" htmlFor="e">{a("Email", "E-posta")}</label><input id="e" name="email" type="email" required className="inp" /></div><UsernameField locale={s.locale} id="u" /><div><label className="lbl" htmlFor="r">{a("Role", "Rol")}</label><select id="r" name="role" defaultValue="editor" className="inp">{ROLES.map((r) => <option key={r} value={r}>{lRole(s.locale, r)}: {what[r as keyof typeof what]}</option>)}</select></div><div><label className="lbl" htmlFor="l">{a("Language", "Dil")}</label><select id="l" name="locale" defaultValue={s.locale} className="inp"><option value="en">English</option><option value="tr">Türkçe</option></select></div><div><Submit>{a("Create and invite", "Oluştur ve davet et")}</Submit></div></ActionForm></section>}
        {table(a("Clients", "Müşteriler"), all.filter((p) => p.role === "client"), false)}</div>
    </>
  );
}
