import AxeBuilder from "@axe-core/playwright";
import { expect, overflow, scrollThrough, test } from "./kit";

const FIXED = ["/", "/work", "/capabilities", "/ai-lab", "/for-agencies", "/studio", "/insights", "/start-a-project", "/contact", "/privacy", "/cookies", "/terms"];
const DEEP = ["/work/the-art-of-desire", "/work/otto", "/work/sahibinden", "/capabilities/ai-filmmaking", "/expertise/ai-creative-agency", "/ai-lab/gravity-disappeared", "/insights/scale-agency-production-with-ai"];
const TR = ["/tr", "/tr/isler", "/tr/hizmetler", "/tr/ai-lab", "/tr/ajanslar-icin", "/tr/studyo", "/tr/yazilar", "/tr/proje-baslat", "/tr/iletisim", "/tr/gizlilik", "/tr/cerezler", "/tr/kosullar"];

test("every address in the sitemap answers with a complete page", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text(), urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(urls.length).toBeGreaterThan(80); expect(new Set(urls).size).toBe(urls.length);
  // Every page says when it last changed. Every case study and experiment names its pictures, and every case study its film with a date.
  const entries = xml.split("<url>").slice(1); expect(entries.filter((x) => !/<lastmod>20\d\d-\d\d-\d\dT/.test(x)).map((x) => x.match(/<loc>([^<]+)/)![1])).toEqual([]);
  for (const x of entries.filter((x) => /<loc>[^<]+\/(work|isler|ai-lab)\/[^<]+</.test(x))) { expect(x, x.slice(0, 120)).toMatch(/<image:loc>/); if (!/<loc>[^<]+\/ai-lab\//.test(x)) expect(x, x.slice(0, 120)).toMatch(/<video:title>[^]*<video:publication_date>20/); }
  const titles = new Map<string, string>(), bad: string[] = [];
  await Promise.all(Array.from({ length: 8 }, async (_, w) => { for (let i = w; i < urls.length; i += 8) {
    const u = urls[i], r = await request.get(u), h = await r.text(), one = (re: RegExp) => h.match(re)?.[1] ?? "";
    const title = one(/<title>([^<]*)/), desc = one(/<meta name="description" content="([^"]*)/), canonical = one(/<link rel="canonical" href="([^"]*)/), tr = u === "/tr" || u.startsWith("/tr/");
    if (r.status() !== 200) bad.push(`${u} ${r.status()}`); if (!title || title.replace(/&amp;/g, "&").length > 60 || desc.length < 80) bad.push(`${u} title/description`); if (new URL(canonical).pathname.replace(/\/$/, "") !== u.replace(/\/$/, "")) bad.push(`${u} canonical ${canonical}`);
    if ((h.match(/<h1/g) ?? []).length !== 1) bad.push(`${u} h1 × ${(h.match(/<h1/g) ?? []).length}`); if (!h.includes(`<html lang="${tr ? "tr" : "en"}"`)) bad.push(`${u} lang`); if ((h.match(/hrefLang="/gi) ?? []).length < 3) bad.push(`${u} hreflang`);
    if (titles.has(title)) bad.push(`${u} same title as ${titles.get(title)}`); titles.set(title, u);
    for (const s of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) { try { if (!JSON.parse(s[1])["@type"]) bad.push(`${u} schema`); } catch { bad.push(`${u} schema JSON`); } }
  } }));
  expect(bad).toEqual([]);
});

