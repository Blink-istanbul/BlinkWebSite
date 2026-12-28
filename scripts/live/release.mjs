import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { ROOT, connect, migrate } from "../lib-db.mjs";
import { Stop, env, longUrl, read, run, setState, sleep, state, yes } from "./common.mjs";
import { AT, on, send, visit } from "./server.mjs";

/** Everything here can be made again, so it lives where macOS keeps such things. */
const CACHE = process.env.BLINK_LIVE_CACHE ?? path.join(os.homedir(), "Library/Caches/blink-web"), WORK = path.join(CACHE, "site"), PACK = path.join(CACHE, "package"), SHOTS = path.join(CACHE, "pictures");
const quiet = { quiet: true }, clone = (from, to) => run("cp", ["-Rcp", from, to], quiet), all = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => path.join(f.parentPath, f.name));
const base = () => Object.fromEntries(["PATH", "HOME", "TMPDIR", "LANG"].filter((k) => process.env[k]).map((k) => [k, process.env[k]]));

/** Builds a copy of the project with the settings of the live site. The site on this computer runs from the project folder and doesn't notice. */
async function build(e) {
  const c = await connect(longUrl(e), e); let n; try { n = (await c.query("select count(*)::int n from cms_entries")).rows[0].n; } finally { await c.end(); }
  if (!n) throw new Stop("Yayındaki veritabanında henüz içerik yok. Önce: npm run live -- setup");
  for (const d of ["src", "public", "db", "scripts", "deploy"]) { mkdirSync(path.join(WORK, d), { recursive: true }); await run("rsync", ["-a", "--delete", `${path.join(ROOT, d)}/`, `${path.join(WORK, d)}/`], quiet); }
  for (const f of ["package.json", "next.config.ts", "tsconfig.json", "postcss.config.mjs"]) copyFileSync(path.join(ROOT, f), path.join(WORK, f));
  const lock = readFileSync(path.join(ROOT, "package-lock.json"), "utf8"), mine = path.join(WORK, "package-lock.json");
  if (!existsSync(path.join(WORK, "node_modules")) || !existsSync(mine) || readFileSync(mine, "utf8") !== lock) { rmSync(path.join(WORK, "node_modules"), { recursive: true, force: true }); await clone(path.join(ROOT, "node_modules"), path.join(WORK, "node_modules")); writeFileSync(mine, lock); }
  rmSync(path.join(WORK, ".next/standalone"), { recursive: true, force: true });
  await run(process.execPath, ["scripts/build.mjs"], { cwd: WORK, env: { ...base(), ...e, BUILD_STANDALONE: "1", BLINK_RELEASE: "1", NEXT_TELEMETRY_DISABLED: "1" }, quiet: true });
}

/**
 * Makes every picture in every size now. Done on the server, for the first visitors, it would need more memory than a small server has (742 MB, against 398 MB with finished pictures).
 * Next.js writes the day a picture expires into its file name. These don't expire: a picture that changes gets a new address or, here, a new file.
 */
