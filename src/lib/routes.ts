import type { Locale } from "@/content/types";

/** The single source of truth for public URLs. Internal path (file system) = key of `pathnames`. */
export const locales = ["en", "tr"] as const;
export const defaultLocale: Locale = "en";

export const pathnames = {
  "/": "/",
  "/work": { en: "/work", tr: "/isler" },
  "/work/[slug]": { en: "/work/[slug]", tr: "/isler/[slug]" },
  "/capabilities": { en: "/capabilities", tr: "/hizmetler" },
  "/capabilities/[slug]": { en: "/capabilities/[slug]", tr: "/hizmetler/[slug]" },
  "/expertise/[slug]": { en: "/expertise/[slug]", tr: "/uzmanlik/[slug]" },
  "/ai-lab": { en: "/ai-lab", tr: "/ai-lab" },
  "/ai-lab/[slug]": { en: "/ai-lab/[slug]", tr: "/ai-lab/[slug]" },
  "/for-agencies": { en: "/for-agencies", tr: "/ajanslar-icin" },
  "/studio": { en: "/studio", tr: "/studyo" },
  "/insights": { en: "/insights", tr: "/yazilar" },
  "/insights/[slug]": { en: "/insights/[slug]", tr: "/yazilar/[slug]" },
  "/start-a-project": { en: "/start-a-project", tr: "/proje-baslat" },
  "/contact": { en: "/contact", tr: "/iletisim" },
  "/privacy": { en: "/privacy", tr: "/gizlilik" },
  "/cookies": { en: "/cookies", tr: "/cerezler" },
  "/terms": { en: "/terms", tr: "/kosullar" },
} as const;

export type Route = keyof typeof pathnames;

export function path(locale: Locale, route: Route, slug?: string, query?: string): string {
  const def = pathnames[route];
  let p: string = typeof def === "string" ? def : def[locale];
  if (slug) p = p.replace("[slug]", slug);
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  const full = `${prefix}${p === "/" ? (prefix ? "" : "/") : p}`;
  return query ? `${full}?${query}` : full;
}

/** Slugs that are spelled differently in the other language, by kind of page. */
export type Slugs = Partial<Record<Route, Record<string, string>>>;
/**
 * The same page in the other language. `slugs` comes from otherSlugs in src/server/content.ts.
 * One that is missing stays as it is, and the detail pages send it on to the right address (sendOn, same file).
 * While a page is built ahead of time, Next reports its internal address (/en/work/x, /tr/work/x) instead of the public one.
 */
export function swapLocale(pathname: string, to: Locale, slugs: Slugs = {}): string {
  const from: Locale = pathname === "/tr" || pathname.startsWith("/tr/") ? "tr" : "en";
  const bare = pathname.replace(/^\/(en|tr)(?=\/|$)/, "") || "/";
  const [, first = "", slug] = bare.split("/");
  for (const [key, def] of Object.entries(pathnames)) {
    if (typeof def === "string") { if (bare === def) return path(to, key as Route); continue; }
    if ([def[from], key].some((p) => p.split("/")[1] === first) && key.includes("[slug]") === Boolean(slug)) { const there = slugs[key as Route]; return path(to, key as Route, slug && there && Object.hasOwn(there, slug) ? there[slug] : slug); }
  }
  return path(to, "/");
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:4300").replace(/\/$/, "");
/** The full address. Files on a film service already have one. */
export const abs = (p: string) => (/^https?:/.test(p) ? p : `${siteUrl}${p === "/" ? "" : p}`);
