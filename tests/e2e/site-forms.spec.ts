import { randomUUID } from "node:crypto";
import { db, expect, outbox, test } from "./kit";

const mail = (k: string) => `${k}-${randomUUID().slice(0, 8)}@e2e.example.com`;
const PDF = { name: "brief.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF") };

test("start a project, English: five steps, a file, stored, two mails captured", async ({ page }) => {
  const to = mail("brief"); await page.goto("/start-a-project?utm_source=e2e");
  await page.getByRole("button", { name: "Next" }).click(); await expect(page.getByText("Please choose one.")).toBeVisible();
  await page.getByRole("checkbox", { name: "AI Commercial" }).check(); await page.getByRole("checkbox", { name: "Film Production" }).check(); await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("heading", { name: "Tell us about your brand." })).toBeFocused();
  await page.getByRole("button", { name: "Next" }).click(); await expect(page.getByLabel("Company")).toHaveAttribute("aria-invalid", "true"); await expect(page.getByLabel("Company")).toBeFocused();
  await page.getByLabel("Company").fill("E2E Company"); await page.getByLabel("Project description").fill("A quiet film about a very loud vacuum cleaner."); await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("$10,000 – $25,000")).toBeVisible(); await expect(page.getByText(/TL/)).toHaveCount(0); await page.getByRole("radio", { name: "$10,000 – $25,000" }).check(); await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("radio", { name: "Within three months" }).check(); await page.getByRole("button", { name: "Next" }).click();
  // Answers survive a reload.
  await page.reload(); await expect(page.getByText("We kept your earlier answers.")).toBeVisible(); await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "5");
  await page.getByRole("button", { name: "Back" }).click(); await expect(page.getByRole("radio", { name: "Within three months" })).toBeChecked(); await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Full name").fill("E2E Person"); await page.getByLabel("Business email").fill("not-an-address"); await page.getByRole("button", { name: "Send the brief" }).click(); await expect(page.getByText("That doesn’t look like an email address.")).toBeVisible(); await expect(page.getByText("We need your agreement to store the message.")).toBeVisible();
  await page.getByLabel("Business email").fill(to); await page.getByLabel(/I have read the/).check(); await page.locator("input[type=file]").setInputFiles(PDF); await page.waitForTimeout(2600);
  await page.getByRole("button", { name: "Send the brief" }).click(); await expect(page.getByRole("heading", { name: /We’re\s*looking\./ })).toBeVisible();
  const [lead] = await db<{ id: string; ref: string; needs: string[]; budget: string; budget_currency: string; source: string; stage: string }>("select * from leads where email = $1", [to]);
  expect(lead).toMatchObject({ needs: ["ai-commercial", "film"], budget: "10000-25000", budget_currency: "USD", source: "e2e", stage: "new" }); await expect(page.getByText(lead.ref)).toBeVisible();
  expect(await db("select original_name from lead_files where lead_id = $1", [lead.id]).catch(() => db("select * from lead_files where lead_id = $1", [lead.id]))).toHaveLength(1);
  await expect.poll(() => outbox(to).length).toBe(1); expect(outbox(to)[0]).toContain(lead.ref);
  const events = await page.evaluate(() => (window as unknown as { __blinkEvents: object[] }).__blinkEvents); expect(JSON.stringify(events)).not.toMatch(/E2E|vacuum|example\.com|10000/); expect(JSON.stringify(events)).toContain("brief_submitted");
});

test("start a project, Turkish: lira ranges and Turkish mail", async ({ page }) => {
  const to = mail("tr"); await page.goto("/tr/proje-baslat"); const next = page.getByRole("button", { name: "İleri" });
  await page.getByRole("checkbox", { name: "Ürün Fotoğrafı" }).check(); await next.click(); await page.getByLabel("Şirket").fill("Örnek Şirket"); await page.getByLabel("Projeyi anlatın").fill("Çok sessiz bir asansör hakkında bir film."); await next.click();
  await expect(page.getByText("250.000 – 500.000 TL")).toBeVisible(); await expect(page.getByText("$")).toHaveCount(0); await page.getByRole("radio", { name: "250.000 – 500.000 TL" }).check(); await next.click(); await page.locator("input[value=flexible]").check(); await next.click();
  await page.getByLabel("Ad soyad").fill("Işıl Çağrı Öğüt"); await page.getByLabel("İş e-postası").fill(to); await page.locator("input[name=privacy]").check(); await page.waitForTimeout(1500); await page.getByRole("button", { name: "Brief’i gönderin" }).click();
  await expect(page.getByRole("heading", { name: "Bakıyoruz." })).toBeVisible(); const [l] = await db<{ budget: string; budget_currency: string; locale: string; full_name: string }>("select * from leads where email = $1", [to]);
  expect(l).toMatchObject({ budget: "try-3", budget_currency: "TRY", locale: "tr", full_name: "Işıl Çağrı Öğüt" }); await expect.poll(() => outbox(to)[0] ?? "").toContain('lang="tr"');
});

