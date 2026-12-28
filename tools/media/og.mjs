#!/usr/bin/env node
/** Social cards (1200×630) with the first picture of the opening, and the touch icon. Run again after changing the headline or the picture: node tools/media/og.mjs */
import { readFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const b64 = (f) => readFileSync(f).toString("base64"), logo = [...readFileSync("src/components/ui/Logo.tsx", "utf8").matchAll(/^\s+(?:b|l|i|n|k|dot): "([^"]+)"/gm)].map((m) => `<path d="${m[1]}"/>`).join("");
const card = { en: ["The future", "has a creative", "department."], tr: ["Geleceğin", "kreatif", "departmanı."] };
const css = `@font-face{font-family:D;src:url(data:font/woff2;base64,${b64("src/fonts/archivo-display.woff2")});font-weight:400 700;font-stretch:62% 100%}*{margin:0;box-sizing:border-box}body{background:#090909;color:#F5F3EF}`;
const b = await chromium.launch({ channel: "chrome" }), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [l, lines] of Object.entries(card)) {
  await p.setContent(`<html lang="${l}"><style>${css}.i{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 12%}.s{position:absolute;inset:0;background:linear-gradient(90deg,#0909 0,#0906 45%,#0900 70%)}h1{position:absolute;left:56px;bottom:48px;font:600 100px/.97 D;font-stretch:62%;letter-spacing:-.02em;text-transform:uppercase;text-align:left}svg{position:absolute;left:56px;top:48px;height:54px}</style><img class="i" src="data:image/jpeg;base64,${b64("public/media/showreel-loop.jpg")}"><svg viewBox="0 0 2313 1013" fill="#F5F3EF">${logo}</svg><h1>${lines.join("<br>")}</h1></html>`);
  await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.resolve(`public/brand/og-${l}.jpg`), type: "jpeg", quality: 88 });
}
await p.setViewportSize({ width: 180, height: 180 });
await p.setContent(`<style>${css}svg{position:absolute;left:33px;top:65px;width:114px}</style><svg viewBox="0 0 2313 1013" fill="#F5F3EF">${logo}</svg>`); await p.screenshot({ path: path.resolve("src/app/apple-icon.png") });
await b.close();
