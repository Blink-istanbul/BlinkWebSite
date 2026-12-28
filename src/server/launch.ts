import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { defaultSettings } from "@/content/settings";
import { siteUrl as site } from "@/lib/routes";
import { backupText, type Report } from "@/lib/backup";
import type { Say } from "@/lib/say";
import type { Session } from "./auth";
import { getSettings } from "./content";
import { googleReady } from "./drive/google";
import { env } from "./env";
import { launchFacts } from "./repos/admin";

export type Check = { ok: boolean; title: string; text: string; href?: string };
/** What the nightly backup on the server wrote about itself, beside the uploads. A computer on which the site is only looked at has none. */
const lastBackup = () => readFile(path.resolve(/* turbopackIgnore: true */ process.cwd(), env.uploadDir, "..", "backup.json"), "utf8").then((t) => JSON.parse(t) as Report).catch(() => null);
/** The honest list: what is still a placeholder, a demo or not connected. */
export async function launchList(s: Session, a: Say): Promise<Check[]> {
  const [f, x, b] = await Promise.all([launchFacts(s), getSettings(), lastBackup()]), backup = backupText(b, a, s.locale), c = x.contact, soc = Object.entries(c.social).filter(([k, v]) => !v || v === (defaultSettings.contact.social as Record<string, string>)[k]).map(([k]) => k);
  const google = [[c.postal, a("postal code", "posta kodu")], [c.opens, a("opening hours", "çalışma saatleri")], [c.map, a("map link", "harita bağlantısı")], [c.geo, a("position", "konum")]].filter(([v]) => !v).map(([, n]) => n);
  return [
    { ok: !/@example\./.test(c.email), title: a("Contact email", "İletişim e-postası"), text: a("The site still shows a placeholder address.", "Sitede hâlâ örnek adres görünüyor."), href: "/admin/settings#contact" },
    { ok: !soc.length, title: a("Social links", "Sosyal bağlantılar"), text: `${a("Missing profile address", "Profil adresi eksik")}: ${soc.join(", ")}`, href: "/admin/settings#contact" },
    { ok: Boolean(c.map), title: a("Google Business Profile", "Google İşletme Profili"), text: `${a("Open the profile, then enter the same here. Missing", "Profili açın, sonra aynısını buraya girin. Eksik")}: ${google.join(", ")}`, href: "/admin/settings#contact" },
    { ok: !(f.demo && x.visibility.demo), title: a("Concept work", "Konsept işler"), text: a(`${f.demo} concept projects and experiments are public. Keep them, labelled as concepts, or hide them.`, `${f.demo} konsept proje ve deney yayında. Konsept etiketiyle bırakın ya da gizleyin.`), href: "/admin/settings#visibility" },
    { ok: !f.pending, title: a("Demo images", "Demo görseller"), text: a(`${f.pending} files are temporary CGI waiting for final footage.`, `${f.pending} dosya, nihai çekimleri bekleyen geçici CGI.`), href: "/admin/media?approval=demo" },
    { ok: !f.permission, title: a("Client films", "Müşteri filmleri"), text: a(`${f.permission} files from client films are waiting for approval. Get written permission from the brand, the people in the film and the music rights holder, then mark them as approved.`, `Müşteri filmlerinden ${f.permission} dosya onay bekliyor. Markadan, filmdeki kişilerden ve müzik hakkı sahibinden yazılı izin alın, sonra onaylı olarak işaretleyin.`), href: "/admin/media?approval=pending" },
    { ok: !f.facts, title: a("Articles", "Yazılar"), text: a(`${f.facts} articles have facts to verify. They stay out of search engines until then.`, `${f.facts} yazıda doğrulanacak bilgi var. O zamana kadar arama motorlarına kapalılar.`), href: "/admin/content/articles" },
    { ok: x.legal.reviewed, title: a("Legal texts", "Yasal metinler"), text: a("Privacy, cookies and terms are drafts. A lawyer has to review them.", "Gizlilik, çerez ve koşullar taslak. Bir hukukçunun incelemesi gerekiyor."), href: "/admin/settings#legal" },
    { ok: f.logos > 0, title: a("Client logos", "Müşteri logoları"), text: a("None approved, so the section is hidden. That’s fine for launch.", "Onaylı logo yok, bölüm gizli. Yayın için engel değil."), href: "/admin/content/logos" },
    { ok: Boolean(c.calendly), title: "Calendly", text: a("No booking link. Visitors see the meeting request form instead.", "Randevu bağlantısı yok. Ziyaretçiler toplantı isteği formunu görüyor."), href: "/admin/settings#contact" },
    { ok: env.auth === "supabase" && Boolean(env.supabaseUrl && env.supabaseServiceKey), title: a("Login: Supabase", "Giriş: Supabase"), text: a("Local demo login is active.", "Yerel demo girişi etkin.") },
    { ok: googleReady(), title: "Google Drive", text: a("No Google account is connected. Archive and Documents only show local demo folders.", "Google hesabı bağlı değil. Arşiv ve Belgeler yalnızca yerel demo klasörlerini gösteriyor."), href: "/admin/settings#drive" },
    { ok: env.email === "resend" && Boolean(env.resendKey && env.leadNotifyTo), title: a("Email: Resend", "E-posta: Resend"), text: a("Emails are written to a local folder. Nothing is sent.", "E-postalar yerel bir klasöre yazılıyor. Hiçbir şey gönderilmiyor."), href: "/admin/audit#mail" },
    { ok: !backup, title: a("Nightly backup", "Gece yedeği"), text: backup ?? "" },
    { ok: Boolean(process.env.NEXT_PUBLIC_GTM_ID || process.env.NEXT_PUBLIC_GA4_ID), title: "Analytics", text: a("No measurement is connected.", "Ölçüm bağlı değil.") },
    { ok: /^https:/.test(site), title: a("Domain", "Alan adı"), text: a(`The site address is ${site}.`, `Site adresi ${site}.`) },
  ];
}
