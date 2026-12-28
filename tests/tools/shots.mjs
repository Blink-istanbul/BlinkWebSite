#!/usr/bin/env node
/**
 * Screenshots of any page while really scrolling through it.
 *   node tests/tools/shots.mjs <out dir> <url path> [--w 1440,390] [--at 0,0.1,…|full] [--rm] [--base http://localhost:4300]
 * Prints console errors and horizontal overflow for every size.
 */
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const [out, url, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf(`--${k}`); return i < 0 ? d : rest[i + 1]; };
const widths = opt("w", "1440,390").split(",").map(Number), base = opt("base", "http://localhost:4300"), at = opt("at", "0"), name = opt("name", url.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "home");
const heights = { 320: 640, 375: 740, 390: 844, 430: 932, 768: 1024, 1024: 768, 1280: 800, 1440: 900, 1920: 1080, 2560: 1440 };
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--autoplay-policy=no-user-gesture-required"] });
await Promise.all(widths.map(async (w) => {
  const mobile = w < 768;
  const ctx = await b.newContext({ viewport: { width: w, height: heights[w] ?? 900 }, deviceScaleFactor: 1, hasTouch: mobile, isMobile: mobile, reducedMotion: rest.includes("--rm") ? "reduce" : "no-preference" });
  const p = await ctx.newPage(), errs = [];
  p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 300))); p.on("pageerror", (e) => errs.push(`PAGE ${e.message.slice(0, 300)}`));
  await p.goto(base + url, { waitUntil: "load", timeout: 60000 }); await p.waitForTimeout(1900);
  const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  if (at === "full") {
    for (let y = 0; y < H; y += (heights[w] ?? 900) * 0.7) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(90); }
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1300);
    await p.screenshot({ path: `${out}/${name}-${w}.jpg`, type: "jpeg", quality: 72, fullPage: true });
  } else for (const [i, f] of at.split(",").entries()) {
    const y = f.endsWith("px") ? parseFloat(f) : Number(f) * H;
    const now = await p.evaluate(() => scrollY); for (let k = 1; k <= 6; k++) { await p.evaluate((v) => scrollTo(0, v), now + ((y - now) * k) / 6); await p.waitForTimeout(40); }
    await p.waitForTimeout(1350);
    await p.screenshot({ path: `${out}/${name}-${w}-${String(i).padStart(2, "0")}.jpg`, type: "jpeg", quality: 72 });
  }
  const over = await p.evaluate(() => { const W = document.documentElement.clientWidth; return document.documentElement.scrollWidth > W + 1 ? [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > W + 2 && getComputedStyle(e).position !== "fixed").slice(0, 4).map((e) => `${e.tagName}.${String(e.className).slice(0, 60)}`) : null; });
  console.log(`${name} ${w}: height ${H}${over ? ` OVERFLOW ${JSON.stringify(over)}` : ""}${errs.length ? `\n  errors: ${[...new Set(errs)].join("\n  ")}` : ""}`);
  await ctx.close();
}));
await b.close();
