"use client";
import { useCallback, useRef, useState } from "react";
import type { Locale } from "@/content/types";
import type { LeadInput } from "@/lib/lead-schema";

export type LeadError = { code: string; fields?: Record<string, string> };
const uuid = () => crypto.randomUUID?.() ?? "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16));

/** Where this visit started. Kept for the tab only, sent with an inquiry, never to analytics. */
export function rememberVisit() {
  try {
    if (sessionStorage.getItem("blink-visit")) return;
    const q = new URLSearchParams(location.search), utm = Object.fromEntries([...q].filter(([k, v]) => k.startsWith("utm_") && v.length < 200).slice(0, 6));
    const ref = document.referrer && new URL(document.referrer).host !== location.host ? new URL(document.referrer).host : "";
    sessionStorage.setItem("blink-visit", JSON.stringify({ landing: location.pathname.slice(0, 300), source: (utm.utm_source || ref || "direct").slice(0, 120), utm }));
  } catch { /* storage blocked */ }
}
const visit = () => { try { return JSON.parse(sessionStorage.getItem("blink-visit") ?? "{}"); } catch { return {}; } };

/**
 * Sends one inquiry. The same idempotency key is reused on retry, so a double click or a lost
 * connection can't create two leads. `ref` is only set after the server confirmed it was stored.
 */
export function useLead(locale: Locale) {
  const key = useRef(""), started = useRef(0);
  const [state, setState] = useState<{ sending: boolean; ref: string; error: LeadError | null }>({ sending: false, ref: "", error: null });
  const arm = useCallback(() => { if (!started.current) started.current = Date.now(); }, []);
  const send = useCallback(async (data: LeadInput, files: File[], trap: string): Promise<LeadError | null> => {
    key.current ||= uuid(); started.current ||= Date.now();
    setState({ sending: true, ref: "", error: null });
    const body = new FormData();
    body.set("data", JSON.stringify(data)); body.set("meta", JSON.stringify({ ...visit(), locale, key: key.current, startedAt: started.current, trap }));
    files.forEach((f) => body.append("files", f));
    // The server refuses anything faster than a person. Autofill can be that fast, so wait instead of complaining.
    const wait = 2600 - (Date.now() - started.current); if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    let error: LeadError;
    try {
      const r = await fetch("/api/inquiry", { method: "POST", body }), j = await r.json().catch(() => null);
      if (r.ok && j?.ok && j.ref) { setState({ sending: false, ref: j.ref, error: null }); key.current = ""; return null; }
      error = { code: j?.error ?? "generic", fields: j?.fields };
    } catch { error = { code: "network" }; }
    setState({ sending: false, ref: "", error });
    return error;
  }, [locale]);
  const reset = useCallback(() => { key.current = ""; started.current = Date.now(); setState({ sending: false, ref: "", error: null }); }, []);
  return { ...state, send, arm, reset };
}
