import { describe, expect, it } from "vitest";
import { MIN_PASSWORD, suggestPassword, suggestUsername, weakPassword } from "@/lib/password";
import { say } from "@/lib/say";
import { USERNAME } from "@/lib/username";

const en = say("en"), why = (password: string, username = "kadooglu") => weakPassword(password, username, en);
describe("passwords the studio gives out", () => {
  it("are suggested in words that can be read out on the phone, and never twice the same", () => {
    const all = Array.from({ length: 400 }, suggestPassword); expect(new Set(all).size).toBe(all.length);
    for (const p of all) { expect(p).toMatch(/^[a-z]+-[a-z]+-[a-z]+-\d{3}$/); expect(p.length).toBeGreaterThanOrEqual(MIN_PASSWORD); expect(why(p, "mandal"), p).toBeNull(); }
  });
  it("come from a large stock of words", () => { expect(new Set(Array.from({ length: 4000 }, () => suggestPassword().split("-").slice(0, 3)).flat()).size).toBeGreaterThan(170); });
  it.each(["correct horse battery", "Çok gizli bir şifre", "q7#mLz!92xKe"])("may be typed as well: “%s”", (p) => { expect(why(p)).toBeNull(); });
  it.each([["kısa", /at least 12/], ["", /at least 12/], ["aaaaaaaaaaaaaa", /too easy/], ["1212121212121", /too easy/], ["Kadooglu-2026", /username/], ["2026KADOOĞLU!!", /username/], ["ka.doo.glu.2026", /username/], [`line\nbreak and more`, /can’t be used/], ["x1y2z3".repeat(40), /can’t be used/]])("are refused with a reason: “%s”", (p, reason) => { expect(why(p)).toMatch(reason); });
  it("may contain the user name by chance, as long as the rest is long enough: mandal in mandalina", () => { expect(why("kavun-parke-mandalina-748", "mandal")).toBeNull(); expect(why("mandal-mandal-mandal-1", "mandal")).toMatch(/username/); expect(why("Kadooglu.Holding.26")).toMatch(/username/); });
  it("may contain a user name of two letters", () => { expect(why("banana-split-99", "an")).toBeNull(); });
});
describe("user names for new clients", () => {
  it.each([["Kadooglu Holding", "kadooglu"], ["Mandal Ajans", "mandal"], ["  Çınar Gıda A.Ş. ", "cinar"], ["The Quiet Room", "quiet"], ["İş Bankası", "bankasi"], ["Beymen", "beymen"]])("“%s” signs in as %s", (company, name) => { expect(suggestUsername(company)).toBe(name); expect(USERNAME.test(name)).toBe(true); });
  it("wait for a name", () => { expect([suggestUsername(""), suggestUsername("  ")]).toEqual(["", ""]); });
});
