#!/usr/bin/env node
/**
 * The browser tests, in a copy of the site with a database, files, accounts and a port of its own. They open and delete clients,
 * switch languages and sign people out: nobody who works in the panel meanwhile may notice, and no real client is ever near them.
 *
 *   npm run test:e2e                                 everything
 *   npm run test:e2e -- panel-clients -g "a folder"  a part, written as for "npx playwright test"
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { ROOT } from "./lib-db.mjs";

const COPY = process.env.BLINK_E2E_DIR ?? path.join(os.tmpdir(), "blink-e2e"), PORT = "4303", PG_PORT = "54613", at = (f) => path.join(COPY, f);
const PARTS = ["src", "public", "db", "scripts", "tests", "package.json", "package-lock.json", "next.config.ts", "postcss.config.mjs", "tsconfig.json", "playwright.config.ts"];

/**
 * Nothing from .env.local or from this terminal gets in: no key, no other database, no mail service.
 * The Google account is made up. With it the admin looks as it does with a connected drive, and nobody can sign in with it.
 */
const env = {
  ...Object.fromEntries(["PATH", "HOME", "USER", "SHELL", "TERM", "LANG", "TMPDIR", "CI", "DISPLAY"].flatMap((k) => (process.env[k] ? [[k, process.env[k]]] : []))),
  BLINK_E2E: "1", PORT, BLINK_PG_PORT: PG_PORT, NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`, NEXT_TELEMETRY_DISABLED: "1",
  // The real limit is 9 GB. With this one an archive of 50 MB is large, see tests/e2e/large.ts.
  DOWNLOAD_LIMIT_GB: "0.02",
  GOOGLE_SERVICE_ACCOUNT_EMAIL: "blink-client-panel@example-project.iam.gserviceaccount.com", GOOGLE_SERVICE_ACCOUNT_KEY_BASE64: Buffer.from("no key").toString("base64"),
};
const run = (cmd, args, cwd = COPY) => { const { status } = spawnSync(cmd, args, { cwd, env, stdio: "inherit" }); if (status !== 0) { console.error(`\nCopy of the site: ${COPY}`); process.exit(status ?? 1); } };
/** On a Mac the copies share their blocks with the originals and take no space. */
const copy = (...list) => { for (const f of list) rmSync(at(f), { recursive: true, force: true }); run("cp", [...(process.platform === "darwin" ? ["-Rc"] : ["-R", "--reflink=auto"]), ...list, COPY], ROOT); };

const busy = (port) => new Promise((done) => { const s = net.connect(Number(port), "localhost", () => { s.destroy(); done(true); }); s.on("error", () => done(false)); });
for (const p of [PORT, PG_PORT]) if (await busy(p)) { console.error(`Port ${p} is in use. Are the browser tests running already?`); process.exit(1); }

mkdirSync(COPY, { recursive: true }); copy(...PARTS);
// The packages are many small files, so they are only copied again after a change.
const lock = readFileSync(path.join(ROOT, "package-lock.json"), "utf8"), mark = at("node_modules/.copied-for");
if (!existsSync(mark) || readFileSync(mark, "utf8") !== lock) { console.log("Copying the packages, about a minute …"); copy("node_modules"); writeFileSync(mark, lock); }

for (const f of [".data", ".next", "test-results", "playwright-report"]) rmSync(at(f), { recursive: true, force: true });
run("node", ["scripts/db.mjs", "seed"]); run("node", ["scripts/build.mjs"]); run("node_modules/.bin/playwright", ["test", ...process.argv.slice(2)]);
