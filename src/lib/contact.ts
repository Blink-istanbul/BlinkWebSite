import type { Settings } from "@/content/settings";
import type { Locale } from "@/content/types";

type Contact = Settings["contact"];
/** The address as it goes on an envelope: "Sarıyer / İstanbul" in Turkish, commas in English. Without a street only the city is shown. */
export const addressLines = (c: Contact, l: Locale): string[] => c.street ? [c.street, [[c.postal, c.district].filter(Boolean).join(" "), c.city[l]].filter(Boolean).join(l === "tr" ? " / " : ", ")] : [c.city[l]];
/** Who, where and which number: ends the description of the contact page, so the search result answers it already. */
export const inOneLine = (c: Contact, l: Locale) => [`BLINK, ${addressLines(c, l).join(", ")}`, c.phone].filter(Boolean).join(". ");
/** The studio on Google Maps: its own profile once the panel knows the link, until then a search for the address. */
export const mapHref = (c: Contact) => c.map || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressLines(c, "en").join(", "))}`;
export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;
