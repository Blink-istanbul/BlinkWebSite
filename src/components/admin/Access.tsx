"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ActionForm, Submit } from "@/components/tools/ActionForm";
import type { Locale } from "@/content/types";
import { MIN_PASSWORD, suggestPassword, suggestUsername } from "@/lib/password";
import { say } from "@/lib/say";
import { tidyUsername } from "@/lib/username";
import { addMember, givePassword, openPanel } from "@/server/actions/clients";
import { LogoField } from "./LogoField";

const plain = { autoComplete: "off", autoCapitalize: "none", autoCorrect: "off", spellCheck: false } as const;
/** The studio passes the password on, so it is written in clear. Whoever has no idea takes the one that stands there. */
function PasswordField({ locale, id, value, onChange, about }: { locale: Locale; id: string; value: string; onChange: (v: string) => void; about?: string }) {
  const a = say(locale);
  return (
    <div className="relative"><label className="lbl" htmlFor={id}>{a("Password", "Şifre")}</label><button type="button" onClick={() => onChange(suggestPassword())} className="absolute -top-0.5 right-0 min-h-6 text-[0.875rem]"><span className="ln">{value ? a("Suggest another", "Başka öner") : a("Suggest one", "Şifre öner")}</span></button>
      <input id={id} name="password" value={value} onChange={(e) => onChange(e.target.value)} maxLength={200} {...plain} aria-describedby={`${id}h`} className="inp" />
      <p id={`${id}h`} className="small mt-1 text-(--dim)">{about ?? a(`At least ${MIN_PASSWORD} characters. Keep the suggestion or type your own.`, `En az ${MIN_PASSWORD} karakter. Öneriyi kullanın ya da kendiniz yazın.`)}</p></div>
  );
}
function UserField({ locale, id, value, onChange }: { locale: Locale; id: string; value: string; onChange: (v: string) => void }) {
  const a = say(locale);
  return <div><label className="lbl" htmlFor={id}>{a("Username", "Kullanıcı adı")}</label><input id={id} name="username" value={value} onChange={(e) => onChange(e.target.value)} required maxLength={60} {...plain} aria-describedby={`${id}h`} className="inp" /><p id={`${id}h`} className="small mt-1 text-(--dim)">{a("Letters, digits and dots, without spaces.", "Harf, rakam ve nokta. Boşluk olmadan.")}</p></div>;
}
const LangField = ({ locale, id }: { locale: Locale; id: string }) => <div><label className="lbl" htmlFor={id}>{say(locale)("Language of the panel", "Panelin dili")}</label><select id={id} name="locale" defaultValue={locale} className="inp"><option value="tr">Türkçe</option><option value="en">English</option></select></div>;

/**
 * What somebody needs to get in, ready to be passed on. The password comes from the form that was just sent and stands here for the last time:
 * the server never gives it back, it only keeps a fingerprint of it.
 */
