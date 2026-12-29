import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { BrowserContext, Page } from "@playwright/test";
import { axe, db, expect, overflow, state, test } from "./kit";
import { FAIR, FILES, place } from "./large";

/** An archive larger than one answer of the site may be. On the real site that is 9 GB, in this copy 20 MB: see large.ts. */
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex"), REAL = Object.fromEntries(Object.keys(FILES).map((f) => [f, () => sha(readFileSync(place(FAIR, f)))]));
const everything = () => Object.fromEntries(Object.entries(REAL).map(([k, v]) => [k, v()])), log = (action: string, name: string) => db<{ meta: { files?: number; size?: number } }>("select a.meta from audit_log a where a.action = $1 and a.meta->>'name' = $2", [action, name]);
/** The browser's own window for choosing a place can't be used by a program. Here it always answers "Client", a folder that only this page can see. */
const chooser = (c: BrowserContext, how: "yes" | "none" = "yes") => c.addInitScript((h) => {
  if (h === "none") { Reflect.deleteProperty(window, "showDirectoryPicker"); Reflect.deleteProperty(window, "showSaveFilePicker"); return; }
  const top = () => navigator.storage.getDirectory(); Object.assign(window, { showDirectoryPicker: async () => (await top()).getDirectoryHandle("Client", { create: true }), showSaveFilePicker: async (o: { suggestedName: string }) => (await top()).getFileHandle(o.suggestedName, { create: true }) });
}, how);
/** What has arrived there: every file with its checksum, every folder with a slash. */
const saved = (page: Page) => page.evaluate(async () => {
  const out: Record<string, string> = {}, walk = async (d: FileSystemDirectoryHandle, at: string): Promise<void> => { for await (const [name, h] of (d as unknown as { entries(): AsyncIterable<[string, FileSystemHandle]> }).entries()) if (h.kind === "directory") { out[`${at}${name}/`] = ""; await walk(h as FileSystemDirectoryHandle, `${at}${name}/`); } else out[at + name] = [...new Uint8Array(await crypto.subtle.digest("SHA-256", await (await (h as FileSystemFileHandle).getFile()).arrayBuffer()))].map((x) => x.toString(16).padStart(2, "0")).join(""); };
  await walk(await navigator.storage.getDirectory(), ""); return out;
});
const sign = (page: Page, folder: string) => page.locator("main").getByLabel(new RegExp(`^(Download folder|Klasörü indir): ${folder}$`)), bar = (page: Page) => page.getByRole("region", { name: /^(Download|İndirme)$/ });
test.describe.configure({ timeout: 90_000 });

