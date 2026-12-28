import "server-only";
import { cache } from "react";
import { draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { Article, ClientLogo, L, LabExperiment, Landing, LegalDoc, Locale, MediaAsset, Project, Service, TeamMember } from "@/content/types";
import type { PagesContent } from "@/content/pages";
import { defaultSettings, type Settings } from "@/content/settings";
import { path, type Route, type Slugs } from "@/lib/routes";
import { hasDb, published } from "./db";

/**
 * Everything the public site shows comes through this file.
 * Database configured → published rows. No database → the files in src/content (same shape).
 */
type Collections = { projects: Project; lab: LabExperiment; services: Service; landings: Landing; articles: Article; team: TeamMember; logos: ClientLogo; legal: LegalDoc };
export type Collection = keyof Collections;

const files: { [K in Collection]: () => Promise<Collections[K][]> } = {
  projects: async () => (await import("@/content/projects")).projects,
  lab: async () => (await import("@/content/lab")).lab,
  services: async () => (await import("@/content/services")).services,
  landings: async () => (await import("@/content/landings")).landings,
  articles: async () => (await import("@/content/articles")).articles,
  legal: async () => (await import("@/content/legal")).legal,
  team: async () => [],
  logos: async () => [],
};

export const getSettings = cache(async (): Promise<Settings> => {
  if (!hasDb()) return defaultSettings;
  const rows = await published<{ key: string; value: unknown }>("select key, value from settings where is_public"), kept = Object.fromEntries(rows.map((r) => [r.key, r.value])) as Partial<Settings>;
  // Contact details saved before a field existed: the new field is empty, not missing.
  return { ...defaultSettings, ...kept, contact: { ...defaultSettings.contact, ...kept.contact } };
});

async function read<K extends Collection>(name: K, drafts: boolean): Promise<Collections[K][]> {
  if (!hasDb()) return files[name]();
  const { visibility } = await getSettings();
  const rows = await published<{ data: Collections[K] }>(
    "select data from cms_entries where collection = $1 and (status = 'published' or $2) and (not is_demo or $3) order by sort, created_at", [name, drafts, visibility.demo]);
  return rows.map((r) => r.data);
}
/** Published entries. Staff who opened a draft preview also get the drafts. */
export const getCollection = cache(async (name: Collection) => read(name, await draftMode().then((d) => d.isEnabled, () => false))) as <K extends Collection>(name: K) => Promise<Collections[K][]>;
/** For generateStaticParams, which runs at build time and has no request to ask for draft mode. */
export const slugParams = (name: "projects" | "lab" | "services" | "landings" | "articles") => async ({ params }: { params: { locale: string } }) => (await read(name, false)).map((x) => ({ slug: x.slug[params.locale === "tr" ? "tr" : "en"] }));

/** For the language switch, which is on every page and links straight to the translated one. */
export const otherSlugs = cache(async (from: Locale): Promise<Slugs> => {
  const to = from === "tr" ? "en" : "tr", kinds = [["/work/[slug]", "projects"], ["/ai-lab/[slug]", "lab"], ["/capabilities/[slug]", "services"], ["/expertise/[slug]", "landings"], ["/insights/[slug]", "articles"]] as const;
  return Object.fromEntries(await Promise.all(kinds.map(async ([route, name]) => [route, Object.fromEntries((await getCollection(name)).filter((x) => x.slug[from] !== x.slug[to]).map((x) => [x.slug[from], x.slug[to]]))])));
});

/** When entries went onto the site and when they last changed, for search engines. Without a database nobody knows, and nothing is claimed. */
export const getDates = cache(async () => {
  const { visibility } = await getSettings();
  const rows = hasDb() ? await published<{ at: string; added: Date; changed: Date }>(
    `select collection || ':' || coalesce(data->'slug'->>'en', key) as at, created_at as added, updated_at as changed from cms_entries where status = 'published' and (not is_demo or $1)
     union all select 'settings:' || key, updated_at, updated_at from settings where is_public`, [visibility.demo]) : [];
  const all = new Map(rows.map((r) => [r.at, { added: r.added.toISOString(), changed: r.changed.toISOString() }]));
  return {
    /** One entry, by its English slug or its key. */
    of: (collection: Collection | "pages" | "settings", key: string) => all.get(`${collection}:${key}`),
    /** The latest change in any of these: a whole collection ("projects") or one entry ("pages:work"). */
    latest: (...names: string[]) => [...all].filter(([at]) => names.some((n) => at === n || at.startsWith(`${n}:`))).map(([, d]) => d.changed).sort().at(-1),
  };
});

export const getPages = cache(async (): Promise<PagesContent> => {
  const { pages } = await import("@/content/pages");
  if (!hasDb()) return pages;
  const rows = await published<{ key: string; data: object }>("select key, data from cms_entries where collection = 'pages'");
  const db = Object.fromEntries(rows.map((r) => [r.key, r.data])) as Record<string, object>;
  // New copy keys that were added in code after the first seed fall back to the file.
  return Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, { ...v, ...db[k] }])) as unknown as PagesContent;
});

