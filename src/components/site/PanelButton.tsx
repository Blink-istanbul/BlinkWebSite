"use client";
import type { ReactNode } from "react";
import type { Locale } from "@/content/types";

/**
 * The way into the client panel: brings the sign-in up over the page (ClientPanel.tsx).
 * It is a real form to the login page, so it also works where nobody answers, for example before the scripts have loaded.
 */
export function PanelButton({ locale, className = "", form, children }: { locale: Locale; className?: string; form?: string; children: ReactNode }) {
  return (
    <form action="/client/login" className={form} onSubmit={(e) => { if (!dispatchEvent(new Event("blink:panel", { cancelable: true }))) e.preventDefault(); }}>
      {locale === "tr" && <input type="hidden" name="lang" value="tr" />}
      <button type="submit" aria-haspopup="dialog" className={className}>{children}</button>
    </form>
  );
}