test.describe("a very large archive", () => {
  test.use({ storageState: state("halo-big") });
  test("comes in ZIP files that together are the whole folder", async ({ page, playwright, baseURL }) => {
    await page.goto("/client/archive"); await expect(page.getByRole("link", { name: "Download folder: Seçki" }), "a folder like any other").toBeVisible(); const open = page.getByRole("button", { name: `Download folder: ${FAIR}` }); await expect(open).toHaveAttribute("aria-haspopup", "dialog"); await open.click();
    const dlg = page.getByRole("dialog", { name: FAIR }), parts = dlg.getByRole("listitem").getByRole("link"); await expect(dlg).toContainText("10 files, 50.7 MB"); await expect(parts).toHaveCount(2); await expect(dlg).toContainText("Too large for a ZIP file: Master.mxf. As a folder it comes along."); expect(await dlg.innerText()).not.toMatch(/Google|Drive/);
    const names = await parts.evaluateAll((l) => l.map((x) => x.getAttribute("aria-label")!)), sizes = names.map((n) => Number(/([\d.]+) MB$/.exec(n)![1])); expect(names.map((n) => n.split(",")[0])).toEqual(["Download ZIP 1", "Download ZIP 2"]); expect(sizes.every((n) => n <= 20)).toBe(true); expect(sizes[0] + sizes[1]).toBeCloseTo(24.7, 0);
    const dir = mkdtempSync(path.join(tmpdir(), "blink-zip-")), hrefs: string[] = [];
    for (const [i, name] of names.entries()) {
      const link = dlg.getByRole("link", { name }), before = (await log("folder.download", `${FAIR} ${i + 1}`)).length; hrefs.push((await link.getAttribute("href"))!); const [d] = await Promise.all([page.waitForEvent("download"), link.click()]); expect(d.suggestedFilename()).toBe(`${FAIR} ${i + 1}.zip`);
      const zip = await d.path(); execFileSync("unzip", ["-tq", zip]); execFileSync("unzip", ["-qo", zip, "-d", dir]); await expect(dlg.getByRole("link", { name: `${name}, started already` })).toBeVisible(); expect(await log("folder.download", `${FAIR} ${i + 1}`), "asking first isn't a download").toHaveLength(before + 1);
    }
    // Unpacked into the same place they lie together again, and every byte is right.
    const got: Record<string, string> = {}, walk = (at: string) => { for (const n of readdirSync(path.join(dir, at))) { const p = path.join(at, n); if (statSync(path.join(dir, p)).isDirectory()) walk(p); else got[path.relative(FAIR, p).normalize("NFC")] = sha(readFileSync(path.join(dir, p))); } }; walk(FAIR); const { "Master.mxf": _, ...rest } = everything(); expect(got).toEqual(rest);
    // The browser remembers which ones somebody has begun.
    await page.reload(); await open.click(); await expect(dlg.getByRole("link", { name: /started already$/ })).toHaveCount(2); await page.keyboard.press("Escape"); await expect(dlg).toHaveCount(0); await expect(open).toBeFocused();

    const key = hrefs[0].split(/[/?]/)[4], base = `/api/client/folders/${key}`, r = page.request; expect((await r.get(base)).status(), "all of it at once is more than one answer may hold").toBe(413); expect((await r.get(hrefs[0].replace(/mark=.*/, "mark=old"))).status(), "a piece that has changed since").toBe(409); expect((await r.get(`${base}?piece=3&mark=x`)).status()).toBe(409);
    const [other, nobody] = await Promise.all([state("maison"), undefined].map((storageState) => playwright.request.newContext({ baseURL, storageState, extraHTTPHeaders: { "x-real-ip": "10.4.4.4" } })));
    for (const u of [base, `${base}?pieces`, `${base}?list`, hrefs[0]]) { expect((await other.get(u)).status(), u).toBe(404); expect((await nobody.get(u)).status(), u).toBe(401); } expect((await other.post(base)).status()).toBe(404); expect((await nobody.post(base)).status()).toBe(401); await Promise.all([other.dispose(), nobody.dispose()]);
  });

  test("is saved as a folder: it goes on in every tab, stops, continues, and what is there isn't fetched twice", async ({ page, context }) => {
    await chooser(context); const asked: string[] = [], logged: string[] = []; let slow = 700; page.on("request", (r) => { if (r.method() === "POST" && r.url().includes("/api/client/")) logged.push(r.url()); }); await page.route("**/api/client/files/**", async (r) => { asked.push(decodeURIComponent(r.request().url())); if (slow) await new Promise((x) => setTimeout(x, slow)); await r.continue().catch(() => {}); });
    const before = (await log("folder.download", FAIR)).length, begin = async () => { await sign(page, FAIR).click(); await page.getByRole("dialog").getByRole("button", { name: "Choose a place and download" }).click(); await expect(page.getByRole("dialog")).toHaveCount(0); };
    await page.goto("/client/archive"); await begin(); await expect(bar(page)).toContainText("Saving into “Client”. Keep this tab open."); await expect(bar(page).getByRole("progressbar", { name: FAIR })).toBeVisible();
    await page.getByRole("navigation").getByRole("link", { name: "Projects" }).click(); await expect(page).toHaveURL(/projects$/); await bar(page).getByRole("button", { name: "Stop" }).click(); await expect(bar(page)).toContainText("Stopped."); await expect(bar(page).getByRole("button", { name: "Continue" }), "the button changes under the hand").toBeFocused();
    const n = asked.length; await page.waitForTimeout(1500); expect(asked.length, "nothing goes on by itself").toBe(n); slow = 0; await bar(page).getByRole("button", { name: "Continue" }).click(); await expect(bar(page)).toContainText("Saved into “Client”.", { timeout: 30_000 }); await expect(bar(page)).toContainText("50.7 MB, 10 files"); await expect(bar(page)).toContainText("100%");
    const inside = (x: Record<string, string>) => Object.fromEntries(Object.entries(x).map(([k, v]) => [`Client/${FAIR}/${k}`, v])), all = { "Client/": "", [`Client/${FAIR}/`]: "", ...inside({ "Gün 1/": "", "Gün 2/": "", "Gün 2/Boş/": "", ...everything() }) }; expect(await saved(page)).toEqual(all); expect(logged, "one line in the log").toHaveLength(1); const now = await log("folder.download", FAIR); expect(now.length).toBeGreaterThan(before); expect(now.at(-1)!.meta).toMatchObject({ files: 10, size: Object.values(FILES).reduce((a, b) => a + b) });
    await bar(page).getByRole("button", { name: "Close" }).click(); await expect(bar(page)).toHaveCount(0);
    // The same place again, on another day: only what is missing or not whole.
    await page.evaluate(async (fair) => { const d = await (await (await navigator.storage.getDirectory()).getDirectoryHandle("Client")).getDirectoryHandle(fair); await d.removeEntry("Notlar.txt"); const w = await (await (await d.getDirectoryHandle("Gün 2")).getFileHandle("Kapak.jpg")).createWritable(); await w.write("half"); await w.close(); }, FAIR);
    asked.length = 0; await page.goto("/client/archive"); await begin(); await expect(bar(page)).toContainText("Saved into “Client”.", { timeout: 30_000 }); expect(asked).toHaveLength(2); expect(await saved(page)).toEqual(all);
  });

  test("waits when the line is gone, and says when somebody has been signed out", async ({ page, context }) => {
    await chooser(context); let line: "up" | "down" | "out" = "up", n = 0; await page.route("**/api/client/files/**", (r) => { if (line === "up" && ++n > 4) line = "down"; return line === "up" ? r.continue() : line === "down" ? r.abort() : r.fulfill({ status: 401 }); });
    await page.goto("/client/archive"); await sign(page, FAIR).click(); await page.getByRole("dialog").getByRole("button", { name: "Choose a place and download" }).click(); await expect(bar(page)).toContainText("Waiting for the connection. It goes on by itself.", { timeout: 25_000 }); await expect(bar(page)).toContainText(/[1-4] \/ 10 files/);
    line = "out"; await expect(bar(page)).toContainText("You have been signed out. Sign in again in another tab, then continue here.", { timeout: 30_000 }); await page.unroute("**/api/client/files/**"); await bar(page).getByRole("button", { name: "Continue" }).click(); await expect(bar(page)).toContainText("Saved into “Client”.", { timeout: 30_000 });
    expect(Object.keys(await saved(page)).filter((k) => !k.endsWith("/"))).toHaveLength(10);
  });

  test("a single file that is too large asks where to, or names a browser that can", async ({ page, context, browser }) => {
    await chooser(context); await page.goto("/client/archive"); await page.locator("summary").filter({ hasText: FAIR }).click(); const before = (await log("file.download", "Master.mxf")).length; await page.getByRole("link", { name: "Download: Master" }).click(); await expect(bar(page)).toContainText("Saved.", { timeout: 20_000 }); expect(await saved(page)).toEqual({ "Master.mxf": REAL["Master.mxf"]() }); expect(await log("file.download", "Master.mxf"), "one line in the log, however many slices").toHaveLength(before + 1);
    const safari = await browser.newContext({ storageState: state("halo-big") }), p = await safari.newPage(); await chooser(safari, "none"); await p.goto("/client/archive"); await sign(p, FAIR).click(); const dlg = p.getByRole("dialog"); await expect(dlg.getByRole("heading", { level: 3 })).toHaveText([/^As ZIP files/]); await expect(dlg).toContainText("On a computer with Chrome or Edge the whole folder comes in one go"); await expect(dlg.getByRole("button", { name: /place/ })).toHaveCount(0); await dlg.getByRole("button", { name: "Close" }).click();
    await p.locator("summary").filter({ hasText: FAIR }).click(); await p.getByRole("link", { name: "Download: Master" }).click(); await expect(p.getByRole("dialog", { name: "Master.mxf" })).toContainText("Please download it on a computer, in Chrome or Edge."); await safari.close();
  });

  test("a download that can't begin says so in words, in the line of its folder", async ({ page, context }) => {
    await page.goto("/client/archive"); const seal = page.getByRole("link", { name: "Download folder: Seçki" }), line = page.locator("summary").filter({ hasText: "Seçki" }).locator(".dir-f"); let status = 0; await page.route("**/api/client/folders/*", (r) => (status ? r.fulfill({ status }) : r.abort()));
    await seal.click(); await expect(line).toHaveText("There is no connection right now. Please try again."); status = 503; await seal.click(); await expect(line).toHaveText("This can’t be reached right now. Please try again in a few minutes."); await page.unroute("**/api/client/folders/*");
    const [d] = await Promise.all([page.waitForEvent("download"), seal.click()]); expect(d.suggestedFilename()).toBe("Seçki.zip"); await expect(line).toHaveText("1 file400 KB", { timeout: 12_000 });
    // It has grown since the page was opened: then there is the window. Signed out in the meantime: then that is said.
    await page.route("**/api/client/folders/*", (r) => (r.request().method() === "HEAD" ? r.fulfill({ status: 413 }) : r.continue())); await seal.click(); await expect(page.getByRole("dialog", { name: "Seçki" }).getByRole("link", { name: /^Download ZIP 1/ })).toBeVisible(); await page.keyboard.press("Escape"); await page.unroute("**/api/client/folders/*"); await context.clearCookies(); await seal.click(); await expect(line).toHaveText("You have been signed out. Please sign in again.");
  });
});

