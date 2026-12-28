import type { MetadataRoute } from "next";
import type { L } from "@/content/types";
import { abs, path, type Route } from "@/lib/routes";
import { getCollection, getSettings } from "@/server/content";

export const revalidate = 3600;
/** Both languages of every indexable page, linked to each other. Drafts and unverified articles stay out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, lab, services, landings, articles, { legal }] = await Promise.all([getCollection("projects"), getCollection("lab"), getCollection("services"), getCollection("landings"), getCollection("articles"), getSettings()]);
  const page = (route: Route, slug?: L, extra: Partial<MetadataRoute.Sitemap[number]> = {}) => {
    const languages = { en: abs(path("en", route, slug?.en)), tr: abs(path("tr", route, slug?.tr)) };
    return (["en", "tr"] as const).map((l) => ({ url: languages[l], alternates: { languages: { ...languages, "x-default": languages.en } }, ...extra }));
  };
  const fixed: Route[] = ["/", "/work", "/capabilities", "/ai-lab", "/for-agencies", "/studio", "/insights", "/start-a-project", "/contact", ...(legal.reviewed ? (["/privacy", "/cookies", "/terms"] as Route[]) : [])];
  return [
    ...fixed.flatMap((r) => page(r)),
    ...projects.flatMap((p) => page("/work/[slug]", p.slug)), ...services.flatMap((p) => page("/capabilities/[slug]", p.slug)), ...landings.flatMap((p) => page("/expertise/[slug]", p.slug)),
    ...lab.flatMap((p) => page("/ai-lab/[slug]", p.slug)), ...articles.filter((a) => !a.factChecks.length).flatMap((a) => page("/insights/[slug]", a.slug, { lastModified: a.date })),
  ];
}
