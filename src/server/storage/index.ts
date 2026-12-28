import "server-only";
import { createReadStream } from "node:fs";
import { mkdir, rm, rmdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { createClient } from "@supabase/supabase-js";
import { env } from "../env";

/** Private storage for uploaded briefs. Files are only ever served through an authorized admin route. */
interface Store { put(key: string, data: Buffer, mime: string): Promise<void>; open(key: string): Promise<ReadableStream | null>; remove(key: string): Promise<void> }

const root = () => path.resolve(/* turbopackIgnore: true */ process.cwd(), env.uploadDir);
const safe = (key: string) => { if (!/^[a-z0-9-]+\/[a-z0-9-]+\.[a-z0-9]+$/i.test(key)) throw new Error("Invalid storage key"); return path.join(root(), key); };

const local: Store = {
  async put(key, data) { const f = safe(key); await mkdir(path.dirname(f), { recursive: true }); await writeFile(f, data, { mode: 0o600 }); },
  async open(key) { const f = safe(key); return (await stat(f).catch(() => null)) ? (Readable.toWeb(createReadStream(f)) as ReadableStream) : null; },
  async remove(key) { const f = safe(key); await rm(f, { force: true }); await rmdir(path.dirname(f)).catch(() => {}); }, // the folder goes with its last file
};
const bucket = () => {
  if (!env.supabaseUrl || !env.supabaseServiceKey) throw new Error("Supabase storage is selected but not configured.");
  return createClient(env.supabaseUrl, env.supabaseServiceKey, { auth: { persistSession: false } }).storage.from(env.briefsBucket);
};
const supabase: Store = {
  async put(key, data, mime) { const { error } = await bucket().upload(key, data, { contentType: mime, upsert: false }); if (error) throw new Error(error.message); },
  async open(key) { const { data } = await bucket().download(key); return data ? (data.stream() as ReadableStream) : null; },
  async remove(key) { const { error } = await bucket().remove([key]); if (error) throw error; },
};
export const storage: Store = env.storage === "local" ? local : supabase;

// ── validation ───────────────────────────────────────────────────────────────
const has = (b: Buffer, sig: number[], at = 0) => sig.every((v, i) => b[at + i] === v);
const zip = (b: Buffer) => has(b, [0x50, 0x4b, 0x03, 0x04]);
/** Extension → MIME and a check of the file's first bytes. The browser's MIME claim is ignored. */
const TYPES: Record<string, { mime: string; ok: (b: Buffer) => boolean }> = {
  pdf: { mime: "application/pdf", ok: (b) => has(b, [0x25, 0x50, 0x44, 0x46]) },
  png: { mime: "image/png", ok: (b) => has(b, [0x89, 0x50, 0x4e, 0x47]) },
  jpg: { mime: "image/jpeg", ok: (b) => has(b, [0xff, 0xd8, 0xff]) },
  jpeg: { mime: "image/jpeg", ok: (b) => has(b, [0xff, 0xd8, 0xff]) },
  webp: { mime: "image/webp", ok: (b) => has(b, [0x52, 0x49, 0x46, 0x46]) && has(b, [0x57, 0x45, 0x42, 0x50], 8) },
  docx: { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ok: zip },
  pptx: { mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation", ok: zip },
  key: { mime: "application/x-iwork-keynote-sffkey", ok: zip },
  zip: { mime: "application/zip", ok: zip },
};
export const MAX_FILES = 5;
/** Vercel functions accept at most ~4.5 MB per request, a self-hosted server takes 25 MB. */
export const maxUploadBytes = () => (process.env.VERCEL ? 4 : 25) * 1024 * 1024;

export async function inspect(file: File): Promise<{ data: Buffer; mime: string; ext: string; name: string } | null> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const type = TYPES[ext];
  if (!type || file.size === 0 || file.size > maxUploadBytes()) return null;
  const data = Buffer.from(await file.arrayBuffer());
  if (!type.ok(data)) return null;
  const name = file.name.replace(/[\u0000-\u001f\\/:*?"<>|]/g, "_").slice(-120);
  return { data, mime: type.mime, ext, name };
}
