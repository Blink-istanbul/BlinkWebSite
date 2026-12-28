import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Asking } from "@/components/lab/Asking";
import { LabStage } from "@/components/lab/LabStage";
import { Crumbs, CtaBand } from "@/components/site/parts";
import { path } from "@/lib/routes";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { getCollection, getPages, mediaFor } from "@/server/content";

export async function generateMetadata({ params }: LP): Promise<Metadata> {
  const locale = loc((await params).locale), { lab } = await getPages();
  return pageMeta({ locale, route: "/ai-lab", title: `AI Lab: ${lab.title[locale]}`, description: `${lab.subtitle[locale]} ${lab.copy[locale]}`.slice(0, 158) });
}

export default async function LabPage({ params }: LP) {
  const locale = loc((await params).locale); setRequestLocale(locale);
  const [t, { lab: copy }, lab, media] = await Promise.all([getTranslations({ locale }), getPages(), getCollection("lab"), mediaFor(locale)]);
  return (
    <>
      <section data-tone="dark" className="flex min-h-svh flex-col justify-between pb-[clamp(2rem,5svh,4rem)] pt-[calc(var(--head)+clamp(1.5rem,5svh,4rem))]">
        <div className="wrap">
          <h1 className="sr-only">AI Lab. {copy.title[locale]}</h1>
          <p aria-hidden="true" className="display text-[clamp(3.8rem,min(16vw,27svh),18rem)]">{t("lab.whatIf")}</p>
          <p className="display d3 mt-[0.35em] min-h-[2.2em]"><Asking list={lab.map((x) => x.question[locale])} /></p>
        </div>
        <div className="wrap grid gap-x-6 gap-y-4 lg:grid-cols-12"><p className="lead lg:col-span-5">{copy.subtitle[locale]}</p><p className="measure text-(--dim) lg:col-span-5 lg:col-start-8">{copy.copy[locale]}</p></div>
      </section>
      <section data-tone="dark" aria-label={t("lab.all")}>
        <LabStage items={lab.map((x) => ({ key: x.slug.en, href: path(locale, "/ai-lab/[slug]", x.slug[locale]), name: x.name[locale], question: x.question[locale], thought: x.thought[locale], media: media(x.hero.asset) }))}
          t={{ whatIf: t("lab.whatIf"), prev: t("lab.prev"), next: t("lab.next"), open: t("lab.open"), count: t.raw("lab.experiment") }} />
      </section>
      <CtaBand locale={locale} title={t("lab.ctaTitle")} id="lab" />
      <Crumbs locale={locale} items={[{ name: "AI Lab", url: path(locale, "/ai-lab") }]} />
    </>
  );
}
