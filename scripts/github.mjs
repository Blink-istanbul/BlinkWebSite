#!/usr/bin/env node
/**
 * Sends the saved versions of the site to its private GitHub repository, one commit after the other.
 * The films make the first time long. After an interruption the same command goes on where it stopped.
 *   npm run github
 */
import { Stop, done } from "./live/common.mjs";
import { git, signIn } from "./live/github.mjs";

const lines = (...a) => git(a).stdout.split("\n").filter(Boolean), there = "refs/remotes/origin/main";
try {
  const to = lines("remote", "get-url", "origin")[0]?.replace(/\.git$/, ""); if (!to) throw new Stop("Bu klasör bir GitHub deposuna bağlı değil.");
  const open = lines("status", "--porcelain").length; if (open) console.log(`Not: ${open} dosyadaki değişiklik henüz kaydedilmedi, bu yüzden gönderilmeyecek.`);
  const list = lines("rev-list", "--reverse", "main", ...(git(["rev-parse", "-q", "--verify", there]).status ? [] : [`^${there}`]));
  if (list.length) {
    console.log(`${list.length} parça gönderilecek: ${to}`); await signIn(to, list[0]); done();
    for (const [i, c] of list.entries()) {
      console.log(`\n${i + 1}/${list.length}  ${lines("log", "-1", "--format=%s", c)[0]}`);
      if (git(["push", "--progress", "origin", `${c}:refs/heads/main`], { stdio: "inherit" }).status) throw new Stop("Yükleme durdu. Aynı komutu yeniden çalıştırın, kaldığı yerden sürer.");
    }
  }
  console.log(list.length ? `\n✓ Hepsi yüklendi: ${to}` : `Gönderilecek yeni bir şey yok: ${to}`);
} catch (e) { if (!(e instanceof Stop)) throw e; console.error(`\n✗ ${e.message}\n`); process.exitCode = 1; } finally { done(); }
