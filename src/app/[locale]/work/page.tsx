import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BrandIndex } from "@/components/work/BrandIndex";
import { CtaBand, Crumbs } from "@/components/site/parts";
import { Headline } from "@/components/ui/Type";
import { WorkGrid, type Item } from "@/components/work/WorkGrid";
import { path } from "@/lib/routes";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { getCollection, getPages, mediaFor, mediaIds } from "@/server/content";

export async function generateMetadata({ params }: LP): Promise<Metadata> {
  const locale = loc((await params).locale), { work } = await getPages();
  return pageMeta({ locale, route: "/work", title: work.seo.title[locale], description: work.seo.description[locale] });
}

const CATS = ["campaigns", "ai-commercials", "film", "photography", "cgi-vfx", "social", "experimental"] as const;
export default async function WorkPage({ params }: LP) {
  const locale = loc((await params).locale); setRequestLocale(locale);
  const [t, { work, home }, projects, media, has] = await Promise.all([getTranslations({ locale, namespace: "work" }), getPages(), getCollection("projects"), mediaFor(locale), mediaIds()]);
  const items: Item[] = projects.map((p) => {
    const base = p.cover.asset.replace(/-[a-z]+$/, ""), first = (...k: string[]) => media(k.map((x) => `${base}-${x}`).find(has) ?? p.cover.asset);
    return { project: { ...p, blocks: [] }, crops: { wide: media(p.hero.asset), tall: { ...first("tall", "detail"), video: null }, square: { ...first("square", "top", "detail", "wide"), video: null } } };
  });
  const brands = projects.filter((p) => !/concept/i.test(p.client.en)), films = brands.reduce((n, p) => n + p.blocks.filter((b) => b.type === "film").length, 0);
  return (
    <>
      <section data-tone="dark" className="pb-[clamp(5rem,10vw,10rem)] pt-[calc(var(--head)+clamp(3rem,9vw,9rem))]">
        <div className="wrap">
          <div className="mb-[clamp(3rem,6vw,6rem)] grid items-end gap-8 lg:grid-cols-12">
            <Headline as="h1" text={`${work.title[locale]}.`} locale={locale} className="text-[clamp(4rem,13.5vw,15rem)] lg:col-span-8" />
            <p className="lead max-w-xl lg:col-span-4 lg:pb-6" data-fade="now">{work.copy[locale]}</p>
          </div>
          <WorkGrid items={items} locale={locale} concept={t("concept")} look={t("look")} label={t("filter")} empty={t("empty")} filters={[{ key: "all", label: t("all") }, { key: "brands", label: t("brands") }, { key: "concepts", label: t("concepts") }, ...CATS.map((k) => ({ key: k, label: t(k) }))]} />
        </div>
      </section>
      {brands.length > 0 && (
        <section data-tone="dark" aria-labelledby="brands" className="border-t border-(--line)">
          <BrandIndex idle={t("brandCount", { brands: brands.length, films })} hint={t("brandHint")} items={brands.map((p) => ({ slug: p.slug.en, name: p.title, lang: p.titleLang ?? "en", kind: p.kind[locale], line: p.tagline[locale], href: path(locale, "/work/[slug]", p.slug[locale]), media: media(p.hero.asset) }))}>
            <div className="grid items-end gap-8 lg:grid-cols-12">
              <Headline id="brands" text={work.brandsTitle[locale]} locale={locale} className="d4 lg:col-span-8" />
              <p className="lead lg:col-span-4" data-fade="">{work.brandsCopy[locale]}</p>
            </div>
          </BrandIndex>
        </section>
      )}
      <CtaBand locale={locale} title={home.ctaTitle[locale]} id="work" />
      <Crumbs locale={locale} items={[{ name: work.title[locale], url: path(locale, "/work") }]} />
    </>
  );
}
