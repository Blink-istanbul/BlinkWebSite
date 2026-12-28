import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";
import { account, db, expect, state, test } from "./kit";

/** The “Client Portal” button on the public site and the panel it brings up. Accounts on Turkish pages: only halo, because signing in there makes Turkish the language of the account. */
const W = {
  en: { home: "/", name: "Client Portal", user: "Username", word: "Password", go: "Sign in", close: "Close", show: "Show password", hide: "Hide password", bad: "Username and password don’t match.", copy: "Your projects, files and documents in one place." },
  tr: { home: "/tr", name: "Müşteri Paneli", user: "Kullanıcı adı", word: "Şifre", go: "Giriş yap", close: "Kapat", show: "Şifreyi göster", hide: "Şifreyi gizle", bad: "Kullanıcı adı ve şifre eşleşmiyor.", copy: "Projeleriniz, dosyalarınız ve belgeleriniz tek bir yerde." },
} as const;
type L = keyof typeof W;
const LANGS = ["en", "tr"] as const, API = "/api/auth/session";
const button = (p: Page, l: L) => p.locator("header").getByRole("button", { name: W[l].name });
const panel = (p: Page, l: L) => p.getByRole("dialog", { name: W[l].name });
const press = async (p: Page, l: L) => { await button(p, l).click(); const d = panel(p, l); await expect(d.getByLabel(W[l].user)).toBeFocused(); return d; };
const enter = async (d: Locator, l: L, name: string, word: string) => { await d.getByLabel(W[l].user).fill(name); await d.getByLabel(W[l].word, { exact: true }).fill(word); await d.getByRole("button", { name: W[l].go }).click(); };

for (const l of LANGS) test(`the button is in the top right corner on every screen (${l})`, async ({ page }) => {
  for (const w of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width: w, height: 800 }); await page.goto(W[l].home); await expect(button(page, l)).toBeVisible();
    const g = await button(page, l).evaluate((b) => {
      const r = b.getBoundingClientRect(), seen = [...b.closest("header")!.querySelectorAll<HTMLElement>("a, button")].filter((e) => e !== b && e.checkVisibility() && e.getBoundingClientRect().width > 1).map((e) => e.getBoundingClientRect());
      return { top: r.top, right: innerWidth - r.right, width: r.width, height: r.height, behind: seen.filter((o) => o.left >= r.right - 1).length, touching: seen.filter((o) => o.left < r.right - 1 && o.right > r.left + 1 && o.top < r.bottom && o.bottom > r.top).length };
    });
    expect(g.top, `${w}`).toBeLessThan(40); expect(Math.min(g.width, g.height), `${w}`).toBeGreaterThanOrEqual(44); expect(g.touching, `${w}: over another control`).toBe(0);
    // On large screens nothing comes after it, on phones and tablets only the menu.
    expect(g.behind, `${w}`).toBe(w >= 1024 ? 0 : 1); if (w >= 1024) expect(g.right, `${w}`).toBeLessThan(w * 0.05);
  }
});

test("the panel comes up over the page: the focus stays inside, and three ways lead back", async ({ page }) => {
  await page.goto("/"); const at = page.url(); let d = await press(page, "en"); await expect(d.getByText(W.en.copy)).toBeVisible();
  for (let i = 0; i < 9; i++) { await page.keyboard.press("Tab"); expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest("dialog"))).toBe(true); }
  await page.mouse.wheel(0, 900); await page.waitForTimeout(250); expect(await page.evaluate(() => scrollY)).toBe(0);
  const shut = [() => page.keyboard.press("Escape"), () => d.getByRole("button", { name: W.en.close }).click(), () => page.mouse.click(60, 600)];
  for (const [i, f] of shut.entries()) { if (i) d = await press(page, "en"); await f(); await expect(panel(page, "en")).toHaveCount(0); await expect(button(page, "en")).toBeFocused(); }
  expect(page.url()).toBe(at); await page.mouse.wheel(0, 900); await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
});

