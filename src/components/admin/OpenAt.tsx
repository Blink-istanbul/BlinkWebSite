"use client";
import { useEffect } from "react";

/** Unfolds a row when the address points at it. The browser does that only on a full page load, not when a link inside the panel leads here. */
export function OpenAt({ id }: { id: string }) {
  useEffect(() => {
    const look = () => { const row = document.getElementById(id); if (location.hash === `#${id}` && row instanceof HTMLDetailsElement && !row.open) { row.open = true; row.scrollIntoView(); } };
    look(); addEventListener("hashchange", look); return () => removeEventListener("hashchange", look);
  }, [id]);
  return null;
}
