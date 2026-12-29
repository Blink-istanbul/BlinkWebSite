import type { Locale } from "@/content/types";
import type { Phase, State } from "./tasks";
/** Portal and admin copy lives next to the markup in both languages: const a = say(locale); a("Leads", "Talepler"). */
export const say = (locale: Locale) => (en: string, tr: string) => (locale === "tr" ? tr : en);
export type Say = ReturnType<typeof say>;
/** Names are set in capitals, and only Turkish turns i into İ. A Turkish letter or an everyday Turkish word tells: "Reklam Filmi" becomes REKLAM FİLMİ, "The Art of Desire" keeps its plain I. */
const TURKISH = /[çğıöşüÇĞİÖŞÜ]|\b(ve|ile|bir|yeni|reklam|filmi|filmleri|dijital|lansman|proje|projesi|projeleri|serisi|belgesel|belgeseli|vitrin|marka|kimlik|kurumsal|sosyal|medya|etkinlik|sergisi|sezon|ilkbahar|sonbahar|bahar|bayram|ramazan|anneler|babalar|sevgililer|hikaye|hikayesi|hikayeleri|gecesi|deniz)\b/i;
export const langOf = (name: string) => (TURKISH.test(name) ? "tr" : "en");

const label = (o: Record<string, [string, string]>) => (locale: Locale, k: string | null | undefined) => (k && o[k] ? o[k][locale === "tr" ? 1 : 0] : (k ?? ""));
export const projectStatus = { proposal: ["Proposal", "Teklif"], approved: ["Approved", "Onaylandı"], pre_production: ["Pre-production", "Ön prodüksiyon"], in_production: ["In production", "Prodüksiyonda"], post_production: ["Post production", "Post prodüksiyon"], delivery: ["In delivery", "Teslim aşamasında"], completed: ["Completed", "Tamamlandı"], archived: ["Archived", "Arşivlendi"] } as Record<string, [string, string]>;
/** The same stages as names of a part of the plan, and the four states of a step. Both sides read the same plan, so "waiting" says who is meant. */
export const lPhase = (l: Locale, k: Phase) => ({ pre_production: ["Pre-production", "Ön prodüksiyon"], in_production: ["Production", "Prodüksiyon"], post_production: ["Post production", "Post prodüksiyon"], delivery: ["Delivery", "Teslim"] })[k][l === "tr" ? 1 : 0];
export const lState = (l: Locale, k: State, studio = false) => ({ todo: ["To do", "Yapılacak"], doing: ["In progress", "Devam ediyor"], waiting: studio ? ["Waiting for the client", "Müşteriyi bekliyor"] : ["Waiting for you", "Sizi bekliyor"], done: ["Done", "Tamamlandı"] })[k][l === "tr" ? 1 : 0];
/** The same four states for a whole project: one that has no finished step yet isn't "to do", it hasn't begun. */
export const lStand = (l: Locale, k: State) => (k === "todo" ? (l === "tr" ? "Başlamadı" : "Not started") : k === "done" ? (l === "tr" ? "Tamamlandı" : "Completed") : lState(l, k));
export const leadStage = { new: ["New", "Yeni"], contacted: ["Contacted", "İletişime geçildi"], meeting_scheduled: ["Meeting scheduled", "Toplantı planlandı"], brief_received: ["Brief received", "Brief alındı"], proposal_sent: ["Proposal sent", "Teklif gönderildi"], negotiation: ["Negotiation", "Görüşülüyor"], won: ["Won", "Kazanıldı"], lost: ["Lost", "Kaybedildi"] } as Record<string, [string, string]>;
export const leadKind = { project: ["Project", "Proje"], agency: ["Agency", "Ajans"], meeting: ["Meeting", "Toplantı"], contact: ["Message", "Mesaj"] } as Record<string, [string, string]>;
export const money = { draft: ["Draft", "Taslak"], sent: ["Sent", "Gönderildi"], approved: ["Approved", "Onaylandı"], declined: ["Declined", "Reddedildi"], expired: ["Expired", "Süresi doldu"], paid: ["Paid", "Ödendi"], overdue: ["Overdue", "Gecikti"], void: ["Void", "İptal"] } as Record<string, [string, string]>;
export const fileCategory = { project: ["Whole project", "Projenin tümü"], archive: ["Archive", "Arşiv"], video: ["Video", "Video"], photo: ["Photography", "Fotoğraf"], document: ["Documents", "Belgeler"], contract: ["Contracts", "Sözleşmeler"] } as Record<string, [string, string]>;
export const roleName = { super_admin: ["Super Admin", "Süper Yönetici"], admin: ["Admin", "Yönetici"], editor: ["Editor", "Editör"], sales_manager: ["Sales Manager", "Satış Yöneticisi"], client: ["Client", "Müşteri"] } as Record<string, [string, string]>;
export const lStatus = label(projectStatus), lStage = label(leadStage), lKind = label(leadKind), lMoney = label(money), lFile = label(fileCategory), lRole = label(roleName);

