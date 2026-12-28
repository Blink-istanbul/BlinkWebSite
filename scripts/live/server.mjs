import { execFileSync } from "node:child_process";
import { resolve4, resolve6 } from "node:dns/promises";
import { chmodSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { ROOT } from "../lib-db.mjs";
import { Stop, ask, file, read, run, setState, sleep, state, today, write, yes } from "./common.mjs";
import { newPassword } from "./move.mjs";
import { describe, tryOut } from "./restore.mjs";
import { cloudNote, clouded, mailNote, oldAddress, oldSite, zone } from "./zone.mjs";

/** Stand-ins for a rehearsal without a server: another program instead of ssh, another folder instead of "/". */
const SSH = process.env.BLINK_SSH ?? "ssh"; export const AT = process.env.BLINK_SERVER_ROOT ?? "";
const KEY = file("ssh/key"), options = ["-i", KEY, "-o", `UserKnownHostsFile=${file("ssh/known_hosts")}`, "-o", "StrictHostKeyChecking=accept-new", "-o", "IdentitiesOnly=yes", "-o", "BatchMode=yes", "-o", "ConnectTimeout=15", "-o", "ServerAliveInterval=20", "-o", "Compression=yes"];
const host = () => { const h = state().server?.host; if (!h) throw new Stop("Sunucunun adresi henüz bilinmiyor: npm run live -- server"); return `root@${h}`; };
/** Runs one command on the server, as root and with the key of this computer. */
export const on = (command, o) => run(SSH, [...options, host(), command], { quiet: true, input: "", ...o });
export const send = (from, to, more = []) => run("rsync", ["-rlpt", "-e", [SSH, ...options].join(" "), ...more, from, `${host()}:${AT}${to}`], { quiet: true });

const ip4 = (v) => /^(\d{1,3}\.){3}\d{1,3}$/.test(v) && v.split(".").every((n) => Number(n) < 256);
/** Makes the key of this computer if there is none, waits until the server knows it, and prepares the server. */
export async function server(address) {
  if (address && !ip4(address)) throw new Stop("Sunucunun IP adresini yazın, örneğin 203.0.113.10");
  const ip = address ?? state().server?.host ?? (await ask("Sunucunun IP adresi", { check: (v) => (ip4(v) ? null : "IP adresi dört sayıdan oluşur, örneğin 203.0.113.10") }));
  setState({ server: { ...state().server, host: ip } });
  if (!existsSync(KEY)) { mkdirSync(path.dirname(KEY), { recursive: true, mode: 0o700 }); await run("ssh-keygen", ["-q", "-t", "ed25519", "-N", "", "-C", "blink", "-f", KEY], { quiet: true }); }
  let other = false; const knock = () => on("true").then(() => true, (e) => { other = /HOST IDENTIFICATION HAS CHANGED/.test(e.err ?? ""); return false; }), known = await knock();
  // A server that was set up afresh has a new identity. Any other reason would be a warning, so a person decides.
  if (other) {
    if (!(await yes("Bu adresteki sunucunun kimliği değişmiş. Sunucuyu az önce yeniden kurduysanız bu beklenen bir şey. Yeniden kurdunuz mu?"))) throw new Stop("O hâlde bağlanmayın ve sağlayıcınıza sorun.");
    rmSync(file("ssh/known_hosts"), { force: true });
  }
  if (!known && !(await knock())) {
    console.log(`Sunucu bu bilgisayarı henüz tanımıyor. Sağlayıcının panelinde sunucunun konsolunu açın, giriş yapın ve şu satırı çalıştırın:\n\nsudo sh -c "mkdir -p /root/.ssh; printf '\\n%s\\n' '${read("ssh/key.pub").trim()}' >> /root/.ssh/authorized_keys; echo 'PermitRootLogin prohibit-password' > /etc/ssh/sshd_config.d/00-blink.conf; systemctl restart ssh"\n\nBekleniyor…`);
    for (let i = 0; !(await knock()); i++) { if (i > 180) throw new Stop("Sunucuya hâlâ girilemiyor. Satırı çalıştırdıktan sonra aynı komutu yeniden verin."); await sleep(5000); }
  }
  console.log("✓ Sunucuya bağlanıldı. Kurulum birkaç dakika sürer.");
  // As an archive, because a fresh server may not have rsync yet.
  const box = execFileSync("tar", ["--no-mac-metadata", "--no-xattrs", "-C", path.join(ROOT, "deploy"), "-cf", "-", "."], { env: { ...process.env, COPYFILE_DISABLE: "1" } });
  await on(`mkdir -p ${AT}/root/blink-deploy && tar --no-same-owner -xf - -C ${AT}/root/blink-deploy`, { input: box });
  await on(`bash ${AT}/root/blink-deploy/server.sh`, { quiet: false });
  setState({ server: { host: ip, ready: new Date().toISOString() } });
}

/** The password in front of the public pages while they are still closed. Made here, kept here. */
function gatePassword() { if (!read("on-izleme-sifresi.txt")) write("on-izleme-sifresi.txt", `${newPassword()}\n`); return read("on-izleme-sifresi.txt"); }
/** Changes the web server in front of the site. If it refuses the new settings, the old ones stay. */
const door = (what, input) => on(`bash ${AT}/root/blink-deploy/domain.sh ${what}`, { input }).catch((e) => { throw e.out ? new Stop(e.out.trim()) : e; });
/** Which of the names already lead to the server. An old IPv6 address would lead some visitors, and the certificate, somewhere else. */
async function look(names, ip) {
  if (process.env.BLINK_NAMES) return names.map((name) => ({ name, ok: process.env.BLINK_NAMES.split(",").includes(name), now: "başka bir adres" }));
  return Promise.all(names.map(async (name) => { const [a, six] = await Promise.all([resolve4(name).catch(() => []), resolve6(name).catch(() => [])]); return { name, ok: a.length === 1 && a[0] === ip && !six.length, now: [...a, ...six].join(", ") + ([...a, ...six].some(clouded) ? " (Cloudflare, bulut turuncu)" : "") || "kayıt yok" }; }));
}
const day = () => new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "Europe/Istanbul" }).format(new Date());
const table = (list, d, ip) => list.filter((x) => !x.ok).map((x) => `  A   ${(x.name === d ? "@ (kök)" : x.name.slice(0, -d.length - 1)).padEnd(9)} ${ip.padEnd(16)} şu anda: ${x.now}`).join("\n");
/** Certificates are only asked for names that lead here: a refused request would use up one of the few attempts per hour. */
export async function connectDomain() {
  const d = state().domain, ip = state().server?.host; if (!ip) throw new Stop("Önce sunucuyu hazırlayın: npm run live -- server");
  const panels = await look([`client.${d}`, `admin.${d}`], ip), site = await look([`www.${d}`, d], ip), all = site.every((x) => x.ok), z = await zone(d);
  if (panels.some((x) => !x.ok)) throw new Stop(`Panellerin adresleri henüz bu sunucuyu göstermiyor. Alan adınızı yönettiğiniz yerde${z.ns.length ? ` (ad sunucuları: ${z.ns.join(", ")})` : ""} şu kayıtları ekleyin:\n\n${table(panels, d, ip)}${cloudNote(z)}\n\nBaşka hiçbir kayda dokunmayın, e-postanız onlarla çalışıyor. Ekledikten sonra yarım saat bekleyip aynı komutu yeniden çalıştırın.`);
  if (z.locked) throw new Stop(`Alan adınızdaki bir CAA kaydı, güvenlik sertifikasını yalnızca belirli firmaların vermesine izin veriyor (${z.locked.join(", ") || "hiçbiri"}). Yanına şunu ekleyin, yarım saat bekleyin ve aynı komutu yeniden çalıştırın:\n\n  CAA   @   0 issue "letsencrypt.org"`);
  if (!all) {
    write("dns-eski-site.md", oldSite(d, z, day())); setState({ old: z.box ?? oldAddress(z) });
    console.log(`Panellerin adresleri hazır. Ana adresler başka bir yeri gösteriyor:\n\n${table(site, d, ip)}\n`);
    if (!(await yes("Orada ne varsa yerinde kalsın, şimdilik yalnızca paneller bağlansın mı?"))) throw new Stop(`O hâlde önce yukarıdaki kayıtları bu sunucuya çevirin. Oradaki site o anda bu siteyle yer değiştirir.${cloudNote(z)}\n\n${mailNote(d, z)}`);
  }
  await door(`connect ${d}${all ? "" : " panels"}`, gatePassword()); setState({ connected: new Date().toISOString(), www: all, open: null });
  console.log(`✓ Bağlandı. İlk açılışta sertifikaların alınması bir dakika sürebilir.\n  Müşteri paneli: https://client.${d}\n  Yönetim paneli: https://admin.${d}${all ? `\n  Site: https://www.${d}, şimdilik şifreli. Kullanıcı adı blink, şifre ${path.relative(ROOT, file("on-izleme-sifresi.txt"))} dosyasında.` : `\n  Ana sayfa henüz bağlı değil. Hazır olunca iki kaydı çevirip aynı komutu yeniden çalıştırın.\n\n${mailNote(d, z)}\n\nEski sitenin kayıtları, geri dönmek gerekirse: ${path.relative(ROOT, file("dns-eski-site.md"))}`}`);
  if (all && ["moves", "hidden"].includes(z.mail)) console.log(`\n${mailNote(d, z, { moved: true, was: state().old })}`);
}
export async function gate(open) {
  if (!state().www) throw new Stop(state().connected ? "Yalnızca paneller bağlı. Önce www ve kök adresi sunucuya çevirin, sonra: npm run live -- domain" : "Önce alan adını bağlayın: npm run live -- domain");
  await door(open ? "open" : "close", open ? "" : gatePassword());
  setState({ open: open ? new Date().toISOString() : null }); console.log(open ? `✓ Site herkese açık: https://www.${state().domain}` : "✓ Site yeniden şifreli.");
}

/** How the site looks from outside. Every line is something a visitor or a client would notice. */
export async function visit() {
  const d = state().domain, open = Boolean(state().open), www = state().www, get = (u) => fetch(u, { redirect: "manual", signal: AbortSignal.timeout(20_000) }).catch((e) => ({ status: 0, headers: new Headers(), why: e.cause?.code ?? e.message })), bad = [];
  for (const [what, url, right] of [
    ["Program ve veritabanı", `https://client.${d}/api/health`, (r) => r.status === 200],
    ...(www ? [["Kök adres www’ye gidiyor", `https://${d}/`, (r) => r.status === 301 && r.headers.get("location") === `https://www.${d}/`], [open ? "Ana sayfa açık" : "Ana sayfa şifreli", `https://www.${d}/`, (r) => r.status === (open ? 200 : 401)]] : []),
    ["Müşteri paneli", `https://client.${d}/login`, (r) => r.status === 200], ["Yönetim paneli", `https://admin.${d}/login`, (r) => r.status === 200],
  ]) { const r = await get(url), ok = right(r); console.log(`  ${ok ? "✓" : "✗"} ${what}${ok ? "" : ` (${r.status || r.why})`}`); if (!ok) bad.push(what); }
  return !bad.length;
}

/** Brings the nightly backups and the uploaded files to this computer, a third place, and proves that the newest backup can be restored. */
export async function backups() {
  mkdirSync(file("yedekler"), { recursive: true, mode: 0o700 });
  await run("rsync", ["-rlpt", "-e", [SSH, ...options].join(" "), "--include=blink-*.jsonl.gz", "--exclude=*", `${host()}:${AT}/var/lib/blink/backups/`, `${file("yedekler")}/`], { quiet: true });
  chmodSync(file("yedekler"), 0o700);
  mkdirSync(file("yedekler/dosyalar"), { recursive: true, mode: 0o700 }); for (const d of ["uploads", "media"]) await run("rsync", ["-rlt", "-e", [SSH, ...options].join(" "), `${host()}:${AT}/var/lib/blink/${d}`, `${file("yedekler/dosyalar")}/`], { quiet: true });
  const kept = readdirSync(file("yedekler/dosyalar"), { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).length; if (kept) console.log(`✓ Siteye yüklenen ${kept} dosya da bu bilgisayarda.`);
  const newest = readdirSync(file("yedekler")).filter((f) => f.endsWith(".gz")).sort().at(-1); if (!newest) throw new Stop("Sunucuda henüz yedek yok. İlki bu gece 03:20’de alınır.");
  console.log(describe(await tryOut(file(`yedekler/${newest}`)))); setState({ backup: today() });
}
/** On a new server the uploaded files are missing. They come back from their copy at Supabase, under the account of the site. */
export async function filesBack() {
  console.log((await on(`${AT ? `${AT}/root/als-blink` : "systemd-run -q --wait --pipe -p User=blink -p WorkingDirectory=/srv/blink/current -p EnvironmentFile=/etc/blink/site.env"} /usr/bin/env node tools/live/restore.mjs files ${AT}/var/lib/blink`)).trim());
}
