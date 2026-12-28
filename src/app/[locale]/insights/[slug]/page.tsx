import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Crumbs, CtaBand } from "@/components/site/parts";
import { Frame } from "@/components/ui/Frame";
import { Arrow } from "@/components/ui/icons";
import { headings, Markdown, resolver } from "@/components/ui/Markdown";
import { TLink } from "@/components/ui/TLink";
import { path } from "@/lib/routes";
import { article, JsonLd } from "@/lib/schema";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { bySlug, getCollection, getDates, getPages, mediaFor, sendOn, slugParams } from "@/server/content";

type P = LP<{ slug: string }>;
export const generateStaticParams = slugParams("articles");
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug, locale: l } = await params, locale = loc(l), a = bySlug(await getCollection("articles"), slug, locale);
  // Open fact checks keep an article out of search engines until an editor clears them.
  return a ? pageMeta({ locale, route: "/insights/[slug]", slug: a.slug, title: a.seo.title[locale], description: a.seo.description[locale], image: (await mediaFor(locale))(a.cover).src, type: "article", published: a.date, noindex: a.factChecks.length > 0 }) : {};
}

export default async function ArticlePage({ params }: P) {
  const { slug, locale: l } = await params, locale = loc(l); setRequestLocale(locale);
  const [t, all, services, landings, { home }, media, when] = await Promise.all([getTranslations({ locale }), getCollection("articles"), getCollection("services"), getCollection("landings"), getPages(), mediaFor(locale), getDates()]);
  const a = bySlug(all, slug, locale) ?? sendOn(all, slug, locale, "/insights/[slug]");
  const map = (list: { slug: { en: string; tr: string }; key?: string }[]) => Object.fromEntries(list.map((x) => [x.key ?? x.slug.en, x.slug[locale]]));
  const to = resolver(locale, { service: map(services), landing: map(landings), article: map(all) }), toc = headings(a.body[locale]), cover = { ...media(a.cover), video: null };
  const more = all.filter((x) => x !== a).slice(0, 3), url = path(locale, "/insights/[slug]", a.slug[locale]);
  return (
    <article>
      <header data-tone="light" className="pt-[calc(var(--head)+clamp(2.5rem,6vw,6rem))]">
        <div className="wrap">
          {a.factChecks.length > 0 && <p className="small mb-8 inline-flex max-w-2xl items-start gap-3 border border-(--fg) px-4 py-3"><i className="dot mt-1.5" aria-hidden="true" /><span><strong className="font-semibold">{t("insights.draft")}.</strong> {t("insights.draftNote")}</span></p>}
          <h1 className="display d2 max-w-[17ch]">{a.title[locale]}</h1>
          <div className="mt-10 grid gap-x-6 gap-y-6 lg:grid-cols-12"><p className="small text-(--dim) lg:col-span-3">{a.topic[locale]}<br /><time dateTime={a.date}>{new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(a.date))}</time><br />{t("insights.minutes", { n: a.minutes })}</p><p className="lead lg:col-span-7">{a.excerpt[locale]}</p></div>
        </div>
        <Frame media={cover} ratio="21:9" sizes="100vw" priority className="mt-[clamp(2.5rem,5vw,5rem)] max-sm:[&>div]:aspect-[4/3]!" />
      </header>
      <div data-tone="light" className="pb-[clamp(5rem,9vw,9rem)] pt-[clamp(3rem,6vw,6rem)]">
        <div className="wrap grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <nav aria-label={t("insights.contents")} className="lg:col-span-3"><div className="lg:sticky lg:top-28"><p className="small font-medium">{t("insights.contents")}</p><ul className="small mt-3 border-t border-(--line)">{toc.map((h) => <li key={h.id} className="border-b border-(--line)"><a href={`#${h.id}`} className="block py-2 hover:text-[#c23a00]">{h.text}</a></li>)}</ul></div></nav>
          <div className="prose-b text-[1.1875rem] leading-[1.62] lg:col-span-7"><Markdown text={a.body[locale]} to={to} /></div>
        </div>
      </div>
      <section data-tone="dark" className="sec pb-0!" aria-labelledby="more"><div className="wrap"><h2 id="more" className="display d4">{t("insights.more")}</h2><ul className="mt-8 border-t border-(--line)">{more.map((x) => <li key={x.slug.en} className="border-b border-(--line)"><TLink href={path(locale, "/insights/[slug]", x.slug[locale])} className="grid gap-x-6 gap-y-1 py-5 hover:text-orange sm:grid-cols-12"><span className="display d5 sm:col-span-8">{x.title[locale]}</span><span className="small text-(--dim) sm:col-span-4 sm:text-right">{x.topic[locale]}</span></TLink></li>)}</ul><TLink href={path(locale, "/insights")} className="mt-6 inline-flex min-h-11 items-center gap-2 font-medium"><span className="ln ln-in">{t("insights.all")}</span><Arrow size={12} /></TLink></div></section>
      <CtaBand locale={locale} title={home.ctaTitle[locale]} id={`article-${a.slug.en}`} />
      <JsonLd data={article({ title: a.title[locale], description: a.seo.description[locale], image: cover.src, date: a.date, changed: when.of("articles", a.slug.en)?.changed, url, locale })} />
      <Crumbs locale={locale} items={[{ name: t("nav.insights"), url: path(locale, "/insights") }, { name: a.title[locale], url }]} />
    </article>
  );
}