const tag = (l: Locale) => (l === "tr" ? "tr-TR" : "en-US");
export const fDate = (l: Locale, d: string | Date | null | undefined) => (d ? new Intl.DateTimeFormat(tag(l), { dateStyle: "medium", ...(typeof d === "string" && d.length === 10 ? { timeZone: "UTC" } : { timeZone: "Europe/Istanbul" }) }).format(new Date(d)) : "–");
/** Short day for lists: "Dec 30", with the year only when it isn't this one. */
export const fDay = (l: Locale, d: string, today: string) => new Intl.DateTimeFormat(tag(l), { day: "numeric", month: "short", ...(d.slice(0, 4) === today.slice(0, 4) ? {} : { year: "numeric" }), timeZone: "UTC" }).format(new Date(d));
/** From one day to another, as short as it can be said: "Dec 19–28", "19–28 Ara", "28 Ara – 4 Oca 2027". */
export const fSpan = (l: Locale, a: string | null, b: string | null, today: string) => {
  if (!a || !b || a === b) return a ?? b ? fDay(l, (a ?? b)!, today) : "";
  if (a.slice(0, 7) !== b.slice(0, 7)) return `${fDay(l, a, a.slice(0, 4) === b.slice(0, 4) ? b : today)} – ${fDay(l, b, today)}`;
  return l === "tr" ? `${Number(a.slice(8))}–${fDay(l, b, today)}` : `${fDay(l, a, b)}–${Number(b.slice(8))}${b.slice(0, 4) === today.slice(0, 4) ? "" : `, ${b.slice(0, 4)}`}`;
};
export const fPercent = (l: Locale, share: number) => new Intl.NumberFormat(tag(l), { style: "percent", maximumFractionDigits: 0 }).format(share);
export const fMonth = (l: Locale, d: string) => new Intl.DateTimeFormat(tag(l), { month: "short", timeZone: "UTC" }).format(new Date(d));
export const fLength = (ms: number) => { const s = Math.round(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${String(s % 60).padStart(2, "0")}`; };
export const fTime = (l: Locale, d: string | Date) => new Intl.DateTimeFormat(tag(l), { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" }).format(new Date(d));
export const fMoney = (l: Locale, n: number | null, c: string) => (n === null ? "–" : new Intl.NumberFormat(tag(l), { style: "currency", currency: c, maximumFractionDigits: 0 }).format(n));
export const fSize = (l: Locale, n: number | null) => { const f = (x: number) => x.toLocaleString(l === "tr" ? "tr-TR" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); return n === null ? "" : n > 1e9 ? `${f(n / 1e9)} GB` : n > 1e6 ? `${f(n / 1e6)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`; };
/** A file name as a title: no ending, no underscores, and without the project's name in front when it says nothing new. */
export const niceName = (file: string, project?: string | null) => {
  const n = file.replace(/\.[a-z0-9]{1,5}$/i, "").replace(/_+/g, " ").replace(/\s+[-–]\s+/g, ", ").replace(/\s{2,}/g, " ").trim() || file;
  const rest = project && n.toLowerCase().startsWith(project.toLowerCase()) ? n.slice(project.length).replace(/^[\s,.:-]+/, "") : "";
  return rest ? rest[0].toUpperCase() + rest.slice(1) : n;
};
