import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Crumbs, CtaBand, pickBySlug, Related } from "@/components/site/parts";
import { ArrowRight } from "@/components/ui/icons";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { TLink } from "@/components/ui/TLink";
import { TrackView } from "@/components/ui/TrackView";
import { Headline } from "@/components/ui/Type";
import { Blocks } from "@/components/work/Blocks";
import { WatchFilm } from "@/components/work/WatchFilm";
import { filmText } from "@/components/work/film-text";
import { path } from "@/lib/routes";
import { JsonLd, video } from "@/lib/schema";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { bySlug, getCollection, mediaFor, sendOn, slugParams } from "@/server/content";
import { COVER } from "@/lib/cover";

type P = LP<{ slug: string }>;
export const generateStaticParams = slugParams("projects");

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug, locale: l } = await params, locale = loc(l), p = bySlug(await getCollection("projects"), slug, locale);
  if (!p) return {};
  return pageMeta({ locale, route: "/work/[slug]", slug: p.slug, title: p.seo.title[locale], description: p.seo.description[locale], image: (await mediaFor(locale))(p.hero.asset).src });
}

export default async function ProjectPage({ params }: P) {
  const { slug, locale: l } = await params, locale = loc(l); setRequestLocale(locale);
  const [t, tp, all, services, media] = await Promise.all([getTranslations({ locale, namespace: "work" }), getTranslations({ locale, namespace: "player" }), getCollection("projects"), getCollection("services"), mediaFor(locale)]);
  const p = bySlug(all, slug, locale) ?? sendOn(all, slug, locale, "/work/[slug]");
  const hero = media(p.hero.asset), next = all[(all.indexOf(p) + 1) % all.length], nm = media(next.hero.asset);
  const concept = /concept/i.test(p.client.en), long = p.title.length > 15, lang = p.titleLang ?? "en";
  const first = p.blocks.find((b) => b.type === "film"), film = first ? media(first.asset) : null;
  const ft = filmText(tp, t("watch"));
  const main = film ?? hero; // the film search engines should know about
  const facts = [[t("client"), p.client[locale]], [t("type"), p.kind[locale]], [t("industry"), p.industry[locale]], [t("market"), p.market[locale]], [t("year"), p.year ? String(p.year) : ""], [t("method"), p.method?.[locale]]].filter(([, v]) => v);

  return (
    <article data-tone={p.tone}>
      <TrackView event="project_viewed" id={p.slug.en} />
      <header data-tone={p.lightHero ? "light" : "dark"} className={`relative flex h-svh min-h-[34rem] overflow-hidden ${p.lightHero ? "items-stretch" : "items-end"}`}>
        <Image src={hero.src} alt={hero.alt} fill priority sizes={COVER} quality={82} className="object-cover" style={{ objectPosition: hero.focus }} />
        {hero.video && p.hero.video && <LoopVideo video={hero.video} focus={hero.focus} />}
        {!p.lightHero && <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(9_9_9/.6),transparent_22%),linear-gradient(to_top,rgb(9_9_9/.8),transparent_52%,rgb(9_9_9/.4))]" />}
        <div className={`wrap relative w-full pb-[clamp(1.5rem,4svh,3rem)] ${p.lightHero ? "flex flex-col justify-between pt-[calc(var(--head)+2.5svh)]" : ""}`}>
          {(() => {
            const line = <p className="lead max-w-2xl">{p.tagline[locale]}</p>;
            const note = concept ? <p className="small max-w-xs sm:text-right">{t("conceptLong")}</p> : film && <WatchFilm film={film} name={p.title} t={ft} locale={locale} />;
            const title = <Headline as="h1" lang={lang} text={p.title} locale="en" className={long ? "text-[clamp(2.6rem,min(7.8vw,17svh),9.25rem)]" : "text-[clamp(3rem,min(10.2vw,19.5svh),11.5rem)]"} accent={false} reveal={false} />;
            return p.lightHero ? <><div>{title}<div className="mt-3">{line}</div></div><div className="sm:ml-auto">{note}</div></>
              : <>{title}<div className="mt-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">{line}{note}</div></>;
          })()}
        </div>
      </header>

      <div className="wrap grid gap-x-6 gap-y-12 pb-[clamp(3rem,6vw,6rem)] pt-[clamp(4rem,8vw,8rem)] lg:grid-cols-12">
        <p className="text-[clamp(1.25rem,1.9vw,2.05rem)] leading-[1.2] tracking-[-0.02em] lg:col-span-7" data-fade="">{p.summary[locale]}</p>
        <dl className="small grid grid-cols-2 content-start gap-x-6 gap-y-5 lg:col-span-4 lg:col-start-9" data-fade="">
          {facts.map(([k, v]) => <div key={k}><dt className="dim">{k}</dt><dd>{v}</dd></div>)}
          {p.services.length > 0 && <div className="col-span-2"><dt className="dim">{t("services")}</dt><dd className="flex flex-wrap gap-x-4">{p.services.map((k) => { const s = services.find((x) => x.key === k); return s ? <TLink key={k} href={path(locale, "/capabilities/[slug]", s.slug[locale])} className="ln inline-block py-1">{s.title[locale]}</TLink> : null; })}</dd></div>}
        </dl>
      </div>

      <Blocks blocks={p.blocks} locale={locale} media={media} t={{ storyboard: t("storyboard"), applications: t("applications"), results: t("results") }} film={{ name: p.title, t: ft }} />

      <section className="wrap pb-[clamp(5rem,10vw,10rem)] pt-[clamp(3rem,6vw,6rem)]" aria-labelledby="credits">
        <h2 id="credits" className="display d4">{t("credits")}</h2>
        <dl className="mt-8 grid gap-x-6 sm:grid-cols-2">{p.credits.map((c) => <div key={c.role.en} className="rule flex justify-between gap-6 py-3"><dt className="dim">{c.role[locale]}</dt><dd className="text-right">{c.name[locale]}</dd></div>)}</dl>
        {concept && <p className="small dim measure mt-8">{t("conceptNote")}</p>}
      </section>

      {p.related.length > 0 && <section data-tone="dark" className="sec" aria-labelledby="related"><div className="wrap"><h2 id="related" className="display d3 mb-[clamp(2.5rem,5vw,5rem)]">{t("related")}</h2><Related projects={pickBySlug(all, p.related)} locale={locale} /></div></section>}

      <TLink href={path(locale, "/work/[slug]", next.slug[locale])} label={next.title} data-loop data-tone="dark" className="group relative flex h-[78svh] min-h-96 items-end overflow-hidden focus-visible:-outline-offset-8">
        <Image src={nm.src} alt="" fill sizes={COVER} style={{ objectPosition: nm.focus }} className="object-cover opacity-70 transition-[opacity,scale] duration-1000 ease-out group-hover:scale-[1.02] group-hover:opacity-100" />
        {nm.video && <LoopVideo video={nm.video} mode="hover" focus={nm.focus} />}
        <span className="absolute inset-0 bg-linear-to-t from-obsidian/80 to-transparent" />
        <span className="wrap relative block w-full pb-10"><span className="flex items-center gap-3 font-medium">{t("next")}<ArrowRight size={14} /></span><span lang={next.titleLang ?? "en"} className="display d2 mt-3 block">{next.title}</span></span>
      </TLink>

      <CtaBand locale={locale} title={t("ctaTitle")} id={`project-${p.slug.en}`} />
      <Crumbs locale={locale} items={[{ name: t("all"), url: path(locale, "/work") }, { name: p.title, url: path(locale, "/work/[slug]", p.slug[locale]) }]} />
      {main.video && <JsonLd data={video({ name: `${p.title}: ${p.kind[locale]}`, description: p.summary[locale], thumb: main.src, url: main.video.hd, seconds: main.duration, date: p.year ? `${p.year}-01-01` : null })} />}
    </article>
  );
}
