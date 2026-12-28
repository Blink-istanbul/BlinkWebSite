import { describe, expect, it } from "vitest";
import { defaultSettings } from "@/content/settings";
import { tidyUsername, USERNAME } from "@/lib/username";
import { render } from "@/server/email/templates";

describe("user names", () => {
  it.each([["maison", "maison"], ["  MAISON ", "maison"], ["Ayşe Yılmaz", "ayse.yilmaz"], ["IŞIK", "isik"], ["İnci  Çağlar", "inci.caglar"], ["Someone@Example.com", "someone@example.com"]])("reads “%s” kindly", (typed, name) => { expect(tidyUsername(typed)).toBe(name); });
  it.each(["abc", "ayse.yilmaz", "halo-motors", "studio_2", "x".repeat(40)])("accepts %s", (n) => { expect(USERNAME.test(n)).toBe(true); });
  it.each(["", "ab", ".abc", "abc.", "a b c", "ayşe", "Maison", "a@b.com", "x".repeat(41), "abc\n"])("refuses “%s”", (n) => { expect(USERNAME.test(n)).toBe(false); });
  it.each(["en", "tr"] as const)("stand in the mails about the password (%s)", (locale) => {
    for (const template of ["invite", "reset"] as const) { const m = render({ template, to: "someone@example.com", locale, data: { url: "https://www.example.com/client/reset?token=x", username: "ayse.yilmaz" } }, defaultSettings.contact); expect(m.html).toContain("ayse.yilmaz"); expect(m.html).toContain(locale === "tr" ? "Kullanıcı adınız" : "Your username"); }
  });
});
