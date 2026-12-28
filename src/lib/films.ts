import type { LabExperiment, Locale, Project } from "@/content/types";
import type { Media } from "@/server/content";

/** The film a page is about. The page and the sitemap tell search engines the same thing, so it is put together here, once. */
export type Film = { name: string; description: string; thumb: string; url: string; seconds: number | null; date?: string };
type Find = (id: string) => Media;
const film = (m: Media, name: string, description: string, date?: string): Film | null => m.video && { name, description, thumb: m.src, url: m.video.hd, seconds: m.duration, date };

export const reelFilm = (m: Media, date?: string) => film(m, "BLINK Showreel", m.alt, date);
/** The film with sound inside the case study. Without one, the film behind the title. */
export const projectFilm = (p: Project, l: Locale, media: Find, date?: string) => film(media(p.blocks.find((b) => b.type === "film")?.asset ?? p.hero.asset), `${p.title}: ${p.kind[l]}`, p.summary[l], date);
export const labFilm = (x: LabExperiment, l: Locale, media: Find, date?: string) => film(media(x.film ?? x.hero.asset), x.seo.title[l], x.seo.description[l], date);
