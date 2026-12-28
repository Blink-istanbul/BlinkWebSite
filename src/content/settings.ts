import type { L } from "./types";
const t = (en: string, tr: string): L => ({ en, tr });

/** Defaults for the Settings area of the admin. Values marked placeholder show up in the launch checklist. */
export const defaultSettings = {
  contact: {
    email: "hello@blink-istanbul.com",
    phone: "+90 539 885 18 50",
    /** Street line and district are the same in both languages. Without a street the site shows only the city. */
    street: "Maslak Mah. Ahi Evran Cad. No: 5/263",
    district: "Sarıyer",
    postal: "",
    city: t("Istanbul, Türkiye", "İstanbul"),
    /** Public booking link. When set, the meeting section shows the calendar instead of the request form. */
    calendly: "",
    /** The same values as in the Google Business Profile. What is empty stays out of the page and out of the data for search engines. */
    opens: "", closes: "", // Monday to Friday, "09:30"
    map: "", // the profile on Google Maps. Until then the contact page links to a search for the address
    geo: "", // latitude and longitude, copied from Google Maps
    social: { instagram: "", linkedin: "", vimeo: "", behance: "" }, // hidden on the site until the real profile addresses are entered in the panel
  },
  showreel: { loop: "showreel-loop", full: "showreel" },
  budgets: {
    usd: [
      { value: "under-2500", label: "Under $2,500" }, { value: "2500-5000", label: "$2,500 – $5,000" }, { value: "5000-10000", label: "$5,000 – $10,000" },
      { value: "10000-25000", label: "$10,000 – $25,000" }, { value: "25000-50000", label: "$25,000 – $50,000" }, { value: "50000-plus", label: "$50,000+" }, { value: "discuss", label: "Let’s Discuss" },
    ],
    try: [
      { value: "try-1", label: "100.000 TL altı" }, { value: "try-2", label: "100.000 – 250.000 TL" }, { value: "try-3", label: "250.000 – 500.000 TL" },
      { value: "try-4", label: "500.000 – 1.000.000 TL" }, { value: "try-5", label: "1.000.000 – 2.500.000 TL" }, { value: "try-6", label: "2.500.000 TL üzeri" }, { value: "discuss", label: "Konuşalım" },
    ],
  },
  seo: {
    title: t("BLINK | Creative Agency & AI Production Studio in Istanbul", "BLINK | Kreatif Ajans ve Yapay Zekâ Prodüksiyonu, İstanbul"),
    description: t("An independent creative agency and AI production studio in Istanbul. Ideas, campaigns and films for brands and agencies worldwide.", "İstanbul merkezli bağımsız kreatif ajans ve yapay zekâ prodüksiyon stüdyosu. Dünyanın her yerinden markalar ve ajanslar için fikir, kampanya ve film."),
  },
  /** Turning demo off hides every concept project, experiment and draft article that was seeded for launch. */
  visibility: { demo: true },
  legal: { reviewed: false },
};
export type Settings = typeof defaultSettings;
export type SettingKey = keyof Settings;