function Handover({ locale, title, lang, staff, username, password, children }: { locale: Locale; title: string; lang: string; staff?: boolean; username: string; password: string; children?: ReactNode }) {
  const a = say(locale), [copied, setCopied] = useState<boolean | null>(null), head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus(), []);
  // Whoever gets this reads their own language, not that of the studio.
  const t = say(lang === "tr" ? "tr" : "en"), door = `${window.location.origin}/${staff ? "admin" : "client"}/login${lang === "tr" ? "?lang=tr" : ""}`, pass = password.trim();
  const message = [staff ? t("BLINK Admin", "BLINK Yönetim Paneli") : t("BLINK Client Portal", "BLINK Müşteri Paneli"), door, `${t("Username", "Kullanıcı adı")}: ${username}`, `${t("Password", "Şifre")}: ${pass}`].join("\n");
  return (
    <div data-tone="dark" className="p-5">
      <h3 ref={head} tabIndex={-1} className="display t2 outline-none">{title}</h3>
      <dl className="mt-4 grid gap-y-2">{[[a("Address", "Adres"), door], [a("Username", "Kullanıcı adı"), username], [a("Password", "Şifre"), pass]].map(([k, v]) => <div key={k}><dt className="small text-(--dim)">{k}</dt><dd className="select-all font-medium [overflow-wrap:anywhere]">{v}</dd></div>)}</dl>
      {/* Easily forgotten while everything still runs on one computer: nobody else can open this address. */}
      {/^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname) && <p className="state mt-4" data-s="on">{a("The site isn’t published yet. This address only opens on this computer.", "Site henüz yayında değil. Bu adres yalnızca bu bilgisayarda açılır.")}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" onClick={() => navigator.clipboard.writeText(message).then(() => setCopied(true), () => setCopied(false))} className="btn btn-p">{a("Copy", "Bilgileri kopyala")}</button>{children}</div>
      <p role="status" className="small mt-3 text-(--dim)">{copied ? a("Copied. Paste it into a message.", "Kopyalandı. Göndereceğiniz mesaja yapıştırın.") : copied === false ? a("The browser didn’t allow it. Select the lines and copy them.", "Tarayıcı izin vermedi. Satırları seçip kopyalayın.") : a("Pass it on yourself, the site sends nothing. The password can’t be looked up later, only replaced.", "Bilgileri siz iletin, site kimseye bir şey göndermez. Şifre sonradan görüntülenemez, yalnızca yenilenir.")}</p>
    </div>
  );
}
const sentOf = (f: FormData) => ({ password: String(f.get("password") ?? ""), lang: String(f.get("locale") ?? "en") });