test("the password can be shown, and is hidden again before it is sent", async ({ page }) => {
  await page.goto("/"); const d = await press(page, "en"), word = d.getByLabel(W.en.word, { exact: true }); await expect(word).toHaveAttribute("type", "password"); await expect(word).toHaveAttribute("autocomplete", "current-password"); await expect(d.getByLabel(W.en.user)).toHaveAttribute("autocomplete", "username");
  await d.getByRole("button", { name: W.en.show }).click(); await expect(word).toHaveAttribute("type", "text"); await enter(d, "en", "nobody.at.all", "not-it"); await expect(d.getByRole("alert")).toContainText(W.en.bad); await expect(word).toHaveAttribute("type", "password"); await expect(d.getByRole("button", { name: W.en.show })).toBeVisible();
});

test("a wrong password and an unknown name get the same answer, and the panel stays", async ({ page }) => {
  await page.goto("/"); const d = await press(page, "en"), seen: string[] = [], go = d.getByRole("button", { name: W.en.go }), at = (await go.boundingBox())!.y;
  for (const name of [account("maison").username, "nobody.at.all"]) {
    const [r] = await Promise.all([page.waitForResponse((x) => x.url().endsWith(API) && x.request().method() === "POST"), enter(d, "en", name, "definitely-not-it")]); expect(r.status()).toBe(401); await expect(d.getByRole("alert")).toContainText(W.en.bad); seen.push(await d.getByRole("alert").innerText());
    await expect(d.getByLabel(W.en.user)).toHaveValue(name); await expect(d.getByLabel(W.en.word, { exact: true })).toBeFocused(); expect((await go.boundingBox())!.y, "the button stays where it was").toBeCloseTo(at, 0);
  }
  expect(seen[0]).toBe(seen[1]); expect(await page.context().cookies()).toEqual([]);
});

test("a client signs in with the user name, however it is typed, or with the email address", async ({ browser }) => {
  const a = account("maison"); for (const typed of [`  ${a.username.toUpperCase()} `, a.email]) { const c = await browser.newContext(), p = await c.newPage(); await p.goto("/studio"); await enter(await press(p, "en"), "en", typed, a.password); await expect(p).toHaveURL(/\/client$/); await expect(p.getByRole("button", { name: "Sign out" })).toBeVisible(); await c.close(); }
});

test("in Turkish everything is Turkish, from the button to the panel and back to the site", async ({ page }) => {
  const a = account("halo"); await db("update profiles set locale = 'en' where email = $1", [a.email]);
  await page.goto("/tr"); const d = await press(page, "tr"); await expect(d.getByText(W.tr.copy)).toBeVisible(); await enter(d, "tr", a.username, "yanlis-sifre"); await expect(d.getByRole("alert")).toContainText(W.tr.bad); await enter(d, "tr", a.username, a.password);
  await expect(page).toHaveURL(/\/client$/); await expect(page.getByRole("button", { name: "Çıkış" })).toBeVisible(); await expect(page).toHaveTitle("BLINK Müşteri Paneli"); expect(await db("select locale from profiles where email = $1", [a.email])).toEqual([{ locale: "tr" }]);
  // Back on the site the button leads straight in, without asking again.
  await page.getByRole("link", { name: "Siteye dön" }).click(); await expect(page).toHaveURL(/\/tr$/); await button(page, "tr").click(); await expect(page).toHaveURL(/\/client$/);
  await page.getByRole("button", { name: "Çıkış" }).click(); await expect(page).toHaveURL(/\/client\/login\?lang=tr$/); await expect(page).toHaveTitle("Giriş | BLINK Müşteri Paneli"); await page.goto("/tr"); await press(page, "tr");
});

test("the studio's people see the panel too, and land in the studio", async ({ browser }) => {
  const c = await browser.newContext({ storageState: state("admin") }), p = await c.newPage(), a = account("editor"); await p.goto("/"); await enter(await press(p, "en"), "en", a.username, a.password); await expect(p).toHaveURL(/\/admin$/);
  // Their sign-in opens the studio only. For a client's panel they are asked for a client's account.
  await p.goto("/client"); await expect(p).toHaveURL(/\/client\/login$/); await c.close();
});

