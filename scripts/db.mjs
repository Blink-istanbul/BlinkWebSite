#!/usr/bin/env node
import { rmSync } from "node:fs";
import path from "node:path";
import { LOCAL_URL, ROOT, connect, loadEnv, migrate, startLocalPostgres } from "./lib-db.mjs";
import { seed } from "./seed.mjs";

loadEnv();
const cmd = process.argv[2];
const remote = process.env.DATABASE_URL && !/(localhost|127\.0\.0\.1)/.test(process.env.DATABASE_URL) ? process.env.DATABASE_URL : null;
const url = remote ?? LOCAL_URL;

/** Clients somebody opened in the admin. A database without tables has none; every other failure stops the script. */
async function realClients() {
  const c = await connect(url);
  try { return (await c.query("select name from clients where not is_demo order by name")).rows.map((r) => r.name); }
  catch (e) { if (e.code === "42P01") return []; throw e; } finally { await c.end(); }
}

if (cmd === "start") {
  const db = await startLocalPostgres();
  console.log(`PostgreSQL ready on ${LOCAL_URL}`);
  if (!db.reused) { const stop = async () => { await db.stop(); process.exit(0); }; for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, stop); await new Promise(() => {}); }
} else if (cmd === "migrate" || cmd === "seed" || cmd === "reset") {
  if (cmd === "seed" && remote && process.argv.includes("--force")) { console.error("Nothing was changed. On the live database, --force would replace every text that was written in the panel with the ones from src/content."); process.exit(1); }
  if (cmd === "reset" && remote) { console.error("db:reset only works on the local database."); process.exit(1); }
  const db = remote ? null : await startLocalPostgres();
  if (cmd === "reset") {
    const real = await realClients();
    if (real.length && !process.argv.includes("--force")) {
      console.error(`Nothing was reset. This database holds clients that are not demo data: ${real.join(", ")}.\nTo delete them for good: npm run db:reset -- --force`);
      if (db && !db.reused) await db.stop();
      process.exit(1);
    }
    // Empty the database through the server. Its files are never deleted underneath it, so this is safe while the site runs.
    const c = await connect(url.replace(/\/blink$/, "/postgres"));
    await c.query("drop database if exists blink with (force)"); await c.query("create database blink"); await c.end();
    for (const d of ["drive", "uploads", "media", "outbox", "demo-accounts.json"]) rmSync(path.join(ROOT, ".data", d), { recursive: true, force: true });
  }
  const log = await migrate(url, { demo: !remote });
  log.forEach((l) => console.log(l));
  if (cmd !== "migrate") await seed(url, { demo: !remote, force: process.argv.includes("--force") });
  if (db && !db.reused) await db.stop();
  console.log("Done.");
} else { console.log("Usage: node scripts/db.mjs start | migrate | seed [--force] | reset"); process.exit(1); }
