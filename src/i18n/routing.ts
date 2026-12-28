import { defineRouting } from "next-intl/routing";
import { defaultLocale, locales, pathnames } from "@/lib/routes";

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: "as-needed",
  // Language is the visitor's choice. We never redirect by location or browser headers.
  localeDetection: false,
  localeCookie: false, // the address says it all, so nothing needs to be stored
  // hreflang lives in page metadata, where translated slugs are known.
  alternateLinks: false,
  pathnames,
});
