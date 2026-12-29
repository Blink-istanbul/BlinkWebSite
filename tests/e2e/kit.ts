import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { randomInt } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { test as base, expect, type Page } from "@playwright/test";
import pg from "pg";

type Account = { key: string; role: string; username: string; email: string; password: string; area: string };
/** "super-tr" is the account "super" once more, see setup.ts. "halo-big" and "halo-buyuk" have a very large archive, one reads English and the other Turkish, see large.ts. */
export const account = (key: string) => { const [k, tr] = key.split("-"), a = (JSON.parse(readFileSync(".data/demo-accounts.json", "utf8")).accounts as Account[]).find((x) => x.key === k)!; return tr ? { ...a, key, username: `${a.username}.${tr}` } : a; };
export const TURKISH = ["super-tr", "maison-tr"], KEYS = ["super", "admin", "editor", "sales", "maison", "maisonCrew", "halo", "halo-big", "halo-buyuk", ...TURKISH];
export const state = (key: string) => { mkdirSync(".data/e2e", { recursive: true }); return `.data/e2e/${key}.json`; };

/** Direct look into the database: proves that something was stored, not just that the page said so. */
export async function db<T extends object = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const c = new pg.Client({ connectionString: `postgresql://blink:blink@127.0.0.1:${process.env.BLINK_PG_PORT}/blink` }); await c.connect();
  try { return (await c.query(sql, params as never[])).rows as T[]; } finally { await c.end(); }
}
/** Mails captured in development. Nothing is ever sent from here. */
export const outbox = (to: string) => { try { return readdirSync(".data/outbox").sort().map((f) => readFileSync(`.data/outbox/${f}`, "utf8")).filter((t) => t.startsWith(`<!-- to: ${to} `)); } catch { return []; } };

export const test = base.extend<{ errors: string[] }>({
  // Every test comes from its own address, so the rate limiter treats them as different visitors.
  extraHTTPHeaders: async ({}, use) => { await use({ "x-real-ip": `10.${randomInt(255)}.${randomInt(255)}.${randomInt(255)}` }); },
  errors: [async ({ page }, use) => {
    const list: string[] = [];
    page.on("pageerror", (e) => list.push(`page: ${e.message}`)); page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) list.push(m.text().slice(0, 300)); });
    await use(list); expect(list, "errors in the browser console").toEqual([]);
  }, { auto: true }],
});
export { expect };
export const overflow = (page: Page) => page.evaluate(() => { const W = document.documentElement.clientWidth; const cut = [...document.querySelectorAll("h1")].find((h) => { const r = document.createRange(); r.selectNodeContents(h); return !h.classList.contains("sr-only") && [...r.getClientRects()].some((x) => x.width > 1 && x.right > W + 1); }); if (cut) return `cut off headline: ${cut.textContent?.slice(0, 40)}`; if (document.documentElement.scrollWidth <= W + 1) return null; return [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > W + 2).slice(0, 3).map((e) => `${e.tagName}.${String(e.className).slice(0, 60)}`).join(" | ") || "unknown"; });
/** What a screen reader user would stumble over, one line for each kind. */
export const axe = async (page: Page) => (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations.map((v) => `${v.id} ${v.nodes[0].target} ${v.nodes[0].any[0]?.message ?? ""}`);
/** Scrolls through the page like a person, so everything that waits for its turn has appeared. */
export async function scrollThrough(page: Page) { await page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); }); }
