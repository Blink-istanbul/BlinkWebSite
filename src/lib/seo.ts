import type { Metadata } from "next";
import type { L, Locale } from "@/content/types";
import { abs, path, type Route } from "./routes";

type Args = { locale: Locale; route: Route; slug?: L; title: string; description: string; image?: string; noindex?: boolean; type?: "website" | "article"; published?: string; bare?: boolean };

/** Title, description, canonical, hreflang and social cards for one page, from one place. */
export function pageMeta({ locale, route, slug, title, description, image, noindex, type = "website", published, bare }: Args): Metadata {
  const url = (l: Locale) => abs(path(l, route, slug?.[l]));
  const images = [{ url: image ? abs(image) : abs(`/brand/og-${locale}.jpg`), alt: title, ...(image ? {} : { width: 1200, height: 630 }) }];
  return {
    title: bare ? { absolute: title } : title, description,
    alternates: { canonical: url(locale), languages: { en: url("en"), tr: url("tr"), "x-default": url("en") } },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: { type, title, description, url: url(locale), siteName: "BLINK", locale: locale === "tr" ? "tr_TR" : "en_US", alternateLocale: locale === "tr" ? ["en_US"] : ["tr_TR"], images, ...(type === "article" && published ? { publishedTime: published } : {}) },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
  };
}
export type LP<T extends object = object> = { params: Promise<{ locale: string } & T> };
export const loc = (l: string): Locale => (l === "tr" ? "tr" : "en");
