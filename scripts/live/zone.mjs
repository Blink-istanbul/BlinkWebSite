import { Resolver } from "node:dns/promises";
import { BlockList } from "node:net";

/**
 * Cloudflare's own addresses (www.cloudflare.com/ips, read on 2026-12-28). A record with the orange cloud answers with one of
 * them: the real server stays hidden, and so does the address somebody would need to go back to it.
 */
const CLOUD = new BlockList();
for (const range of ["173.245.48.0/20", "103.21.244.0/22", "103.22.200.0/22", "103.31.4.0/22", "141.101.64.0/18", "108.162.192.0/18", "190.93.240.0/20", "188.114.96.0/20", "197.234.240.0/22", "198.41.128.0/17", "162.158.0.0/15", "104.16.0.0/13", "104.24.0.0/14", "172.64.0.0/13", "131.0.72.0/22", "2400:cb00::/32", "2606:4700::/32", "2803:f800::/32", "2405:b500::/32", "2405:8100::/32", "2a06:98c0::/29", "2c0f:f248::/32"]) { const [at, size] = range.split("/"); CLOUD.addSubnet(at, Number(size), at.includes(":") ? "ipv6" : "ipv4"); }
export const clouded = (ip) => CLOUD.check(ip, ip.includes(":") ? "ipv6" : "ipv4");
/** The address of the old site, as far as it can be seen from outside. */
export const oldAddress = (z) => z.old.root.find(([kind, at]) => kind === "A" && !clouded(at))?.[1] ?? null;
/** What to say at Cloudflare next to a new record. Its panel hides the server unless told otherwise. */
export const cloudNote = (z) => (z.ns.some((n) => n.endsWith(".ns.cloudflare.com")) ? "\n\nAlan adınız Cloudflare’de. Her kayıtta “Proxy status” ayarını “DNS only” yapın, bulut gri olsun. Turuncu bulutta adres bu sunucuyu değil Cloudflare’i gösterir ve panelden 100 MB’tan büyük dosya yüklenemez." : "");

/** Stand-in for a rehearsal: answers come from BLINK_ZONE, such as {"resolveMx example.com": […]}, and no name server is asked. */
const pretend = new Proxy({}, { get: (_, kind) => async (name) => JSON.parse(process.env.BLINK_ZONE ?? "{}")[`${kind} ${name}`] ?? Promise.reject(Object.assign(new Error(kind), { code: "ENODATA" })) });

/** The name servers of the domain itself: no old answer in between, and no filter of the local network. If they can't be reached, the usual ones. */
async function source(d) {
  const usual = new Resolver({ timeout: 2000, tries: 2 }), own = new Resolver({ timeout: 2000, tries: 1 });
  const at = (await Promise.all((await usual.resolveNs(d).catch(() => [])).slice(0, 3).map((n) => usual.resolve4(n).catch(() => [])))).flat(); if (!at.length) return usual;
  own.setServers(at.slice(0, 3)); return own.resolveSoa(d).then(() => own, () => usual);
}

/**
 * What the domain already carries besides this site. The mailbox often lives with the old site: when its address is the main
 * address, or an alias of it, the mail would move together with the main address to a server that has no mailbox.
 */
export async function zone(d, servers) {
  const ask = servers ?? (process.env.BLINK_NAMES ? pretend : await source(d));
  // "There is no such record" is an answer. Anything else means that nobody answered, and then nothing is concluded.
  const get = (kind, name) => ask[kind](name).catch((e) => (["ENODATA", "ENOTFOUND"].includes(e.code) ? [] : null));
  const main = [d, `www.${d}`], moves = async (name) => { let n = name; for (let i = 0; n && i < 6; i++) { if (main.includes(n)) return true; n = (await get("resolveCname", n))?.[0]?.toLowerCase(); } return false; };
  const [ns, mx, caa, ...old] = await Promise.all([get("resolveNs", d), get("resolveMx", d), get("resolveCaa", d), ...main.map(async (name) => {
    const alias = (await get("resolveCname", name))?.[0]; if (alias) return [["CNAME", alias]];
    const [four, six] = await Promise.all([get("resolve4", name), get("resolve6", name)]); return [...(four ?? []).map((v) => ["A", v]), ...(six ?? []).map((v) => ["AAAA", v])];
  })]);
  // Without an MX record mail goes to the main address itself. `post` stays empty then: a record that isn't seen may still be there.
  let mail = !mx ? "unknown" : !mx.length && old[0].length ? "moves" : "apart", post = null, box = null;
  for (const { exchange } of mx ?? []) if (exchange && (await moves(exchange.toLowerCase()))) { mail = "moves"; post = exchange.toLowerCase(); break; }
  // Behind the orange cloud the mail record answers with a made-up name. It leads to the real server, but doesn't tell whose record it follows.
  const mask = mail === "apart" && (mx ?? []).map((m) => m.exchange?.toLowerCase()).find((n) => n?.startsWith("_dc-mx.")); if (mask) { mail = "hidden"; box = (await get("resolve4", mask))?.[0] ?? null; }
  // A domain can name the only companies that may issue certificates for it. Ours come from Let's Encrypt.
  const issue = (caa ?? []).filter((c) => c.issue !== undefined).map((c) => c.issue.split(";")[0].trim());
  return { ns: (ns ?? []).map((n) => n.toLowerCase()).sort(), old: { root: old[0], www: old[1] }, mail, post, box, locked: issue.length && !issue.includes("letsencrypt.org") ? issue.filter(Boolean) : null };
}

