import type { Locale } from "@/content/types";
import { getSettings } from "@/server/content";
import { abs, siteUrl } from "./routes";

/** Structured data. Only facts we can stand behind: address and phone come from the settings, no ratings, no invented founding date. */
export const JsonLd = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;

const real = (u: string) => { try { return new URL(u).pathname.length > 1; } catch { return false; } };
export async function organization(locale: Locale) {
  const { contact, seo } = await getSettings(), city = contact.city[locale].split(",")[0];
  return {
    "@type": "Organization", "@id": `${siteUrl}/#org`, name: "BLINK", url: abs(locale === "tr" ? "/tr" : "/"), logo: abs("/brand/blink-logo-black.svg"), description: seo.description[locale],
    address: { "@type": "PostalAddress", ...(contact.street ? { streetAddress: contact.street, addressLocality: contact.district || city, addressRegion: city } : { addressLocality: city }), addressCountry: "TR" }, areaServed: "Worldwide",
    ...(contact.email.endsWith("example.com") ? {} : { email: contact.email }), ...(contact.phone ? { telephone: contact.phone } : {}), sameAs: Object.values(contact.social).filter(real),
  };
}
export const breadcrumbs = (items: { name: string; url: string }[]) => ({ "@type": "BreadcrumbList", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: abs(x.url) })) });
export const video = (v: { name: string; description: string; thumb: string; url: string; seconds: number | null; date: string | null }) => ({ "@type": "VideoObject", name: v.name, description: v.description, thumbnailUrl: abs(v.thumb), contentUrl: v.url.startsWith("http") ? v.url : abs(v.url), ...(v.date ? { uploadDate: v.date } : {}), ...(v.seconds ? { duration: `PT${Math.round(v.seconds)}S` } : {}) });
export const faqSchema = (items: { q: string; a: string }[]) => ({ "@type": "FAQPage", mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
export const article = (a: { title: string; description: string; image: string; date: string; url: string; locale: Locale }) => ({ "@type": "Article", headline: a.title, description: a.description, image: abs(a.image), datePublished: a.date, inLanguage: a.locale, mainEntityOfPage: abs(a.url), author: { "@id": `${siteUrl}/#org` }, publisher: { "@id": `${siteUrl}/#org` } });
