import type { Locale } from "@/content/types";
import { fTime, type Say } from "./say";

/** Written by scripts/live/backup.mjs. `last` is the last night on which the whole database was saved. */
export type Report = { at: string; ok: boolean; last: string | null; error?: string };

/** What is wrong with the nightly backup, or null when last night went well. A day and a half leaves room for a restart of the server. */
export function backupText(b: Report | null, a: Say, locale: Locale, now = Date.now()) {
  if (!b) return a("There is no backup yet. The live server makes one every night at 03:20.", "Henüz yedek yok. Yayındaki sunucu her gece 03:20’de alır.");
  const last = b.last ? a(`Last complete backup: ${fTime(locale, b.last)}.`, `Son tam yedek: ${fTime(locale, b.last)}.`) : a("There has been no complete backup so far.", "Şimdiye kadar tam bir yedek alınamadı.");
  if (!b.ok) return `${a("The last backup had a problem.", "Son yedekte bir sorun çıktı.")} ${last}`;
  return !b.last || now - Date.parse(b.last) > 36 * 36e5 ? `${last} ${a("There should be one every night.", "Her gece bir tane olmalı.")}` : null;
}
