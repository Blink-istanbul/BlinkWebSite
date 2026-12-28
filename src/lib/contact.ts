import type { Settings } from "@/content/settings";
import type { Locale } from "@/content/types";

type Contact = Settings["contact"];
/** The address as it goes on an envelope: "Sarıyer / İstanbul" in Turkish, commas in English. Without a street only the city is shown. */
export const addressLines = (c: Contact, l: Locale): string[] => c.street ? [c.street, [c.district, c.city[l]].filter(Boolean).join(l === "tr" ? " / " : ", ")] : [c.city[l]];
export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;
