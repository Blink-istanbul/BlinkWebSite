import type { MetadataRoute } from "next";
import type { L, Locale } from "@/content/types";
import { labFilm, projectFilm, reelFilm, type Film } from "@/lib/films";
import { abs, path, type Route } from "@/lib/routes";
import { getCollection, getDates, getSettings, mediaFor, mediaIds } from "@/server/content";

export const revalidate = 3600;
/** Next writes these values into the XML as they are. */
const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Both languages of every indexable page, linked to each other, with the day its content last changed, its pictures and its film. Drafts and unverified articles stay out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, lab, services, landings, articles, { legal, showreel }, when, en, tr, known] = await Promise.all([getCollection("projects"), getCollection("lab"), getCollection("services"), getCollection("landings"), getCollection("articles"), getSettings(), getDates(), mediaFor("en"), mediaFor("tr"), mediaIds()]);
  const media = { en, tr };
  /** Every media ID in these parts of an entry. */
  const ids = (x: unknown): string[] => (typeof x === "string" ? (known(x) ? [x] : []) : x && typeof x === "object" ? Object.values(x).flatMap(ids) : []);
  const page = (route: Route, changed?: string, slug?: L, parts: unknown[] = [], film?: (l: Locale) => Film | null) => {
    const languages = { en: abs(path("en", route, slug?.en)), tr: abs(path("tr", route, slug?.tr)) }, images = [...new Set(ids(parts))].map((id) => xml(abs(en(id).src)));
    return (["en", "tr"] as const).map((l) => {
      const f = film?.(l);
      return { url: languages[l], lastModified: changed, alternates: { languages: { ...languages, "x-default": languages.en } }, images,
        videos: f ? [{ title: xml(f.name), description: xml(f.description), thumbnail_loc: xml(abs(f.thumb)), content_loc: xml(abs(f.url)), publication_date: f.date, ...(f.seconds ? { duration: Math.round(f.seconds) } : {}) }] : undefined };
    });
  };
  const at = (c: Parameters<typeof when.of>[0], x: { slug: L }) => when.of(c, x.slug.en);
  return [
    ...page("/", when.latest("pages:home", "settings:showreel", "settings:seo", "projects", "services", "lab"), undefined, [], (l) => reelFilm(media[l](showreel.full), when.of("settings", "showreel")?.changed)),
    ...page("/work", when.latest("pages:work", "projects")), ...page("/capabilities", when.latest("pages:capabilities", "services", "landings")), ...page("/ai-lab", when.latest("pages:lab", "lab")),
    ...page("/for-agencies", when.latest("pages:agencies")), ...page("/studio", when.latest("pages:studio", "team")), ...page("/insights", when.latest("pages:insights", "articles")),
    ...page("/start-a-project", when.latest("pages:start")), ...page("/contact", when.latest("pages:contact", "settings:contact")),
    ...(legal.reviewed ? (["privacy", "cookies", "terms"] as const).flatMap((k) => page(`/${k}`, when.latest(`legal:${k}`))) : []),
    ...projects.flatMap((p) => page("/work/[slug]", at("projects", p)?.changed, p.slug, [p.hero, p.blocks], (l) => projectFilm(p, l, media[l], at("projects", p)?.added))),
    ...services.flatMap((s) => page("/capabilities/[slug]", at("services", s)?.changed, s.slug, [s.hero])),
    ...landings.flatMap((x) => page("/expertise/[slug]", at("landings", x)?.changed, x.slug, [x.hero])),
    ...lab.flatMap((x) => page("/ai-lab/[slug]", at("lab", x)?.changed, x.slug, [x.hero, x.gallery, x.board, x.looks], (l) => labFilm(x, l, media[l], at("lab", x)?.added))),
    ...articles.filter((a) => !a.factChecks.length).flatMap((a) => page("/insights/[slug]", at("articles", a)?.changed ?? a.date, a.slug, [a.cover])),
  ];
}
