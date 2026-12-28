import { getTranslations } from "next-intl/server";
import type { Locale } from "@/content/types";
import { getSettings } from "@/server/content";
import { addressLines, telHref } from "@/lib/contact";
import { path, type Slugs } from "@/lib/routes";
import { Logo } from "@/components/ui/Logo";
import { TLink } from "@/components/ui/TLink";
import { FooterTools } from "./FooterTools";
import { LangSwitch } from "./LangSwitch";
import { MailLink } from "./MailLink";
import { PanelButton } from "./PanelButton";

export const SOCIAL: Record<string, string> = { instagram: "Instagram", linkedin: "LinkedIn", vimeo: "Vimeo", behance: "Behance" };

export async function Footer({ locale, slugs }: { locale: Locale; slugs: Slugs }) {
  const [t, { contact }] = await Promise.all([getTranslations({ locale }), getSettings()]);
  const site = [["work", "/work"], ["capabilities", "/capabilities"], ["lab", "/ai-lab"], ["studio", "/studio"], ["agencies", "/for-agencies"], ["insights", "/insights"], ["contact", "/contact"]] as const;
  return (
    <footer data-tone="dark" className="no-print wrap pb-7 pt-[clamp(4rem,8vw,8rem)]">
      <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="display d4">{t("home.based")}<br /><span className="dim">{t("home.working")}</span></p>
          <p className="lead mt-6 grid gap-2"><MailLink email={contact.email} className="ln justify-self-start" />{contact.phone && <a className="ln justify-self-start" href={telHref(contact.phone)}>{contact.phone}</a>}</p>
          <address className="dim mt-5 not-italic">{addressLines(contact, locale).map((x) => <span key={x} className="block">{x}</span>)}</address>
        </div>
        <nav aria-label={t("footer.site")} className="lg:col-span-3 lg:col-start-7"><ul className="columns-2 gap-6">{site.map(([k, r]) => <li key={k}><TLink href={path(locale, r)} className="inline-flex min-h-9 items-center"><span className="ln ln-in">{t(`nav.${k}`)}</span></TLink></li>)}<li><PanelButton locale={locale} className="inline-flex min-h-9 items-center"><span className="ln ln-in">{t("nav.clientPanel")}</span></PanelButton></li></ul></nav>
        {Object.values(contact.social).some(Boolean) && <nav aria-label={t("footer.elsewhere")} className="lg:col-span-2 lg:col-start-11"><ul>{Object.entries(contact.social).filter(([, u]) => u).map(([k, u]) => <li key={k}><a href={u} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center"><span className="ln ln-in">{SOCIAL[k] ?? k}</span></a></li>)}</ul></nav>}
      </div>
      {/* The last thing on every page is the logo, whole and still: as wide as the page, never taller than the window. */}
      <Logo className="mt-[clamp(4rem,9vw,9rem)] block h-auto w-[min(100%,calc((100svh-9rem)*2.283))]" />
      <div className="small dim mt-8 flex flex-wrap items-center gap-x-7 gap-y-1 [&>*]:min-h-9 [&>a]:inline-flex [&>a]:items-center">
        <p className="mr-auto inline-flex items-center">{t("footer.rights", { year: String(new Date().getFullYear()) })}</p>
        {(["privacy", "cookies", "terms"] as const).map((k) => <TLink key={k} href={path(locale, `/${k}`)} className="ln ln-in">{t(`footer.${k}`)}</TLink>)}
        <FooterTools cookies={t("consent.settings")} pause={t("nav.pauseMotion")} play={t("nav.playMotion")} />
        <LangSwitch locale={locale} label={t("nav.switchTo")} slugs={slugs} />
      </div>
    </footer>
  );
}