/** What has to happen to the mail before the main address moves here, or right away when it already has. `was` is the address of the old site. */
export function mailNote(d, z, { moved = false, was = moved ? null : oldAddress(z) } = {}) {
  if (z.mail === "apart") return moved ? "" : "E-postanızın kendi adresi var: www ve kök kaydını çevirmek onu etkilemez.";
  if (z.mail === "unknown") return "E-posta kaydına (MX) şu anda bakılamadı. Ana adresi çevirmeden önce bu komutu yeniden çalıştırın.";
  // After the move the made-up name leads to the new server: then only the address noted before is the right one.
  if (z.mail === "hidden") return `${moved ? "DİKKAT: " : ""}E-postanızın hangi kayda bağlı olduğu dışarıdan görünmüyor, çünkü o kayıt Cloudflare’de turuncu bulutlu. ${moved ? "Hemen" : "www ve kök kaydını çevirmeden önce"} Cloudflare’de DNS → Records sayfasında MX satırına bakın.\n\nKarşısında ${d} ya da www.${d} yazıyorsa e-posta ana adrese bağlıdır ve ana adres bu sunucuya çevrilince ulaşmaz. O zaman:\n\n  1. “mail” adlı bir A kaydı ${(moved ? was : z.box) ?? "eski sitenin IP adresi"} adresini göstersin, bulutu gri olsun (DNS only).\n  2. MX kaydını mail.${d} yapın, bir gün bekleyin ve kendinize bir deneme e-postası gönderin.\n\nBaşka bir ad yazıyorsa yalnızca o adın kaydında bulutu gri yapın. Ana adresi çevirmek onu etkilemez.`;
  const sub = z.post?.endsWith(`.${d}`) && z.post !== `www.${d}` ? z.post.slice(0, -d.length - 1) : null, ip = was ?? "eski sitenin IP adresi";
  const steps = sub ? `  1. “${sub}” kaydını CNAME yerine A kaydı yapın: ${ip}` : `  1. “mail” adlı bir A kaydı ${ip} adresini göstersin, yoksa ekleyin.\n  2. MX kaydını mail.${d} yapın.`;
  if (!z.post) return `${moved ? "DİKKAT: " : ""}Alan adınızda e-posta kaydı (MX) görünmüyor. O zaman e-posta ana adrese gider ve ana adres bu sunucuya çevrilince ulaşmaz, burada posta kutusu yok. ${moved ? "Hemen" : "www ve kök kaydını çevirmeden önce"} alan adınızın panelinde bakın: orada bir MX kaydı varsa ona dokunmayın. Yoksa:\n\n${steps}`;
  return moved
    ? `DİKKAT: E-postanız ana adrese bağlıydı ve artık bu sunucuya yöneliyor. Burada posta kutusu yok, gelen e-postalar ulaşmaz. Hemen düzeltin:\n\n${steps}`
    : `E-postanız ana adrese bağlı. Ana adres bu sunucuya çevrilirse e-posta da buraya yönelir ve ulaşmaz, burada posta kutusu yok. www ve kök kaydını çevirmeden önce:\n\n${steps}\n\nBir gün bekleyin ve kendinize bir deneme e-postası gönderin. Geliyorsa ana adresi çevirebilirsiniz.`;
}

/** Written down while the old site is still there: the way back, and what to look at before leaving. */
export const oldSite = (d, z, day, hidden = [...z.old.www, ...z.old.root].some(([kind, at]) => /^A/.test(kind) && clouded(at))) => `# Eski sitenin kayıtları

${day} günü ${d} böyleydi.${z.ns.length ? ` Kayıtlar şu ad sunucularında duruyor: ${z.ns.join(", ")}.` : ""}

| Kayıt | Tür | Değer |
| --- | --- | --- |
${[["www", z.old.www], ["@ (kök)", z.old.root]].flatMap(([name, list]) => (list.length ? list : [["", "kayıt yok"]]).map(([kind, value]) => `| ${name} | ${kind} | ${value}${/^A/.test(kind) && clouded(value) ? " (Cloudflare’in adresi)" : ""} |`)).join("\n")}
${hidden ? "\n**Eski sitenin gerçek adresi yukarıda yazmıyor.** Kayıtlar turuncu bulutlu, dışarıdan yalnızca Cloudflare’in adresi görünüyor. Herhangi bir kaydı değiştirmeden önce Cloudflare’de DNS → Records → *Import and Export* → *Export* ile bütün kayıtları bir dosyaya indirin ve bu dosyanın yanına koyun. Geri dönmek için o dosyadaki adresler gerekir.\n" : ""}
## Ana adresi çevirmeden önce

${mailNote(d, z)}

Eski sitenin barındırma paketini yeni site açıldıktan sonra da hemen iptal etmeyin: posta kutusu ya da alan adının kayıtları orada olabilir.

## Eski siteye geri dönmek

${hidden ? "Cloudflare’den indirdiğiniz dosyadaki `www` ve `@` kayıtlarını geri yazın." : "Yukarıdaki kayıtları geri yazın."} Paketi sürdüğü sürece eski site yerinde durur.
`;
