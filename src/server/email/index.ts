import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { defaultSettings } from "@/content/settings";
import { getSettings } from "../content";
import { env } from "../env";
import { system } from "../db";
import { render, type Mail } from "./templates";

export type { Mail } from "./templates";
const mask = (m: string) => m.replace(/^(.).*?(@.).*(\..+)$/, "$1***$2***$3");

/**
 * outbox (default in development): writes the finished e-mail to .data/outbox and sends nothing.
 * resend: sends through Resend. Failures are logged and never break the caller.
 */
export async function sendMail(mail: Mail): Promise<boolean> {
  const { contact } = await getSettings().catch(() => defaultSettings);
  const { subject, html, text } = render(mail, contact);
  let status: "captured" | "sent" | "failed" = "failed";
  let detail: string | null = null;
  try {
    if (env.email === "outbox") {
      const dir = path.join(process.cwd(), ".data", "outbox");
      await mkdir(dir, { recursive: true });
      const file = `${new Date().toISOString().replace(/[:.]/g, "-")}-${mail.template}-${mail.locale}.html`;
      await writeFile(path.join(dir, file), `<!-- to: ${mail.to} | subject: ${subject} -->\n${html}`);
      status = "captured"; detail = file;
    } else {
      if (!env.resendKey) throw new Error("RESEND_API_KEY is missing");
      const { Resend } = await import("resend");
      const { data, error } = await new Resend(env.resendKey).emails.send({ from: env.emailFrom, to: mail.to, subject, html, text, replyTo: mail.replyTo });
      if (error) throw new Error(error.message);
      status = "sent"; detail = data?.id ?? null;
    }
  } catch (e) { detail = e instanceof Error ? e.message.slice(0, 300) : "unknown error"; console.error("[mail]", mail.template, detail); }
  await system("insert into email_log(template, recipient_masked, locale, provider, status, detail) values ($1,$2,$3,$4,$5,$6)", [mail.template, mask(mail.to), mail.locale, env.email, status, detail]).catch(() => {});
  return status !== "failed";
}
