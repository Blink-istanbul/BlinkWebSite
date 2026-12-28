import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Making } from "@/components/lab/Making";
import { Crumbs, CtaBand, pickBySlug } from "@/components/site/parts";
import { Frame } from "@/components/ui/Frame";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { TLink } from "@/components/ui/TLink";
import { Paras } from "@/components/ui/Type";
import { WatchFilm } from "@/components/work/WatchFilm";
import { filmText } from "@/components/work/film-text";
import { labFilm } from "@/lib/films";
import { path } from "@/lib/routes";
import { JsonLd, video } from "@/lib/schema";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { bySlug, getCollection, getDates, mediaFor, sendOn, slugParams } from "@/server/content";
import { COVER } from "@/lib/cover";

type P = LP<{ slug: string }>;
export const generateStaticParams = slugParams("lab");
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug, locale: l } = await params, locale = loc(l), x = bySlug(await getCollection("lab"), slug, locale);
  return x ? pageMeta({ locale, route: "/ai-lab/[slug]", slug: x.slug, title: x.seo.title[locale], description: x.seo.description[locale], image: (await mediaFor(locale))(x.hero.asset).src }) : {};
}

export default async function ExperimentPage({ params }: P) {
  const { slug, locale: l } = await params, locale = loc(l); setRequestLocale(locale);
  const [t, tp, tw, all, media, when] = await Promise.all([getTranslations({ locale, namespace: "lab" }), getTranslations({ locale, namespace: "player" }), getTranslations({ locale, namespace: "work" }), getCollection("lab"), mediaFor(locale), getDates()]);
  const x = bySlug(all, slug, locale) ?? sendOn(all, slug, locale, "/ai-lab/[slug]");
  const hero = media(x.hero.asset), related = pickBySlug(all, x.related), i = all.indexOf(x), [first, ...rest] = x.gallery, main = labFilm(x, locale, media, when.of("lab", x.slug.en)?.added);
  return (
    <article data-tone="dark">
      <header className="relative h-[118svh] min-h-[40rem]">
        <div className="sticky top-0 h-svh overflow-hidden">
          <Image src={hero.src} alt={hero.alt} fill priority sizes={COVER} quality={82} className="object-cover" style={{ objectPosition: hero.focus }} />
          {hero.video && x.hero.video && <LoopVideo video={hero.video} focus={hero.focus} />}
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(9_9_9/.78),transparent_58%,rgb(9_9_9/.4))]" />
        </div>
        <div className="wrap absolute inset-x-0 bottom-[20svh] w-full">
          {/* Client films carry the brand’s logo at the bottom right, so the words stay on the left. */}
          <h1 className={`display text-[clamp(2.4rem,min(6.8vw,14.5svh),8.5rem)] ${x.film ? "lg:max-w-[70%]" : ""}`}>{t("whatIf")} {x.question[locale]}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-4"><p className="lead">{x.thought[locale]}</p>{x.film && <WatchFilm film={media(x.film)} name={x.name[locale]} t={filmText(tp, tw("watch"))} locale={locale} />}</div>
        </div>
      </header>
      <div className="wrap relative grid gap-x-6 gap-y-16 bg-(--bg) py-[clamp(4rem,9vw,9rem)] lg:grid-cols-12">
        <div className="lg:col-span-5 lg:pt-[8vw]">
          <p className="small flex justify-between gap-4 text-(--dim)"><span>{x.name[locale]}</span><span>{t("experiment", { n: i + 1, total: all.length })}</span></p>
          <h2 className="display d4 mt-8">{t("direction")}</h2><div className="prose-b lead measure mt-5"><Paras text={x.direction[locale]} /></div>
          <h2 className="display d4 mt-16">{t("notes")}</h2><div className="prose-b measure mt-5"><Paras text={x.notes[locale]} /></div>
          {x.tools.length > 0 && <p className="small mt-12 border-t border-(--line) pt-3 text-(--dim)">{t("tools")}: {x.tools.join(", ")}</p>}
        </div>
        {first && <div className="lg:col-span-6 lg:col-start-7"><Frame media={media(first)} ratio="4:5" sizes="(min-width:1024px) 50vw, 92vw" open /></div>}
        {rest.map((g) => <div key={g} className="lg:col-span-9"><Frame media={media(g)} sizes="(min-width:1024px) 75vw, 92vw" ratio="16:9" open /></div>)}
      </div>
      <Making x={x} locale={locale} media={media} filmText={filmText(tp, tw("watch"))} t={{ title: t("making"), brief: t("brief"), script: t("script"), sketches: t(x.script.length ? "storyboard" : "sketches"), looks: t("looks"), film: t("film"), picture: t("picture"), seconds: x.script.map((s) => t("seconds", { s: locale === "tr" ? s.time.replaceAll(".", ",") : s.time })) }} />
      {related.length > 0 && (
        <section className={`wrap pb-[clamp(4rem,8vw,8rem)] ${x.board.length ? "pt-[clamp(4rem,8vw,8rem)]" : ""}`} aria-labelledby="more"><h2 id="more" className="display d4">{t("related")}</h2>
          <ul className="mt-8 grid gap-x-5 gap-y-12 sm:grid-cols-2">{related.map((r, k) => { const m = media(r.hero.asset); return (
            <li key={r.slug.en} className={k % 2 ? "sm:mt-[7vw]" : ""}><TLink href={path(locale, "/ai-lab/[slug]", r.slug[locale])} label={r.name[locale]} data-loop data-cursor={t("open")} className="cursor-zone block"><Frame media={m} ratio="16:9" sizes="(min-width:640px) 48vw, 92vw" video="hover" decorative open /><h3 className="display d4 mt-4"><span className="text-(--dim)">{t("whatIf")} </span>{r.question[locale]}</h3></TLink></li>); })}</ul></section>
      )}
      <CtaBand locale={locale} title={t("ctaTitle")} id={`lab-${x.slug.en}`} />
      <Crumbs locale={locale} items={[{ name: "AI Lab", url: path(locale, "/ai-lab") }, { name: x.name[locale], url: path(locale, "/ai-lab/[slug]", x.slug[locale]) }]} />
      {main && <JsonLd data={video(main)} />}
    </article>
  );
}
