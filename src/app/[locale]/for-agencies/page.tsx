import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AgencyForm } from "@/components/forms/ShortForms";
import { Redact } from "@/components/home/Redact";
import { Crumbs } from "@/components/site/parts";
import { Arrow } from "@/components/ui/icons";
import { enify, Headline } from "@/components/ui/Type";
import { path } from "@/lib/routes";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { getPages, getSettings } from "@/server/content";

export async function generateMetadata({ params }: LP): Promise<Metadata> {
  const locale = loc((await params).locale), [t, { agencies }] = await Promise.all([getTranslations({ locale, namespace: "nav" }), getPages()]);
  return pageMeta({ locale, route: "/for-agencies", title: t("agencies"), description: `${agencies.title[locale].replace(/\n/g, " ")} ${agencies.copy[locale]}` });
}
export default async function AgenciesPage({ params }: LP) {
  const locale = loc((await params).locale); setRequestLocale(locale);
  const [t, { agencies: a }, { contact }] = await Promise.all([getTranslations({ locale }), getPages(), getSettings()]);
  // The secret word of the headline sits behind a bar until you look at it.
  const secret = /secret|gizli/i, lines = a.title[locale].split("\n");
  return (
    <>
      <section data-tone="orange" className="flex min-h-svh flex-col justify-between pb-[clamp(2rem,5svh,4rem)] pt-[calc(var(--head)+clamp(1.5rem,5svh,4rem))]">
        <div className="wrap"><h1 className="display text-[clamp(min(2.8rem,11.8vw),min(9.8vw,16svh),11.5rem)]" aria-label={lines.join(" ")}><span aria-hidden="true">{lines.map((l) => <span key={l} className="block">{l.split(/(\s+)/).map((w, i) => (secret.test(w) ? <Redact key={i} delay={700}>{w}</Redact> : w))}</span>)}</span></h1></div>
        <div className="wrap mt-12 grid items-end gap-x-6 gap-y-8 lg:grid-cols-12"><p className="lead lg:col-span-6">{a.copy[locale]}</p><div className="lg:col-span-6 lg:justify-self-end"><a href="#inquiry" className="cta cta-solid">{t("cta.partner")}<Arrow size={13} className="rotate-90" /></a></div></div>
      </section>
      <section data-tone="dark" className="sec">
        <div className="wrap">
          <p className="text-[clamp(1.35rem,2.3vw,2.5rem)] leading-[1.16] tracking-[-0.022em] lg:w-10/12" data-fade="">{a.intro[locale]}</p>
          <Headline text={a.servicesTitle[locale]} locale={locale} className="d3 mt-[clamp(6rem,12vw,12rem)] max-w-[16ch]" />
          <dl className="mt-[clamp(2.5rem,5vw,5rem)] border-t border-(--line)">{a.services.map((s) => (
            <div key={s.title.en} className="group grid gap-x-6 gap-y-2 border-b border-(--line) py-5 lg:grid-cols-12 lg:items-baseline">
              <dt className="display d4 lg:col-span-7">{enify(s.title[locale], locale)}</dt><dd className="measure text-(--dim) transition-colors group-hover:text-(--fg) lg:col-span-5">{s.body[locale]}</dd>
            </div>))}</dl>
        </div>
      </section>
      <section data-tone="light" className="sec">
        <div className="wrap">
          <Headline text={a.modelsTitle[locale]} locale={locale} className="d2 max-w-[13ch]" />
          <ul className="mt-[clamp(3rem,7vw,7rem)] grid gap-x-10 gap-y-14 md:grid-cols-2">{a.models.map((m, i) => (
            <li key={m.title.en} className={`border-t-2 border-(--fg) pt-5 ${i % 2 ? "md:mt-24" : ""}`}><h3 className="display d4">{enify(m.title[locale], locale)}</h3><p className="lead mt-5 max-w-lg">{m.body[locale]}</p><p className="mt-5 max-w-lg text-(--dim)">{m.best[locale]}</p></li>))}</ul>
        </div>
      </section>
      <section data-tone="dark" className="sec">
        <div className="wrap grid gap-x-6 gap-y-14 lg:grid-cols-12">
          <Headline text={a.trustTitle[locale]} locale={locale} className="d3 self-start lg:sticky lg:top-28 lg:col-span-5" />
          <div className="lg:col-span-6 lg:col-start-7">{a.trust.map((x) => <div key={x.title.en} className="border-t border-(--line) py-7"><h3 className="display d5">{x.title[locale]}</h3><p className="lead mt-3">{x.body[locale]}</p></div>)}</div>
        </div>
      </section>
      <section data-tone="orange" id="inquiry" className="sec" aria-labelledby="inq">
        <div className="wrap grid gap-x-6 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-6"><Headline id="inq" text={a.formTitle[locale]} locale={locale} className="d3" /><p className="lead mt-8 max-w-md">{a.formCopy[locale]}</p></div>
          <div className="lg:col-span-6"><AgencyForm locale={locale} email={contact.email} privacyHref={path(locale, "/privacy")} /></div>
        </div>
      </section>
      <Crumbs locale={locale} items={[{ name: t("nav.agencies"), url: path(locale, "/for-agencies") }]} />
    </>
  );
}