function Part({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return <div role="group" aria-labelledby={id} className="grid gap-x-5 gap-y-5 border-t border-(--fg) pt-5 sm:grid-cols-2"><h2 id={id} className="display t2 sm:col-span-2">{title}</h2>{children}</div>;
}
/** A client, their logo and their login in one go. Afterwards the login stands there to be passed on. */
export function NewPanel({ locale, admin, first, folder }: { locale: Locale; admin: boolean; first: string; folder: ReactNode }) {
  const a = say(locale), [name, setName] = useState(""), [own, setOwn] = useState<string | null>(null), [password, setPassword] = useState(first), username = own ?? suggestUsername(name);
  return (
    <ActionForm action={openPanel} className="grid max-w-3xl gap-y-10" label={a("New client portal", "Yeni müşteri paneli")}
      done={(r, sent) => { const on = <Link href={`/admin/clients/${r.made?.id}`} className="btn">{a("Open the client’s page", "Müşterinin sayfasını aç")}</Link>; return r.made?.username ? <div className="max-w-3xl"><Handover locale={locale} title={`${sent.get("name")}: ${r.message}`} username={r.made.username} {...sentOf(sent)}>{on}</Handover></div> : <div className="grid justify-items-start gap-4"><p role="status">{a("The client is there. An admin can now add the login.", "Müşteri açıldı. Giriş bilgilerini bir yönetici ekleyebilir.")}</p>{on}</div>; }}>
      <Part title={a("Client", "Müşteri")}>
        <div className="sm:col-span-2"><label className="lbl" htmlFor="name">{a("Company name", "Şirket adı")}</label><input id="name" name="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} autoComplete="off" className="inp" /></div>
        <div className="sm:col-span-2"><LogoField locale={locale} /></div>
      </Part>
      {admin && (
        <Part title={a("Login", "Giriş bilgileri")}>
          <UserField locale={locale} id="user" value={username} onChange={setOwn} /><PasswordField locale={locale} id="pass" value={password} onChange={setPassword} />
          <LangField locale={locale} id="lang" />
          <div><label className="lbl" htmlFor="mail">{a("Email, optional", "E-posta, isteğe bağlı")}</label><input id="mail" name="email" type="email" autoComplete="off" aria-describedby="mailh" className="inp" /><p id="mailh" className="small mt-1 text-(--dim)">{a("Only needed for “Forgot password”.", "Yalnızca “Şifremi unuttum” için gerekir.")}</p></div>
        </Part>)}
      {admin && <Part title={a("Archive", "Arşiv")}><div className="sm:col-span-2">{folder}</div></Part>}
      <div><Submit>{a("Create the panel", "Paneli oluştur")}</Submit></div>
    </ActionForm>
  );
}

/** A new password for an account that exists. Whoever is at the keyboard changes their own without a suggestion. */
export function PasswordForm({ locale, id, person, username, lang, staff = false, mine = false }: { locale: Locale; id: string; person: string; username: string; lang: string; staff?: boolean; mine?: boolean }) {
  const a = say(locale), [open, setOpen] = useState(false), [password, setPassword] = useState(""), name = a("New password", "Yeni şifre");
  if (!open) return <button type="button" className="btn" aria-label={`${name}: ${person}`} onClick={() => { setPassword(mine ? "" : suggestPassword()); setOpen(true); }}>{name}</button>;
  return (
    <ActionForm action={givePassword} className="grid min-w-64 gap-3" label={`${name}: ${person}`} done={mine ? undefined : (_, sent) => <Handover locale={locale} title={a("The new password is set", "Yeni şifre hazır")} staff={staff} username={username} password={sentOf(sent).password} lang={lang}><button type="button" className="btn" onClick={() => setOpen(false)}>{a("Done", "Tamam")}</button></Handover>}>
      <input type="hidden" name="id" value={id} /><PasswordField locale={locale} id={`p${id}`} value={password} onChange={setPassword} />
      <div className="flex gap-2"><Submit>{a("Save", "Kaydet")}</Submit><button type="button" className="btn btn-x" onClick={() => setOpen(false)}>{a("Close", "Kapat")}</button></div>
    </ActionForm>
  );
}

/** One more login for the same client. */
export function MemberForm({ locale, client }: { locale: Locale; client: string }) {
  const a = say(locale), [n, setN] = useState(0), [name, setName] = useState(""), [own, setOwn] = useState<string | null>(null), [password, setPassword] = useState(""), username = own ?? tidyUsername(name);
  const again = () => { setName(""); setOwn(null); setPassword(""); setN(n + 1); };
  return (
    <ActionForm key={n} action={addMember} className="grid gap-4" label={a("Add a person", "Kişi ekle")} done={(r, sent) => sent.get("password") && r.made?.username ? <Handover locale={locale} title={a("The login is ready", "Giriş hazır")} username={r.made.username} {...sentOf(sent)}><button type="button" className="btn" onClick={again}>{a("Done", "Tamam")}</button></Handover> : null}>
      <input type="hidden" name="client_id" value={client} />
      <div><label className="lbl" htmlFor="mn">{a("Full name", "Ad soyad")}</label><input id="mn" name="full_name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} autoComplete="off" className="inp" /></div>
      <UserField locale={locale} id="mu" value={username} onChange={setOwn} />
      <PasswordField locale={locale} id="mp" value={password} onChange={setPassword} about={a(`At least ${MIN_PASSWORD} characters. Or leave it empty and give an email address: the person then chooses their own from the invitation.`, `En az ${MIN_PASSWORD} karakter. Boş bırakıp e-posta yazarsanız kişi, davetteki bağlantıdan kendisi belirler.`)} />
      <div><label className="lbl" htmlFor="me">{a("Email, optional", "E-posta, isteğe bağlı")}</label><input id="me" name="email" type="email" autoComplete="off" className="inp" /></div>
      <LangField locale={locale} id="ml" />
      <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="finance" className="check" />{a("May see contracts", "Sözleşmeleri görebilir")}</label>
      <div><Submit>{a("Add", "Ekle")}</Submit></div>
    </ActionForm>
  );
}
