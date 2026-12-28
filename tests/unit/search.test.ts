import { afterEach, describe, expect, it, vi } from "vitest";
import { infer } from "@/cms/schema";
import { articles } from "@/content/articles";
import { lab } from "@/content/lab";
import { landings } from "@/content/landings";
import { media } from "@/content/media";
import { pages } from "@/content/pages";
import { projects } from "@/content/projects";
import { services } from "@/content/services";
import { defaultSettings, type Settings } from "@/content/settings";
import { inOneLine, mapHref } from "@/lib/contact";
import { path, swapLocale } from "@/lib/routes";

// Whether somebody looks at a draft is asked of the request, and there is none here.
vi.mock("next/headers", () => ({ draftMode: async () => ({ isEnabled: false }) }));
const LANGS = ["en", "tr"] as const, c = defaultSettings.contact;
const search = Object.entries(pages).flatMap(([k, v]) => ("seo" in v ? [[k, v.seo] as const] : []));
/** The site without a database: the texts from src/content, with these settings on top. */
const withSettings = async (contact: Partial<Settings["contact"]> = {}, more: Partial<Settings> = {}) => {
  vi.resetModules();
  vi.doMock("@/server/content", async (real) => ({ ...(await real<typeof import("@/server/content")>()), getSettings: async () => ({ ...defaultSettings, ...more, contact: { ...c, ...contact } }) }));
  return { schema: await import("@/lib/schema"), sitemap: (await import("@/app/sitemap")).default };
};
afterEach(() => { vi.doUnmock("@/server/content"); vi.unstubAllEnvs(); vi.resetModules(); });

describe("search results", () => {
  it("have a title and a description for every main page, in a length that is shown", () => {
    expect(search.map(([k]) => k).sort()).toEqual(["agencies", "capabilities", "contact", "insights", "lab", "start", "studio", "work"]);
    for (const [k, s] of search) for (const l of LANGS) {
      const title = `${s.title[l]} | BLINK`, text = k === "contact" ? `${s.description[l]} ${inOneLine(c, l)}` : s.description[l];
      expect(title.length, title).toBeGreaterThanOrEqual(30); expect(title.length, title).toBeLessThanOrEqual(60); expect(text.length, text).toBeGreaterThanOrEqual(120); expect(text.length, text).toBeLessThanOrEqual(160);
    }
    for (const l of LANGS) { expect(defaultSettings.seo.title[l].length).toBeLessThanOrEqual(60); expect(defaultSettings.seo.title[l]).toContain(l === "tr" ? "İstanbul" : "Istanbul"); }
  });
  it("can be edited in the panel next to the text of the page, with their own names", () => { expect(infer("seo", pages.work.seo)).toMatchObject({ t: "group", k: "seo", label: ["Search engines", "Arama motorları"], of: [{ k: "title" }, { k: "description" }] }); });
  it("tell address and phone from the settings on the contact page", () => { expect(inOneLine(c, "tr")).toBe("BLINK, Maslak Mah. Ahi Evran Cad. No: 5/263, Sarıyer / İstanbul. +90 539 885 18 50"); expect(inOneLine({ ...c, phone: "", postal: "34000" }, "en")).toBe("BLINK, Maslak Mah. Ahi Evran Cad. No: 5/263, 34000 Sarıyer, Istanbul, Türkiye"); });
  it("open the map at the address, or at the profile once it is known", () => {
    const u = new URL(mapHref(c)); expect(u.origin + u.pathname).toBe("https://www.google.com/maps/search/"); expect(u.searchParams.get("query")).toBe("Maslak Mah. Ahi Evran Cad. No: 5/263, Sarıyer, Istanbul, Türkiye");
    expect(mapHref({ ...c, map: "https://maps.app.goo.gl/x" })).toBe("https://maps.app.goo.gl/x");
  });
});

describe("the language switch", () => {
  it("links to the translated address itself, never to one that sends the visitor on", async () => {
    vi.resetModules(); const { otherSlugs } = await import("@/server/content"), to = { en: await otherSlugs("en"), tr: await otherSlugs("tr") };
    for (const [route, list] of [["/work/[slug]", projects], ["/capabilities/[slug]", services], ["/expertise/[slug]", landings], ["/ai-lab/[slug]", lab], ["/insights/[slug]", articles]] as const) for (const x of list) {
      const en = path("en", route, x.slug.en), tr = path("tr", route, x.slug.tr);
      expect(swapLocale(en, "tr", to.en)).toBe(tr); expect(swapLocale(tr, "en", to.tr)).toBe(en);
    }
    expect(Object.values(to.en).flatMap((x) => Object.entries(x)).every(([a, b]) => a !== b)).toBe(true); expect(swapLocale("/work/constructor", "tr", to.en)).toBe("/tr/isler/constructor");
    // A case study may carry the same slug as a service, and they are translated differently.
    const slugs = { "/work/[slug]": { film: "film-isi" }, "/capabilities/[slug]": { film: "film-hizmeti" } }; expect([swapLocale("/work/film", "tr", slugs), swapLocale("/capabilities/film", "tr", slugs), swapLocale("/ai-lab/film", "tr", slugs)]).toEqual(["/tr/isler/film-isi", "/tr/hizmetler/film-hizmeti", "/tr/ai-lab/film"]);
  });
});

