import { addressLines, telHref } from "../../src/lib/contact";
import { db, expect, scrollThrough, test } from "./kit";

test.describe("language", () => {
  test("the switch keeps the page, also on case studies", async ({ page }) => {
    for (const [from, to] of [["/capabilities", "/tr/hizmetler"], ["/work/the-art-of-desire", "/tr/isler/the-art-of-desire"], ["/capabilities/ai-filmmaking", null], ["/ai-lab/gravity-disappeared", null], ["/insights/scale-agency-production-with-ai", null]] as const) {
      await page.goto(from); const target = to ?? new URL((await page.locator('link[rel="alternate"][hreflang="tr"]').getAttribute("href"))!).pathname;
      await page.locator("header").getByRole("link", { name: /TR|Türkçe/ }).first().click(); await expect(page).toHaveURL(new RegExp(`${target}$`)); await expect(page.locator("html")).toHaveAttribute("lang", "tr");
      await page.locator("header").getByRole("link", { name: /EN|English/ }).first().click(); await expect(page).toHaveURL(new RegExp(`${from}$`));
    }
  });
  test("nobody is redirected because of their browser or country", async ({ request }) => { const r = await request.get("/", { headers: { "accept-language": "tr-TR,tr;q=0.9", "x-vercel-ip-country": "TR" }, maxRedirects: 0 }); expect(r.status()).toBe(200); expect(await r.text()).toContain('<html lang="en"'); });
});

test.describe("showreel", () => {
  test("plays muted, pauses, and opens in a player that works with the keyboard", async ({ page }) => {
    await page.goto("/"); const film = page.locator("main video").first();
    await expect.poll(() => film.evaluate((v: HTMLVideoElement) => !v.paused && v.muted && v.playsInline && v.loop && v.currentTime > 0)).toBe(true);
    await page.getByRole("button", { name: "Pause film" }).click(); await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    const open = page.getByRole("button", { name: "Play Showreel" }); await open.focus(); await page.keyboard.press("Enter");
    const dlg = page.getByRole("dialog", { name: "Showreel" }), v = dlg.locator("video"); await expect(dlg).toBeVisible(); await expect.poll(() => v.evaluate((x: HTMLVideoElement) => x.currentTime > 0.2 && !x.muted)).toBe(true);
    await page.keyboard.press("k"); await expect.poll(() => v.evaluate((x: HTMLVideoElement) => x.paused)).toBe(true); await page.keyboard.press("m"); expect(await v.evaluate((x: HTMLVideoElement) => x.muted)).toBe(true);
    const t = await v.evaluate((x: HTMLVideoElement) => x.currentTime); await page.keyboard.press("ArrowRight"); await expect.poll(() => v.evaluate((x: HTMLVideoElement) => x.currentTime)).toBeGreaterThan(t + 3);
    await page.keyboard.press("Escape"); await expect(dlg).toBeHidden(); await expect(open).toBeFocused();
    expect(await page.evaluate(() => (window as unknown as { __blinkEvents: { name: string }[] }).__blinkEvents.map((e) => e.name))).toContain("showreel_played");
  });
  test("shows the picture when the film can't be loaded", async ({ page }) => { await page.route(/\.mp4(\?|$)/, (r) => r.abort()); await page.goto("/"); await expect(page.getByRole("heading", { level: 1 })).toBeVisible(); await expect.poll(() => page.locator("main img").first().evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true); await page.getByRole("button", { name: "Play Showreel" }).click(); await expect(page.getByRole("dialog").getByRole("button", { name: "Try again" })).toBeVisible(); });
  test("offers a play button when the browser blocks autoplay", async ({ page }) => {
    await page.addInitScript(() => { const play = HTMLMediaElement.prototype.play; let user = false; addEventListener("pointerdown", () => { user = true; }, true); HTMLMediaElement.prototype.play = function () { return user ? play.call(this) : Promise.reject(new DOMException("blocked", "NotAllowedError")); }; });
    await page.goto("/"); const b = page.getByRole("button", { name: "Play film" }); await expect(b).toBeVisible(); await b.click(); await expect.poll(() => page.locator("main video").first().evaluate((v: HTMLVideoElement) => !v.paused)).toBe(true);
  });
  test("only films on screen are playing", async ({ page }) => { await page.goto("/work"); await scrollThrough(page); await page.waitForTimeout(400); const s = await page.locator("video").evaluateAll((l) => (l as HTMLVideoElement[]).filter((v) => { const r = v.getBoundingClientRect(); return !v.paused && (r.bottom < -200 || r.top > innerHeight + 200); }).length); expect(s).toBe(0); });
});

