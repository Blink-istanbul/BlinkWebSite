import "server-only";
import { createReadStream } from "node:fs";
import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { createClient } from "@supabase/supabase-js";
import { env } from "../env";

/**
 * Pictures and films uploaded in the admin. They are public, so they live apart from briefs.
 * Both stores are served from /media/u/<file>; file names carry a hash and never change.
 */
export const maxMediaBytes = () => (process.env.VERCEL ? 4 : 120) * 1024 * 1024;
export const MEDIA_TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", mp4: "video/mp4" };
export const validName = (n: string) => /^[a-z0-9][a-z0-9-]*\.(jpg|png|webp|mp4)$/.test(n);
const dir = () => path.resolve(/* turbopackIgnore: true */ process.cwd(), env.uploadDir, "..", "media");
const bucket = () => {
  if (!env.supabaseUrl || !env.supabaseServiceKey) throw new Error("Supabase storage is selected but not configured.");
  return createClient(env.supabaseUrl, env.supabaseServiceKey, { auth: { persistSession: false } }).storage.from(process.env.SUPABASE_MEDIA_BUCKET || "media");
};

export async function putMedia(name: string, data: Buffer) {
  if (!validName(name)) throw new Error("Invalid media name");
  if (env.storage === "local") { await mkdir(dir(), { recursive: true }); await writeFile(path.join(dir(), name), data); return; }
  const { error } = await bucket().upload(name, data, { contentType: MEDIA_TYPES[name.split(".").pop()!], upsert: true, cacheControl: "31536000" }); if (error) throw new Error(error.message);
}
export type Part = { body: ReadableStream; size: number; total: number; start: number };
/** Reads all of a file or one byte range. Browsers ask for ranges when they play a film. */
export async function openMedia(name: string, range: string | null): Promise<Part | null> {
  if (!validName(name)) return null;
  const m = range?.match(/^bytes=(\d+)-(\d*)$/);
  if (env.storage === "local") {
    const file = path.join(dir(), name), st = await stat(file).catch(() => null); if (!st) return null;
    const start = m ? Number(m[1]) : 0, end = m && m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1; if (start > end) return null;
    return { body: Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream, size: end - start + 1, total: st.size, start };
  }
  const { data } = await bucket().download(name); if (!data) return null;
  const start = m ? Number(m[1]) : 0, end = m && m[2] ? Math.min(Number(m[2]), data.size - 1) : data.size - 1; if (start > end) return null;
  return { body: data.slice(start, end + 1).stream() as ReadableStream, size: end - start + 1, total: data.size, start };
}
