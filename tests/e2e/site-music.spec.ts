import { expect, test, type Page } from "@playwright/test";

// The other tests let every page make sound at once. Here the browser keeps its real rule: silence until the first click.
// No trace either: the recorder looks into the page with the rights of a click, and that would start the music.
test.use({ launchOptions: { args: [] }, trace: "off" });

type Ear = { ear: { contexts: number; level: () => number } };
/** Listens at the last wire before the speakers, so these tests hear what a visitor hears. */
const listen = () => {
  const w = window as unknown as Ear, plug = AudioNode.prototype.connect as (...a: unknown[]) => AudioNode; w.ear = { contexts: 0, level: () => 0 };
  AudioNode.prototype.connect = function (this: AudioNode, ...to: unknown[]) {
    if (to[0] instanceof AudioDestinationNode) {
      const a = new AnalyserNode(this.context as AudioContext, { fftSize: 8192 }), d = new Float32Array(8192); plug.call(this, a); w.ear.contexts++;
      w.ear.level = () => { if (this.context.state !== "running") return 0; a.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length); };
    }
    return plug.apply(this, to);
  } as typeof AudioNode.prototype.connect;
};
const level = (page: Page) => page.evaluate(() => (window as unknown as Ear).ear.level());
const heard = (page: Page) => expect.poll(() => level(page), { timeout: 15_000 }).toBeGreaterThan(0.02);
const silent = async (page: Page, ms = 1500) => { await expect.poll(() => level(page), { timeout: 5_000 }).toBeLessThan(0.0005); for (const t0 = Date.now(); Date.now() - t0 < ms;) { expect(await level(page)).toBeLessThan(0.0005); await page.waitForTimeout(60); } };
const button = (page: Page, name = "Music") => page.locator("header").getByRole("button", { name, exact: true });
test.beforeEach(({ context }) => context.addInitScript(listen));

test("the music waits for the first click, then goes with the visitor from page to page and into the other language", async ({ page }) => {
  const errors: string[] = []; page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  // The same goes for every look the test takes. So nobody looks until the site has had its chance to start too early.
  await page.goto("/"); await page.waitForTimeout(1500); await page.keyboard.press("Tab"); await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as unknown as Ear).ear.contexts)).toBe(0); await expect(button(page)).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("heading", { level: 1 }).click(); await expect(button(page)).toHaveAttribute("aria-pressed", "true"); await heard(page);
  for (const [link, url] of [["AI Lab", /\/ai-lab$/], ["Studio", /\/studio$/]] as const) { await page.locator("header nav").getByRole("link", { name: link }).click(); await expect(page).toHaveURL(url); expect(await level(page)).toBeGreaterThan(0.01); }
  expect(await page.evaluate(() => (window as unknown as Ear).ear.contexts)).toBe(1); // one and the same music, never started again
  await page.locator("header").getByRole("link", { name: /Türkçe/ }).click(); await expect(page).toHaveURL(/\/tr\//); await expect(button(page, "Müzik")).toHaveAttribute("aria-pressed", "true"); await heard(page);
  expect(await page.evaluate(() => Number(sessionStorage.getItem("blink-music-at")))).toBeGreaterThan(1); expect(errors).toEqual([]);
});

test("there is no music under the showreel, not even when it is the very first click, and the showreel is silent itself", async ({ page }) => {
  await page.goto("/tr"); await expect(page.getByRole("button", { name: /^Sesi/ })).toHaveCount(0); await page.getByRole("button", { name: "Showreel’i İzleyin" }).click(); const d = page.getByRole("dialog"), v = d.locator("video"); await expect(d).toBeVisible();
  await expect.poll(() => v.evaluate((e: HTMLVideoElement) => e.currentTime), { timeout: 15_000 }).toBeGreaterThan(0.5); await silent(page, 2500);
  expect(await v.evaluate((e: HTMLVideoElement & { webkitAudioDecodedByteCount?: number }) => e.webkitAudioDecodedByteCount)).toBe(0); await expect(d.getByRole("button", { name: /^Sesi/ })).toHaveCount(0); await expect(d.getByRole("slider", { name: "Ses düzeyi" })).toHaveCount(0);
  await page.keyboard.press("Escape"); await expect(d).toBeHidden(); await expect(button(page, "Müzik")).toHaveAttribute("aria-pressed", "true"); await heard(page);
});

test("the music rests while a film with its own sound is open and comes back afterwards", async ({ page }) => {
  await page.goto("/work/deichmann"); await page.getByRole("heading", { level: 1 }).click(); await heard(page);
  await page.getByRole("button", { name: /^Watch the film 0:44: Deichmann/ }).first().click(); const d = page.getByRole("dialog"); await expect(d).toBeVisible(); await silent(page);
  await expect(d.getByRole("button", { name: "Mute" })).toBeVisible(); await page.keyboard.press("Escape"); await expect(d).toBeHidden(); await heard(page);
});

test("music that was turned off stays off, on this page, the next one and the next visit", async ({ page }) => {
  await page.goto("/"); await button(page).click(); await expect(button(page)).toHaveAttribute("aria-pressed", "true"); await heard(page);
  await button(page).click(); await expect(button(page)).toHaveAttribute("aria-pressed", "false"); await silent(page, 800);
  await page.goto("/studio"); await page.waitForTimeout(1200); await page.getByRole("heading", { level: 1 }).click(); await page.waitForTimeout(600); await expect(button(page)).toHaveAttribute("aria-pressed", "false"); expect(await page.evaluate(() => (window as unknown as Ear).ear.contexts)).toBe(0);
  await button(page).focus(); await page.keyboard.press("Enter"); await expect(button(page)).toHaveAttribute("aria-pressed", "true"); await heard(page);
});

test("on a phone the first tap starts the music, and the menu has the button too", async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await c.addInitScript(listen); const p = await c.newPage(); await p.goto("/tr");
  await p.getByRole("heading", { level: 1 }).tap(); await expect(button(p, "Müzik")).toHaveAttribute("aria-pressed", "true"); await heard(p); const b = (await button(p, "Müzik").boundingBox())!; expect(b.width).toBeGreaterThanOrEqual(44); expect(b.height).toBeGreaterThanOrEqual(44); expect(b.x + b.width).toBeLessThanOrEqual(390);
  await p.locator("header").getByRole("button", { name: "Menü" }).tap(); const m = p.getByRole("dialog").getByRole("button", { name: "Müzik", exact: true }); await expect(m).toHaveAttribute("aria-pressed", "true"); await m.tap(); await expect(m).toHaveAttribute("aria-pressed", "false"); await silent(p, 500); await c.close();
});

test("a visitor who saves data is not sent music unless they ask for it", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } })); let asked = 0; page.on("request", (r) => { if (r.url().includes("/audio/")) asked++; });
  await page.goto("/"); await page.getByRole("heading", { level: 1 }).click(); await page.waitForTimeout(800); expect(asked).toBe(0); await expect(button(page)).toHaveAttribute("aria-pressed", "false"); await button(page).click(); await heard(page); expect(asked).toBe(1);
});
