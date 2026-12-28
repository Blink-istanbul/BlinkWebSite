import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Crumbs, CtaBand } from "@/components/site/parts";
import { Arrow } from "@/components/ui/icons";
import { TLink } from "@/components/ui/TLink";
import { enify, Headline } from "@/components/ui/Type";
import { StickyServices } from "@/components/work/StickyServices";
import { path } from "@/lib/routes";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { getCollection, getPages, mediaFor } from "@/server/content";

export async function generateMetadata({ params }: LP): Promise<Metadata> {
  const locale = loc((await params).locale), [t, { capabilities }] = await Promise.all([getTranslations({ locale, namespace: "nav" }), getPages()]);
  return pageMeta({ locale, route: "/capabilities", title: t("capabilities"), description: capabilities.copy[locale] });
}

export default async function CapabilitiesPage({ params }: LP) {
  const locale = loc((await params).locale); setRequestLocale(locale);
  const [t, { capabilities }, services, landings, media] = await Promise.all([getTranslations({ locale }), getPages(), getCollection("services"), getCollection("landings"), mediaFor(locale)]);
  return (
    <>
      <section data-tone="light" className="pb-[clamp(3rem,7vw,7rem)] pt-[calc(var(--head)+clamp(3rem,9vw,9rem))]">
        <div className="wrap grid items-end gap-10 lg:grid-cols-12">
          <Headline as="h1" text={capabilities.title[locale]} locale={locale} className="d2 lg:col-span-9" />
          <p className="lead lg:col-span-5 lg:col-start-8" data-fade="now">{capabilities.copy[locale]}</p>
        </div>
      </section>
      <section data-tone="light" className="pb-[clamp(5rem,9vw,9rem)]" aria-label={t("nav.capabilities")}>
        <StickyServices media={services.map((s) => media(s.hero.asset))}>
          {services.map((s) => {
            const href = path(locale, "/capabilities/[slug]", s.slug[locale]);
            return (
              <article key={s.key}>
                <p className="small tabular-nums">{s.number}</p>
                <h2 className="display d3 mt-3"><TLink href={href} label={s.title[locale]} className="transition-colors hover:text-orange">{enify(s.title[locale], locale)}</TLink></h2>
                <p className="lead mt-6">{s.promise[locale]}</p>
                <ul className="mt-7 border-t border-(--line)">{s.items.map((it) => <li key={it.title.en} className="border-b border-(--line) py-2.5">{it.title[locale]}</li>)}</ul>
                <TLink href={href} label={s.title[locale]} className="cta mt-8" aria-label={`${t("cta.talkAbout")}: ${s.title[locale]}`}>{s.title[locale]}<Arrow size={13} /></TLink>
              </article>
            );
          })}
        </StickyServices>
      </section>
      {landings.length > 0 && (
        <section data-tone="dark" className="sec pb-0!" aria-labelledby="exp">
          <div className="wrap grid gap-x-6 gap-y-8 lg:grid-cols-12">
            <h2 id="exp" className="small font-medium lg:col-span-3 lg:pt-3">{t("services.expertise")}</h2>
            <ul className="display d4 lg:col-span-9">{landings.map((l) => <li key={l.slug.en}><TLink href={path(locale, "/expertise/[slug]", l.slug[locale])} className="block border-b border-(--line) py-3 transition-colors hover:text-orange">{enify(l.title[locale], locale)}</TLink></li>)}</ul>
          </div>
        </section>
      )}
      <CtaBand locale={locale} title={t("services.cta")} id="capabilities" />
      <Crumbs locale={locale} items={[{ name: t("nav.capabilities"), url: path(locale, "/capabilities") }]} />
    </>
  );
}
