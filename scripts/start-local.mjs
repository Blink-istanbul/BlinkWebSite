#!/usr/bin/env node
// Runs the production build on this machine: with the real data when .env.local holds the settings of the live site, otherwise with the local database.
import { spawn } from "node:child_process";
import { prepare } from "./local-env.mjs";

const port = process.env.PORT ?? "4301";
process.env.BLINK_LOCAL_PREVIEW = "1";
process.env.NEXT_PUBLIC_SITE_URL ??= `http://localhost:${port}`;
const db = await prepare();
// "localhost", not "127.0.0.1": Next.js normalizes the latter inside the proxy and then sees its own rewrites as another site.
const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "localhost", "-p", port], { stdio: "inherit", env: process.env });
let closing = false;
const stop = async (code = 0) => { if (closing) return; closing = true; next.kill("SIGTERM"); await db.stop(); process.exit(code); };
process.on("SIGINT", () => stop()); process.on("SIGTERM", () => stop()); process.on("SIGHUP", () => stop()); // SIGHUP: the terminal window was closed
next.on("exit", (c) => stop(c ?? 0));