// ───────────────────────────── media
export type Media = {
  id: string; src: string; w: number; h: number; alt: string;
  video: { hd: string; sd: string; hls: string | null } | null; duration: number | null; captions: string | null; focus?: string;
};
const cf = process.env.NEXT_PUBLIC_CLOUDFLARE_STREAM_CODE;

export function toMedia(a: MediaAsset, locale: Locale): Media {
  let video: Media["video"] = null;
  if (a.kind === "video") {
    if (a.provider === "mux" && a.playbackId) video = { hls: `https://stream.mux.com/${a.playbackId}.m3u8`, hd: `https://stream.mux.com/${a.playbackId}/high.mp4`, sd: `https://stream.mux.com/${a.playbackId}/low.mp4` };
    else if (a.provider === "cloudflare" && a.playbackId && cf) { const base = `https://customer-${cf}.cloudflarestream.com/${a.playbackId}`; video = { hls: `${base}/manifest/video.m3u8`, hd: `${base}/downloads/default.mp4`, sd: `${base}/downloads/default.mp4` }; }
    else if (a.video) video = { ...a.video, hls: null };
  }
  return { id: a.id, src: a.path, w: a.width, h: a.height, alt: a.alt[locale], video, duration: a.duration ?? null, captions: a.captions ?? null, focus: a.focus ?? undefined };
}

const loadMedia = cache(async (): Promise<Map<string, MediaAsset>> => {
  const shipped = async () => new Map((await import("@/content/media")).media.map((m) => [m.id, m] as const));
  if (!hasDb()) return shipped();
  const rows = await published<{ id: string; kind: MediaAsset["kind"]; data: Omit<MediaAsset, "id" | "kind"> }>("select id, kind, data from media_assets");
  return rows.length ? new Map(rows.map((r) => [r.id, { id: r.id, kind: r.kind, ...r.data }])) : shipped();
});

/** `const m = await mediaFor("en"); m("perfume-hero")`. Unknown ids fall back to any still, never to a broken image. */
export async function mediaFor(locale: Locale): Promise<(id: string) => Media> {
  const lib = await loadMedia();
  const spare = lib.get("perfume-hero") ?? [...lib.values()][0];
  return (id) => {
    const a = lib.get(id) ?? lib.get(id.replace(/-(tall|detail|square|top|wide)$/, "-hero")) ?? lib.get(id.replace(/-(tall|loop)$/, "")) ?? spare;
    return toMedia(a, locale);
  };
}

export const tr = <T,>(l: L<T>, locale: Locale): T => l[locale] ?? l.en;
export const bySlug = <T extends { slug: L }>(list: T[], slug: string, locale: Locale) => list.find((x) => x.slug[locale] === slug);
/** Nothing lives at this address. When it carries the slug of the other language, the visitor goes on to the right page; otherwise 404. */
export function sendOn(list: { slug: L }[], slug: string, locale: Locale, route: Route): never {
  const to = bySlug(list, slug, locale === "tr" ? "en" : "tr")?.slug[locale];
  if (to) redirect(path(locale, route, to)); // not permanent: slugs can be edited in the panel
  notFound();
}

/** Which assets really exist, for layouts that prefer a certain crop. */
export async function mediaIds(): Promise<(id: string) => boolean> { const lib = await loadMedia(); return (id) => lib.has(id); }
