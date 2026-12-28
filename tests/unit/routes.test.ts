import { describe, expect, it } from "vitest";
import { locales, path, pathnames, swapLocale, type Route } from "@/lib/routes";

const routes = Object.keys(pathnames) as Route[];
describe("public addresses", () => {
  it("follows the brief", () => {
    expect(path("en", "/")).toBe("/"); expect(path("tr", "/")).toBe("/tr"); expect(path("tr", "/work")).toBe("/tr/isler");
    expect(path("tr", "/capabilities")).toBe("/tr/hizmetler"); expect(path("tr", "/ai-lab")).toBe("/tr/ai-lab"); expect(path("tr", "/for-agencies")).toBe("/tr/ajanslar-icin");
  });
  it("never gives two routes the same address", () => { for (const l of locales) { const all = routes.map((r) => path(l, r)); expect(new Set(all).size).toBe(all.length); } });
  it("switches language on every fixed page and back again", () => { for (const r of routes.filter((x) => !x.includes("["))) { expect(swapLocale(path("en", r), "tr")).toBe(path("tr", r)); expect(swapLocale(path("tr", r), "en")).toBe(path("en", r)); } });
  it("understands the internal address a page has while it is built", () => {
    expect(swapLocale("/en/capabilities/ai-filmmaking", "tr")).toBe("/tr/hizmetler/ai-filmmaking"); expect(swapLocale("/tr/work/born-to-move", "en")).toBe("/work/born-to-move"); expect(swapLocale("/tr/hizmetler", "en")).toBe("/capabilities");
    expect(swapLocale("/en", "tr")).toBe("/tr"); expect(swapLocale("/en/work", "tr")).toBe("/tr/isler"); expect(swapLocale("/tr", "en")).toBe("/");
  });
  it("falls back to the home page for an unknown address", () => { expect(swapLocale("/does/not/exist", "tr")).toBe("/tr"); });
});
