"use client";
import { usePathname } from "next/navigation";
import type { Locale } from "@/content/types";
import { swapLocale, type Slugs } from "@/lib/routes";

/** Keeps the visitor on the same page, and on the same filter or section of it. */
export function LangSwitch({ locale, label, slugs, className = "" }: { locale: Locale; label: string; slugs: Slugs; className?: string }) {
  const other: Locale = locale === "en" ? "tr" : "en", pathname = usePathname();
  const href = swapLocale(typeof window === "undefined" ? pathname : window.location.pathname, other, slugs);
  return (
    <a href={href} hrefLang={other} className={`inline-flex min-h-11 items-center gap-1.5 ${className}`}
      onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); location.assign(href + location.search + location.hash); } }}>
      <span className="sr-only" lang={other}>{label}: </span><span className={locale === "en" ? "font-semibold" : "opacity-75"}>EN</span><span aria-hidden="true" className="opacity-75">/</span><span className={locale === "tr" ? "font-semibold" : "opacity-75"}>TR</span>
    </a>
  );
}
