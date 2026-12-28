import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { ROOT } from "../lib-db.mjs";

/** A failure explained in a sentence. Everything else is a bug and shows its stack. */
export class Stop extends Error {}

// ── what this computer knows about the live site ─────────────────────────────
/** Keys, addresses and logins. Readable by this account only, never part of a release. */
export const DIR = process.env.BLINK_LIVE_DIR ?? path.join(ROOT, ".data", "live");
export const file = (name) => path.join(DIR, name);
export const read = (name) => (existsSync(file(name)) ? readFileSync(file(name), "utf8") : "");
/** The new version is complete before it takes the place of the old one. */
export function write(name, text) {
  mkdirSync(path.dirname(file(name)), { recursive: true, mode: 0o700 }); writeFileSync(file(`${name}.new`), text, { mode: 0o600 }); renameSync(file(`${name}.new`), file(name)); return file(name);
}
export const state = () => JSON.parse(read("state.json") || "{}");
export const setState = (part) => { const s = { ...state(), ...part }; write("state.json", `${JSON.stringify(s, null, 2)}\n`); return s; };

/** The environment of the live site, in the format systemd reads. */
export const parseEnv = (text) => Object.fromEntries(text.split("\n").map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/)).filter(Boolean).map(([, k, v]) => [k, v.replace(/^"(.*)"$/, "$1")]));
export const env = () => parseEnv(read("site.env"));
export function setEnv(values) {
  const all = Object.entries({ ...env(), ...values }).filter(([, v]) => v);
  const bad = all.find(([, v]) => /["\\\n$`]/.test(v)); if (bad) throw new Stop(`${bad[0]} değerinde ayar dosyasının taşıyamadığı bir işaret var.`);
  write("site.env", `# BLINK, yayındaki sitenin ayarları. Şifreler içerir: kimseye göndermeyin.\n${all.map(([k, v]) => `${k}=${/[\s<>]/.test(v) ? `"${v}"` : v}`).join("\n")}\n`);
  return Object.fromEntries(all);
}
/** Supabase answers on two ports: 6543 lends a connection for one transaction (the site), 5432 for as long as a tool needs it. */
export const longUrl = (e = env()) => e.DATABASE_URL.replace(":6543/", ":5432/");

// ── questions in the terminal ────────────────────────────────────────────────
let rl = null, muted = false, over = false; const got = [], waiting = [];
function terminal() {
  if (rl) return;
  rl = createInterface({ input: process.stdin, terminal: Boolean(process.stdin.isTTY), output: new Writable({ write(chunk, _, done) { if (!muted) process.stdout.write(chunk); done(); } }) });
  rl.on("line", (l) => (waiting.length ? waiting.shift()(l) : got.push(l)));
  rl.on("SIGINT", () => { console.log("\nDurduruldu."); process.exit(130); });
  rl.on("close", () => { over = true; waiting.splice(0).forEach((f) => f(null)); });
}
export const done = () => rl?.close();
/** `hidden` is for keys and passwords: nothing of the answer appears on the screen, not even its length. */
export async function ask(question, { hidden = false, def = "", check = () => null } = {}) {
  terminal();
  for (;;) {
    process.stdout.write(`${question}${def ? ` [${def}]` : ""}: `); muted = hidden;
    const l = got.length ? got.shift() : over ? null : await new Promise((f) => waiting.push(f)); muted = false; if (hidden || !process.stdin.isTTY) console.log();
    if (l === null) throw new Stop("Soruya yanıt gelmedi.");
    const a = l.trim() || def, wrong = a ? await check(a) : "Bir yanıt yazın."; if (!wrong) return a;
    console.log(`  ${wrong}`);
  }
}
export const yes = async (question) => /^(e|evet|y|yes)$/i.test(await ask(`${question} (evet/hayır)`));

// ── other programs and services ──────────────────────────────────────────────
export function run(cmd, args, { input, quiet = false, ...o } = {}) {
  return new Promise((ok, no) => {
    const p = spawn(cmd, args, { stdio: [input === undefined ? "inherit" : "pipe", quiet ? "pipe" : "inherit", quiet ? "pipe" : "inherit"], ...o }); let out = "", err = "";
    p.stdout?.on("data", (d) => (out += d)); p.stderr?.on("data", (d) => (err += d)); if (input !== undefined) { p.stdin.on("error", () => {}); p.stdin.end(input); }
    p.on("error", no); p.on("close", (code) => (code ? no(Object.assign(new Stop(`${path.basename(cmd)} başarısız oldu (${code}).${err.trim() ? `\n${err.trim().slice(-900)}` : ""}`), { code, out, err })) : ok(out)));
  });
}
/** One request to an API. Its answer, or the reason in the words of the service. The key never appears in a message. */
export async function call(base, key, method, where, body, headers = {}) {
  let r; try { r = await fetch(base + where, { method, headers: { Authorization: `Bearer ${key}`, "User-Agent": "blink-setup", ...(body ? { "Content-Type": "application/json" } : {}), ...headers }, body: body && (body instanceof Blob ? body : JSON.stringify(body)), signal: AbortSignal.timeout(body instanceof Blob ? 600_000 : 40_000) }); } catch { throw new Stop(`${new URL(base).host} yanıt vermedi. İnternet bağlantınızı denetleyip yeniden deneyin.`); }
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { /* not every answer is JSON */ }
  if (r.ok) return j;
  const why = [j?.message, j?.msg, j?.error_description, j?.error].find((x) => typeof x === "string") ?? t.slice(0, 200);
  throw Object.assign(new Stop(r.status === 401 ? `${new URL(base).host} anahtarı kabul etmedi (${why}). Tamamını kopyaladığınızdan ve süresinin dolmadığından emin olun.` : `${new URL(base).host}: ${why || "beklenmeyen yanıt"} (${r.status})`), { status: r.status });
}
/** Supabase's file store. `BUCKET` is the private place for copies of uploaded files. */
export const BUCKET = "yedek";
export const storage = (e, method, where, body, headers) => call(`${e.NEXT_PUBLIC_SUPABASE_URL}/storage/v1`, e.SUPABASE_SERVICE_ROLE_KEY, method, where, body, { apikey: e.SUPABASE_SERVICE_ROLE_KEY, ...headers });
export const sleep = (ms) => new Promise((f) => setTimeout(f, ms));
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