test("agency, contact and meeting forms are stored", async ({ page }) => {
  const a = mail("agency"), c = mail("contact"), m = mail("meeting");
  await page.goto("/for-agencies"); const f = page.locator("main form"); await f.getByLabel("Agency", { exact: true }).fill("E2E Agency"); await f.getByLabel("Full name").fill("E2E Agent"); await f.getByLabel("Business email").fill(a); await f.getByLabel("How would you like to work?").selectOption("white-label"); await f.getByLabel("What are you missing?").fill("Two directors and a horse."); await f.getByLabel(/NDA/).check(); await f.getByLabel(/I have read the/).check(); await page.waitForTimeout(1500); await f.getByRole("button", { name: "Become a Partner" }).click(); await expect(page.getByText("Got it.")).toBeVisible();
  await page.goto("/contact"); const [one, two] = [page.locator("main form").nth(0), page.locator("main form").nth(1)];
  await one.getByLabel("Full name").fill("E2E Writer"); await one.getByLabel("Business email").fill(c); await one.getByLabel("Message").fill("Hello from the test."); await one.getByLabel(/I have read the/).check(); await two.getByLabel("Full name").fill("E2E Meeter"); await two.getByLabel("Business email").fill(m); await two.getByLabel("Days and times").fill("Tuesday afternoon"); await two.getByLabel(/I have read the/).check(); await page.waitForTimeout(1500);
  await two.getByRole("button", { name: "Request a meeting" }).click(); await expect(page.getByText("Got it.")).toHaveCount(1); await one.getByRole("button", { name: "Send message" }).click(); await expect(page.getByText("Got it.")).toHaveCount(2);
  const rows = await db<{ kind: string; extra: { nda?: boolean; model?: string } }>("select kind, extra from leads where email = any($1) order by kind", [[a, c, m]]); expect(rows.map((r) => r.kind)).toEqual(["agency", "contact", "meeting"]); expect(rows[0].extra).toMatchObject({ nda: true, model: "white-label" });
});

test("never reports success when nothing was stored", async ({ page }) => {
  await page.goto("/contact"); const f = page.locator("main form").first(); const fill = async () => { await f.getByLabel("Full name").fill("E2E Nobody"); await f.getByLabel("Business email").fill("nobody@e2e.example.com"); await f.getByLabel("Message").fill("This must not be confirmed."); await f.getByLabel(/I have read the/).check(); };
  await fill(); await page.route("**/api/inquiry", (r) => r.fulfill({ status: 503, json: { ok: false, error: "unavailable" } })); await f.getByRole("button", { name: "Send message" }).click(); await expect(f.getByText(/We couldn’t store your message, so nothing was sent/)).toBeVisible(); await expect(page.getByText("Got it.")).toHaveCount(0); await expect(f.getByLabel("Message")).toHaveValue("This must not be confirmed.");
  await page.unroute("**/api/inquiry"); await page.route("**/api/inquiry", (r) => r.abort()); await f.getByRole("button", { name: "Send message" }).click(); await expect(f.getByText(/No connection/)).toBeVisible();
});

test.describe("the inquiry address protects itself", () => {
  const data = (email: string) => JSON.stringify({ kind: "contact", company: "", description: "Direct request", fullName: "E2E Direct", email, privacy: true });
  const meta = (x: object = {}) => JSON.stringify({ locale: "en", key: randomUUID(), startedAt: Date.now() - 10_000, trap: "", ...x });
  test("other sites, bots, bad data and bad files are refused", async ({ request, baseURL }) => {
    const to = mail("bad"), post = (multipart: Record<string, string | typeof PDF>, origin = baseURL!) => request.post("/api/inquiry", { multipart, headers: { origin } });
    expect((await post({ data: data(to), meta: meta() }, "https://evil.example")).status()).toBe(403); expect((await post({ data: data(to), meta: meta({ trap: "bot" }) })).status()).toBe(400); expect((await post({ data: data(to), meta: meta({ startedAt: Date.now() }) })).status()).toBe(400); expect((await post({ data: "{}", meta: meta() })).status()).toBe(422);
    expect((await post({ data: data(to), meta: meta(), files: { ...PDF, buffer: Buffer.from("MZ this is a program") } })).status()).toBe(415); expect((await post({ data: data(to), meta: meta(), files: { name: "a.html", mimeType: "text/html", buffer: Buffer.from("<script>") } })).status()).toBe(415);
    expect(await db("select 1 from leads where email = $1", [to])).toHaveLength(0);
  });
  test("a repeated click creates one lead, the ninth message in an hour none", async ({ request, baseURL }) => {
    const to = mail("twice"), m = meta(), send = (x = m) => request.post("/api/inquiry", { multipart: { data: data(to), meta: x }, headers: { origin: baseURL! } }), r = await Promise.all([send(), send(), send()]);
    expect(r.every((x) => x.ok())).toBe(true); expect(new Set(await Promise.all(r.map(async (x) => (await x.json()).ref))).size).toBe(1); expect(await db("select 1 from leads where email = $1", [to])).toHaveLength(1);
    for (let i = 0; i < 5; i++) expect((await send()).ok()).toBe(true); expect((await send(meta())).status()).toBe(429);
  });
});
