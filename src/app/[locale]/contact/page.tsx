import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactForm, MeetingBox } from "@/components/forms/ShortForms";
import { Crumbs } from "@/components/site/parts";
import { MailLink } from "@/components/site/MailLink";
import { Arrow } from "@/components/ui/icons";
import { TLink } from "@/components/ui/TLink";
import { Headline } from "@/components/ui/Type";
import { addressLines, inOneLine, mapHref, telHref } from "@/lib/contact";
import { path } from "@/lib/routes";
import { contactPage, JsonLd } from "@/lib/schema";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { getPages, getSettings } from "@/server/content";

export async function generateMetadata({ params }: LP): Promise<Metadata> {
  const locale = loc((await params).locale), [{ contact: { seo } }, { contact }] = await Promise.all([getPages(), getSettings()]);
  return pageMeta({ locale, route: "/contact", title: seo.title[locale], description: `${seo.description[locale]} ${inOneLine(contact, locale)}` });
}
export default async function ContactPage({ params }: LP) {
  const locale = loc((await params).locale); setRequestLocale(locale);
  const [t, { contact: copy }, { contact }] = await Promise.all([getTranslations({ locale }), getPages(), getSettings()]), c = { locale, email: contact.email, privacyHref: path(locale, "/privacy") }, hours = Boolean(contact.opens && contact.closes);
  return (
    <>
      <section data-tone="orange" className="flex min-h-[92svh] flex-col justify-between pb-[clamp(2rem,5svh,4rem)] pt-[calc(var(--head)+clamp(2rem,6svh,5rem))]">
        <div className="wrap"><Headline as="h1" text={copy.title[locale]} locale={locale} className="text-[clamp(2.7rem,min(9.2vw,18.5svh),11rem)]" /></div>
        <div className="wrap mt-14 grid gap-x-6 gap-y-8 lg:grid-cols-12">
          <p className="lead lg:col-span-5">{copy.copy[locale]}</p>
          <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            <div><dt className="small">{t("contact.email")}</dt><dd className="lead"><MailLink email={contact.email} className="ln" /></dd></div>
            {contact.phone && <div><dt className="small">{t("contact.phone")}</dt><dd className="lead"><a className="ln" href={telHref(contact.phone)}>{contact.phone}</a></dd></div>}
            <div className={hours ? "" : "sm:col-span-2"}><dt className="small">{t("contact.studio")}</dt><dd className="lead"><address className="not-italic">{addressLines(contact, locale).map((x) => <span key={x} className="block">{x}</span>)}</address>{contact.street && <a href={mapHref(contact)} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-2"><span className="ln">{t("contact.map")}</span><Arrow size={12} /></a>}</dd></div>
            {hours && <div><dt className="small">{t("contact.hours")}</dt><dd className="lead">{t("contact.weekdays", { opens: contact.opens, closes: contact.closes })}</dd></div>}
          </dl>
        </div>
      </section>
      <section data-tone="light" className="sec" aria-labelledby="write">
        <div className="wrap grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5"><h2 id="write" className="display d3">{t("contact.writeTitle")}</h2><p className="mt-6">{t("contact.or")}</p><TLink href={path(locale, "/start-a-project")} event="contact_cta_clicked" eventId="contact" className="ln mt-1 inline-flex min-h-11 items-center gap-2 font-medium">{t("cta.start")}<Arrow size={12} /></TLink></div>
          <div className="lg:col-span-6 lg:col-start-7"><ContactForm {...c} /></div>
        </div>
      </section>
      <section data-tone="dark" id="meeting" className="sec scroll-mt-0" aria-labelledby="meet">
        <div className="wrap grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5"><h2 id="meet" className="display d3">{t("contact.meetTitle")}</h2><p className="lead mt-6 max-w-sm">{t("contact.meetCopy")}</p></div>
          <div className="lg:col-span-6 lg:col-start-7"><MeetingBox {...c} calendly={contact.calendly} /></div>
        </div>
      </section>
      <JsonLd data={contactPage({ name: t("nav.contact"), url: path(locale, "/contact"), locale })} />
      <Crumbs locale={locale} items={[{ name: t("nav.contact"), url: path(locale, "/contact") }]} />
    </>
  );
}
