"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Whoever comes back to the page sees what the studio has ticked in the meantime. */
export function Fresh() {
  const router = useRouter();
  useEffect(() => {
    let at = Date.now();
    const look = () => { if (document.visibilityState === "visible" && Date.now() - at > 3000) { at = Date.now(); router.refresh(); } };
    addEventListener("focus", look); document.addEventListener("visibilitychange", look);
    return () => { removeEventListener("focus", look); document.removeEventListener("visibilitychange", look); };
  }, [router]);
  return null;
}