for (const who of ["halo-big", "halo-buyuk"]) test(`the window and the bar are accessible and fit, on desktop and phone (${who})`, async ({ browser }) => {
  const out: string[] = []; await Promise.all([[1440, 900], [390, 844], [320, 568]].map(async ([width, height]) => {
    const c = await browser.newContext({ storageState: state(who), viewport: { width, height } }), p = await c.newPage(), check = async (what: string) => { await p.waitForTimeout(250); /* The colours of a button need a moment. */ const o = await overflow(p); if (o) out.push(`${width} ${what} wide: ${o}`); out.push(...(await axe(p)).map((x) => `${width} ${what}: ${x}`)); }; await chooser(c); let slow = true; await p.route("**/api/client/files/**", async (r) => { if (slow) await new Promise((x) => setTimeout(x, 1500)); await r.continue().catch(() => {}); });
    await p.goto("/client/archive"); await sign(p, FAIR).click(); const dlg = p.getByRole("dialog"); await expect(dlg.getByRole("listitem")).toHaveCount(2); await check("window"); const box = (await dlg.boundingBox())!; expect([box.x >= 0, box.y >= 0, box.x + box.width <= width, box.y + box.height <= height], "all of it on the screen").toEqual([true, true, true, true]);
    await dlg.getByRole("button", { name: /^(Choose a place and download|Yer seç ve indir)$/ }).click(); await expect(bar(p).getByRole("button", { name: /^(Stop|Durdur)$/ })).toBeVisible(); await check("bar"); for (const b of await bar(p).getByRole("button").all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    // At the very end of the page nothing hides behind the bar, and the bar not behind the tabs of a phone.
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); const at = (await bar(p).boundingBox())!, last = width < 1024 ? (await p.locator("footer a").last().boundingBox())! : null; if (last) { expect(last.y + last.height).toBeLessThanOrEqual(at.y + 1); expect(at.y + at.height).toBeLessThanOrEqual((await p.getByRole("navigation").boundingBox())!.y + 1); } else expect(Math.round(at.y + at.height)).toBe(height);
    await bar(p).getByRole("button", { name: /^(Stop|Durdur)$/ }).click(); await check("stopped"); slow = false; await bar(p).getByRole("button", { name: /^(Continue|Sürdür)$/ }).click(); await expect(bar(p).getByRole("button", { name: /^(Close|Kapat)$/ })).toBeVisible({ timeout: 40_000 }); await check("done"); await c.close();
  })); expect(out).toEqual([]);
});