test.describe("motion", () => {
  test("reduced motion: no intro, no pinned scenes, everything readable", async ({ browser }) => {
    const c = await browser.newContext({ reducedMotion: "reduce" }), p = await c.newPage(); await p.goto("/");
    await expect(p.locator(".intro")).toBeHidden(); expect(await p.locator("main video").first().evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    for (const s of ["Discover", "Strategy", "Concept", "Art Direction", "Production", "Post Production", "Delivery"]) await expect(p.getByRole("heading", { name: s, exact: true })).toHaveCount(1);
    const hidden = await p.evaluate(() => [...document.querySelectorAll("main h2, main p, main li")].filter((e) => { const s = getComputedStyle(e); return e.textContent!.trim() && (s.opacity === "0" || s.visibility === "hidden"); }).length); expect(hidden).toBe(0); await c.close();
  });
  test("the visitor can pause all motion", async ({ page }) => { await page.goto("/"); await page.getByRole("button", { name: "Pause motion" }).click(); await expect(page.locator("html")).toHaveClass(/calm/); await expect.poll(() => page.locator("video").evaluateAll((l) => (l as HTMLVideoElement[]).every((v) => v.paused))).toBe(true); await page.reload(); await expect(page.locator("html")).toHaveClass(/calm/); });
  test("works without JavaScript", async ({ browser }) => { const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); for (const u of ["/", "/ai-lab", "/capabilities"]) { await p.goto(u); await expect(p.getByRole("heading", { level: 1 })).toBeVisible(); expect(await p.locator("main a:visible").count()).toBeGreaterThan(4); } await c.close(); });
});

