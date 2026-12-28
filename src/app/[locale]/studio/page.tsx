import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Crumbs, CtaBand } from "@/components/site/parts";
import { MailLink } from "@/components/site/MailLink";
import { FrameScrub } from "@/components/studio/FrameScrub";
import { Lines } from "@/components/studio/Lines";
import { Frame } from "@/components/ui/Frame";
import { Arrow } from "@/components/ui/icons";
import { TLink } from "@/components/ui/TLink";
import { Headline, Paras } from "@/components/ui/Type";
import { addressLines, telHref } from "@/lib/contact";
import { path } from "@/lib/routes";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { getCollection, getPages, getSettings, mediaFor } from "@/server/content";

export async function generateMetadata({ params }: LP): Promise<Metadata> {
  const locale = loc((await params).locale), [t, { studio, home }] = await Promise.all([getTranslations({ locale, namespace: "nav" }), getPages()]);
  return pageMeta({ locale, route: "/studio", title: `${t("studio")}: ${studio.title[locale].replace("\n", " ")}`, description: home.manifestoCopy1[locale] });
}

export default async function StudioPage({ params }: LP) {
  const locale = loc((await params).locale); setRequestLocale(locale);
  const [t, { studio, home }, { contact }, team, media] = await Promise.all([getTranslations({ locale }), getPages(), getSettings(), getCollection("team"), mediaFor(locale)]);
  const stages = locale === "tr" ? ["Eskiz", "Tel kafes", "Kil", "Ham render", "Final"] : ["Sketch", "Wireframe", "Clay", "Raw render", "Final"];
  return (
    <>
      <section data-tone="light" className="flex min-h-svh flex-col justify-end pb-[clamp(2rem,5svh,4rem)] pt-(--head)">
        <div className="wrap">
          <Headline as="h1" text={studio.title[locale]} locale={locale} className="text-[clamp(2.9rem,min(11.6vw,23svh),14rem)]" />
          <p className="lead mt-[clamp(1.5rem,4svh,3rem)] max-w-3xl" data-fade="now">{home.manifestoCopy1[locale]}</p>
        </div>
      </section>

      <section data-tone="dark" aria-label="Manifesto"><Lines lines={[...studio.manifesto[locale]]} /></section>

      <section data-tone="light" className="sec">
        <div className="wrap grid items-start gap-x-6 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5"><Frame media={media("afterearth-tall")} ratio="4:5" sizes="(min-width:1024px) 41vw, 92vw" open /></div>
          <div className="lg:col-span-6 lg:col-start-7 lg:pt-[9vw]"><Headline text={studio.philosophyTitle[locale]} locale={locale} className="d3" /><div className="lead prose-b measure mt-8" data-fade=""><Paras text={studio.philosophy[locale]} /></div></div>
        </div>
      </section>

      <section data-tone="light" className="pb-[clamp(5.5rem,12vw,13rem)]">
        <div className="wrap grid gap-x-6 gap-y-10 border-t border-(--line) pt-[clamp(3rem,6vw,6rem)] lg:grid-cols-12">
          <Headline text={studio.aiTitle[locale]} locale={locale} className="d2 lg:col-span-12" />
          <div className="lead prose-b measure lg:col-span-6 lg:col-start-6" data-fade=""><Paras text={studio.ai[locale]} /></div>
        </div>
      </section>

      <section data-tone="dark" className="sec" aria-labelledby="bts">
        <div className="wrap">
          <div className="mb-10 grid items-end gap-6 lg:grid-cols-12"><Headline id="bts" text={studio.btsTitle[locale]} locale={locale} className="d3 lg:col-span-8" /><p className="lg:col-span-4 lg:pb-2">{studio.btsCopy[locale]}</p></div>
          <FrameScrub layers={["process-sketch", "process-wire", "process-clay", "process-raw", "process-final"].map(media)} labels={stages} label={studio.btsTitle[locale]} />
        </div>
      </section>

      <section data-tone="orange" className="sec" aria-labelledby="rules">
        <div className="wrap">
          <Headline id="rules" text={studio.principlesTitle[locale]} locale={locale} className="d2" />
          <dl className="mt-[clamp(2.5rem,6vw,6rem)] border-t border-(--line)">{studio.principles.map((p) => <div key={p.title.en} className="grid gap-x-6 gap-y-2 border-b border-(--line) py-6 lg:grid-cols-12"><dt className="display d4 lg:col-span-7">{p.title[locale]}</dt><dd className="measure lg:col-span-5 lg:pt-1.5">{p.body[locale]}</dd></div>)}</dl>
        </div>
      </section>

      {team.length > 0 && (
        <section data-tone="light" className="sec" aria-labelledby="team">
          <div className="wrap"><Headline id="team" text={studio.teamTitle[locale]} locale={locale} className="d3" />
            <ul className="mt-14 grid grid-cols-2 gap-x-5 gap-y-14 lg:grid-cols-4">{team.map((m, i) => <li key={m.name} className={i % 2 ? "mt-[6vw]" : ""}>{m.asset && <Frame media={media(m.asset)} ratio="4:5" sizes="(min-width:1024px) 24vw, 46vw" open />}<h3 className="display d5 mt-4">{m.name}</h3><p>{m.role[locale]}</p><p className="small mt-2 text-(--dim)">{m.bio[locale]}</p></li>)}</ul></div>
        </section>
      )}

      <section data-tone="light" className="sec" aria-labelledby="ist">
        <div className="wrap grid gap-x-6 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-7"><Headline id="ist" text={studio.storyTitle[locale]} locale={locale} className="d2" /><div className="lead prose-b measure mt-10" data-fade=""><Paras text={studio.story[locale]} /></div></div>
          <div className="self-end lg:col-span-4 lg:col-start-9">
            <h2 className="display d5">{t("studio.contactTitle")}</h2>
            <address className="mt-5 grid gap-1 border-t border-(--line) pt-4 not-italic"><span>BLINK</span>{addressLines(contact, locale).map((x) => <span key={x}>{x}</span>)}{contact.phone && <a href={telHref(contact.phone)} className="ln justify-self-start">{contact.phone}</a>}<MailLink email={contact.email} className="ln justify-self-start" /></address>
            <TLink href={`${path(locale, "/contact")}#meeting`} event="contact_cta_clicked" eventId="studio" className="cta mt-8">{t("cta.meeting")}<Arrow size={13} /></TLink>
          </div>
        </div>
      </section>
      <CtaBand locale={locale} title={home.ctaTitle[locale]} id="studio" />
      <Crumbs locale={locale} items={[{ name: t("nav.studio"), url: path(locale, "/studio") }]} />
    </>
  );
}
