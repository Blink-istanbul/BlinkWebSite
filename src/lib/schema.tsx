import type { Locale } from "@/content/types";
import { getSettings } from "@/server/content";
import type { Film } from "./films";
import { abs, siteUrl } from "./routes";

/** Structured data. Only facts we can stand behind: address and phone come from the settings, no ratings, no invented founding date. */
export const JsonLd = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;

const real = (u: string) => { try { return new URL(u).pathname.length > 1; } catch { return false; } };
const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], ORG = { "@id": `${siteUrl}/#org` };
/** The studio, the same on every page: an organization, and with an address also a local business. Name, address and phone have to match the Google Business Profile. */
export async function organization(locale: Locale) {
  const { contact: c, seo } = await getSettings(), city = c.city[locale].split(",")[0], [latitude, longitude] = c.geo.split(",").map(Number), social = Object.values(c.social).filter(real);
  return {
    "@type": c.street ? ["Organization", "LocalBusiness"] : "Organization", ...ORG, name: "BLINK", url: abs("/"), logo: abs("/brand/blink-logo-black.svg"), image: abs(`/brand/og-${locale}.jpg`), description: seo.description[locale],
    address: { "@type": "PostalAddress", ...(c.street ? { streetAddress: c.street, addressLocality: c.district || city, addressRegion: city, ...(c.postal ? { postalCode: c.postal } : {}) } : { addressLocality: city }), addressCountry: "TR" }, areaServed: "Worldwide",
    ...(c.email.endsWith("example.com") ? {} : { email: c.email }), ...(c.phone ? { telephone: c.phone } : {}), ...(c.map ? { hasMap: c.map } : {}), ...(c.geo ? { geo: { "@type": "GeoCoordinates", latitude, longitude } } : {}),
    ...(c.opens && c.closes ? { openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: WEEK, opens: c.opens, closes: c.closes } } : {}), ...(social.length ? { sameAs: social } : {}),
  };
}
/** The name above a search result. Google takes it from the home page, and other names of the site from here too. */
export const website = () => ({ "@type": "WebSite", "@id": `${siteUrl}/#website`, name: "BLINK", alternateName: ["BLINK Istanbul", new URL(siteUrl).host.replace(/^www\./, "")], url: `${siteUrl}/`, inLanguage: ["en", "tr"], publisher: ORG });
export const contactPage = (c: { name: string; url: string; locale: Locale }) => ({ "@type": "ContactPage", name: c.name, url: abs(c.url), inLanguage: c.locale, mainEntity: ORG });
export const breadcrumbs = (items: { name: string; url: string }[]) => ({ "@type": "BreadcrumbList", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: abs(x.url) })) });
export const video = (v: Film) => ({ "@type": "VideoObject", name: v.name, description: v.description, thumbnailUrl: abs(v.thumb), contentUrl: abs(v.url), ...(v.date ? { uploadDate: v.date } : {}), ...(v.seconds ? { duration: `PT${Math.round(v.seconds)}S` } : {}) });
export const faqSchema = (items: { q: string; a: string }[]) => ({ "@type": "FAQPage", mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
export const article = (a: { title: string; description: string; image: string; date: string; changed?: string; url: string; locale: Locale }) => ({ "@type": "Article", headline: a.title, description: a.description, image: abs(a.image), datePublished: a.date, ...(a.changed && a.changed > a.date ? { dateModified: a.changed } : {}), inLanguage: a.locale, mainEntityOfPage: abs(a.url), author: ORG, publisher: ORG });
export const service = (s: { name: string; description: string; url: string }) => ({ "@type": "Service", name: s.name, description: s.description, url: abs(s.url), provider: ORG, areaServed: "Worldwide" });