/** Asks for a panel by its address and signs in at the login page that comes up. */
const door = async (p: Page, area: "client" | "admin", key: string) => { const a = account(key); await p.goto(`/${area}`); await expect(p).toHaveURL(new RegExp(`/${area}/login$`)); await p.getByLabel(/^Username/).fill(a.username); await p.getByLabel("Password").fill(a.password); await p.getByRole("button", { name: "Sign in" }).click(); };

test("the studio's panel and a client's stay open in one browser, each with its own sign-in", async ({ browser }) => {
  const c = await browser.newContext(), client = await c.newPage(), studio = await c.newPage(), out = (p: Page) => p.getByRole("button", { name: "Sign out" });
  await door(client, "client", "maison"); await expect(client).toHaveURL(/\/client$/);
  // While a client was signed in, the address of the studio used to lead back to the client's panel.
  await door(studio, "admin", "admin"); await expect(studio).toHaveURL(/\/admin$/);
  for (const [p, url] of [[client, /\/client$/], [studio, /\/admin$/]] as const) { await p.reload(); await expect(p).toHaveURL(url); await expect(out(p)).toBeVisible(); }
  // The client's sign-in opens one logo only, the studio's all of them.
  for (const { id } of await db<{ id: string }>("select l.client_id id from client_logos l join clients x on x.id = l.client_id where x.slug in ('halo-motors', 'maison-desir')")) expect((await c.request.get(`/api/client/logo/${id}?as=colour`)).status()).toBe(200);
  // Whoever is signed in goes straight in, from the login page too.
  for (const [p, area] of [[client, "client"], [studio, "admin"]] as const) { await p.goto(`/${area}/login`); await expect(p).toHaveURL(new RegExp(`/${area}$`)); }
  await out(studio).click(); await expect(studio).toHaveURL(/\/admin\/login$/); await client.reload(); await expect(client).toHaveURL(/\/client$/);
  await door(studio, "admin", "admin"); await expect(studio).toHaveURL(/\/admin$/); await out(client).click(); await expect(client).toHaveURL(/\/client\/login$/); await studio.reload(); await expect(studio).toHaveURL(/\/admin$/); await c.close();
});

test("a client's account doesn't open the studio, and the login page says why", async ({ page }) => {
  await door(page, "admin", "maison"); await expect(page.getByText("This is a client account.")).toBeVisible(); await expect(page).toHaveURL(/\/admin\/login$/);
  // Nothing was opened behind the message.
  const jar = () => page.context().cookies(); expect(await jar()).toEqual([]); await door(page, "client", "maison"); await expect(page).toHaveURL(/\/client$/); const open = await jar(); expect(open).toHaveLength(1);
  // And what is open already stays open.
  await door(page, "admin", "maison"); await expect(page.getByText("This is a client account.")).toBeVisible(); expect(await jar()).toEqual(open); await page.goto("/client"); await expect(page).toHaveURL(/\/client$/);
});

test("a login page that comes up by itself speaks the language of the browser", async ({ browser }) => {
  const c = await browser.newContext({ locale: "tr-TR" }), p = await c.newPage(); for (const [area, title] of [["admin", "Stüdyo girişi"], ["client", "Müşteri paneli"]]) { await p.goto(`/${area}`); await expect(p).toHaveURL(new RegExp(`/${area}/login\\?lang=tr$`)); await expect(p.getByRole("heading", { level: 1 })).toHaveText(title); } await c.close();
});

