import { Fragment } from "react";
import { ActionForm, Submit } from "@/components/tools/ActionForm";
import type { Locale } from "@/content/types";
import { fileCategory, lFile, lMoney, lStatus, projectStatus, say } from "@/lib/say";
import { DAYS } from "@/lib/today";
import { deleteProject, saveInvoice, saveProject, saveProposal } from "@/server/actions/admin";
import { addFolder, removeFolder, updatePerson } from "@/server/actions/clients";
import { googleReady } from "@/server/drive/google";
import { env } from "@/server/env";
import type { AFolder, AProject, Paper } from "@/server/repos/admin";
import { Rows } from "./Rows";

type C = { id: string; name: string }; type P = { id: string; title: string; client_id: string; client: string };
const In = ({ label, name, id, ...r }: { label: string; name: string; id: string } & React.ComponentProps<"input">) => <div><label className="lbl" htmlFor={id}>{label}</label><input id={id} name={name} className="inp" {...(r.type === "date" ? DAYS : {})} {...r} /></div>;
const Client = ({ clients, client, uid, a }: { clients: C[]; client?: string; uid: string; a: (e: string, t: string) => string }) => (client ? <input type="hidden" name="client_id" value={client} /> : <div><label className="lbl" htmlFor={`${uid}c`}>{a("Client", "Müşteri")}</label><select id={`${uid}c`} name="client_id" required className="inp">{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>);

/** The name somebody signs in with. The studio gives it out and can change it at any time. */
export function UsernameForm({ locale, id, person, username }: { locale: Locale; id: string; person: string; username: string }) {
  const a = say(locale);
  return <ActionForm action={updatePerson} className="flex flex-wrap items-center gap-2" label={`${a("Username", "Kullanıcı adı")}: ${person}`}><input type="hidden" name="id" value={id} /><input type="hidden" name="op" value="username" /><input name="username" defaultValue={username} key={username} required maxLength={60} autoComplete="off" autoCapitalize="none" spellCheck={false} aria-label={a("Username", "Kullanıcı adı")} className="inp w-44" /><Submit className="btn">{a("Save", "Kaydet")}</Submit></ActionForm>;
}
/** Field for a new account. Left empty, the name is made from the person's own name. */
export function UsernameField({ locale, id }: { locale: Locale; id: string }) {
  const a = say(locale);
  return <div><label className="lbl" htmlFor={id}>{a("Username", "Kullanıcı adı")}</label><input id={id} name="username" maxLength={60} autoComplete="off" autoCapitalize="none" spellCheck={false} aria-describedby={`${id}h`} className="inp" /><p id={`${id}h`} className="small mt-1 text-(--dim)">{a("Leave empty to use their name: ayse.yilmaz", "Boş bırakırsanız adından oluşur: ayse.yilmaz")}</p></div>;
}

/** The folders a client can reach. Only admins connect and disconnect them. */
export function FolderTable({ locale, client, folders, admin, projects }: { locale: Locale; client: string; folders: AFolder[]; admin: boolean; projects: boolean }) {
  const a = say(locale); if (!folders.length) return null;
  const heads = [{ name: a("Shows", "İçerik") }, ...(projects ? [{ name: a("Project", "Proje") }] : []), { name: a("Name", "Ad") }, { name: a("Source", "Kaynak") }, { name: a("Actions", "İşlemler"), hide: true }];
  return (
    <Rows className="mt-3" heads={heads} rows={folders.map((f) => ({ key: f.id, cells: [
      <span key="shows" className="font-medium">{lFile(locale, f.category)}</span>, ...(projects ? [f.project ?? a("Whole client", "Tüm müşteri")] : []), f.label || "–",
      f.provider === "google" ? <a key="source" href={`https://drive.google.com/drive/folders/${f.folder_ref}`} target="_blank" rel="noreferrer" className="ln">Google Drive</a> : a("Demo folder", "Demo klasör"),
      admin && <ActionForm key="off" action={removeFolder} label={`${a("Disconnect", "Bağlantıyı kes")}: ${lFile(locale, f.category)}${f.label ? `, ${f.label}` : ""}`}><input type="hidden" name="id" value={f.id} /><input type="hidden" name="client_id" value={client} /><Submit className="btn" confirm={a("The client stops seeing this folder. The files stay where they are. Continue?", "Müşteri bu klasörü göremeyecek. Dosyalar yerinde kalır. Devam edilsin mi?")}>{a("Disconnect", "Bağlantıyı kes")}</Submit></ActionForm>] }))} />
  );
}
/** The link of a folder, and whom to share it with first: without that the site can't see into it. */
export function FolderField({ locale, id, optional = false }: { locale: Locale; id: string; optional?: boolean }) {
  const a = say(locale), name = a("Google Drive folder link", "Google Drive klasör bağlantısı");
  return (
    <div><label className="lbl" htmlFor={id}>{optional ? `${name}${a(", optional", ", isteğe bağlı")}` : name}</label><input id={id} name="folder" required={!optional} autoComplete="off" className="inp" placeholder="https://drive.google.com/drive/folders/…" aria-describedby={`${id}h`} />
      <p id={`${id}h`} className="small mt-1.5 text-(--dim)">{googleReady() ? <>{a("First share the folder in Google Drive with this address as Viewer:", "Önce klasörü Google Drive’da bu adresle Görüntüleyen olarak paylaşın:")} <span className="select-all text-(--fg) [overflow-wrap:anywhere]">{env.googleEmail}</span></> : a("On this computer a path below .data/drive works too: Client/BL-120", "Bu bilgisayarda .data/drive altındaki bir yol da olur: Client/BL-120")}</p></div>
  );
}
/** Connects a folder with its link. For a project one folder is enough: films and photos go to the archive, the rest to the documents. For a client it is usually the archive with everything delivered so far. */
export function FolderForm({ locale, client, project, projects = [] }: { locale: Locale; client: string; project?: string; projects?: P[] }) {
  const a = say(locale), u = project ?? "all";
  return (
    <ActionForm action={addFolder} reset className="grid gap-4 sm:grid-cols-2" label={a("Connect a folder", "Klasör bağla")}><input type="hidden" name="client_id" value={client} />{project && <input type="hidden" name="project_id" value={project} />}
      <div className="sm:col-span-2"><FolderField locale={locale} id={`${u}ff`} /></div>
      <div><label className="lbl" htmlFor={`${u}fc`}>{a("What is in it", "İçinde ne var")}</label><select id={`${u}fc`} name="category" defaultValue={project ? "project" : "archive"} className="inp">{Object.keys(fileCategory).map((k) => <option key={k} value={k}>{lFile(locale, k)}</option>)}</select></div>
      <div><label className="lbl" htmlFor={`${u}fl`}>{a("Name the client sees, optional", "Müşterinin gördüğü ad, isteğe bağlı")}</label><input id={`${u}fl`} name="label" maxLength={80} className="inp" /></div>
      {!project && <div><label className="lbl" htmlFor={`${u}fp`}>{a("Project", "Proje")}</label><select id={`${u}fp`} name="project_id" className="inp"><option value="">{a("Whole client", "Tüm müşteri")}</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></div>}
      <div className="flex items-end"><Submit>{a("Check and connect", "Denetle ve bağla")}</Submit></div>
    </ActionForm>
  );
}

/** A new project needs a name, everything else is filled in already or can wait. Its code is given out by itself. */
export function ProjectForm({ locale, clients, client, p, today }: { locale: Locale; clients: C[]; client?: string; p?: AProject; today?: string }) {
  const a = say(locale), u = p?.id ?? "new", about = `summary_${locale}` as const;
  return (
    <ActionForm action={saveProject} className="grid gap-4 sm:grid-cols-3" label={p?.title ?? a("New project", "Yeni proje")}>
      {/* When something else on the page changes the project, the fields start again from what is stored. The message below them stays. */}
      <Fragment key={p && [p.title, p.code, p.status, p.starts_on, p.due_on, p.delivered_on, p.summary.en, p.summary.tr].join("|")}>
      {p && <input type="hidden" name="id" value={p.id} />}
      {p || client ? <input type="hidden" name="client_id" value={p?.client_id ?? client} /> : <div className="sm:col-span-3"><Client clients={clients} uid={u} a={a} /></div>}
      <div className="sm:col-span-3"><In id={`${u}t`} label={a("Project name", "Projenin adı")} name="title" required maxLength={160} autoComplete="off" defaultValue={p?.title} /></div>
      <div><label className="lbl" htmlFor={`${u}s`}>{a("Stage", "Aşama")}</label><select id={`${u}s`} name="status" defaultValue={p?.status ?? "pre_production"} className="inp">{Object.keys(projectStatus).map((k) => <option key={k} value={k}>{lStatus(locale, k)}</option>)}</select></div>
      <In id={`${u}a`} label={a("Starts", "Başlangıç")} name="starts_on" type="date" defaultValue={p ? p.starts_on ?? "" : today} /><In id={`${u}b`} label={a("Planned delivery", "Planlanan teslim")} name="due_on" type="date" defaultValue={p?.due_on ?? ""} />
      {p && <In id={`${u}d`} label={a("Delivered on", "Teslim edildiği gün")} name="delivered_on" type="date" defaultValue={p.delivered_on ?? ""} />}
      {p && <In id={`${u}k`} label={a("Code", "Kod")} name="code" required maxLength={30} defaultValue={p.code} />}
      {p ? <><div className="sm:col-span-3"><In id={`${u}r`} label={a("Short description, Turkish", "Kısa açıklama, Türkçe")} name="summary_tr" maxLength={600} defaultValue={p.summary.tr} /></div><div className="sm:col-span-3"><In id={`${u}e`} label={a("Short description, English", "Kısa açıklama, İngilizce")} name="summary_en" maxLength={600} defaultValue={p.summary.en} /><p className="small mt-1 text-(--dim)">{a("One language is enough. The other one then shows the same text.", "Tek dil yeterli. Diğer dilde de aynı metin görünür.")}</p></div></>
        : <div className="sm:col-span-3"><In id={`${u}r`} label={a("Short description, optional", "Kısa açıklama, isteğe bağlı")} name={about} maxLength={600} /></div>}
      </Fragment>
      <div><Submit>{p ? a("Save", "Kaydet") : a("Add the project", "Projeyi ekle")}</Submit></div>
    </ActionForm>
  );
}
export function DeleteProject({ locale, p }: { locale: Locale; p: AProject }) {
  const a = say(locale);
  return <ActionForm action={deleteProject} label={a("Delete the project", "Projeyi sil")}><input type="hidden" name="id" value={p.id} /><Submit className="btn" confirm={a(`“${p.title}” and its to-do list will be deleted for good and disappear from the client’s panel. The files in Google Drive stay. Continue?`, `“${p.title}” ve yapılacaklar listesi kalıcı olarak silinecek, müşterinin panelinden kalkacak. Google Drive’daki dosyalar yerinde kalır. Devam edilsin mi?`)}>{a("Delete the project", "Projeyi sil")}</Submit></ActionForm>;
}
export function PaperForm({ kind, locale, clients, client, projects, x }: { kind: "proposals" | "invoices"; locale: Locale; clients: C[]; client?: string; projects: P[]; x?: Paper }) {
  const a = say(locale), u = `${kind}${x?.id ?? "new"}`, own = x?.client_id ?? client, inv = kind === "invoices", states = inv ? ["draft", "sent", "paid", "overdue", "void"] : ["draft", "sent", "approved", "declined", "expired"], list = projects.filter((p) => !own || p.client_id === own);
  return (
    <ActionForm action={inv ? saveInvoice : saveProposal} reset={!x} className="grid gap-4 sm:grid-cols-2" label={x?.number ?? (inv ? a("New invoice", "Yeni fatura") : a("New proposal", "Yeni teklif"))}>{x && <input type="hidden" name="id" value={x.id} />}
      <Client clients={clients} client={own} uid={u} a={a} />
      <In id={`${u}n`} label={a("Number", "Numara")} name="number" required defaultValue={x?.number} />{!inv && <In id={`${u}t`} label={a("Title", "Başlık")} name="title" required defaultValue={x?.title} />}
      <div><label className="lbl" htmlFor={`${u}p`}>{a("Project", "Proje")}</label><select id={`${u}p`} name="project_id" defaultValue={x?.project_id ?? ""} className="inp"><option value="">–</option>{list.map((p) => <option key={p.id} value={p.id}>{own ? p.title : `${p.title}, ${p.client}`}</option>)}</select></div>
      <In id={`${u}a`} label={a("Amount", "Tutar")} name="amount" inputMode="decimal" required={inv} defaultValue={x?.amount ?? ""} />
      <div><label className="lbl" htmlFor={`${u}c`}>{a("Currency", "Para birimi")}</label><select id={`${u}c`} name="currency" defaultValue={x?.currency ?? "USD"} className="inp">{["USD", "EUR", "GBP", "TRY"].map((k) => <option key={k}>{k}</option>)}</select></div>
      {inv ? <><In id={`${u}i`} label={a("Issued", "Kesim tarihi")} name="issued_on" type="date" required defaultValue={x?.a ?? ""} /><In id={`${u}d`} label={a("Due", "Vade")} name="due_on" type="date" defaultValue={x?.b ?? ""} /></> : <In id={`${u}v`} label={a("Valid until", "Geçerlilik")} name="valid_until" type="date" defaultValue={x?.b ?? ""} />}
      <div><label className="lbl" htmlFor={`${u}s`}>{a("Status", "Durum")}</label><select id={`${u}s`} name="status" defaultValue={x?.status ?? "draft"} className="inp">{states.map((k) => <option key={k} value={k}>{lMoney(locale, k)}</option>)}</select></div>
      <div><Submit>{a("Save", "Kaydet")}</Submit></div>
    </ActionForm>
  );
}