test("internal links lead somewhere", async ({ request }) => {
  const seen = new Set<string>(), bad: string[] = [];
  for (const p of [...FIXED, ...DEEP, ...TR]) for (const m of (await (await request.get(p)).text()).matchAll(/<a[^>]+href="(\/[^"#?]*)/g)) seen.add(m[1]);
  await Promise.all([...seen].map(async (u) => { const r = await request.get(u); if (r.status() >= 400) bad.push(`${u} ${r.status()}`); }));
  expect(seen.size).toBeGreaterThan(60); expect(bad).toEqual([]);
});

test("the language link of a translated page leads to its counterpart, also without scripts", async ({ request }) => {
  const bad: string[] = [];
  for (const p of [...DEEP, "/tr/hizmetler/yapay-zeka-ile-film", "/tr/ai-lab/yercekimi-kaybolsa"]) {
    const h = await (await request.get(p)).text(), other = p.startsWith("/tr/") ? "en" : "tr", link = h.match(new RegExp(`<a href="([^"]+)" hrefLang="${other}"`))?.[1] ?? "", want = new URL(h.match(new RegExp(`<link rel="alternate" hrefLang="${other}" href="([^"]+)"`, "i"))![1]).pathname;
    if (link !== want) bad.push(`${p} → ${link}, not ${want}`); const s = (await request.get(link, { maxRedirects: 0 })).status(); if (s !== 200) bad.push(`${p} → ${link} → ${s}`);
  }
  expect(bad).toEqual([]); expect((await request.get("/tr/hizmetler/ai-filmmaking", { maxRedirects: 0 })).status()).toBe(307); expect((await request.get("/tr/hizmetler/yok-boyle-bir-hizmet")).status()).toBe(404);
});

// The scans below use reduced motion. This one covers the moving layouts, where buttons can end up smaller.
test("touch targets are large enough with motion on, phone", async ({ browser }) => {
  test.setTimeout(90_000);
  const c = await browser.newContext({ viewport: { width: 390, height: 844 } }), out: string[] = [], list = [...FIXED, "/tr", DEEP[0]];
  await Promise.all([0, 1, 2].map(async (w) => { for (let i = w; i < list.length; i += 3) {
    const p = await c.newPage(); await p.goto(list[i]); await scrollThrough(p); await p.waitForTimeout(400);
    const r = await new AxeBuilder({ page: p }).withRules(["target-size"]).analyze();
    r.violations.forEach((v) => v.nodes.forEach((n) => out.push(`${list[i]}: ${n.target} ${n.any[0]?.message ?? ""}`))); await p.close();
  } })); await c.close(); expect(out).toEqual([]);
});

for (const [name, list] of Object.entries({ "main pages": FIXED, "inner pages": DEEP, "Turkish pages": TR })) for (const mobile of [false, true])
  test(`accessibility: ${name}, ${mobile ? "phone" : "desktop"}`, async ({ browser }) => {
    test.setTimeout(120_000);
    const c = await browser.newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }, reducedMotion: "reduce" }), out: string[] = [];
    await Promise.all([0, 1, 2].map(async (w) => { for (let i = w; i < list.length; i += 3) {
      const p = await c.newPage(); await p.goto(list[i]); await scrollThrough(p); await p.waitForTimeout(500);
      const r = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      r.violations.forEach((v) => out.push(`${list[i]}: ${v.id} × ${v.nodes.length} ${v.nodes.slice(0, 2).map((n) => `${n.target} ${n.any[0]?.message ?? ""}`).join(" || ").slice(0, 400)}`)); await p.close();
    } })); await c.close(); expect(out).toEqual([]);
  });

for (const w of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560])
  test(`no sideways scrolling at ${w}px`, async ({ browser }) => {
    // Every page once: 10 seconds alone, ten times that on a computer that has other work. The limit only ends a test that hangs.
    test.setTimeout(240_000);
    const c = await browser.newContext({ viewport: { width: w, height: w < 768 ? 740 : w === 768 ? 1024 : 900 }, isMobile: w < 768, hasTouch: w < 1024 }), bad: string[] = [], list = [...FIXED, ...DEEP, ...TR];
    await Promise.all([0, 1, 2, 3].map(async (k) => { const p = await c.newPage(); for (let i = k; i < list.length; i += 4) { await p.goto(list[i]); await p.waitForTimeout(150); const o = await overflow(p); if (o) bad.push(`${list[i]} ${o}`); } }));
    await c.close(); expect(bad).toEqual([]);
  });
