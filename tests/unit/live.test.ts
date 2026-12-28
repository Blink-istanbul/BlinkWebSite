import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { backupText } from "@/lib/backup";
import { say } from "@/lib/say";

/** The tools behind `npm run live`: what they may keep, throw away and believe. */
let dir = "", tools: Record<string, (...a: never[]) => unknown>, common: Record<string, (...a: never[]) => unknown>, start: Record<string, (...a: never[]) => unknown>, names: Record<string, (...a: never[]) => unknown>, hub: Record<string, (...a: never[]) => unknown>;
beforeAll(async () => {
  dir = mkdtempSync(path.join(tmpdir(), "blink-live-")); process.env.BLINK_LIVE_DIR = path.join(dir, "live");
  // @ts-expect-error plain JavaScript
  tools = await import("../../scripts/live/backup.mjs"); common = await import("../../scripts/live/common.mjs" as string); names = await import("../../scripts/live/zone.mjs" as string); start = await import("../../scripts/live/setup.mjs" as string); hub = await import("../../scripts/live/github.mjs" as string);
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const call = (f: (...a: never[]) => unknown, ...a: unknown[]) => f(...(a as never[]));

describe("settings of the live site", () => {
  it("come back exactly as they went in", () => {
    const v = { NEXT_PUBLIC_SITE_URL: "https://www.example.com", EMAIL_FROM: "BLINK <hello@example.com>", DATABASE_URL: "postgresql://postgres.abc:0f9a@host:6543/postgres", KEY: "a+b/c==" };
    call(common.setEnv, v); expect(call(common.env)).toEqual(v); call(common.setEnv, { KEY: "new" }); expect(call(common.env)).toEqual({ ...v, KEY: "new" });
    expect(call(common.longUrl)).toBe("postgresql://postgres.abc:0f9a@host:5432/postgres");
  });
  it("refuse what systemd would read differently", () => { for (const bad of ['a"b', "a$b", "a\nb", "a\\b", "a`b"]) expect(() => call(common.setEnv, { KEY: bad })).toThrow(/KEY/); expect(call(common.env)).toMatchObject({ KEY: "new" }); });
});

describe("nightly backups", () => {
  it("stay for 14 nights, and the first one of 12 months", () => {
    const d = mkdtempSync(path.join(dir, "nights-")), day = (n: number) => new Date(Date.UTC(2027, 0, 1 + n)).toISOString().slice(0, 10);
    for (let n = 0; n < 500; n++) writeFileSync(path.join(d, `blink-${day(n)}.jsonl.gz`), "x"); writeFileSync(path.join(d, "files.json"), "{}");
    call(tools.tidy, d); const left = readdirSync(d).sort();
    expect(left).toContain("files.json"); expect(left.filter((f) => f.endsWith(".gz")).slice(-14)).toEqual(Array.from({ length: 14 }, (_, i) => `blink-${day(486 + i)}.jsonl.gz`));
    expect(left.filter((f) => f.endsWith("-01.jsonl.gz")).length).toBeGreaterThanOrEqual(12); expect(left.length).toBeLessThanOrEqual(1 + 14 + 12);
  });
  it("are only believed when they are complete", async () => {
    const f = path.join(dir, "b.jsonl.gz"), head = { format: 1, at: "2027-01-01T00:20:00Z", migrations: [], tables: { "public.a": 2 } }, lines = [head, ["public.a", { id: 1 }], ["public.a", { id: 2 }], { end: 2 }].map((x) => `${JSON.stringify(x)}\n`);
    writeFileSync(f, gzipSync(lines.join(""))); expect(await call(tools.check, f)).toMatchObject({ rows: 2 });
    for (const [what, data] of [["a row is missing", gzipSync([lines[0], lines[1], lines[3]].join(""))], ["the end is missing", gzipSync(lines.slice(0, 3).join(""))], ["a line breaks off", gzipSync(lines.join("").slice(0, -6))], ["the file breaks off", gzipSync(lines.join("")).subarray(0, 60)]] as const) { writeFileSync(f, data); await expect(call(tools.check, f) as Promise<unknown>, what).rejects.toThrow(); }
  });
  it("are reported in the admin only when something is wrong", () => {
    const a = say("tr"), now = Date.parse("2027-01-10T12:00:00Z"), at = "2027-01-10T00:20:00Z", text = (r: Parameters<typeof backupText>[0]) => backupText(r, a, "tr", now);
    expect(text({ at, ok: true, last: at })).toBeNull(); expect(text(null)).toContain("Henüz yedek yok");
    expect(text({ at: "2027-01-08T00:20:00Z", ok: true, last: "2027-01-08T00:20:00Z" })).toContain("Her gece bir tane olmalı"); expect(text({ at, ok: false, last: null, error: "x" })).toContain("tam bir yedek alınamadı");
    expect(text({ at, ok: false, last: "2027-01-09T00:20:00Z", error: "secret host" })).toMatch(/9 Oca 2027.*03:20/); expect(text({ at, ok: false, last: null, error: "secret host" })).not.toContain("secret");
  });
});

describe("what was pasted instead of a Supabase access token", () => {
  it.each([["https://abcdefghijklmnopqrst.supabase.co", /internet adresi/], ["sb_publishable_0123456789abcdef", /projenin kendi anahtarı/], ["eyJhbGciOiJIUzI1NiJ9.e30.x", /projenin kendi anahtarı/], ["example.com", /benzemiyor/], ["sbp_short", /benzemiyor/]])("is named: %s", (v, why) => { expect(call(start.wrongToken, v)).toMatch(why); });
  it("does no harm when the token is in there, twice or with its name", () => { const t = `sbp_fc${"0123456789".repeat(3)}`; for (const v of [t, t + t, `SUPABASE_ACCESS_TOKEN=${t}`, `"${t}"`]) expect(call(start.wrongToken, v)).toBeNull(); });
});

describe("what was pasted instead of a GitHub key", () => {
  it.each([["Hesap-Sifrem-2026!", /Hesap şifreniz burada çalışmaz/], ["https://github.com/Blink-istanbul", /internet adresi/], ["github_pat_11ABCDEFG0", /bir kısmı eksik/], ["ghp_short", /bir kısmı eksik/]])("is named: %s", (v, why) => { expect(call(hub.wrongKey, v)).toMatch(why); });
  it("does no harm when the key is in there, twice or with its name", () => { for (const k of [`github_pat_11${"aB3c".repeat(5)}_${"xY7z".repeat(14)}`, `ghp_${"aB3c".repeat(9)}`]) for (const v of [k, k + k, `token: ${k}`, `"${k}"`]) expect(call(hub.wrongKey, v)).toBeNull(); });
});

describe("a Supabase project that somebody opened by hand", () => {
  const ref = "abcdefghijklmnopqrst", up = { name: "Blink", region: "eu-west-1", status: "ACTIVE_HEALTHY" }, refused = (status: number) => Object.assign(new Error("no"), { status });
  /** Its management interface. Keeps every request, so that the test can see whether anything was changed. */
  const tried = async (answers: Record<string, unknown>) => {
    const asked: string[] = [], sb = async (method: string, where: string) => { const k = `${method} ${where.slice(`/projects/${ref}`.length)}`; asked.push(k); const a = answers[k] ?? (k.startsWith("GET /health") ? [up] : undefined); if (a instanceof Error || a === undefined) throw a ?? refused(404); return a; };
    const why = await (call(start.existing, sb, ref) as Promise<unknown>).then(() => "went on", (e: Error) => e.message); return { why, changed: asked.filter((k) => !k.startsWith("GET") && k !== "POST /database/query/read-only") };
  };
  it.each([
    ["has tables", { "GET ": up, "POST /database/query/read-only": [{ tables: 3, users: 0, buckets: 0 }] }, /boş değil: 3 tablo/],
    ["has accounts", { "GET ": up, "POST /database/query/read-only": [{ tables: 0, users: 1, buckets: 0 }] }, /boş değil: 0 tablo, 1 hesap/],
    ["is paused", { "GET ": { ...up, status: "INACTIVE" } }, /durdurulmuş/],
    ["belongs to another account", { "GET ": refused(403) }, /böyle bir proje yok/],
    ["cannot be looked into, because the token is no good any more", { "GET ": up, "POST /database/query/read-only": refused(401) }, /^no$/],
  ])("stays as it is when it %s", async (_, answers, reason) => { const { why, changed } = await tried(answers); expect(why).toMatch(reason); expect(changed).toEqual([]); });
});

describe("the domain while another site still lives there", () => {
  type Zone = { mail: string; post: string | null; locked: string[] | null; ns: string[]; old: { root: string[][]; www: string[][] } };
  const d = "example.com", old = "203.0.113.7", code = (c: string) => Object.assign(new Error(c), { code: c });
  /** Name servers that know these records and nothing else. An error code instead of a record means that nobody answered. */
  const servers = (known: Record<string, unknown>) => new Proxy({}, { get: (_, kind) => async (name: string) => { const a = known[`${String(kind)} ${name}`]; if (a === undefined) throw code("ENODATA"); if (typeof a === "string") throw code(a); return a; } });
  const look = (known: Record<string, unknown>) => call(names.zone, d, servers({ [`resolve4 ${d}`]: [old], ...known })) as Promise<Zone>, note = (z: Zone, o?: object) => call(names.mailNote, d, z, o) as string;
  const mx = (exchange: string) => ({ [`resolveMx ${d}`]: [{ priority: 10, exchange }] });

  it("leaves mail alone that has an address of its own", async () => {
    for (const known of [mx("aspmx.l.google.com"), { ...mx(`mail.${d}`), [`resolve4 mail.${d}`]: [old] }]) { const z = await look(known); expect(z.mail).toBe("apart"); expect(note(z)).toContain("etkilemez"); expect(note(z, { moved: true })).toBe(""); }
  });
  it("sees mail that would move together with the main address", async () => {
    for (const known of [mx(d), mx(`WWW.${d}`)]) { const z = await look(known), t = note(z); expect(z.mail).toBe("moves"); expect(t).toContain(`“mail” adlı bir A kaydı ${old}`); expect(t).toContain(`MX kaydını mail.${d} yapın`); }
    const z = await look({ ...mx(`mail.${d}`), [`resolveCname mail.${d}`]: [d] }), t = note(z); expect(z.mail).toBe("moves"); expect(t).toContain(`“mail” kaydını CNAME yerine A kaydı yapın: ${old}`); expect(t).not.toContain("MX kaydını");
    const far = await look({ ...mx(`mail.${d}`), [`resolveCname mail.${d}`]: [`ftp.${d}`], [`resolveCname ftp.${d}`]: [d] }); expect(far.mail).toBe("moves");
  });
  it("does not claim to know that there is no mail record", async () => {
    const z = await look({}); expect(z).toMatchObject({ mail: "moves", post: null }); expect(note(z)).toMatch(/görünmüyor.*varsa ona dokunmayın/s); expect(note(z, { moved: true, was: old })).toMatch(/^DİKKAT.*varsa ona dokunmayın/s);
    expect((await look({ [`resolve4 ${d}`]: [] })).mail).toBe("apart");
  });
  it("never gives the new server as the address of the old mailbox", async () => {
    const z = await look({ ...mx(d), [`resolve4 ${d}`]: ["192.0.2.10"] });
    expect(note(z, { moved: true, was: old })).toContain(old); for (const was of [null, undefined]) { const t = note(z, { moved: true, was }); expect(t).toContain("eski sitenin IP adresi"); expect(t).not.toContain("192.0.2.10"); }
  });
  it("concludes nothing when nobody answers, and survives aliases in a circle", async () => {
    const z = await look({ [`resolveMx ${d}`]: "ETIMEOUT", [`resolveCaa ${d}`]: "ENOTIMP", [`resolveNs ${d}`]: "ESERVFAIL" }); expect(z).toMatchObject({ mail: "unknown", locked: null, ns: [] }); expect(note(z)).toContain("bakılamadı");
    expect((await look({ ...mx(`a.${d}`), [`resolveCname a.${d}`]: [`b.${d}`], [`resolveCname b.${d}`]: [`a.${d}`] })).mail).toBe("apart");
    expect((await look({ [`resolveMx ${d}`]: [{ priority: 0, exchange: "" }] })).mail).toBe("apart");
  });
  it("does not take the addresses of Cloudflare for those of the old site or its mailbox", async () => {
    const cloud = { [`resolveNs ${d}`]: ["ada.ns.cloudflare.com", "bob.ns.cloudflare.com"], [`resolve4 ${d}`]: ["104.21.5.6", "172.67.8.9"], [`resolve6 ${d}`]: ["2606:4700:3030::6815:506"], [`resolve4 www.${d}`]: ["104.21.5.6"] };
    for (const [ip, is] of [["104.21.5.6", true], ["172.67.8.9", true], ["2606:4700:3030::6815:506", true], [old, false], ["172.32.0.1", false], ["2001:db8::7", false]] as const) expect(call(names.clouded, ip), ip).toBe(is);
    const z = await look({ ...cloud, ...mx("aspmx.l.google.com") }), t = call(names.oldSite, d, z, "1 Ocak 2027") as string;
    expect(z.mail).toBe("apart"); expect(call(names.oldAddress, z)).toBeNull(); expect(t).toContain("| www | A | 104.21.5.6 (Cloudflare’in adresi) |"); expect(t).toMatch(/gerçek adresi yukarıda yazmıyor.*Import and Export.*indirdiğiniz dosyadaki `www` ve `@`/s); expect(t).not.toContain("Yukarıdaki kayıtları geri yazın");
    expect(call(names.cloudNote, z)).toContain("DNS only"); expect(call(names.cloudNote, await look(mx("aspmx.l.google.com")))).toBe("");
    const plain = await look(mx(d)); expect(call(names.oldAddress, plain)).toBe(old); expect(call(names.oldSite, d, plain, "1 Ocak 2027")).not.toContain("Cloudflare");
    // Mail that hangs on a clouded main address, seen by its own record: the steps must not name an address of Cloudflare.
    const n = note(await look({ ...cloud, ...mx(d) })); expect(n).toContain("eski sitenin IP adresi"); expect(n).not.toMatch(/104\.21|172\.67/);
  });
  it("says so when Cloudflare hides which record the mail follows", async () => {
    const mask = `_dc-mx.a1b2c3d4e5f6.${d}`, z = await look({ [`resolve4 ${d}`]: ["104.21.5.6"], ...mx(mask), [`resolve4 ${mask}`]: [old] }), before = note(z);
    expect(z).toMatchObject({ mail: "hidden", box: old }); expect(before).toMatch(/^E-postanızın.*MX satırına bakın.*A kaydı 203\.0\.113\.7.*Başka bir ad yazıyorsa/s); expect(before).not.toContain("DİKKAT");
    const after = await look({ [`resolve4 ${d}`]: ["192.0.2.10"], ...mx(mask), [`resolve4 ${mask}`]: ["192.0.2.10"] }); expect(note(after, { moved: true, was: old })).toMatch(/^DİKKAT.*A kaydı 203\.0\.113\.7/s); expect(note(after, { moved: true, was: null })).not.toContain("192.0.2.10");
  });
  it("knows when a domain does not let us have a certificate", async () => {
    const caa = (...issue: string[]) => ({ [`resolveCaa ${d}`]: [...issue.map((i) => ({ critical: 0, issue: i })), { critical: 0, iodef: "mailto:a@example.com" }] });
    expect((await look(caa("digicert.com"))).locked).toEqual(["digicert.com"]); expect((await look(caa(";"))).locked).toEqual([]);
    for (const free of [caa(), caa("digicert.com", "letsencrypt.org; validationmethods=http-01"), {}]) expect((await look(free)).locked).toBeNull();
  });
  it("writes the way back to the old site down", async () => {
    const z = await look({ ...mx(d), [`resolveCname www.${d}`]: ["old.example.net"], [`resolve6 ${d}`]: ["2001:db8::7"], [`resolveNs ${d}`]: ["NS2.example.net", "ns1.example.net"] }), t = call(names.oldSite, d, z, "1 Ocak 2027") as string;
    for (const part of ["| www | CNAME | old.example.net |", `| @ (kök) | A | ${old} |`, "| @ (kök) | AAAA | 2001:db8::7 |", "ns1.example.net, ns2.example.net", "hemen iptal etmeyin", "mail.example.com"]) expect(t).toContain(part);
  });
});
