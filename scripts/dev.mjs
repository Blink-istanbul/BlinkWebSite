#!/usr/bin/env node
import { spawn } from "node:child_process";
import { prepare } from "./local-env.mjs";

const demo = process.argv.includes("--demo"), args = process.argv.slice(2).filter((a) => a !== "--demo");
if (!args.includes("-p")) args.push("-p", process.env.PORT ?? "4300");
const db = await prepare({ demo });
const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", ...args], { stdio: "inherit", env: process.env });
let closing = false;
const stop = async (code = 0) => { if (closing) return; closing = true; next.kill("SIGTERM"); await db.stop(); process.exit(code); };
process.on("SIGINT", () => stop()); process.on("SIGTERM", () => stop()); process.on("SIGHUP", () => stop()); // SIGHUP: the terminal window was closed
next.on("exit", (c) => stop(c ?? 0));
