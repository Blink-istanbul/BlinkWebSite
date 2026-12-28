import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { LegalDoc, Locale } from "@/content/types";
import { Markdown, resolver, slugify } from "@/components/ui/Markdown";
import { addressLines } from "@/lib/contact";
import { type Route } from "@/lib/routes";
import { pageMeta } from "@/lib/seo";
import { getCollection, getSettings } from "@/server/content";
import { ConsentButton } from "./FooterTools";

const find = async (key: LegalDoc["key"]) => (await getCollection("legal")).find((d) => d.key === key)!;
export async function legalMeta(key: LegalDoc["key"], locale: Locale): Promise<Metadata> {
  const [d, { legal }] = await Promise.all([find(key), getSettings()]);
  return pageMeta({ locale, route: `/${key}` as Route, title: d.title[locale], description: d.intro[locale].replace(/\s+/g, " ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").slice(0, 155), noindex: !legal.reviewed });
}

export async function LegalPage({ doc, locale }: { doc: LegalDoc["key"]; locale: Locale }) {
  setRequestLocale(locale);
  const [t, d, { legal, contact }] = await Promise.all([getTranslations({ locale }), find(doc), getSettings()]);
  const to = resolver(locale, {}), date = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(d.updated));
  // The contact details in the legal texts always follow the settings.
  const fill = (s: string) => s.replaceAll("{email}", `[${contact.email}](mailto:${contact.email})`).replaceAll("{address}", addressLines(contact, locale).join(", "));
  return (
    <section data-tone="light" className="pb-[clamp(5rem,10vw,10rem)] pt-[calc(var(--head)+clamp(2.5rem,7vw,7rem))]">
      <div className="wrap">
        {!legal.reviewed && <p className="small mb-10 inline-flex items-start gap-3 border border-(--fg) px-4 py-3"><i className="dot mt-1.5" aria-hidden="true" />{t("legal.draft")}</p>}
        <h1 className="display d2">{d.title[locale]}</h1>
        <div className="mt-[clamp(2.5rem,5vw,5rem)] grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <nav aria-label={t("legal.contents")} className="small lg:col-span-3"><div className="lg:sticky lg:top-28"><p className="text-(--dim)">{t("legal.updated", { date })}</p><ul className="mt-4 border-t border-(--line)">{d.sections.map((s) => <li key={s.heading.en} className="border-b border-(--line)"><a href={`#${slugify(s.heading[locale])}`} className="block py-2 hover:text-[#c23a00]">{s.heading[locale]}</a></li>)}</ul></div></nav>
          <div className="prose-b lg:col-span-7">
            <div className="lead prose-b"><Markdown text={fill(d.intro[locale])} to={to} /></div>
            {doc === "cookies" && <p><ConsentButton label={t("consent.settings")} className="cta" /></p>}
            {d.sections.map((s) => <section key={s.heading.en} className="prose-b"><h2 id={slugify(s.heading[locale])} className="scroll-mt-28">{s.heading[locale]}</h2><Markdown text={fill(s.body[locale])} to={to} base={3} /></section>)}
          </div>
        </div>
      </div>
    </section>
  );
}
