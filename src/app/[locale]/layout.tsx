import type { Metadata, Viewport } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import "../globals.css";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { ClientPanel } from "@/components/site/ClientPanel";
import { Consent } from "@/components/site/Consent";
import { Cursor } from "@/components/site/Cursor";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { routing } from "@/i18n/routing";
import { fonts } from "@/lib/fonts";
import { lidCss } from "@/lib/lids";
import { path, siteUrl } from "@/lib/routes";
import { getSettings, otherSlugs } from "@/server/content";
import { JsonLd, organization } from "@/lib/schema";

export const revalidate = 3600;
export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));
export const viewport: Viewport = { themeColor: "#090909", colorScheme: "dark light" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params, l = locale === "tr" ? "tr" : "en", { seo } = await getSettings();
  return {
    metadataBase: new URL(siteUrl), title: { default: seo.title[l], template: "%s | BLINK" }, description: seo.description[l], applicationName: "BLINK",
    formatDetection: { telephone: false }, verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  };
}

/** Runs before first paint: enables reveal states, remembers the intro, and gives up on hiding things if scripts never arrive. */
const boot = `(function(d){var c=d.classList;c.add('js');try{if(sessionStorage.getItem('blink-seen'))c.add('seen');if(localStorage.getItem('blink-calm')==='1')c.add('calm','seen')}catch(e){}setTimeout(function(){if(!window.__blinkReady)c.remove('js')},6000)})(document.documentElement)`;

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, messages, settings, slugs] = await Promise.all([getTranslations({ locale }), getMessages({ locale }), getSettings(), otherSlugs(locale)]);
  const draft = (await draftMode()).isEnabled;
  const { form, errors, start, needs, timeline, models, cta, error, contact } = messages as Record<string, object>;
  return (
    <html lang={locale} className={fonts} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: lidCss }} />
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a href="#main" className="fixed left-4 top-3 z-[100] -translate-y-24 bg-orange px-5 py-3 font-medium text-obsidian focus:translate-y-0">{t("nav.skip")}</a>
        <NextIntlClientProvider messages={{ form, errors, start, needs, timeline, models, cta, error, contact }}>
          <MotionRoot>
            <Header locale={locale} t={(messages as Record<string, Record<string, string>>).nav} email={settings.contact.email} social={settings.contact.social} slugs={slugs} />
            <main id="main" tabIndex={-1} className="outline-none">{children}</main>
            <Footer locale={locale} slugs={slugs} />
            <ClientPanel locale={locale} t={(messages as Record<string, Record<string, string>>).panel} title={t("nav.clientPanel")} closeLabel={t("nav.close")} email={settings.contact.email} />
            <Consent t={(messages as Record<string, Record<string, string>>).consent} cookiesHref={path(locale, "/cookies")} cookiesLabel={t("footer.cookies")} />
          </MotionRoot>
        </NextIntlClientProvider>
        <Cursor />
        {draft && <a href="/api/admin/preview?off=1&to=/admin/content" className="fixed bottom-3 left-1/2 z-[95] -translate-x-1/2 bg-orange px-5 py-3 font-medium text-obsidian">{locale === "tr" ? "Taslak önizleme, kapat" : "Draft preview, close"}</a>}
        <JsonLd data={await organization(locale)} />
      </body>
    </html>
  );
}
