"use client";
/**
 * Consent-aware analytics. Events carry ids and step numbers only. Free text, names,
 * e-mail addresses, budgets and file names never pass through here.
 */
export type EventName = "showreel_played" | "showreel_completed" | "film_played" | "film_completed" | "project_viewed" | "service_viewed" | "contact_cta_clicked" | "brief_started" | "brief_step_completed" | "brief_submitted" | "agency_partnership_requested" | "meeting_booked" | "email_clicked";
type Props = { id?: string; step?: number; locale?: string };
type Consent = { analytics: boolean; marketing: boolean };

export const IDS = {
  gtm: process.env.NEXT_PUBLIC_GTM_ID || "", ga4: process.env.NEXT_PUBLIC_GA4_ID || "", meta: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID || "", linkedinConversion: process.env.NEXT_PUBLIC_LINKEDIN_CONVERSION_ID || "",
};
export const configured = Boolean(IDS.gtm || IDS.ga4 || IDS.meta || IDS.linkedin);
const KEY = "blink_consent";
const DAYS = 180;
type W = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; fbq?: ((...a: unknown[]) => void) & { q?: unknown[]; callMethod?: unknown; loaded?: boolean; version?: string; push?: unknown }; lintrk?: (a: string, b: object) => void; _linkedin_data_partner_ids?: string[]; __blinkEvents?: { name: string; props: Props }[] };
const w = () => window as W;

export function readConsent(): Consent | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${KEY}=([01])([01])`));
  return m ? { analytics: m[1] === "1", marketing: m[2] === "1" } : null;
}
export function writeConsent(c: Consent) {
  const before = readConsent();
  document.cookie = `${KEY}=${Number(c.analytics)}${Number(c.marketing)}; path=/; max-age=${DAYS * 86400}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
  // Withdrawing consent means the scripts have to go: the only reliable way is a fresh page.
  if (before && ((before.analytics && !c.analytics) || (before.marketing && !c.marketing))) { location.reload(); return; }
  load(c);
}

const add = (src: string) => { if (document.querySelector(`script[src="${src}"]`)) return; const s = document.createElement("script"); s.async = true; s.src = src; document.head.append(s); };
let started = false;
export function load(c: Consent | null) {
  if (!c || !configured) return;
  const win = w();
  win.dataLayer ??= [];
  // gtag must push the arguments object itself.
  win.gtag ??= function gtag() { win.dataLayer!.push(arguments); }; // eslint-disable-line prefer-rest-params
  const state = (b: boolean) => (b ? "granted" : "denied");
  win.gtag("consent", started ? "update" : "default", { analytics_storage: state(c.analytics), ad_storage: state(c.marketing), ad_user_data: state(c.marketing), ad_personalization: state(c.marketing) });
  if (!started) win.gtag("js", new Date());
  started = true;
  if (c.analytics && IDS.ga4) { add(`https://www.googletagmanager.com/gtag/js?id=${IDS.ga4}`); win.gtag("config", IDS.ga4, { anonymize_ip: true }); }
  if ((c.analytics || c.marketing) && IDS.gtm) { win.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" }); add(`https://www.googletagmanager.com/gtm.js?id=${IDS.gtm}`); }
  if (c.marketing && IDS.meta && !win.fbq) {
    const q = function (...a: unknown[]) { q.q!.push(a); } as NonNullable<W["fbq"]>; q.q = []; q.loaded = true; q.version = "2.0"; q.push = q; win.fbq = q;
    add("https://connect.facebook.net/en_US/fbevents.js"); win.fbq("init", IDS.meta); win.fbq("track", "PageView");
  }
  if (c.marketing && IDS.linkedin) { win._linkedin_data_partner_ids = [IDS.linkedin]; add("https://snap.licdn.com/li.lms-analytics/insight.min.js"); }
}

const LEADS: EventName[] = ["brief_submitted", "agency_partnership_requested", "meeting_booked"];
export function track(name: EventName, props: Props = {}) {
  if (typeof window === "undefined") return;
  if (process.env.NODE_ENV !== "production" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) (w().__blinkEvents ??= []).push({ name, props });
  const c = readConsent();
  if (!c || !configured) return;
  if (c.analytics) { if (IDS.ga4) w().gtag?.("event", name, props); if (IDS.gtm) w().dataLayer?.push({ event: name, ...props }); }
  if (c.marketing && LEADS.includes(name)) { w().fbq?.("track", name === "meeting_booked" ? "Schedule" : "Lead"); if (IDS.linkedinConversion) w().lintrk?.("track", { conversion_id: Number(IDS.linkedinConversion) }); }
}