test.describe("navigation", () => {
  test("skip link and visible focus", async ({ page }) => { await page.goto("/work"); await page.keyboard.press("Tab"); const skip = page.getByRole("link", { name: "Skip to content" }); await expect(skip).toBeFocused(); await page.keyboard.press("Enter"); await expect(page).toHaveURL(/#main$/); await page.keyboard.press("Tab"); const o = await page.evaluate(() => { const s = getComputedStyle(document.activeElement!); return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2; }); expect(o).toBe(true); });
  test("mobile menu keeps the focus inside and closes with Escape", async ({ browser }) => {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage(); await p.goto("/"); await p.waitForTimeout(1500);
    const b = p.getByRole("button", { name: "Menu" }); await b.click(); const menu = p.getByRole("link", { name: "AI Lab", exact: true }).first(); await expect(menu).toBeVisible();
    for (let i = 0; i < 24; i++) { await p.keyboard.press("Tab"); expect(await p.evaluate(() => Boolean(document.activeElement?.closest("header, [role=dialog], dialog")) || document.activeElement === document.body)).toBe(true); }
    await p.keyboard.press("Escape"); await expect(p.getByRole("button", { name: "Menu" })).toBeFocused(); await p.getByRole("button", { name: "Menu" }).click(); await menu.click(); await expect(p).toHaveURL(/\/ai-lab$/); await c.close();
  });
  test("work filters change the list, the count and the address", async ({ page }) => { await page.goto("/work"); await page.getByRole("button", { name: /^Photography/ }).click(); await expect(page).toHaveURL(/type=photography/); await expect.poll(() => page.locator("main article:visible").count()).toBeLessThan(8); await page.reload(); await expect(page.getByRole("button", { name: /^Photography/ })).toHaveAttribute("aria-pressed", "true"); });
  test("brand films and concepts can be told apart", async ({ page }) => {
    await page.goto("/work?type=brands"); const seen = () => page.locator("main article:visible h2, main li:visible h2").count(); await expect(page.getByRole("button", { name: /^Brand Films/ })).toHaveAttribute("aria-pressed", "true"); await expect.poll(seen).toBe(12); await expect(page.locator("main").getByText("Independent Concept", { exact: false }).filter({ visible: true })).toHaveCount(1); // the filter button itself
    await page.getByRole("button", { name: /^Independent Concepts/ }).click(); await expect.poll(seen).toBe(12); await page.goto("/tr/isler/hepsiburada"); await expect(page.locator("main")).not.toContainText("Bağımsız Konsept");
  });
  test("the home page opens with real films and shows the chosen work, brands first", async ({ page }) => {
    await page.goto("/"); await expect(page.locator("main img").first()).toHaveAttribute("src", /showreel-loop/); await expect(page.locator("main img").first()).toHaveAttribute("alt", /garage/);
    expect(await page.locator("section[aria-labelledby=work] article h3").allTextContents()).toEqual(["Deichmann", "Folkart", "Tat Mayonez", "Netflix", "Future Skin", "After Earth", "Wake the World", "Beyond Gravity", "The Art of Desire", "Bigger Than Hunger", "Dark Matter"]);
    await expect(page.locator("section[aria-labelledby=brands]")).toHaveCount(0);
  });
  test("work that was taken down is gone: no page, no mention, no file", async ({ request }) => {
    for (const s of ["skoda", "samsung-galaxy", "turkiye-sigorta", "mediamarkt"]) for (const p of [`/work/${s}`, `/tr/isler/${s}`]) expect((await request.get(p)).status(), p).toBe(404);
    for (const p of ["/media/skoda-hero.jpg", "/media/samsung-film.mp4", "/media/turkiyesigorta-hero.jpg", "/media/mediamarkt-film.mp4"]) expect((await request.get(p)).status(), p).toBe(404);
    for (const p of ["/", "/tr", "/work", "/tr/isler", "/capabilities/film-production", "/tr/isler/folkart", "/sitemap.xml"]) expect(await (await request.get(p)).text(), p).not.toMatch(/škoda|skoda|samsung|mediamarkt|turkiye-?sigorta|türkiye sigorta/i);
  });
  test("the brand index opens a film under the name and leads to its page", async ({ page }) => {
    await page.goto("/work"); const s = page.locator("section[aria-labelledby=brands]"), a = s.getByRole("link", { name: /^Folkart/ }); await expect(s.getByRole("link")).toHaveCount(12); expect(await s.locator("img").count()).toBe(0);
    await a.scrollIntoViewIfNeeded(); await a.hover(); await expect(s.getByText("Worth every breath you take.")).toBeVisible(); await expect.poll(() => s.locator("video").first().evaluate((v: HTMLVideoElement) => !v.paused)).toBe(true);
    await page.mouse.move(5, 5); await a.focus(); await expect(s.getByText("Worth every breath you take.")).toBeVisible(); await page.keyboard.press("Enter"); await expect(page).toHaveURL(/\/work\/folkart$/);
  });
  test("leaving the home page while it still scrolls never touches a section that is gone", async ({ page }) => {
    await page.goto("/"); const a = page.locator("section[aria-labelledby=work]").getByRole("link", { name: /Folkart/ }); await a.scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
    // The browser may deliver a scroll event after React has removed the page and before its clean-up ran. Here it always does.
    await page.evaluate(() => { new MutationObserver(() => document.dispatchEvent(new Event("scroll"))).observe(document.body, { childList: true, subtree: true }); });
    await a.focus(); await page.keyboard.press("Enter"); await expect(page).toHaveURL(/\/work\/folkart$/); await expect(page.getByRole("heading", { level: 1 })).toBeVisible(); await page.waitForTimeout(400);
  });
  test("a client film plays with sound, captions and keyboard control", async ({ page }) => {
    await page.goto("/work/folkart"); const b = page.getByRole("button", { name: /^Watch the film 1:32: Folkart/ }); await expect(b).toHaveCount(2); await b.first().click(); const d = page.getByRole("dialog"); await expect(d).toBeVisible();
    await expect.poll(() => d.locator("video").evaluate((v: HTMLVideoElement) => v.currentTime > 0.3 && !v.paused), { timeout: 15_000 }).toBe(true); expect(await d.locator("video").evaluate((v: HTMLVideoElement) => v.videoWidth)).toBeGreaterThan(600);
    const track = d.locator("track"); await expect(track).toHaveAttribute("srclang", "tr"); expect((await page.request.get((await track.getAttribute("src"))!)).headers()["content-type"]).toContain("text/vtt");
    await d.getByRole("button", { name: /captions/i }).click(); await expect.poll(() => d.locator("video").evaluate((v: HTMLVideoElement) => v.textTracks[0].cues?.length ?? 0)).toBe(10); await d.locator("video").evaluate((v: HTMLVideoElement) => { v.currentTime = 22.4; }); await expect(d.getByText("Güzel İzmir bize ilham verdi.")).toBeVisible();
    await d.getByRole("button", { name: /captions/i }).click(); await expect(d.locator("[data-caption]")).toHaveCount(0); await page.keyboard.press("Escape"); await expect(d).toBeHidden(); await expect(b.first()).toBeFocused();
  });
  test("the shoe question in the Lab is answered with the Deichmann film", async ({ page }) => {
    await page.goto("/tr/ai-lab/ayakkabilar-zamani-durdursa"); await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Ya ayakkabılar zamanı durdursaydı\?/); await expect(page.getByText("Her adımınız olay olurdu.")).toBeVisible();
    await page.getByRole("button", { name: /^Filmi izleyin 0:4\d: Deichmann/ }).click(); const d = page.getByRole("dialog"); await expect(d).toBeVisible(); await expect.poll(() => d.locator("video").evaluate((v: HTMLVideoElement) => v.currentSrc)).toContain("deichmann-film"); await page.keyboard.press("Escape"); await expect(d).toBeHidden();
  });
  test("a Lab page shows how the answer was made: brief, script, storyboard, wardrobe, film", async ({ page }) => {
    await page.goto("/tr/ai-lab/stil-dunyadan-uzun-yasasa"); const m = page.getByRole("region", { name: "Nasıl hazırladık." }); await expect(m).toBeVisible();
    await expect(m.getByRole("heading", { level: 3 })).toHaveText(["Brief", "Senaryo", "Karakalem storyboard", "Kostüm ve ışık", "Final film"]);
    expect(await m.getByRole("listitem").count()).toBe(14); // six script beats, six drawings, two looks
    await m.scrollIntoViewIfNeeded(); for (const i of await m.getByRole("img").all()) { await i.scrollIntoViewIfNeeded(); await expect.poll(() => i.evaluate((e: HTMLImageElement) => (e.tagName === "IMG" ? e.naturalWidth : 1))).toBeGreaterThan(0); }
    await m.getByRole("button", { name: /^Filmi izleyin 0:15: Yeşil Işık/ }).click(); const d = page.getByRole("dialog"); await expect(d).toBeVisible(); await expect.poll(() => d.locator("video").evaluate((v: HTMLVideoElement) => v.currentSrc)).toContain("lab-green-film"); await page.keyboard.press("Escape"); await expect(d).toBeHidden();
  });
  for (const [slug, name, file] of [["kahve-dunyayi-uyandirsa", "Sabah Trafiği", "lab-coffee"], ["marsta-moda", "Sonbahar", "lab-mars"]]) test(`${file}: a silent loop behind the question, a film with sound behind the button, script and storyboard below`, async ({ page }) => {
    await page.goto(`/tr/ai-lab/${slug}`); const loop = page.locator("article > header video"); await expect.poll(() => loop.evaluate((v: HTMLVideoElement) => v.currentSrc.includes("/media/") && v.currentTime > 0 && v.muted), { timeout: 15_000 }).toBe(true); expect(await loop.evaluate((v: HTMLVideoElement) => v.currentSrc)).toContain(`/${file}.mp4`);
    const m = page.getByRole("region", { name: "Nasıl hazırladık." }); await expect(m.getByRole("heading", { level: 3 })).toHaveText(["Brief", "Senaryo", "Karakalem storyboard", "Final film"]); expect(await m.getByRole("listitem").count()).toBe(6);
    await page.locator("article > header").getByRole("button", { name: new RegExp(`^Filmi izleyin 0:08: ${name}`) }).click(); const d = page.getByRole("dialog"); await expect(d).toBeVisible(); const v = d.locator("video");
    await expect.poll(() => v.evaluate((e: HTMLVideoElement & { webkitAudioDecodedByteCount?: number }) => e.currentSrc.includes("-film") && !e.muted && (e.webkitAudioDecodedByteCount ?? 0) > 0), { timeout: 15_000 }).toBe(true); expect(await v.evaluate((e: HTMLVideoElement) => e.duration)).toBeCloseTo(8, 0);
    await page.keyboard.press("Escape"); await expect(d).toBeHidden();
  });
  for (const [slug, name, file, lines] of [
    ["wake-the-world", "Wake the World", "coffee-hero", ["Günaydın gece vardiyası.", "Günaydın son ünite.", "Günaydın ilk otobüs."]],
    ["future-skin", "Future Skin", "skin-hero", ["Bir ufuk. Kumul mu, omuz mu?", "Tek damla düşüyor ve kalıyor.", "Damlanın içinden, daha çok ayrıntı."]],
  ] as const) test(`${name}: the film runs silently behind the title, and the page says it was made with AI`, async ({ page }) => {
    await page.goto(`/tr/isler/${slug}`); const loop = page.locator("article > header video"); await expect.poll(() => loop.evaluate((v: HTMLVideoElement) => v.currentSrc.includes("/media/") && v.currentTime > 0 && v.muted && v.loop), { timeout: 15_000 }).toBe(true); expect(await loop.evaluate((v: HTMLVideoElement) => v.currentSrc)).toContain(`/${file}.mp4`);
    expect(await loop.evaluate((v: HTMLVideoElement) => [v.videoWidth, v.videoHeight])).toEqual([1920, 1080]); const main = page.locator("main"); await expect(main).toContainText("Yapay zekâyla üretilmiş fotoğraf ve film"); await expect(main).not.toContainText("CGI");
    for (const line of lines) await expect(main).toContainText(line);
    const boards = page.getByRole("img", { name: new RegExp(`^${name} için storyboard karesi`) }); await expect(boards).toHaveCount(3); for (const b of await boards.all()) { await b.scrollIntoViewIfNeeded(); await expect.poll(() => b.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0); }
  });
  test("the making section stays inside the experiment pages, and off the one film that was a real commission", async ({ page }) => {
    await page.goto("/ai-lab/gravity-disappeared"); const m = page.getByRole("region", { name: "How we made it." }); await expect(m.getByRole("heading", { level: 3 })).toHaveText(["Brief", "Sketches", "Final film"]); expect(await m.getByRole("listitem").count()).toBe(3);
    for (const u of ["/ai-lab", "/ai-lab/sneakers-stopped-time"]) { await page.goto(u); await expect(page.getByRole("heading", { level: 1 })).toBeVisible(); await expect(page.getByRole("region", { name: "How we made it." })).toHaveCount(0); }
  });
  for (const [w, h] of [[360, 740], [844, 390], [1440, 900]]) test(`captions stay on screen and clear of the controls at ${w} × ${h}`, async ({ browser }) => {
    const c = await browser.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); await p.goto("/tr/isler/sahibinden"); await p.getByRole("button", { name: /^Filmi izleyin/ }).first().click(); const d = p.getByRole("dialog");
    await expect.poll(() => d.locator("video").evaluate((v: HTMLVideoElement) => v.currentTime > 0.2), { timeout: 15_000 }).toBe(true); await d.getByRole("button", { name: /altyazı/i }).click(); await d.locator("video").evaluate((v: HTMLVideoElement) => { v.pause(); v.currentTime = 39; }); await expect(d.getByText(/On binlerce kurumsal mağaza/)).toBeVisible();
    const cap = (await d.locator("[data-caption] span").boundingBox())!, bar = (await d.getByRole("slider").first().boundingBox())!; expect(cap.x).toBeGreaterThanOrEqual(0); expect(cap.x + cap.width).toBeLessThanOrEqual(w); expect(cap.y + cap.height).toBeLessThanOrEqual(bar.y + 2); await c.close();
  });
  test("the logo at the end of a page is whole and still, at every window shape", async ({ page }) => {
    await page.goto("/tr/ai-lab/marsta-moda"); const logo = page.locator("footer").getByRole("img", { name: "BLINK" }); await expect(logo.locator("path")).toHaveCount(6); await expect(logo.locator("image, clipPath")).toHaveCount(0); for (const l of await page.locator('svg[role="img"][aria-label="BLINK"]').all()) await expect(l, "nothing shaved off its edges").toHaveCSS("overflow", "visible");
    const end = () => page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })), look = () => logo.evaluate((e) => [e, ...e.querySelectorAll("path")].map((x) => { const b = x.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })), still = async () => (await look()).map((b) => b.map(Math.round));
    for (const [w, h] of [[390, 844], [844, 390], [1440, 700], [2560, 1200], [1440, 900]]) {
      await page.setViewportSize({ width: w, height: h }); await expect.poll(async () => { await end(); const [[left, top, right, bottom]] = await look(); return left >= 0 && top >= 0 && right <= w && bottom <= h && right - left > w * 0.6; }, { message: `${w} × ${h}` }).toBe(true);
      const [box, ...parts] = await look(), tall = box[3] - box[1]; [1013, 1000, 800, 812, 1000, 150].forEach((units, i) => expect(Math.abs(parts[i][3] - parts[i][1] - (tall * units) / 1013), `letter ${i} at ${w} × ${h}`).toBeLessThanOrEqual(1));
    }
    const first = await still(); for (let i = 0; i < 8; i++) { await page.waitForTimeout(400); expect(await still()).toEqual(first); }
  });
  test("unknown addresses get the 404 page with status 404", async ({ page }) => { for (const u of ["/nope", "/tr/yok", "/work/unknown-project"]) { const r = await page.goto(u); expect(r!.status()).toBe(404); await expect(page.getByRole("heading", { level: 1 })).toBeVisible(); await expect(page.getByRole("link", { name: /Back to the start|Başa dön/ })).toBeVisible(); } });
});

