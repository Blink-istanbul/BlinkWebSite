/** Signed-in screenshots: node tests/tools/panel.mjs <out> <username or email> <width> <path…>. Reads the local demo accounts, never prints them. */
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
const [out, who, width, ...paths] = process.argv.slice(2), BASE = process.env.BASE ?? "http://localhost:4300";
const raw = JSON.parse(readFileSync(".data/demo-accounts.json", "utf8")), list = Array.isArray(raw) ? raw : raw.accounts ?? Object.entries(raw).map(([e, p]) => ({ email: e, password: p }));
const me = list.find((x) => x.username === who || x.email === who); if (!me) throw new Error("No such demo account");
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome" }), c = await b.newContext({ viewport: { width: Number(width), height: Number(width) < 700 ? 844 : 900 } }), p = await c.newPage(), errs = [];
p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 300))); p.on("pageerror", (e) => errs.push(`PAGE ${e.message.slice(0, 300)}`)); p.on("response", (r) => r.status() >= 400 && errs.push(`${r.status()} ${r.url().slice(0, 160)}`));
await p.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" }); await p.fill("#username", who); await p.fill("#password", me.password); await Promise.all([p.waitForURL(/\/(admin|client)$/, { timeout: 60000 }), p.click("button[type=submit]")]);
for (const u of paths) {
  await p.goto(BASE + u, { waitUntil: "load", timeout: 90000 }); await p.waitForTimeout(700);
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), n = `${width}${u.replace(/[^a-z0-9]+/gi, "_")}`.slice(0, 70);
  await p.screenshot({ path: `${out}/${n}.png`, fullPage: true, animations: "disabled" }); console.log(`${n}.png`, p.url().replace(BASE, ""), wide > 0 ? `OVERFLOW ${wide}` : "");
}
if (errs.length) console.log("ERRORS\n" + [...new Set(errs)].join("\n")); await b.close();
