import { connect } from "../lib-db.mjs";
import { Stop, ask, call, env, file, longUrl, setEnv, setState, sleep, state, write } from "./common.mjs";
import { account, domain } from "./setup.mjs";

const RESEND = process.env.RESEND_API ?? "https://api.resend.com", REGION = "eu-west-1";

/** The two emails Supabase sends: one text in both languages, because it doesn't know which one the person reads. */
function templates(c) {
  const p = (s, more = "") => `<p style="font-size:16px;line-height:1.55;margin:0 0 16px;${more}">${s}</p>`, soft = "color:#747474";
  const page = (type, h, tr, en, name, label) => `<!doctype html><html lang="tr"><body style="margin:0;background:#F5F3EF;color:#090909;font-family:Helvetica,Arial,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:48px 24px"><table role="presentation" width="100%" style="max-width:560px;margin:0 auto"><tr><td>
<p style="font-size:26px;font-weight:700;letter-spacing:-1px;margin:0 0 40px">BLINK<span style="color:#FF4D00">.</span></p><h1 style="font-size:32px;line-height:1.05;letter-spacing:-1px;margin:0 0 24px">${h}</h1>${p(tr)}${name}
<p style="margin:32px 0"><a href="{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=${type}" style="background:#090909;color:#F5F3EF;padding:16px 24px;text-decoration:none;font-weight:600;display:inline-block">${label}</a></p>${p(en, soft)}
<p style="font-size:12px;color:#747474;margin:56px 0 0;border-top:1px solid #d9d5cd;padding-top:16px;line-height:1.6">BLINK<br>${[c.phone, c.email].filter(Boolean).join(" · ")}</p></td></tr></table></td></tr></table></body></html>`;
  return {
    mailer_subjects_invite: "BLINK paneliniz hazır / Your BLINK portal is ready",
    mailer_templates_invite_content: page("invite", "Paneliniz hazır.", "Başlamak için bir şifre belirleyin. Bağlantı 24 saat geçerlidir.", "Your portal is ready. Choose a password to get started. The link works for 24 hours.", `{{ if .Data.username }}${p("Kullanıcı adınız / Your username: <strong>{{ .Data.username }}</strong>")}{{ end }}`, "Şifre belirle / Set your password"),
    mailer_subjects_recovery: "BLINK şifrenizi yenileyin / Reset your BLINK password",
    mailer_templates_recovery_content: page("recovery", "Şifrenizi yenileyin.", "Bağlantı 24 saat geçerlidir. Bu isteği siz yapmadıysanız e-postayı yok sayabilirsiniz.", "Reset your password. The link works for 24 hours. If you didn’t ask for this, you can ignore this email.", "", "Yeni şifre belirle / Choose a new password"),
  };
}
const sheet = (site, records) => `# E-posta için DNS kayıtları

Alan adı: ${site}
Bunları alan adınızı yönettiğiniz yerde **ekleyin**. Var olan kayıtları silmeyin ve değiştirmeyin: hello@${site} kutunuz onlarla çalışıyor.

| Tür | Ad | Değer | Öncelik |
| --- | --- | --- | --- |
${records.map((r) => `| ${r.type} | ${r.name} | ${r.value} | ${r.priority ?? ""} |`).join("\n")}
`;

export async function mail() {
  const site = await domain(), e = env(); if (!state().setup) throw new Stop("Önce Supabase tarafını kurun: npm run live -- setup");
  const key = await ask("Resend API anahtarı (yapıştırıp Enter’a basın, ekranda görünmez)", { hidden: true, check: (v) => (/^re_\S{8,}$/.test(v) ? null : "Resend anahtarları re_ ile başlar.") }), rs = (m, w, b) => call(RESEND, key, m, w, b);
  const known = (await rs("GET", "/domains")).data.find((d) => d.name === site) ?? await rs("POST", "/domains", { name: site, region: REGION });
  let d = await rs("GET", `/domains/${known.id}`);
  if (d.status !== "verified") {
    write("dns-eposta.md", sheet(site, d.records)); console.log(`\n${sheet(site, d.records)}\nAynı liste burada da duruyor: ${file("dns-eposta.md")}\nKayıtlara bakılıyor…`);
    for (let i = 0; i < 4 && d.status !== "verified"; i++) { await rs("POST", `/domains/${d.id}/verify`); await sleep(Number(process.env.BLINK_POLL ?? 6000)); d = await rs("GET", `/domains/${d.id}`); }
    if (d.status !== "verified") { console.log("\nKayıtlar henüz görünmüyor. Ekledikten sonra yarım saat bekleyip aynı komutu yeniden çalıştırın."); return false; }
  }
  // The site gets a key that can send from this domain and do nothing else.
  const { token } = await rs("POST", "/api-keys", { name: "blink-site", permission: "sending_access", domain_id: d.id });
  setEnv({ RESEND_API_KEY: token }); console.log("✓ Alan adı doğrulandı, site e-posta gönderebilir.\n\nŞimdi aynı göndericiyi panellerin şifre e-postaları için de ayarlayalım.");
  const c = await connect(longUrl(e), e); let contact; try { contact = (await c.query("select value from settings where key = 'contact'")).rows[0]?.value ?? {}; } finally { await c.end(); }
  const sb = await account(state().supabase.ref); await sb("PATCH", `/projects/${state().supabase.ref}/config/auth`, { smtp_host: "smtp.resend.com", smtp_port: "465", smtp_user: "resend", smtp_pass: token, smtp_sender_name: "BLINK", smtp_admin_email: `hello@${site}`, ...templates(contact) });
  setState({ mail: new Date().toISOString() });
  console.log("✓ Davet ve şifre e-postaları BLINK adıyla gidecek.\n\nTam yetkili Resend anahtarını ve Supabase erişim anahtarını artık silebilirsiniz. Sitenin kullandığı anahtar yalnızca gönderebilir.\nAyarların siteye ulaşması için: npm run live -- settings");
  return true;
}
