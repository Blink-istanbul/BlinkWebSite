import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { StartForm } from "@/components/forms/StartForm";
import { Crumbs } from "@/components/site/parts";
import { path } from "@/lib/routes";
import { loc, pageMeta, type LP } from "@/lib/seo";
import { getPages, getSettings } from "@/server/content";
import { MAX_FILES, maxUploadBytes } from "@/server/storage";

export async function generateMetadata({ params }: LP): Promise<Metadata> {
  const locale = loc((await params).locale), { start } = await getPages();
  return pageMeta({ locale, route: "/start-a-project", title: start.seo.title[locale], description: start.seo.description[locale] });
}
export default async function StartPage({ params }: LP) {
  const locale = loc((await params).locale); setRequestLocale(locale);
  const [{ start }, { budgets, contact }] = await Promise.all([getPages(), getSettings()]);
  return (
    <section data-tone="dark" className="min-h-svh pb-[clamp(3rem,8svh,7rem)] pt-[calc(var(--head)+clamp(1.5rem,5svh,4rem))]">
      <div className="wrap">
        <StartForm locale={locale} budgets={locale === "tr" ? budgets.try : budgets.usd} email={contact.email} privacyHref={path(locale, "/privacy")} meetingHref={`${path(locale, "/contact")}#meeting`} limits={{ files: MAX_FILES, mb: Math.round(maxUploadBytes() / 1048576) }} />
      </div>
      <Crumbs locale={locale} items={[{ name: start.title[locale], url: path(locale, "/start-a-project") }]} />
    </section>
  );
}
