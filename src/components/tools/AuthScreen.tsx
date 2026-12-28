import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import type { Locale } from "@/content/types";
import { say } from "@/lib/say";
import { forgot, resetPassword, signIn } from "@/server/actions/auth";
import { getSession } from "@/server/auth";
import { whoChooses } from "@/server/auth/login";
import { mediaFor } from "@/server/content";
import { Logo } from "@/components/ui/Logo";
import { ActionForm, Submit } from "./ActionForm";
import Image from "next/image";

type Kind = "login" | "forgot" | "reset";
type SP = Promise<Record<string, string | string[] | undefined>>;
const Input = ({ label, name, ...r }: { label: string; name: string } & React.ComponentProps<"input">) => <div><label className="lbl" htmlFor={name}>{label}</label><input id={name} name={name} required className="inp" {...r} /></div>;

/** One screen for both doors. Clients see nothing but the logo, the team gets a picture. */
export async function AuthScreen({ area, kind, searchParams }: { area: "client" | "admin"; kind: Kind; searchParams: SP }) {
  const q = await searchParams, who = kind === "reset" ? await whoChooses(area, typeof q.token === "string" ? q.token : undefined) : null;
  // Whoever is signed in already goes straight in, just like with the button on the site. A message is shown first.
  if (kind === "login" && !q.changed && !q.error && (await getSession(area))) redirect(`/${area}`);
  // The password screen opens from an email, so without a choice it speaks the language of the account.
  const locale: Locale = (q.lang ?? who?.locale) === "tr" ? "tr" : "en", a = say(locale), L = locale === "tr" ? "?lang=tr" : "";
  const media = area === "admin" ? (await mediaFor(locale))("watch-detail") : null, home = locale === "tr" ? "/tr" : "/";
  const title = kind === "login" ? (area === "client" ? a("Client portal", "Müşteri paneli") : a("Studio login", "Stüdyo girişi")) : kind === "forgot" ? a("Forgot it?", "Unuttunuz mu?") : a("New password", "Yeni şifre");
  const either = a("Username or email", "Kullanıcı adı ya da e-posta"), user = { name: "username", autoComplete: "username", autoCapitalize: "none", autoCorrect: "off", spellCheck: false, maxLength: 200 };
  const hidden: ReactNode = <><input type="hidden" name="area" value={area} /><input type="hidden" name="locale" value={locale} /></>;
  return (
    <main lang={locale} data-tone="dark" className="tool grid lg:grid-cols-2">
      {media ? <div className="relative hidden bg-obsidian lg:block"><Image src={media.src} alt="" fill sizes="50vw" priority className="object-cover" style={{ objectPosition: media.focus }} /></div>
        : <div className="hidden place-items-center border-r border-(--line) p-(--gut) lg:grid"><Link href={home} aria-label="BLINK" className="block w-[min(100%,30rem)]"><Logo className="h-auto w-full" /></Link></div>}
      <div className="flex min-h-svh flex-col justify-between gap-12 p-(--gut)">
        <div className="flex items-start justify-between"><Link href={home} aria-label="BLINK" className={media ? "" : "lg:invisible"}><Logo className={media ? "h-7 w-auto" : "h-12 w-auto"} /></Link><Link href={`?${locale === "tr" ? "lang=en" : "lang=tr"}${typeof q.token === "string" ? `&token=${encodeURIComponent(q.token)}` : ""}`} lang={locale === "tr" ? "en" : "tr"} className="btn btn-x -mt-2">{locale === "tr" ? "English" : "Türkçe"}</Link></div>
        <div className="w-full max-w-md">
          <h1 className="display t1">{title}</h1>
          {q.changed && <p className="state mt-6" data-s="done" role="status">{a("Your password was changed. Please sign in.", "Şifreniz değiştirildi. Lütfen giriş yapın.")}</p>}
          {q.error && <p className="state mt-6" data-s="on" role="alert">{a("That link no longer works. Ask for a new one.", "Bu bağlantı artık geçerli değil. Yenisini isteyin.")}</p>}
          {kind === "login" && (
            <ActionForm action={signIn} className="mt-10 grid gap-5" label={title}>{hidden}
              <Input label={area === "client" ? a("Username", "Kullanıcı adı") : either} {...user} />
              <Input label={a("Password", "Şifre")} name="password" type="password" autoComplete="current-password" />
              <div className="flex items-center justify-between gap-4"><Submit>{a("Sign in", "Giriş yap")}</Submit><Link href={`/${area}/forgot${L}`} className="ln ln-in">{a("Forgot password", "Şifremi unuttum")}</Link></div>
            </ActionForm>)}
          {kind === "forgot" && (
            <ActionForm action={forgot} className="mt-10 grid gap-5" label={title}>{hidden}
              <p>{a("Tell us your username or email and we’ll email you a link to choose a new password.", "Kullanıcı adınızı ya da e-postanızı yazın, yeni şifre belirlemeniz için size bir e-posta gönderelim.")}</p>
              <Input label={either} {...user} />
              <div className="flex items-center justify-between gap-4"><Submit>{a("Send the link", "Bağlantıyı gönder")}</Submit><Link href={`/${area}/login${L}`} className="ln ln-in">{a("Back to login", "Girişe dön")}</Link></div>
            </ActionForm>)}
          {kind === "reset" && (
            <ActionForm action={resetPassword} className="mt-10 grid gap-5" label={title}>{hidden}<input type="hidden" name="token" value={typeof q.token === "string" ? q.token : ""} />
              {who && <Input label={a("Your username", "Kullanıcı adınız")} {...user} value={who.username} readOnly />}
              <Input label={a("New password (12 characters or more)", "Yeni şifre (en az 12 karakter)")} name="password" type="password" autoComplete="new-password" minLength={12} />
              <Input label={a("Once more", "Bir kez daha")} name="again" type="password" autoComplete="new-password" minLength={12} />
              <div><Submit>{a("Save password", "Şifreyi kaydet")}</Submit></div>
            </ActionForm>)}
        </div>
        <p className="small text-(--dim)">{area === "client" ? a("Accounts are created by the studio. Write to us if you need one.", "Hesapları stüdyo oluşturur. İhtiyacınız varsa bize yazın.") : a("For the BLINK team.", "BLINK ekibi için.")}</p>
      </div>
    </main>
  );
}
