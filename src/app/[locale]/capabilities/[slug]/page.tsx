import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Crumbs, CtaBand, Faq, pickBySlug, Related } from "@/components/site/parts";
import { Arrow } from "@/components/ui/icons";
import { Frame } from "@/components/ui/Frame";
import { TLink } from "@/components/ui/TLink";
import { TrackView } from "@/components/ui/TrackView";
import { enify, Headline, Paras } from "@/components/ui/Type";
import { path } from "@/lib/routes";
import { faqSchema, JsonLd, service } from "@/lib/schema";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { bySlug, getCollection, mediaFor, sendOn, slugParams } from "@/server/content";

type P = LP<{ slug: string }>;
export const generateStaticParams = slugParams("services");
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug, locale: l } = await params, locale = loc(l), s = bySlug(await getCollection("services"), slug, locale);
  return s ? pageMeta({ locale, route: "/capabilities/[slug]", slug: s.slug, title: s.seo.title[locale], description: s.seo.description[locale], image: (await mediaFor(locale))(s.hero.asset).src }) : {};
}
/** Which answer to pre-select in the brief when somebody arrives from this service. */
const NEED: Record<string, string> = { "creative-strategy": "strategy", "advertising-campaigns": "campaign", "ai-filmmaking": "ai-commercial", "film-production": "film", "post-production": "other", "content-studio": "monthly" };

export default async function ServicePage({ params }: P) {
  const { slug, locale: l } = await params, locale = loc(l); setRequestLocale(locale);
  const [t, all, projects, landings, media] = await Promise.all([getTranslations({ locale }), getCollection("services"), getCollection("projects"), getCollection("landings"), mediaFor(locale)]);
  const s = bySlug(all, slug, locale) ?? sendOn(all, slug, locale, "/capabilities/[slug]");
  const related = pickBySlug(projects, s.projects), topics = landings.filter((x) => x.services.includes(s.key));
  return (
    <>
      <TrackView event="service_viewed" id={s.key} />
      <section data-tone="dark" className="pb-[clamp(2rem,4vw,4rem)] pt-[calc(var(--head)+clamp(2.5rem,7vw,7rem))]">
        <div className="wrap">
          <p className="mb-6 flex items-center gap-3 font-medium"><span className="tabular-nums">{s.number}</span><span>{enify(s.title[locale], locale)}</span></p>
          <Headline as="h1" text={s.headline[locale]} locale={locale} className="d2 max-w-[14ch]" />
          <div className="mt-[clamp(2rem,4vw,4rem)] flex flex-wrap items-end justify-between gap-8">
            <p className="lead max-w-2xl" data-fade="now">{s.promise[locale]}</p>
            <TLink href={path(locale, "/start-a-project", undefined, `need=${NEED[s.key]}`)} event="contact_cta_clicked" eventId={`service-${s.key}`} className="cta cta-solid">{t("cta.proposal")}<Arrow size={13} /></TLink>
          </div>
        </div>
      </section>
      <div data-tone="dark"><Frame media={media(s.hero.asset)} ratio="21:9" sizes="(max-width: 639px) 200vw, 100vw" video={s.hero.video ? "view" : false} quality={82} priority className="max-sm:[&>div]:aspect-[4/5]!" /></div>

      <section data-tone="light" className="sec">
        <div className="wrap">
          <div className="lead prose-b measure lg:ml-[41.8%]" data-fade=""><Paras text={s.intro[locale]} /></div>
          <h2 className="display d4 mt-[clamp(5rem,9vw,9rem)]">{t("services.included")}</h2>
          <dl className="mt-8 border-t border-(--line)">
            {s.items.map((it) => (
              <div key={it.title.en} className="group grid gap-x-6 gap-y-2 border-b border-(--line) py-6 lg:grid-cols-12">
                <dt className="display d4 lg:col-span-6">{enify(it.title[locale], locale)}</dt><dd className="measure lg:col-span-5 lg:col-start-8 lg:pt-1.5">{it.body[locale]}</dd>
              </div>))}
          </dl>
        </div>
      </section>

      <section data-tone="dark" className="sec">
        <div className="wrap grid gap-x-6 gap-y-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="display d3">{t("services.process")}</h2>
            <ol className="mt-10">
              {s.process.map((p, i) => (
                <li key={p.title.en} className="relative grid grid-cols-[2.6rem_1fr] pb-10 before:absolute before:bottom-0 before:left-[0.24rem] before:top-3 before:w-px before:bg-(--line) last:pb-0 last:before:hidden">
                  <span className="relative mt-[0.55rem] size-2.5 bg-orange" aria-hidden="true" />
                  <div><h3 className="display d5"><span className="sr-only">{i + 1}. </span>{enify(p.title[locale], locale)}</h3><p className="measure mt-2.5 text-(--dim)">{p.body[locale]}</p></div>
                </li>))}
            </ol>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <h2 className="display d5">{t("services.deliverables")}</h2>
            <ul className="mt-5 border-t border-(--line)">{s.deliverables[locale].map((d) => <li key={d} className="border-b border-(--line) py-3">{d}</li>)}</ul>
          </div>
        </div>
      </section>

      {related.length > 0 && <section data-tone="dark" className="sec pt-0!"><div className="wrap"><h2 className="display d3 mb-[clamp(2.5rem,5vw,5rem)]">{t("services.projects")}</h2><Related projects={related} locale={locale} /></div></section>}

      <section data-tone="light" className="sec">
        <div className="wrap grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <h2 className="display d3 lg:col-span-5">{t("services.faq")}</h2>
          <div className="lg:col-span-7"><Faq items={s.faqs} locale={locale} /></div>
        </div>
        <nav className="wrap mt-[clamp(5rem,9vw,9rem)]" aria-label={t("services.others")}>
          <p className="small mb-1 font-medium"><TLink href={path(locale, "/capabilities")} className="inline-flex min-h-11 items-center"><span className="ln ln-in">{t("services.others")}</span></TLink></p>
          <ul className="display d4 flex flex-wrap gap-x-[1.1em] gap-y-1">{all.filter((x) => x.key !== s.key).map((x) => <li key={x.key}><TLink href={path(locale, "/capabilities/[slug]", x.slug[locale])} label={x.title[locale]} className="transition-colors hover:text-[#c23a00]">{enify(x.title[locale], locale)}</TLink></li>)}</ul>
        </nav>
        {topics.length > 0 && <nav className="wrap mt-[clamp(2.5rem,5vw,4.5rem)]" aria-label={t("services.expertise")}>
          <p className="small mb-1 font-medium">{t("services.expertise")}</p>
          <ul className="lead flex flex-wrap gap-x-[1.6em]">{topics.map((x) => <li key={x.slug.en}><TLink href={path(locale, "/expertise/[slug]", x.slug[locale])} className="inline-flex min-h-11 items-center"><span className="ln ln-in">{enify(x.title[locale], locale)}</span></TLink></li>)}</ul>
        </nav>}
      </section>
      <CtaBand locale={locale} title={t("services.cta")} id={`service-${s.key}-end`} />
      <JsonLd data={faqSchema(s.faqs.map((f) => ({ q: f.q[locale], a: f.a[locale] })))} />
      <JsonLd data={service({ name: s.title[locale], description: s.promise[locale], url: path(locale, "/capabilities/[slug]", s.slug[locale]) })} />
      <Crumbs locale={locale} items={[{ name: t("nav.capabilities"), url: path(locale, "/capabilities") }, { name: s.title[locale], url: path(locale, "/capabilities/[slug]", s.slug[locale]) }]} />
    </>
  );
}
