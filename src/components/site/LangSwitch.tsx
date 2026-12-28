"use client";
import { usePathname } from "next/navigation";
import type { Locale } from "@/content/types";
import { swapLocale } from "@/lib/routes";

/** Keeps the visitor on the same page. Translated slugs come from the page's own hreflang links. */
export function LangSwitch({ locale, label, className = "" }: { locale: Locale; label: string; className?: string }) {
  const other: Locale = locale === "en" ? "tr" : "en", pathname = usePathname();
  const real = typeof window === "undefined" ? pathname : window.location.pathname;
  return (
    <a href={swapLocale(real, other)} hrefLang={other} className={`inline-flex min-h-11 items-center gap-1.5 ${className}`}
      onClick={(e) => { const alt = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${other}"]`); if (alt && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); const u = new URL(alt.href); location.assign(u.pathname + location.search + location.hash); } }}>
      <span className="sr-only" lang={other}>{label}: </span><span className={locale === "en" ? "font-semibold" : "opacity-75"}>EN</span><span aria-hidden="true" className="opacity-75">/</span><span className={locale === "tr" ? "font-semibold" : "opacity-75"}>TR</span>
    </a>
  );
}
