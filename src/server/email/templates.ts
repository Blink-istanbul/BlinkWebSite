import type { Settings } from "@/content/settings";
import { addressLines } from "@/lib/contact";
import { panelUrl } from "../env";

type Base = { to: string; locale: "en" | "tr"; replyTo?: string };
export type Mail = Base & (
  | { template: "lead_admin"; data: { ref: string; kind: string; name: string; email: string; company?: string | null; needs: string[]; budget?: string | null; timeline?: string | null; description?: string | null; files: number; leadId: string } }
  | { template: "lead_customer"; data: { ref: string; name: string } }
  | { template: "reset" | "invite"; data: { url: string; username: string } }
);

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const layout = (locale: "en" | "tr", body: string, c: Settings["contact"]) => `<!doctype html><html lang="${locale}"><body style="margin:0;background:#F5F3EF;color:#090909;font-family:Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:48px 24px"><table role="presentation" width="100%" style="max-width:560px;margin:0 auto"><tr><td>
<p style="font-size:26px;font-weight:700;letter-spacing:-1px;margin:0 0 40px">BLINK<span style="color:#FF4D00">.</span></p>${body}
<p style="font-size:12px;color:#747474;margin:56px 0 0;border-top:1px solid #d9d5cd;padding-top:16px;line-height:1.6">BLINK<br>${esc(addressLines(c, locale).join(", "))}<br>${[c.phone, c.email].filter(Boolean).map(esc).join(" · ")}</p></td></tr></table></td></tr></table></body></html>`;
const p = (s: string) => `<p style="font-size:16px;line-height:1.55;margin:0 0 16px">${s}</p>`;
const h = (s: string) => `<h1 style="font-size:32px;line-height:1.05;letter-spacing:-1px;margin:0 0 24px">${s}</h1>`;
const btn = (url: string, label: string) => `<p style="margin:32px 0"><a href="${esc(url)}" style="background:#090909;color:#F5F3EF;padding:16px 24px;text-decoration:none;font-weight:600;display:inline-block">${label}</a></p>`;
/** The one thing people need to keep from these emails. */
const who = (tr: boolean, name: string) => p(`${tr ? "Kullanıcı adınız" : "Your username"}: <strong>${esc(name)}</strong>`);
const strip = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g, "$2: $1").replace(/<br>/g, "\n").replace(/<\/(p|h1|tr)>/g, "\n\n").replace(/<[^>]+>/g, "").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/\n{3,}/g, "\n\n").trim();

/** Every email ends with the address, phone and email from the settings. */
export function render(m: Mail, contact: Settings["contact"]): { subject: string; html: string; text: string } {
  const tr = m.locale === "tr";
  let subject = "", body = "";
  switch (m.template) {
    case "lead_admin": {
      const d = m.data;
      subject = `[${d.ref}] ${d.kind}: ${d.company || d.name}`;
      const rows = [["Name", d.name], ["Email", d.email], ["Company", d.company], ["Needs", d.needs.join(", ")], ["Budget", d.budget], ["Timeline", d.timeline], ["Files", d.files || null]].filter((r) => r[1]);
      body = h("New inquiry") + `<table role="presentation" width="100%" style="font-size:15px;line-height:1.5">${rows.map(([k, v]) => `<tr><td style="color:#747474;padding:6px 16px 6px 0;vertical-align:top;width:90px">${k}</td><td style="padding:6px 0">${esc(v)}</td></tr>`).join("")}</table>` + (d.description ? `<p style="font-size:16px;line-height:1.55;margin:24px 0;white-space:pre-line">${esc(d.description)}</p>` : "") + btn(`${panelUrl("admin")}/admin/leads/${d.leadId}`, "Open in admin");
      break;
    }
    case "lead_customer": {
      const first = esc(m.data.name.split(" ")[0]);
      subject = tr ? `Mesajınız bize ulaştı (${m.data.ref})` : `We got it (${m.data.ref})`;
      body = tr
        ? h(`Teşekkürler ${first}.`) + p("Mesajınız ulaştı, bir insan okuyacak. Eklemek istediğiniz bir şey olursa bu e-postayı yanıtlamanız yeterli.") + p(`Referans numaranız: <strong>${esc(m.data.ref)}</strong>`)
        : h(`Thank you, ${first}.`) + p("Your message arrived and a person will read it. If you think of something else, just reply to this email.") + p(`Your reference: <strong>${esc(m.data.ref)}</strong>`);
      break;
    }
    case "reset":
      subject = tr ? "BLINK şifrenizi yenileyin" : "Reset your BLINK password";
      body = h(tr ? "Şifrenizi yenileyin." : "Reset your password.") + p(tr ? "Bağlantı iki saat geçerlidir. Bu isteği siz yapmadıysanız e-postayı yok sayabilirsiniz." : "The link works for two hours. If you didn't ask for this, you can ignore this email.") + who(tr, m.data.username) + btn(m.data.url, tr ? "Yeni şifre belirle" : "Choose a new password");
      break;
    case "invite":
      subject = tr ? "BLINK müşteri paneliniz hazır" : "Your BLINK portal is ready";
      body = h(tr ? "Müşteri paneliniz hazır." : "Your portal is ready.") + p(tr ? "Projeleriniz, dosyalarınız ve belgeleriniz tek bir yerde. Başlamak için bir şifre belirleyin." : "Your projects, files and documents in one place. Choose a password to get started.") + who(tr, m.data.username) + btn(m.data.url, tr ? "Şifre belirle" : "Set your password");
  }
  const html = layout(m.locale, body, contact);
  return { subject, html, text: strip(html) };
}