test("address, phone and email: the same on the contact and studio pages, in the footer, in the legal texts and for search engines", async ({ page }) => {
  // The panel test changes these settings for a moment, so every round compares with what is stored right now.
  test.setTimeout(90_000); await expect(async () => {
    const [{ value: c }] = await db<{ value: Parameters<typeof addressLines>[0] }>("select value from settings where key = 'contact'");
    for (const [url, l] of [["/contact", "en"], ["/tr/iletisim", "tr"], ["/studio", "en"], ["/tr/studyo", "tr"]] as const) {
      await page.goto(url); const quick = { timeout: 1500 };
      for (const part of [page.locator("main"), page.locator("footer")]) {
        for (const x of addressLines(c, l)) await expect(part.getByText(x, { exact: true }).first()).toBeVisible(quick);
        await expect(part.locator(`a[href="${telHref(c.phone)}"]`).first()).toHaveText(c.phone, quick); await expect(part.locator(`a[href="mailto:${c.email}"]`).first()).toBeVisible(quick);
      }
      const org = await page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].map((e) => JSON.parse(e.textContent!)).find((x) => [x["@type"]].flat().includes("Organization")));
      expect(org).toMatchObject({ "@type": ["Organization", "LocalBusiness"], email: c.email, telephone: c.phone, address: { "@type": "PostalAddress", streetAddress: c.street, addressLocality: c.district, addressCountry: "TR" } });
    }
    for (const url of ["/privacy", "/tr/gizlilik", "/cookies", "/tr/cerezler", "/terms", "/tr/kosullar"]) { await page.goto(url); await expect(page.locator(`main a[href="mailto:${c.email}"]`).first()).toBeVisible({ timeout: 1500 }); expect(await page.locator("main").innerText()).not.toMatch(/\{(email|address)\}/); }
  }).toPass({ timeout: 80_000 });
});
test("search engines get the name of the site, the studio on the map, and every film with its date", async ({ request, baseURL }) => {
  type Data = Record<string, unknown> & { "@type": string | string[] };
  const read = async (u: string) => { const html = await (await request.get(u)).text(), all = [...html.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)].map((m) => JSON.parse(m[1]) as Data); expect(JSON.stringify(all), u).not.toMatch(/undefined|NaN|null/); return { html, of: (t: string) => all.filter((x) => [x["@type"]].flat().includes(t)) }; };
  for (const u of ["/", "/tr"]) { const x = await read(u); expect(x.of("WebSite")).toMatchObject([{ name: "BLINK", url: `${baseURL}/` }]); expect(x.of("VideoObject")).toMatchObject([{ name: "BLINK Showreel", uploadDate: expect.stringMatching(/^20\d\d-/) }]); }
  for (const u of ["/contact", "/tr/iletisim"]) { const x = await read(u); expect(x.of("ContactPage")).toHaveLength(1); expect(x.html).toContain('href="https://www.google.com/maps/search/?api=1&amp;query=Maslak'); expect(x.html.replace(/<script[^]*?<\/script>/g, "")).not.toMatch(/Opening hours|Çalışma saatleri/); }
  for (const [u, n] of [["/work/deichmann", 1], ["/tr/isler/deichmann", 1], ["/ai-lab/gravity-disappeared", 1], ["/ai-lab/perfume-built-a-city", 0]] as const) { const v = (await read(u)).of("VideoObject"); expect(v, u).toHaveLength(n); for (const x of v) expect(x).toMatchObject({ uploadDate: expect.stringMatching(/^20\d\d-\d\d-\d\dT/), duration: expect.stringMatching(/^PT\d+S$/), contentUrl: expect.stringMatching(/^http.*\.mp4/) }); }
});
test("“Let’s Meet” writes to the studio with a ready subject, no form: in the header and in the phone menu", async ({ browser }) => {
  for (const [url, label, subject] of [["/", "Let’s Meet", "Strangely, we’ve never met"], ["/tr", "Tanışalım", "İşin tuhafı, hâlâ tanışmıyoruz"]] as const) for (const phone of [false, true]) {
    const c = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 } }), p = await c.newPage();
    // The link does everything except its last step, so no mail app opens on this computer. `__dead` tells whether the site itself had stopped it before.
    await p.addInitScript(() => addEventListener("click", (e) => { if ((e.target as Element).closest('a[href^="mailto:"]')) { (window as unknown as { __dead: boolean }).__dead = e.defaultPrevented; e.preventDefault(); } }));
    await p.goto(url); if (phone) await p.locator("header").getByRole("button", { name: /^Men/ }).click();
    const box = phone ? p.getByRole("dialog") : p.locator("header"), link = box.getByRole("link", { name: label });
    await expect(link).toHaveAttribute("href", `${await p.locator('footer a[href^="mailto:"]').first().getAttribute("href")}?subject=${encodeURIComponent(subject)}`); await expect(box.locator('a[href*="start-a-project"], a[href*="proje-baslat"]')).toHaveCount(0);
    await link.click(); if (phone) await expect(box).toHaveCount(0); await expect(p).toHaveURL(new RegExp(`:\\d+${url}$`));
    expect(await p.evaluate(() => (window as unknown as { __blinkEvents: { name: string; props: { id?: string } }[] }).__blinkEvents.filter((e) => e.name === "email_clicked").map((e) => e.props.id))).toEqual([phone ? "menu" : "header"]); expect(await p.evaluate(() => (window as unknown as { __dead: boolean }).__dead)).toBe(false); await c.close();
  }
});
test("phone menu: keyboard focus shows on the large entries, and a double tap never reaches the page beneath", async ({ browser }) => {
  for (const reducedMotion of ["reduce", "no-preference"] as const) {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion }), p = await c.newPage(), menu = p.getByRole("dialog"), row = menu.locator("nav li").last(), link = row.getByRole("link");
    await p.addInitScript(() => addEventListener("click", (e) => { if ((e.target as Element).closest('a[href^="mailto:"]')) e.preventDefault(); }));
    await p.goto("/tr"); await p.locator("header").getByRole("button", { name: /^Men/ }).focus(); await p.keyboard.press("Enter"); await expect(link).toBeVisible(); await p.waitForTimeout(1200);
    const plain = await row.screenshot(); for (let i = 0; i < 14 && !(await link.evaluate((a) => a === document.activeElement)); i++) await p.keyboard.press("Tab");
    await expect(link).toBeFocused(); expect((await row.screenshot()).equals(plain), "the focus ring changes the picture of the row").toBe(false);
    expect(await link.evaluate(async (a: HTMLElement) => { const r = a.getBoundingClientRect(), x = r.left + 40, y = r.top + r.height / 2; a.click(); await new Promise((d) => setTimeout(d, 250)); return !!document.elementFromPoint(x, y)?.closest("dialog"); }), "the menu still catches taps").toBe(true);
    await expect(menu).toHaveCount(0); await expect(p.locator("header").getByRole("button", { name: /^Men/ })).toBeFocused(); await c.close();
  }
});
test("search engines: closed on this machine, admin and portal always marked noindex", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  for (const u of ["/admin/login", "/client/login"]) expect(await (await request.get(u)).text()).toMatch(/<meta name="robots" content="noindex/);
  for (const u of ["/privacy", "/insights/scale-agency-production-with-ai"]) expect(await (await request.get(u)).text()).toMatch(/noindex/);
});
test("security headers are present", async ({ request }) => { const h = (await request.get("/")).headers(); for (const k of ["content-security-policy", "x-content-type-options", "referrer-policy", "permissions-policy"]) expect(h[k], k).toBeTruthy(); expect(h["x-powered-by"]).toBeUndefined(); });
test("no tracking requests without configuration", async ({ page, baseURL }) => { const out: string[] = []; page.on("request", (r) => { if (!r.url().startsWith(baseURL!) && !/^(data|blob):/.test(r.url())) out.push(r.url()); }); for (const u of ["/", "/work", "/contact"]) { await page.goto(u); await page.waitForTimeout(1500); } expect(out).toEqual([]); expect(await page.context().cookies()).toEqual([]); });
