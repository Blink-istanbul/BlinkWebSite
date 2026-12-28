import { spawnSync } from "node:child_process";
import { ROOT } from "../lib-db.mjs";
import { Stop, ask } from "./common.mjs";

/** Git never asks by itself: its question says “Password”, and the password of the account is exactly what GitHub refuses. */
const env = { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_ASKPASS: "", LC_ALL: "C" };
export const git = (args, o = {}) => spawnSync("git", args, { cwd: ROOT, encoding: "utf8", env, ...o });

/** Copied twice, or together with its name: the key itself is still in there. */
const keyIn = (v) => v.match(/github_pat_(?:(?!github_pat_)\w){40,}|gh[pousr]_[A-Za-z0-9]{36}/)?.[0];
/** What was pasted instead of a key, in words that help. */
export const wrongKey = (v) => (keyIn(v) ? null
  : /^https?:|github\.com/i.test(v) ? "Bu bir internet adresi. Gereken şey, o sayfada oluşturacağınız, github_pat_ ile başlayan anahtar."
  : /^(github_pat|gh[pousr]_)/.test(v) ? "Anahtarın bir kısmı eksik. Tamamını kopyalayıp yeniden yapıştırın."
  : "Bu bir GitHub anahtarı değil. Hesap şifreniz burada çalışmaz, github_pat_ ile başlayan uzun metni yapıştırın.");

/** Asks until GitHub lets us write into the repository. `--dry-run` only knocks on the door, nothing is sent yet. The Keychain keeps the key. */
export async function signIn(to, commit) {
  const { protocol, host, pathname } = new URL(to), [owner, repo] = pathname.slice(1).split("/");
  const keep = (what, key) => git(["credential", what], { input: `${Object.entries({ protocol: protocol.slice(0, -1), host, username: owner, ...(key && { password: key }) }).map((x) => x.join("=")).join("\n")}\n\n` });
  for (let asked = false; ; asked = true) {
    const r = git(["push", "--dry-run", "origin", `${commit}:refs/heads/main`]); if (!r.status) { if (asked) console.log("  ✓ Anahtar çalışıyor."); return; }
    const none = /could not read (Username|Password)/.test(r.stderr), unknown = /Authentication failed|error: 401/.test(r.stderr), shut = /error: 403|not found/i.test(r.stderr);
    if (/\[rejected\]|fetch first|non-fast-forward/.test(r.stderr)) throw new Stop("GitHub’da bu Mac’te olmayan değişiklikler var, başka biri göndermiş. Önce onları alın, sonra bu komutu yeniden çalıştırın:\n  git pull --rebase origin main");
    if (none && asked) throw new Stop("Mac anahtarı Anahtar Zinciri’ne kaydedemedi. Anahtar Zinciri Erişimi uygulamasını açıp kilidini kaldırın ve komutu yeniden çalıştırın.");
    if (!none && !unknown && !shut) throw new Stop(`GitHub’a ulaşılamadı. İnternet bağlantınızı kontrol edip komutu yeniden çalıştırın.\n  ${r.stderr.trim().split("\n").slice(-2).join("\n  ")}`);
    if (shut) { keep("reject"); console.log(`  Anahtar geçerli ama ${repo} deposuna yazamıyor. Yenisi gerekmez: GitHub’da anahtarın adına, sonra “Access on ${owner}” satırındaki “Edit” düğmesine basın. 2. ve 3. adımdaki seçimleri yapıp “Update” deyin ve aynı anahtarı yeniden yapıştırın.`); }
    else if (unknown) console.log(asked ? "  GitHub bu anahtarı tanımadı. Tamamını kopyaladığınızdan emin olup yeniden yapıştırın." : "Bu Mac’te kayıtlı anahtar artık geçerli değil.");
    // The names of the fields and buttons are the ones of the page.
    if (!asked) console.log(`
GitHub’a yüklemek için bir anahtar gerekiyor. Hesap şifreniz burada çalışmaz.
  1. Bu sayfayı GitHub’a giriş yaptığınız tarayıcıda açın, alanların çoğu dolu gelir:
     https://github.com/settings/personal-access-tokens/new?name=BLINK+sitesi&target_name=${owner}&expires_in=30&contents=write
  2. “Repository access” altında “Only select repositories” seçin, listeden ${repo} deposunu işaretleyin
  3. “Permissions” altında Contents satırında “Read and write” yazmalı. Satır yoksa “Add permissions” ile ekleyin
  4. En altta “Generate token” deyin
  5. Çıkan, github_pat_ ile başlayan metni kopyalayıp buraya yapıştırın
`);
    keep("approve", keyIn(await ask("GitHub anahtarı (yapıştırıp Enter’a basın, ekranda görünmez)", { hidden: true, check: wrongKey })));
  }
}
