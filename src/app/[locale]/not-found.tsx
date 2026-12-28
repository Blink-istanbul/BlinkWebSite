import { getLocale, getTranslations } from "next-intl/server";
import { Blinked } from "@/components/site/Blinked";
import { TLink } from "@/components/ui/TLink";
import { path } from "@/lib/routes";
import { loc } from "@/lib/seo";
import { getPages, mediaFor } from "@/server/content";

export default async function NotFound() {
  const locale = loc(await getLocale()), [t, { notFound: n }, media] = await Promise.all([getTranslations({ locale, namespace: "notFound" }), getPages(), mediaFor(locale)]);
  return (
    <section data-tone="dark" className="relative flex min-h-svh items-end overflow-hidden pb-[clamp(2rem,6svh,5rem)] pt-(--head)">
      <title>{`404: ${n.title[locale]} | BLINK`}</title>
      <Blinked media={["lab-gravity", "perfume-hero", "afterearth-hero", "track-hero"].map(media)} />
      <div className="absolute inset-0 bg-linear-to-t from-obsidian/85 to-transparent" />
      <div className="wrap relative grid w-full items-end gap-x-6 gap-y-8 lg:grid-cols-12">
        <h1 className="display d2 lg:col-span-7">{n.title[locale]}</h1>
        <div className="lg:col-span-5"><p className="lead">{n.copy[locale]}</p><div className="mt-7 flex flex-wrap gap-3"><TLink href={path(locale, "/")} className="cta cta-solid">{t("home")}</TLink><TLink href={path(locale, "/work")} className="cta">{t("work")}</TLink></div></div>
      </div>
    </section>
  );
}
