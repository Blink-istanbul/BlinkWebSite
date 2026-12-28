#!/usr/bin/env node
/**
 * next build, with the right content. Public pages are generated now, so the database has to be reachable now:
 * without it they start with the texts from src/content and show what was edited in the panel only after the first refresh (one hour).
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { loadEnv, LOCAL_URL, ROOT, startLocalPostgres } from "./lib-db.mjs";

loadEnv();
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "", local = !site || /^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(site);
let db = null;
if (!process.env.DATABASE_URL) {
  // The demo database is only ever used for a build that stays on this machine.
  if (local && !process.env.CI && !process.env.VERCEL && existsSync(path.join(ROOT, ".data/postgres/PG_VERSION"))) { db = await startLocalPostgres(); process.env.DATABASE_URL = LOCAL_URL; }
  else console.warn("! Building without DATABASE_URL: pages start with the texts from src/content and pick up panel edits within an hour.");
}
const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "build", ...process.argv.slice(2)], { cwd: ROOT, stdio: "inherit", env: process.env });
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => next.kill(s));
next.on("exit", async (code) => { await db?.stop(); process.exit(code ?? 1); });
