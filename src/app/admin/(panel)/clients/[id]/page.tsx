import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { MemberForm, PasswordForm } from "@/components/admin/Access";
import { FolderForm, FolderTable, PaperForm, UsernameForm } from "@/components/admin/forms";
import { LogoField } from "@/components/admin/LogoField";
import { OpenAt } from "@/components/admin/OpenAt";
import { ProjectRows } from "@/components/admin/ProjectRows";
import { ActionForm, Submit } from "@/components/tools/ActionForm";
import { logoUrl } from "@/components/tools/ClientLogo";
import { LOOKS, type Look } from "@/lib/logo";
import { fMoney, langOf, lMoney, say } from "@/lib/say";
import { deleteClient, editMember, saveClient, saveLogo } from "@/server/actions/clients";
import { can, noMail, requireStaff } from "@/server/auth";
import { getClient, listAllInvoices, listAllProjects, listAllProposals } from "@/server/repos/admin";
import { isDone } from "@/server/repos/portal";
import { named } from "@/server/title";

export const generateMetadata = named(async (s, id) => { const x = await getClient(s, id); return x?.client.name; });
const Row = ({ title, meta, children, id }: { title: string; meta?: ReactNode; children: ReactNode; id?: string }) => <details id={id} className="border-b border-(--line)"><summary className="flex min-h-14 cursor-pointer flex-wrap items-center gap-x-4 py-2"><span className="flex-1 font-medium">{title}</span>{meta && <span className="text-(--dim)">{meta}</span>}</summary><div className="pb-8 pt-2">{id && <OpenAt id={id} />}{children}</div></details>;
/** Everything about one client on one page: what is being worked on, the archive, the logo and who can sign in. */
export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireStaff("clients"), a = say(s.locale), { id } = await params, x = await getClient(s, id); if (!x) notFound();
  const admin = can(s, "users"), [projects, proposals, invoices] = await Promise.all([listAllProjects(s, { client: id }), listAllProposals(s, id), can(s, "invoices") ? listAllInvoices(s, id) : null]), c = x.client, own = [{ id: c.id, name: c.name }];
  const live = projects.filter((p) => !isDone(p)), done = projects.filter(isDone), ours = a("For the team only. The client portal doesn’t show them.", "Yalnızca ekip içindir. Müşteri panelinde görünmez."), papers = { locale: s.locale, clients: own, client: c.id, projects };
  return (
    <>
      <Link href="/admin/clients" className="inline-flex min-h-11 items-center"><span className="ln ln-in">{a("All clients", "Tüm müşteriler")}</span></Link>
      <h1 lang={langOf(c.name)} className="display t1 mt-3">{c.name}</h1>
      <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-14 min-[90rem]:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid min-w-0 grid-cols-1 content-start gap-y-14">
          <section id="projects" aria-labelledby="live"><div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 pb-3"><h2 id="live" className="display t2">{a("Projects in progress", "Devam eden projeler")}</h2><Link href={`/admin/projects/new?client=${c.id}`} className="btn btn-p">{a("Add a project", "Proje ekle")}</Link></div>
            {live.length ? <ProjectRows rows={live} locale={s.locale} client={false} label={a("Projects in progress", "Devam eden projeler")} /> : <p className="border-t border-(--line) pt-4 text-(--dim)">{a("No project is in progress. Add one and the client sees it on the first page of the panel.", "Devam eden proje yok. Eklediğiniz proje, müşterinin panelinde ilk sayfada görünür.")}</p>}</section>
          <section id="folders" aria-labelledby="drive"><h2 id="drive" className="display t2">{a("Archive and folders", "Arşiv ve klasörler")}</h2><p className="mt-3 max-w-[62ch] text-(--dim)">{a("The client sees only what is inside these folders. A folder connected as “Archive” opens in the Archive tab the way it is in Google Drive.", "Müşteri yalnızca bu klasörlerin içini görür. “Arşiv” olarak bağlanan klasör, Arşiv sekmesinde Google Drive’daki düzeniyle açılır.")}</p>
            <FolderTable locale={s.locale} client={c.id} folders={x.folders} admin={admin} projects />
            {admin && <Row title={a("Connect a folder", "Klasör bağla")}><FolderForm locale={s.locale} client={c.id} projects={projects} /></Row>}</section>
          <section id="logo" aria-labelledby="mark"><h2 id="mark" className="display t2 pb-4">Logo</h2>
            <p className="pb-4 text-(--dim)">{c.logo ? a("It stands in the top left corner of the client’s panel, on every page.", "Müşterinin panelinde, her sayfanın sol üst köşesinde duruyor.") : a("Until there is one, the top left corner of the panel shows the name.", "Logo yüklenene kadar panelin sol üst köşesinde şirketin adı görünür.")}</p>
            <ActionForm action={saveLogo} className="grid gap-4" label="Logo"><input type="hidden" name="id" value={c.id} />
              <LogoField key={c.logo?.v ?? "none"} locale={s.locale} now={c.logo && { ...c.logo, ...(Object.fromEntries(LOOKS.map((look) => [look, logoUrl(c.id, { v: c.logo!.v, look })])) as Record<Look, string>) }} />
              <div className="flex flex-wrap gap-2"><Submit name="op" value="save">{a("Save the logo", "Logoyu kaydet")}</Submit>{c.logo && <Submit className="btn" name="op" value="remove" confirm={a("The panel shows the name again. Continue?", "Panelde yeniden şirketin adı görünecek. Devam edilsin mi?")}>{a("Remove", "Kaldır")}</Submit>}</div></ActionForm></section>
          {done.length > 0 && <section id="done" aria-labelledby="over"><h2 id="over" className="display t2 pb-3">{a("Completed projects", "Tamamlanan projeler")}</h2><ProjectRows rows={done} locale={s.locale} client={false} label={a("Completed projects", "Tamamlanan projeler")} /></section>}
        </div>
        <div className="grid min-w-0 grid-cols-1 content-start gap-y-14 max-[90rem]:max-w-3xl">
          <section id="people" aria-labelledby="login"><h2 id="login" className="display t2 border-b border-(--fg) pb-3">{a("Login", "Giriş bilgileri")}</h2>
            {!x.members.length && <p className="py-4 text-(--dim)">{a("Nobody can sign in yet.", "Henüz kimse giriş yapamaz.")}</p>}
            <ul>{x.members.map((m) => (
              <li key={m.user_id} className="grid gap-4 border-b border-(--line) py-5">
                <div><p className="flex items-baseline justify-between gap-4"><span className="font-medium [overflow-wrap:anywhere]">{m.full_name}</span>{!m.active && <span className="state" data-s="off">{a("Deactivated", "Devre dışı")}</span>}</p><p className="text-(--dim) [overflow-wrap:anywhere]">{noMail(m.email) ? a("No email address", "E-posta adresi yok") : m.email}</p></div>
                {admin ? <><div><p className="lbl">{a("Username", "Kullanıcı adı")}</p><UsernameForm locale={s.locale} id={m.user_id} person={m.full_name} username={m.username} /></div>
                  <div><p className="lbl">{a("Password", "Şifre")}</p><PasswordForm locale={s.locale} id={m.user_id} person={m.full_name} username={m.username} lang={m.locale} /></div>
                  <ActionForm action={editMember} className="grid gap-x-4 gap-y-1" label={m.full_name}><input type="hidden" name="client_id" value={c.id} /><input type="hidden" name="user_id" value={m.user_id} />
                    <p>{m.can_view_finance ? a("Sees contracts.", "Sözleşmeleri görüyor.") : a("Doesn’t see contracts.", "Sözleşmeleri görmüyor.")}</p>
                    <div className="flex flex-wrap gap-x-5"><Submit className="min-h-11 font-medium hover:underline" name="op" value="finance">{m.can_view_finance ? a("Hide contracts", "Sözleşmeleri kapat") : a("Show contracts", "Sözleşmeleri aç")}</Submit><Submit className="min-h-11 font-medium hover:underline" name="op" value="remove" confirm={a(`${m.full_name} (${m.username}) loses access to ${c.name}. Continue?`, `${m.full_name} (${m.username}), ${c.name} paneline artık giremeyecek. Devam edilsin mi?`)}>{a("Remove from this client", "Bu müşteriden kaldır")}</Submit></div></ActionForm></>
                  : <p>{a("Username", "Kullanıcı adı")}: <span className="font-medium">{m.username}</span></p>}
              </li>))}</ul>
            {admin && <Row title={a("Add a person", "Kişi ekle")}><MemberForm locale={s.locale} client={c.id} /></Row>}</section>
        </div>
      </div>

      <section className="mt-16 max-w-4xl" aria-labelledby="more"><h2 id="more" className="display t2 border-b border-(--fg) pb-3">{a("More", "Diğer")}</h2>
        <Row title={a("Name and internal notes", "Ad ve iç notlar")}><ActionForm action={saveClient} className="grid gap-4 sm:grid-cols-2" label={a("Name and internal notes", "Ad ve iç notlar")}><input type="hidden" name="id" value={c.id} /><div><label className="lbl" htmlFor="cn">{a("Company name", "Şirket adı")}</label><input id="cn" name="name" required maxLength={120} defaultValue={c.name} className="inp" /></div><div><label className="lbl" htmlFor="cc">{a("Country", "Ülke")}</label><input id="cc" name="country" maxLength={80} defaultValue={c.country} className="inp" /></div><div className="sm:col-span-2"><label className="lbl" htmlFor="ct">{a("Internal notes, never shown to the client", "İç notlar, müşteriye asla gösterilmez")}</label><textarea id="ct" name="notes" maxLength={4000} defaultValue={c.notes} className="inp" /></div><div><Submit>{a("Save", "Kaydet")}</Submit></div></ActionForm></Row>
        <Row id="proposals" title={a("Proposals", "Teklifler")} meta={proposals.length || ""}><p className="text-(--dim)">{ours}</p>{proposals.map((p) => <Row key={p.id} title={`${p.number}, ${p.title}`} meta={`${lMoney(s.locale, p.status)}, ${fMoney(s.locale, p.amount, p.currency)}`}><PaperForm kind="proposals" {...papers} x={p} /></Row>)}<Row title={a("New proposal", "Yeni teklif")}><PaperForm kind="proposals" {...papers} /></Row></Row>
        {invoices && <Row id="invoices" title={a("Invoices", "Faturalar")} meta={invoices.length || ""}><p className="text-(--dim)">{ours}</p>{invoices.map((p) => <Row key={p.id} title={p.number} meta={`${lMoney(s.locale, p.status)}, ${fMoney(s.locale, p.amount, p.currency)}`}><PaperForm kind="invoices" {...papers} x={p} /></Row>)}<Row title={a("New invoice", "Yeni fatura")}><PaperForm kind="invoices" {...papers} /></Row></Row>}
        {admin && <Row title={a("Delete the client", "Müşteriyi sil")}><p className="max-w-[62ch]">{a("The panel closes at once. Projects, to-do lists, proposals, invoices, the logo and the login are deleted for good. The files in Google Drive stay where they are.", "Panel hemen kapanır. Projeler, yapılacaklar listeleri, teklifler, faturalar, logo ve giriş bilgileri kalıcı olarak silinir. Google Drive’daki dosyalara dokunulmaz.")}</p><ActionForm action={deleteClient} className="mt-4 grid max-w-md gap-4" label={a("Delete the client", "Müşteriyi sil")}><input type="hidden" name="id" value={c.id} /><div><label className="lbl" htmlFor="dt">{a(`Type “${c.name}” to confirm`, `Onaylamak için “${c.name}” yazın`)}</label><input id="dt" name="typed" required maxLength={160} autoComplete="off" className="inp" /></div><div><Submit className="btn">{a("Delete for good", "Kalıcı olarak sil")}</Submit></div></ActionForm></Row>}
      </section>
    </>
  );
}
