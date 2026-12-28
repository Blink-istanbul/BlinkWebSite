#!/usr/bin/env node
/**
 * Sends the saved versions of the site to its private GitHub repository, one commit after the other.
 * The films make the first time long. After an interruption the same command goes on where it stopped.
 *   npm run github
 */
import { spawnSync } from "node:child_process";
import { ROOT } from "./lib-db.mjs";

const git = (...a) => spawnSync("git", a, { cwd: ROOT, encoding: "utf8" }), stop = (t) => { console.error(`\n✗ ${t}\n`); process.exit(1); };
const to = git("remote", "get-url", "origin").stdout?.trim().replace(/\.git$/, ""); if (!to) stop("Bu klasör bir GitHub deposuna bağlı değil.");
const open = git("status", "--porcelain").stdout.split("\n").filter(Boolean).length, there = "refs/remotes/origin/main";
if (open) console.log(`Not: ${open} dosyadaki değişiklik henüz kaydedilmedi, bu yüzden gönderilmeyecek.`);
const list = git("rev-list", "--reverse", "main", ...(git("rev-parse", "-q", "--verify", there).status ? [] : [`^${there}`])).stdout.split("\n").filter(Boolean);
if (!list.length) { console.log(`Depo güncel: ${to}`); process.exit(0); }

console.log(`${list.length} parça gönderilecek: ${to}\n“Password” diye sorarsa GitHub erişim anahtarını yapıştırıp Enter’a basın, ekranda görünmez.`);
for (const [i, c] of list.entries()) {
  console.log(`\n${i + 1}/${list.length}  ${git("log", "-1", "--format=%s", c).stdout.trim()}`);
  if (spawnSync("git", ["push", "--progress", "origin", `${c}:refs/heads/main`], { cwd: ROOT, stdio: "inherit" }).status) stop("Yükleme durdu. Aynı komutu yeniden çalıştırın, kaldığı yerden sürer.\n  Anahtar kabul edilmediyse: anahtarda BlinkWebSite deposu seçili ve “Contents” izni “Read and write” olmalı.");
}
console.log(`\n✓ Hepsi yüklendi: ${to}`);