async function pictures() {
  const dir = path.join(PACK, ".next/cache/images"), NEVER = "4102444800000"; mkdirSync(dir, { recursive: true });
  const now = new Set(all(path.join(PACK, "public/media")).map((f) => { const s = statSync(f); return `W/"${s.size.toString(16)}-${s.mtime.getTime().toString(16)}"`; })), source = (f) => Buffer.from(f.split(".")[3] ?? "", "base64url").toString();
  if (existsSync(SHOTS)) for (const k of readdirSync(SHOTS)) { const f = readdirSync(path.join(SHOTS, k))[0]; if (f && now.has(source(f))) await clone(path.join(SHOTS, k), path.join(dir, k)); }
  const kept = readdirSync(dir).length, wanted = new Set();
  for (const f of all(path.join(PACK, ".next/server/app"))) if (f.endsWith(".html")) for (const [m] of readFileSync(f, "utf8").matchAll(/\/_next\/image\?url=[^"'\s,\\]+/g)) wanted.add(m.replaceAll("&amp;", "&"));

  const port = Number(process.env.BLINK_PICTURE_PORT ?? 4392), site = spawn(process.execPath, ["server.js"], { cwd: PACK, stdio: "ignore", env: { ...base(), ...env(), PORT: String(port), HOSTNAME: "localhost", UV_THREADPOOL_SIZE: String(Math.max(4, Math.floor(os.availableParallelism() * 0.7))) } });
  const agent = new http.Agent({ keepAlive: true, maxSockets: 24 }), get = (p) => new Promise((ok, no) => http.get({ host: "localhost", port, path: p, agent, headers: { accept: "image/avif,image/webp,*/*" } }, (r) => { r.resume(); r.on("end", () => ok(r.statusCode)); }).on("error", no));
  try {
    for (let i = 0; (await get("/robots.txt").catch(() => 0)) !== 200; i++) { if (i > 60 || site.exitCode !== null) throw new Stop("Hazırlanan paket bu bilgisayarda açılmadı."); await sleep(500); }
    const queue = [...wanted], bad = [], total = queue.length; let done = 0, said = Date.now();
    await Promise.all(Array.from({ length: 24 }, async () => { for (let p; (p = queue.shift()); ) { if ((await get(p).catch(() => 0)) !== 200) bad.push(p); done++; if (Date.now() - said > 15_000) { said = Date.now(); console.log(`  ${done} / ${total}`); } } }));
    if (bad.length) throw new Stop(`${bad.length} görsel hazırlanamadı, örneğin ${bad[0]}`);
    await sleep(500);
  } finally { site.kill(); await new Promise((f) => (site.exitCode !== null ? f() : site.on("exit", f))); }
  for (const f of all(dir)) { const p = path.basename(f).split("."); if (p[1] !== NEVER) { p[1] = NEVER; renameSync(f, path.join(path.dirname(f), p.join("."))); } }
  mkdirSync(SHOTS, { recursive: true }); await run("rsync", ["-a", "--delete", `${dir}/`, `${SHOTS}/`], quiet);
  return { all: wanted.size, fresh: readdirSync(dir).length - kept };
}

/** Puts everything into one folder that needs nothing but Node.js on the other side. */
async function pack() {
  const id = new Date().toISOString().replace(/\D/g, "").slice(0, 14); rmSync(PACK, { recursive: true, force: true });
  await clone(path.join(WORK, ".next/standalone"), PACK); await clone(path.join(WORK, "public"), path.join(PACK, "public")); await clone(path.join(WORK, ".next/static"), path.join(PACK, ".next/static"));
  const n = await pictures();
  // The image library of this Mac is useless there. The server gets its own, see deploy/switch.sh.
  const img = path.join(PACK, "node_modules/@img"); for (const d of readdirSync(img)) if (/^sharp-/.test(d)) rmSync(path.join(img, d), { recursive: true });
  const foreign = all(path.join(PACK, "node_modules")).filter((f) => /\.(node|dylib|dll|so[.\d]*)$/.test(f)); if (foreign.length) throw new Stop(`Pakette yalnızca bu bilgisayarda çalışan bir dosya var: ${foreign[0]}`);
  await clone(path.join(WORK, "deploy"), path.join(PACK, "deploy")); mkdirSync(path.join(PACK, "tools/live"), { recursive: true });
  for (const f of ["lib-db.mjs", "live/common.mjs", "live/backup.mjs", "live/restore.mjs"]) copyFileSync(path.join(WORK, "scripts", f), path.join(PACK, "tools", f));
  const sharp = JSON.parse(readFileSync(path.join(WORK, "node_modules/sharp/package.json"), "utf8")).version;
  writeFileSync(path.join(PACK, "release.json"), `${JSON.stringify({ id, sharp, node: process.version }, null, 2)}\n`);
  // On the server the site runs under an account of its own, which has to be able to read all of this.
  await run("chmod", ["-R", "a+rX,go-w", PACK], quiet);
  return { id, ...n };
}

const settings = () => on(`umask 077; cat > ${AT}/etc/blink/site.env.new`, { input: read("site.env") });
async function change(id) {
  let out = ""; try { out = await on(`BLINK_SERVER_ROOT=${AT} bash ${AT}/srv/blink/releases/${id}/deploy/switch.sh ${id}`); } catch (e) { if (!e.out) throw e; console.log(`${e.out}${e.err}`.trim()); throw new Stop(/GERI ALINDI/.test(e.out) ? "Yeni sürüm açılmadı. Bir önceki sürüm yeniden yayında, ziyaretçiler onu görüyor." : "Yeni sürüm açılmadı ve geri dönülecek bir sürüm yok. Site şu anda kapalı."); }
  console.log(`  ✓ ${out.trim().split("\n").join("\n  ")}`);
}

/** Sends the finished package and puts it into service. */
export async function upload({ sure = false } = {}) {
  const e = env(); if (!existsSync(path.join(PACK, "release.json"))) throw new Stop("Hazır bir paket yok: npm run live -- release");
  const { id } = JSON.parse(readFileSync(path.join(PACK, "release.json"), "utf8")), to = `releases/${id}`, t = Date.now();
  console.log("Paket gönderiliyor. İlk seferde yarım gigabayt, sonra yalnızca değişenler.");
  // Films and pictures of the running version are linked first, so only what changed has to travel.
  await on(`cd ${AT}/srv/blink && mkdir -p ${to}/.next/cache && old=$(readlink current || true) && if [ -n "$old" ] && [ "$old" != ${to} ] && [ ! -e ${to}/public ]; then cp -al "$old/public" ${to}/public && cp -al "$old/.next/cache/images" ${to}/.next/cache/images; fi`);
  await send(`${PACK}/`, `/srv/blink/${to}/`, ["--delete"]); console.log(`  ✓ ${Math.round((Date.now() - t) / 1000)} saniyede gönderildi.`);

  const c = await connect(longUrl(e), e); let have; try { have = new Set((await c.query("select name from app_migrations")).rows.map((r) => r.name)); } finally { await c.end(); }
  if (readdirSync(path.join(WORK, "db/migrations")).some((f) => f.endsWith(".sql") && !have.has(f))) { if (state().release) await on("systemctl start blink-backup.service"); (await migrate(longUrl(e), { env: e })).forEach((l) => console.log(`  ${l}`)); }

  // A restart cuts off whoever is downloading a folder. Connections that moved data within the last second count.
  const busy = Number((await on("ss -Htni state established '( sport = :443 )' | grep -cE 'lastsnd:[0-9]{1,3} ' || true").catch(() => "0")).trim()) || 0;
  if (busy && !sure && !(await yes(`Şu anda ${busy} aktarım sürüyor: film izleyen ya da klasör indiren biri olabilir. Yine de değiştirilsin mi?`))) throw new Stop("Beklemeye alındı. Sonra: npm run live -- upload");
  await settings(); await change(id); setState({ release: { id, at: new Date().toISOString() } });
  if (state().connected && !process.env.BLINK_SKIP_DNS) await visit();
}
export async function release(o = {}) {
  const e = env(); if (!state().setup) throw new Stop("Önce Supabase tarafını kurun: npm run live -- setup");
  const time = async (what, f) => { const t = Date.now(); console.log(`${what}…`); const x = await f(); console.log(`  ✓ ${Math.round((Date.now() - t) / 1000)} saniye`); return x; };
  await time("Site yayın ayarlarıyla derleniyor", () => build(e));
  const p = await time("Görseller bütün boyutlarda hazırlanıyor", pack); console.log(`  ${p.all} görsel adresi, ${p.fresh} tanesi yeni.`);
  if (o.local) return p; if (!state().server?.ready) throw new Stop(`Paket hazır (${p.id}). Göndermek için önce sunucu: npm run live -- server`);
  await upload(o); return p;
}
/** New keys or addresses, same version. */
export async function applySettings() { const id = state().release?.id; if (!id) throw new Stop("Henüz yayınlanmış bir sürüm yok."); await settings(); await change(id); }