describe("data for search engines", () => {
  it("names the studio with address, phone and email, and claims nothing that is not in the settings", async () => {
    const { schema } = await withSettings();
    for (const l of LANGS) {
      const o = await schema.organization(l);
      expect(o).toMatchObject({ "@type": ["Organization", "LocalBusiness"], name: "BLINK", telephone: c.phone, email: c.email, address: { streetAddress: c.street, addressLocality: "Sarıyer", addressCountry: "TR" } });
      for (const k of ["geo", "hasMap", "openingHoursSpecification", "sameAs", "priceRange", "aggregateRating", "review", "foundingDate"]) expect(o, k).not.toHaveProperty(k);
      expect(JSON.stringify(o)).not.toMatch(/postalCode|undefined|NaN|null/); expect(o.url).toBe((await schema.organization("en")).url);
    }
  });
  it("adds hours, map and position as soon as the panel knows them", async () => {
    const { schema } = await withSettings({ postal: "34000", opens: "09:30", closes: "18:30", map: "https://maps.app.goo.gl/x", geo: "41.10000, 29.02000", social: { ...c.social, instagram: "https://www.instagram.com/x", vimeo: "https://vimeo.com" } });
    expect(await schema.organization("tr")).toMatchObject({ address: { postalCode: "34000" }, hasMap: "https://maps.app.goo.gl/x", geo: { latitude: 41.1, longitude: 29.02 }, openingHoursSpecification: { opens: "09:30", closes: "18:30", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] }, sameAs: ["https://www.instagram.com/x"] });
  });
  it("is an organization without a place when there is no street", async () => { const { schema } = await withSettings({ street: "" }); expect(await schema.organization("en")).toMatchObject({ "@type": "Organization", address: { addressLocality: "Istanbul" } }); });
  it("gives the site its name", async () => { vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.example.org"); const { schema } = await withSettings(); expect(schema.website()).toMatchObject({ "@type": "WebSite", name: "BLINK", alternateName: ["BLINK Istanbul", "example.org"], url: "https://www.example.org/" }); });
});

describe("the sitemap", () => {
  it("lists every page in both languages, with its pictures and its film", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.example.org"); const { sitemap } = await withSettings(), list = await sitemap(), find = (u: string) => list.find((x) => x.url === `https://www.example.org${u}`)!;
    expect(list).toHaveLength(2 * (9 + projects.length + services.length + landings.length + lab.length)); expect(new Set(list.map((x) => x.url)).size).toBe(list.length);
    expect(list.some((x) => /privacy|gizlilik|insights\/|yazilar\//.test(x.url))).toBe(false); // no lawyer yet, facts not checked yet
    for (const x of list) { expect(x).not.toHaveProperty("priority"); expect(x).not.toHaveProperty("changeFrequency"); expect(x.lastModified).toBeUndefined(); expect(Object.keys(x.alternates!.languages!)).toEqual(["en", "tr", "x-default"]); }
    const [en, tr] = [find("/work/deichmann"), find("/tr/isler/deichmann")]; expect(en.videos).toHaveLength(1); expect(en.videos![0].title).toBe("Deichmann: Commercial"); expect(tr.videos![0].title).toBe("Deichmann: Reklam Filmi"); expect(en.videos![0].content_loc).toBe(tr.videos![0].content_loc);
    expect(en.images!.length).toBeGreaterThan(0); expect(find("").videos![0].title).toBe("BLINK Showreel"); expect(find("/contact").images).toEqual([]);
    // A case study always has a film. Two experiments are pictures only, and say so by not naming one.
    for (const x of list.filter((x) => /\/(work|isler)\/./.test(x.url))) expect(x.videos, x.url).toHaveLength(1);
    expect(list.filter((x) => /org\/ai-lab\/./.test(x.url) && x.videos).length).toBe(lab.filter((x) => media.find((m) => m.id === (x.film ?? x.hero.asset))?.video).length);
    for (const x of list) for (const v of x.videos ?? []) { expect(v.title.length).toBeLessThanOrEqual(100); expect(v.duration).toBeGreaterThan(0); for (const u of [v.thumbnail_loc, v.content_loc!, ...x.images!]) expect(u).toMatch(/^https:\/\/www\.example\.org\/media\//); }
  });
  it("stays valid XML, whatever somebody writes", async () => {
    const { sitemap } = await withSettings(), list = await sitemap();
    for (const x of list) for (const s of [x.url, ...(x.images ?? []), ...(x.videos ?? []).flatMap((v) => [v.title, v.description, v.thumbnail_loc, v.content_loc!])]) expect(s).not.toMatch(/&(?!amp;|lt;|gt;)|[<>]/);
  });
});
