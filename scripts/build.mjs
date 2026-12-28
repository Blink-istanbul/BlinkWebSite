#!/usr/bin/env node
/**
 * next build, with the right content. Public pages are generated now, so the database has to be reachable now. A site that isn't connected
 * would show the texts from src/content and have no panels: instead of publishing that, the build stops and says what is missing.
 */
import { spawn } from "node:child_process";
import { loadEnv, LOCAL_URL, ROOT } from "./lib-db.mjs";
import { localDb } from "./local-env.mjs";
import { NotReady, insist, isLocal, summary } from "./ready.mjs";

loadEnv();
const site = process.env.NEXT_PUBLIC_SITE_URL, hosted = process.env.CI || process.env.VERCEL;
let db = null;
// The local database is only ever used for a build that stays on this machine.
if (!process.env.DATABASE_URL && !hosted && (!site || isLocal(site)) && (db = await localDb())) { process.env.DATABASE_URL = LOCAL_URL; console.log("Veriler: bu bilgisayardaki yerel veritabanı."); }
else if (!process.env.DATABASE_URL && process.env.VERCEL_ENV === "preview") console.warn("! Preview without settings: the pages show the texts from src/content, the panels don't open.");
else if (!isLocal(process.env.DATABASE_URL)) {
  // The release tool of BLINK brings the database up to date itself, right before the new version takes over.
  try { console.log(`Veriler: yayındaki veritabanı, ${summary(await insist(process.env, { next: process.env.BLINK_RELEASE === "1" }))}.`); }
  catch (e) { if (!(e instanceof NotReady)) throw e; console.error(`\n✗ ${e.message}\n`); process.exit(1); }
}
const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "build", ...process.argv.slice(2)], { cwd: ROOT, stdio: "inherit", env: process.env });
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => next.kill(s));
next.on("exit", async (code) => { await db?.stop(); process.exit(code ?? 1); });
