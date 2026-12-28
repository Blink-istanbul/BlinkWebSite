import { describe, expect, it } from "vitest";
import { legal } from "@/content/legal";
import { defaultSettings } from "@/content/settings";
import { addressLines, telHref } from "@/lib/contact";
import { render } from "@/server/email/templates";

const c = defaultSettings.contact, street = "Maslak Mah. Ahi Evran Cad. No: 5/263";
describe("contact details", () => {
  it("are the studio's own, without a placeholder", () => { expect(c).toMatchObject({ email: "hello@blink-istanbul.com", phone: "+90 539 885 18 50", street, district: "Sarıyer" }); expect(JSON.stringify(defaultSettings)).not.toMatch(/example\.(com|org)/); });
  it("write the address the way each language does", () => { expect(addressLines(c, "tr")).toEqual([street, "Sarıyer / İstanbul"]); expect(addressLines(c, "en")).toEqual([street, "Sarıyer, Istanbul, Türkiye"]); });
  it("fall back to the city when there is no street", () => { expect(addressLines({ ...c, street: "" }, "tr")).toEqual(["İstanbul"]); expect(addressLines({ ...c, district: "" }, "tr")).toEqual([street, "İstanbul"]); });
  it("make a number every phone can dial", () => expect(telHref(c.phone)).toBe("tel:+905398851850"));
  it("close every email, in both versions", () => {
    for (const locale of ["tr", "en"] as const) {
      const m = render({ template: "lead_customer", to: "someone@example.com", locale, data: { ref: "BL-1", name: "Test Person" } }, c), where = addressLines(c, locale).join(", ");
      for (const v of [where, c.phone, c.email]) { expect(m.html, v).toContain(v); expect(m.text, v).toContain(v); } expect(m.text).toContain(`BLINK\n${where}\n${c.phone} · ${c.email}`);
    }
  });
  it("reach the legal texts through the settings", () => {
    for (const d of legal) for (const l of ["en", "tr"] as const) { const all = d.sections.map((s) => s.body[l]).join("\n"); expect(all, `${d.key} ${l}`).toContain("{email}"); expect(all, `${d.key} ${l}`).not.toMatch(/(LEGAL REVIEW|HUKUKİ İNCELEME):[^\]]*(contact address|iletişim adresi|başvuru adresi)/); }
  });
});
