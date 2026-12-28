import { getTranslations } from "next-intl/server";
import type { L, Locale, Project } from "@/content/types";
import { getSettings, mediaFor } from "@/server/content";
import { path } from "@/lib/routes";
import { breadcrumbs, JsonLd } from "@/lib/schema";
import { Arrow, Plus } from "@/components/ui/icons";
import { TLink } from "@/components/ui/TLink";
import { Headline } from "@/components/ui/Type";
import { MailLink } from "./MailLink";
import { WorkCard } from "@/components/work/WorkCard";

/** Closing call to action. One sentence, two ways in. */
export async function CtaBand({ locale, title, tone = "dark", id }: { locale: Locale; title: string; tone?: "dark" | "light" | "orange"; id: string }) {
  const [t, { contact }] = await Promise.all([getTranslations({ locale }), getSettings()]);
  return (
    <section data-tone={tone} className={`sec ${tone === "dark" ? "pb-0!" : ""}`} aria-labelledby={`cta-${id}`}>
      <div className="wrap grid items-end gap-10 lg:grid-cols-12">
        <Headline id={`cta-${id}`} text={title} locale={locale} className="d2 lg:col-span-8" />
        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end lg:pb-4" data-fade="">
          <TLink href={path(locale, "/start-a-project")} event="contact_cta_clicked" eventId={id} className="cta cta-solid">{t("cta.start")}<Arrow size={13} /></TLink>
          <MailLink email={contact.email} className="cta">{t("cta.email")}<Arrow size={13} /></MailLink>
        </div>
      </div>
    </section>
  );
}

export async function Crumbs({ locale, items }: { locale: Locale; items: { name: string; url: string }[] }) {
  const t = await getTranslations({ locale, namespace: "nav" });
  return <JsonLd data={breadcrumbs([{ name: t("home"), url: path(locale, "/") }, ...items])} />;
}

export function Faq({ items, locale }: { items: { q: L; a: L }[]; locale: Locale }) {
  return (
    <div className="rule">
      {items.map((f) => (
        <details key={f.q.en} className="group border-b border-(--line)">
          <summary className="flex min-h-16 list-none items-center gap-6 py-4 text-[1.1875rem] font-medium leading-snug [&::-webkit-details-marker]:hidden"><span>{f.q[locale]}</span><Plus className="ml-auto shrink-0 transition-transform duration-300 group-open:rotate-45" size={18} /></summary>
          <div className="measure prose-b pb-7">{f.a[locale].split("\n\n").map((p, i) => <p key={i}>{p}</p>)}</div>
        </details>
      ))}
    </div>
  );
}

/** Two or three related projects in unequal sizes. */
export async function Related({ projects, locale }: { projects: Project[]; locale: Locale }) {
  const [t, media] = await Promise.all([getTranslations({ locale, namespace: "work" }), mediaFor(locale)]);
  const shape = [{ c: "sm:col-span-7", r: "16:9" }, { c: "sm:col-span-5 sm:mt-[9vw]", r: "4:5" }, { c: "sm:col-span-6 sm:col-start-3", r: "16:9" }];
  return (
    <div className="grid grid-cols-12 gap-x-5 gap-y-14">
      {projects.slice(0, 3).map((p, i) => {
        const base = p.cover.asset.replace(/-[a-z]+$/, ""), tall = shape[i].r === "4:5", m = tall ? media(p.cover.asset.endsWith("-tall") ? p.cover.asset : `${base}-tall`) : media(p.hero.asset);
        return <div key={p.slug.en} className={`col-span-12 ${shape[i].c}`}><WorkCard project={p} media={tall ? { ...m, video: null } : m} ratio={shape[i].r} locale={locale} sizes="(min-width:640px) 55vw, 100vw" concept={t("concept")} look={t("look")} /></div>;
      })}
    </div>
  );
}
export const pickBySlug = <T extends { slug: L }>(list: T[], slugs: string[]) => slugs.map((s) => list.find((x) => x.slug.en === s)).filter((x): x is T => Boolean(x));
