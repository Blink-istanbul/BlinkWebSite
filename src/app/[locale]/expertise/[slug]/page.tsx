import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Crumbs, CtaBand, Faq, pickBySlug, Related } from "@/components/site/parts";
import { Frame } from "@/components/ui/Frame";
import { TLink } from "@/components/ui/TLink";
import { enify, Headline, Paras } from "@/components/ui/Type";
import { path } from "@/lib/routes";
import { faqSchema, JsonLd } from "@/lib/schema";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { bySlug, getCollection, mediaFor, sendOn, slugParams } from "@/server/content";

type P = LP<{ slug: string }>;
export const generateStaticParams = slugParams("landings");
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug, locale: l } = await params, locale = loc(l), s = bySlug(await getCollection("landings"), slug, locale);
  return s ? pageMeta({ locale, route: "/expertise/[slug]", slug: s.slug, title: s.seo.title[locale], description: s.seo.description[locale], image: (await mediaFor(locale))(s.hero.asset).src }) : {};
}

export default async function ExpertisePage({ params }: P) {
  const { slug, locale: l } = await params, locale = loc(l); setRequestLocale(locale);
  const [t, all, services, projects, media] = await Promise.all([getTranslations({ locale }), getCollection("landings"), getCollection("services"), getCollection("projects"), mediaFor(locale)]);
  const s = bySlug(all, slug, locale) ?? sendOn(all, slug, locale, "/expertise/[slug]");
  const related = pickBySlug(projects, s.projects);
  return (
    <>
      <section data-tone="light" className="pb-[clamp(3rem,6vw,6rem)] pt-[calc(var(--head)+clamp(2.5rem,7vw,7rem))]">
        <div className="wrap grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <Headline as="h1" text={s.h1[locale]} locale={locale} className="d3 lg:col-span-10" />
          <p className="lead lg:col-span-6 lg:col-start-6" data-fade="now">{s.lead[locale]}</p>
        </div>
      </section>
      <div data-tone="light" className="wrap"><Frame media={media(s.hero.asset)} ratio="21:9" sizes="(max-width: 639px) 200vw, 100vw" video={s.hero.video ? "view" : false} open priority className="max-sm:[&>div]:aspect-[4/5]!" /></div>
      <section data-tone="light" className="sec">
        <div className="wrap">{s.sections.map((x) => (
          <div key={x.heading.en} className="grid gap-x-6 gap-y-6 border-t border-(--line) py-[clamp(2.5rem,5vw,5rem)] lg:grid-cols-12">
            <h2 className="display d4 lg:col-span-5">{enify(x.heading[locale], locale)}</h2>
            <div className="prose-b measure lg:col-span-6 lg:col-start-7"><Paras text={x.body[locale]} />{x.list && <ul>{x.list[locale].map((i) => <li key={i}>{i}</li>)}</ul>}</div>
          </div>))}
        </div>
        <nav className="wrap mt-8" aria-label={t("nav.capabilities")}><p className="small mb-1 font-medium"><TLink href={path(locale, "/capabilities")} className="inline-flex min-h-11 items-center"><span className="ln ln-in">{t("nav.capabilities")}</span></TLink></p>
          <ul className="display d4 flex flex-wrap gap-x-[1.1em] gap-y-1">{services.filter((x) => s.services.includes(x.key)).map((x) => <li key={x.key}><TLink href={path(locale, "/capabilities/[slug]", x.slug[locale])} label={x.title[locale]} className="hover:text-[#c23a00]">{enify(x.title[locale], locale)}</TLink></li>)}</ul></nav>
      </section>
      {related.length > 0 && <section data-tone="dark" className="sec"><div className="wrap"><h2 className="display d3 mb-[clamp(2.5rem,5vw,5rem)]">{t("services.projects")}</h2><Related projects={related} locale={locale} /></div></section>}
      <section data-tone="light" className="sec"><div className="wrap grid gap-x-6 gap-y-10 lg:grid-cols-12"><h2 className="display d3 lg:col-span-5">{t("services.faq")}</h2><div className="lg:col-span-7"><Faq items={s.faqs} locale={locale} /></div></div></section>
      <CtaBand locale={locale} title={t("services.cta")} id={`expertise-${s.slug.en}`} />
      <JsonLd data={faqSchema(s.faqs.map((f) => ({ q: f.q[locale], a: f.a[locale] })))} />
      <Crumbs locale={locale} items={[{ name: t("nav.capabilities"), url: path(locale, "/capabilities") }, { name: s.title[locale], url: path(locale, "/expertise/[slug]", s.slug[locale]) }]} />
    </>
  );
}