test("on a phone: the figure in the header, the menu and the footer bring up the same panel", async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), p = await c.newPage(); await p.goto("/tr"); await press(p, "tr"); await p.keyboard.press("Escape"); await expect(panel(p, "tr")).toHaveCount(0);
  await p.getByRole("button", { name: "Menü" }).click(); const entry = p.getByRole("dialog").first().getByRole("button", { name: W.tr.name }); await entry.click(); await expect(panel(p, "tr").getByLabel(W.tr.user)).toBeFocused(); await p.keyboard.press("Escape"); await expect(panel(p, "tr")).toHaveCount(0); await expect(entry).toBeFocused(); await p.keyboard.press("Escape"); await expect(p.getByRole("dialog")).toHaveCount(0);
  await p.locator("footer").getByRole("button", { name: W.tr.name }).click(); await expect(panel(p, "tr").getByLabel(W.tr.user)).toBeFocused(); await c.close();
});

for (const reducedMotion of ["no-preference", "reduce"] as const) test(`a double tap on the cross never reaches the page beneath (motion: ${reducedMotion})`, async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion }), p = await c.newPage(); await p.goto("/"); const d = await press(p, "en"); await p.waitForTimeout(700);
  expect(await d.getByRole("button", { name: W.en.close }).evaluate(async (b: HTMLElement) => { const r = b.getBoundingClientRect(); b.click(); await new Promise((f) => setTimeout(f, 250)); return !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("dialog"); })).toBe(true); await expect(p.getByRole("dialog")).toHaveCount(0); await c.close();
});

test("without JavaScript the button leads to the login page", async ({ browser }) => {
  const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto("/tr"); await button(p, "tr").click(); await expect(p).toHaveURL(/\/client\/login\?lang=tr$/); await expect(p.getByLabel(W.tr.user)).toBeVisible(); await p.goto("/"); await button(p, "en").click(); await expect(p).toHaveURL(/\/client\/login\??$/); await c.close();
});

test("without a connection the panel says so and can be tried again", async ({ page }) => {
  await page.goto("/"); const d = await press(page, "en"); await page.route(`**${API}`, (r) => r.abort()); await enter(d, "en", "somebody", "something"); await expect(d.getByRole("alert")).toContainText("We couldn’t connect."); await page.unroute(`**${API}`); await d.getByRole("button", { name: W.en.go }).click(); await expect(d.getByRole("alert")).toContainText(W.en.bad);
});

test("the address behind the panel answers this site only, and only proper questions", async ({ request, baseURL }) => {
  const a = account("maison"), data = { username: a.username, password: a.password, locale: "en" }, origin = baseURL!;
  for (const headers of [{}, { origin: "https://evil.example" }, { origin: "null" }] as Record<string, string>[]) { const r = await request.post(API, { data, headers }); expect(r.status()).toBe(403); expect(r.headers()["set-cookie"]).toBeUndefined(); }
  expect((await request.post(API, { data: { username: 1 }, headers: { origin } })).status()).toBe(400); expect((await request.post(API, { data: "{", headers: { origin, "content-type": "application/json" } })).status()).toBe(400); expect((await request.post(API, { data: { ...data, password: "x".repeat(5000) }, headers: { origin } })).status()).toBe(413);
  const no = await request.get(API); expect(await no.json()).toEqual({ client: false }); expect(no.headers()["cache-control"]).toContain("no-store");
  const ok = await request.post(API, { data, headers: { origin } }); expect(ok.status()).toBe(200); expect(await ok.json()).toEqual({ ok: true, to: "/client" }); expect(ok.headers()["set-cookie"]).toMatch(/HttpOnly/i); expect(ok.headers()["set-cookie"]).toMatch(/SameSite=Lax/i); expect(await (await request.get(API)).json()).toEqual({ client: true });
});

