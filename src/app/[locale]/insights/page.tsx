import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Crumbs, CtaBand } from "@/components/site/parts";
import { Frame } from "@/components/ui/Frame";
import { TLink } from "@/components/ui/TLink";
import { Headline } from "@/components/ui/Type";
import { path } from "@/lib/routes";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { getCollection, getPages, mediaFor } from "@/server/content";

export async function generateMetadata({ params }: LP): Promise<Metadata> {
  const locale = loc((await params).locale), { insights } = await getPages();
  return pageMeta({ locale, route: "/insights", title: insights.seo.title[locale], description: insights.seo.description[locale] });
}

export default async function InsightsPage({ params }: LP) {
  const locale = loc((await params).locale); setRequestLocale(locale);
  const [t, { insights, home }, list, media] = await Promise.all([getTranslations({ locale }), getPages(), getCollection("articles"), mediaFor(locale)]);
  const sorted = [...list].sort((a, b) => b.date.localeCompare(a.date)), date = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-US", { dateStyle: "long", timeZone: "UTC" });
  return (
    <>
      <section data-tone="light" className="pb-[clamp(5rem,10vw,10rem)] pt-[calc(var(--head)+clamp(3rem,9vw,9rem))]">
        <div className="wrap">
          <div className="mb-[clamp(3rem,7vw,7rem)] grid items-end gap-8 lg:grid-cols-12"><Headline as="h1" text={`${insights.title[locale]}.`} locale={locale} className="d2 lg:col-span-8" /><p className="lead lg:col-span-4 lg:pb-3" data-fade="now">{insights.copy[locale]}</p></div>
          <ul className="border-t border-(--line)">
            {sorted.map((a) => (
              <li key={a.slug.en} className="border-b border-(--line)">
                <TLink href={path(locale, "/insights/[slug]", a.slug[locale])} className="group grid gap-x-6 gap-y-5 py-7 sm:grid-cols-12 sm:items-start lg:py-9">
                  <span className="relative block overflow-hidden sm:col-span-4 lg:col-span-3"><Frame media={{ ...media(a.cover), video: null }} ratio="16:9" sizes="(min-width:1024px) 24vw, (min-width:640px) 32vw, 92vw" decorative /></span>
                  <span className="block sm:col-span-8 lg:col-span-7 lg:col-start-5"><h2 className="display d4 transition-colors group-hover:text-[#c23a00]">{a.title[locale]}</h2><span className="measure mt-3 block">{a.excerpt[locale]}</span></span>
                  <span className="small block text-(--dim) sm:col-span-8 sm:col-start-5 lg:col-span-2 lg:text-right"><span className="block">{a.topic[locale]}</span><time dateTime={a.date} className="block">{date.format(new Date(a.date))}</time><span className="block">{t("insights.minutes", { n: a.minutes })}</span></span>
                </TLink>
              </li>))}
          </ul>
        </div>
      </section>
      <CtaBand locale={locale} title={home.ctaTitle[locale]} id="insights" />
      <Crumbs locale={locale} items={[{ name: insights.title[locale], url: path(locale, "/insights") }]} />
    </>
  );
}
