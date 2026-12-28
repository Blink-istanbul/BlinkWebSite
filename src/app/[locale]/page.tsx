import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Capabilities } from "@/components/home/Capabilities";
import { Hero } from "@/components/home/Hero";
import { LabStrip } from "@/components/home/LabStrip";
import { Manifesto } from "@/components/home/Manifesto";
import { Process } from "@/components/home/Process";
import { Redact } from "@/components/home/Redact";
import { SelectedWork } from "@/components/home/SelectedWork";
import { MailLink } from "@/components/site/MailLink";
import { Arrow } from "@/components/ui/icons";
import { Frame } from "@/components/ui/Frame";
import { TLink } from "@/components/ui/TLink";
import { Headline } from "@/components/ui/Type";
import { reelFilm } from "@/lib/films";
import { path } from "@/lib/routes";
import { JsonLd, video, website } from "@/lib/schema";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { getCollection, getDates, getPages, getSettings, mediaFor, mediaIds } from "@/server/content";

export async function generateMetadata({ params }: LP): Promise<Metadata> {
  const locale = loc((await params).locale), { seo } = await getSettings();
  return pageMeta({ locale, route: "/", title: seo.title[locale], description: seo.description[locale], bare: true });
}

export default async function Home({ params }: LP) {
  const locale = loc((await params).locale); setRequestLocale(locale);
  const [t, { home, process }, settings, projects, services, lab, logos, media, has, when] = await Promise.all([
    getTranslations({ locale }), getPages(), getSettings(), getCollection("projects"), getCollection("services"), getCollection("lab"), getCollection("logos"), mediaFor(locale), mediaIds(), getDates()]);
  const loop = media(settings.showreel.loop), film = media(settings.showreel.full), reel = reelFilm(film, when.of("settings", "showreel")?.changed), tr = locale === "tr";
  const featured = projects.filter((p) => p.featured).sort((a, b) => a.featured! - b.featured!);
  const approved = logos.filter((l) => l.approved);
  // This page only shows the work selected for it, so a service gets the picture of its first selected project.
  const sample = (s: (typeof services)[number]) => s.projects.map((x) => featured.find((p) => p.slug.en === x)).find(Boolean)?.hero.asset ?? s.hero.asset;
  const ui = (ns: string, keys: string[]) => Object.fromEntries(keys.map((k) => [k, t(`${ns}.${k}` as never)]));

  return (
    <>
      <div aria-hidden="true" className="intro pointer-events-none fixed inset-0 z-[70]"><i /><i /></div>

      <Hero loop={loop} film={film} locale={locale} t={ui("hero", ["playReel", "pause", "play", "scroll"])} tp={ui("player", ["title", "play", "pause", "mute", "unmute", "volume", "seek", "fullscreen", "exitFullscreen", "captions", "close", "error", "retry"])}>
        <Headline as="h1" text={home.heroTitle[locale]} locale={locale} className="d1" reveal={false} accent={false} />
        <div className="mt-[clamp(1rem,2.6svh,2rem)] grid items-end gap-6 lg:grid-cols-12">
          <p className="lead max-w-[37rem] lg:col-span-6">{home.heroCopy[locale]}</p>
          <div className="flex flex-wrap gap-3 lg:col-span-6 lg:justify-end">
            <TLink href={path(locale, "/work")} className="cta cta-solid">{t("cta.exploreWork")}<Arrow size={13} /></TLink>
            <TLink href={path(locale, "/start-a-project")} event="contact_cta_clicked" eventId="hero" className="cta">{t("cta.start")}<Arrow size={13} /></TLink>
          </div>
        </div>
      </Hero>

      <section data-tone="light" aria-labelledby="who" className="relative z-10 -mt-[40svh]">
        <Manifesto lead={home.manifestoLead[locale]} words={[...home.manifestoWords[locale]]} fragments={["folkart-hero", "deichmann-hero", "netflix-hero", "tat-hero"].map(media)} />
        <div className="wrap grid gap-x-6 gap-y-12 pb-[clamp(6rem,13vw,14rem)] pt-10 lg:grid-cols-12">
          <Headline id="who" text={home.manifestoClose[locale]} locale={locale} className="d2 lg:col-span-12" />
          <div className="grid gap-6 lg:col-span-6 lg:col-start-6" data-fade="">
            <p className="lead">{home.manifestoCopy1[locale]}</p>
            <p className="lead">{home.manifestoCopy2[locale]}</p>
            <p><TLink href={path(locale, "/studio")} className="cta mt-3">{t("cta.aboutStudio")}<Arrow size={13} /></TLink></p>
          </div>
        </div>
      </section>

      <section data-tone="dark" className="sec" aria-labelledby="work">
        <div className="wrap">
          <div className="mb-[clamp(3rem,7vw,7rem)] grid items-end gap-8 lg:grid-cols-12">
            <Headline id="work" text={home.workTitle[locale]} locale={locale} className="d2 lg:col-span-9" />
            <p className="lead dim lg:col-span-3 lg:pb-3" data-fade="">{home.workCopy[locale]}</p>
          </div>
          <SelectedWork projects={featured} locale={locale} media={media} has={has} concept={t("work.concept")} look={t("work.look")} />
          <div className="mt-[clamp(4rem,9vw,8rem)] flex justify-center"><TLink href={path(locale, "/work")} className="display d3 group inline-flex items-center gap-[0.2em] hover:text-orange">{t("cta.viewAll")}<Arrow className="size-[0.55em]" /></TLink></div>
        </div>
      </section>

      <section data-tone="light" className="sec" aria-labelledby="cap">
        <div className="wrap">
          <Headline id="cap" text={home.capabilitiesTitle[locale]} locale={locale} className="d2 mb-[clamp(2.5rem,6vw,6rem)]" />
          <Capabilities more={t("nav.capabilities")} items={services.map((s) => ({ key: s.key, number: s.number, title: s.title[locale], headline: s.headline[locale], promise: s.promise[locale], href: path(locale, "/capabilities/[slug]", s.slug[locale]), media: media(sample(s)) }))} />
        </div>
      </section>

      <section data-tone="dark" aria-labelledby="lab" className="max-lg:sec">
        <LabStrip label={t("home.labHint")}>
          <div className="w-[84vw] shrink-0 snap-start sm:w-[60vw] lg:w-[46vw]">
            <Headline id="lab" text={home.labTitle[locale]} locale={locale} className="text-[clamp(3.4rem,11vw,12rem)]" />
            <p className="lead mt-6 max-w-md" data-fade="">{home.labCopy[locale]}</p>
            <TLink href={path(locale, "/ai-lab")} className="cta mt-8">{t("cta.exploreLab")}<Arrow size={13} /></TLink>
          </div>
          {lab.map((x, i) => {
            // A portrait picture is called lab-…-tall, or …-tall next to a film’s …-hero.
            const upright = [`${x.hero.asset}-tall`, x.hero.asset.replace(/-hero$/, "-tall")].find((id) => id.endsWith("-tall") && has(id)), tall = i % 3 === 1 && !!upright;
            return (
              <article key={x.slug.en} data-loop className={`shrink-0 snap-start ${tall ? "w-[62vw] sm:w-[38vw] lg:w-[23vw]" : "w-[84vw] sm:w-[64vw] lg:w-[44vw]"} ${i % 3 === 2 ? "lg:self-end lg:pb-[7svh]" : i % 3 === 0 ? "lg:self-start lg:pt-[calc(var(--head)+3svh)]" : ""}`}>
                <TLink href={path(locale, "/ai-lab/[slug]", x.slug[locale])} label={x.name[locale]} data-cursor={t("work.look")} className="cursor-zone block">
                  <Frame media={media(tall ? upright! : x.hero.asset)} ratio={tall ? "4:5" : "16:9"} sizes={tall ? "(min-width:1024px) 24vw, 62vw" : "(min-width:1024px) 46vw, 84vw"} video="hover" decorative />
                  <h3 className="display d4 mt-4"><span className="dim">{t("lab.whatIf")} </span>{x.question[locale]}</h3>
                  <p className="small dim mt-2">{x.thought[locale]}</p>
                </TLink>
              </article>
            );
          })}
          <div className="flex w-[70vw] shrink-0 snap-start items-center justify-center lg:w-max lg:pl-[4vw] lg:pr-[8vw]"><TLink href={path(locale, "/ai-lab")} className="display d3 inline-flex items-center gap-[0.2em] hover:text-orange">{t("cta.exploreLab")}<Arrow className="size-[0.5em] shrink-0" /></TLink></div>
        </LabStrip>
      </section>

      <section data-tone="dark" aria-label={home.processTitle[locale].replace("\n", " ")}>
        <Process steps={process.steps.map((s) => ({ title: s.title[locale], body: s.body[locale] }))} layers={["process-sketch", "process-wire", "process-clay", "process-raw", "process-final"].map(media)}
          title={<Headline text={home.processTitle[locale]} locale={locale} className="d3" />} />
      </section>

      <section data-tone="orange" className="sec" aria-labelledby="agencies">
        <div className="wrap">
          <h2 id="agencies" className="display d2" aria-label={home.agenciesTitle[locale].replace("\n", " ")}>
            <span aria-hidden="true">{tr ? <><Redact delay={900}>Gizli</Redact> kreatif<br />departmanınız.</> : <>Your <Redact delay={900}>secret</Redact><br />creative department.</>}</span>
          </h2>
          <div className="mt-[clamp(3rem,7vw,7rem)] grid gap-x-6 gap-y-14 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="lead">{home.agenciesCopy[locale]}</p>
              <TLink href={path(locale, "/for-agencies")} event="contact_cta_clicked" eventId="agencies" className="cta cta-solid mt-9">{t("cta.partner")}<Arrow size={13} /></TLink>
            </div>
            <ul className="display d4 lg:col-span-7 lg:col-start-6">
              {(tr
                ? [["Konkur görselleri", "söyleyemeyiz", "için"], ["Lansman filmi", "nda var", "için"], ["Storyboard", "hangi ajans?", "için"], ["Son dakika işi", "biz değildik", "için"], ["White-label prodüksiyon", "tahmin edin", "için"]]
                : [["Pitch visuals for", "can’t say"], ["A launch film for", "ask our lawyer"], ["Storyboards for", "which agency?"], ["A last-minute save for", "wasn’t us"], ["White-label production for", "nice try"]]
              ).map(([a, hidden, post], i) => (
                <li key={a} className="border-t border-(--line) py-3 last:border-b"><span aria-hidden="true">{post ? <><Redact hold={-1}>{hidden}</Redact> {post} </> : null}<span lang={/White|Story/.test(a) ? "en" : undefined}>{a}</span>{!post && <> <Redact hold={-1} delay={i}>{hidden}</Redact></>}</span><span className="sr-only">{a}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {approved.length > 0 && (
        <section data-tone="light" className="sec" aria-labelledby="clients">
          <div className="wrap"><h2 id="clients" className="display d4">{t("home.clientsTitle")}</h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <ul className="mt-14 grid grid-cols-2 items-center gap-x-10 gap-y-14 sm:grid-cols-3 lg:grid-cols-5">{approved.map((l) => <li key={l.name}><img src={l.path} alt={l.name} loading="lazy" className="max-h-12 w-auto max-w-full opacity-80 brightness-0" /></li>)}</ul></div>
        </section>
      )}

      <section data-tone="dark" className="sec pb-0!" aria-labelledby="cta">
        <div className="wrap">
          <Headline id="cta" text={home.ctaTitle[locale]} locale={locale} className="d2" />
          <div className="mt-[clamp(2.5rem,5vw,5rem)] flex flex-wrap gap-3" data-fade="">
            <TLink href={path(locale, "/start-a-project")} event="contact_cta_clicked" eventId="final" className="cta cta-solid">{t("cta.start")}<Arrow size={13} /></TLink>
            <TLink href={`${path(locale, "/contact")}#meeting`} event="contact_cta_clicked" eventId="final-meeting" className="cta">{t("cta.meeting")}<Arrow size={13} /></TLink>
            <MailLink email={settings.contact.email} className="cta">{t("cta.email")}<Arrow size={13} /></MailLink>
          </div>
        </div>
      </section>

      <JsonLd data={website()} />
      {reel && <JsonLd data={video(reel)} />}
    </>
  );
}