test("ten wrong attempts for one account, however it is named, then a pause; a success starts anew", async ({ request, baseURL }) => {
  test.setTimeout(90_000); const left = 900 - ((Date.now() / 1000) % 900); if (left < 25) await new Promise((f) => setTimeout(f, (left + 1) * 1000)); // the count starts again every quarter of an hour
  const email = `tries-${Date.now()}@e2e.example.com`, [{ username }] = await db<{ username: string }>("insert into profiles(id, email, full_name, role) values (gen_random_uuid(), $1, 'E2E Tries', 'client') returning username", [email]), crew = account("maisonCrew");
  const go = async (name: string, password = "not-it") => (await request.post(API, { headers: { origin: baseURL!, "x-real-ip": `10.6.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` }, data: { username: name, password, locale: "en" } })).status();
  for (let i = 0; i < 10; i++) expect(await go([username, email, username.toUpperCase()][i % 3]), `${i + 1}`).toBe(401); expect(await go(email)).toBe(429); expect(await go(username)).toBe(429); await db("delete from profiles where email = $1", [email]);
  for (let round = 0; round < 2; round++) { for (let i = 0; i < 6; i++) expect(await go(crew.username)).toBe(401); expect(await go(crew.username, crew.password)).toBe(200); }
});

test("accessible, and nothing is cut off, also with a message showing", async ({ browser }) => {
  test.setTimeout(90_000); const out: string[] = [];
  await Promise.all(LANGS.map(async (l) => { for (const [w, h] of [[1440, 900], [390, 844], [320, 568]]) {
    const c = await browser.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); await p.goto(W[l].home); const d = await press(p, l); await enter(d, l, `nobody.${l}.${w}`, "not-it"); await expect(d.getByRole("alert")).toContainText(W[l].bad); await p.waitForTimeout(700);
    const o = await d.evaluate((e) => ({ wide: e.scrollWidth - e.clientWidth, cut: [...e.querySelectorAll<HTMLElement>("h2, p, label, a, button")].filter((x) => { const r = x.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1 || x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== "inline"; }).map((x) => x.textContent!.slice(0, 30)) })); if (o.wide > 0 || o.cut.length) out.push(`${l} ${w}: ${JSON.stringify(o)}`);
    // The last line can be reached on small screens too.
    const last = d.getByRole("link").last(); await last.scrollIntoViewIfNeeded(); await expect(last).toBeInViewport();
    (await new AxeBuilder({ page: p }).include("dialog[open]").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations.forEach((v) => out.push(`${l} ${w}: ${v.id} ${v.nodes[0].target}`)); await c.close();
  } }));
  expect(out).toEqual([]);
});

test("the studio gives out user names: suggested, already taken, changed", async ({ browser }) => {
  const c = await browser.newContext({ storageState: state("admin") }), p = await c.newPage(), [m] = await db<{ id: string }>("select id from clients where slug = 'maison-desir'"), n = Date.now(), email = `name-${n}@e2e.example.com`, f = p.getByRole("form", { name: "Add a person" }), add = f.getByRole("button", { name: "Add", exact: true }), last = `Işık${n}`;
  await p.goto(`/admin/clients/${m.id}`); await p.locator("summary", { hasText: "Add a person" }).click(); await f.getByLabel("Full name").fill(`Ayşe ${last}`); await expect(f.getByLabel("Username"), "made from the name while it is typed").toHaveValue(`ayse.isik${n}`); await f.getByLabel("Email").fill(email); await f.getByLabel("Username").fill("Maison"); await add.click(); await expect(f.getByRole("status")).toContainText("This username is taken."); expect(await db("select 1 from profiles where email = $1", [email])).toEqual([]);
  await expect(f.getByLabel("Full name")).toHaveValue(`Ayşe ${last}`); await f.getByLabel("Username").fill(`Ayşe Işık${n}`); await add.click(); await expect(p.getByText(`Account created. Username: ayse.isik${n}.`)).toBeVisible();
  const row = p.getByRole("form", { name: `Username: Ayşe ${last}` }); await expect(row.getByRole("textbox")).toHaveValue(`ayse.isik${n}`); await row.getByRole("textbox").fill("x"); await row.getByRole("button").click(); await expect(row.getByText(/3 to 40 characters/)).toBeVisible(); await row.getByRole("textbox").fill(`Ayşe ${n}`); await row.getByRole("button").click(); await expect.poll(async () => (await db<{ username: string }>("select username from profiles where email = $1", [email]))[0].username).toBe(`ayse.${n}`); await expect(row.getByRole("textbox")).toHaveValue(`ayse.${n}`); await c.close();
});
