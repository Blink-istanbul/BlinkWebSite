import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { can, getSession } from "@/server/auth";
import { audit } from "@/server/audit";
import { asUser } from "@/server/db";
import { say } from "@/lib/say";
import { sameOrigin } from "@/server/request";
import { maxMediaBytes, putMedia } from "@/server/storage/media";

export const dynamic = "force-dynamic";
const ID = /^[a-z0-9][a-z0-9-]{1,59}$/;
const reply = (ok: boolean, message: string, status = ok ? 200 : 400) => Response.json({ ok, message }, { status });
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex").slice(0, 10);

export async function POST(req: Request) {
  const s = await getSession("admin");
  if (!s || !can(s, "media")) return reply(false, "", 404);
  const a = say(s.locale);
  if (!sameOrigin(req)) return reply(false, a("Please reload the page.", "Sayfayı yenileyin."), 403);
  if (Number(req.headers.get("content-length") ?? 0) > maxMediaBytes() + 1e5) return reply(false, a("The file is too large.", "Dosya çok büyük."), 413);
  const f = await req.formData().catch(() => null); if (!f) return reply(false, a("The upload was interrupted.", "Yükleme yarıda kaldı."));
  const t = (k: string) => String(f.get(k) ?? "").trim().slice(0, 300), replace = t("replace"), id = replace || t("id"), image = f.get("image"), film = f.get("film");
  if (!ID.test(id)) return reply(false, a("The ID may contain small letters, numbers and dashes.", "Kimlik küçük harf, rakam ve tire içerebilir."));
  const patch: Record<string, unknown> = {};
  if (image instanceof File && image.size) {
    try {
      // Decoding and writing it again removes anything that isn't a picture, including location data.
      const { default: sharp } = await import("sharp"), src = sharp(Buffer.from(await image.arrayBuffer()), { limitInputPixels: 1e8 }).rotate(), meta = await src.metadata();
      if (!["jpeg", "png", "webp"].includes(meta.format ?? "")) throw new Error("format");
      const sized = src.resize({ width: 3200, height: 3200, fit: "inside", withoutEnlargement: true }), out = await (meta.hasAlpha ? sized.webp({ quality: 88 }) : sized.jpeg({ quality: 86, mozjpeg: true })).toBuffer({ resolveWithObject: true });
      const name = `${id}-${sha(out.data)}.${meta.hasAlpha ? "webp" : "jpg"}`; await putMedia(name, out.data);
      Object.assign(patch, { path: `/media/u/${name}`, width: out.info.width, height: out.info.height });
    } catch { return reply(false, a("This picture can’t be read. Use JPG, PNG or WebP.", "Bu görsel okunamıyor. JPG, PNG ya da WebP kullanın.")); }
  }
  if (film instanceof File && film.size) {
    const b = Buffer.from(await film.arrayBuffer()); if (b.subarray(4, 8).toString("latin1") !== "ftyp") return reply(false, a("The film has to be an MP4.", "Film MP4 olmalı."));
    const name = `${id}-${sha(b)}.mp4`; await putMedia(name, b); Object.assign(patch, { provider: "local", playbackId: null, video: { hd: `/media/u/${name}`, sd: `/media/u/${name}` }, duration: null });
  }
  if (!Object.keys(patch).length) return reply(false, a("Choose a file first.", "Önce bir dosya seçin."));
  const kind = patch.video ? "video" : null;
  try {
    const rows = await asUser(s.userId, (q) => replace
      ? q("update media_assets set data = data || $2::jsonb || '{\"approval\":\"pending\"}'::jsonb, kind = coalesce($3, kind), is_demo = false, updated_by = $4, updated_at = now() where id = $1 returning id", [id, JSON.stringify(patch), kind, s.userId])
      : q("insert into media_assets(id, kind, data, updated_by) values ($1,$2,$3,$4) returning id", [id, kind ?? "image", JSON.stringify({ provider: "local", playbackId: null, video: null, duration: null, captions: null, alt: { en: t("alt_en") || id, tr: t("alt_tr") || t("alt_en") || id }, source: t("source"), license: "", approval: "pending", ...patch }), s.userId]));
    if (!rows.length) return reply(false, a("This ID doesn’t exist.", "Bu kimlik yok."));
  } catch (e) { if ((e as { code?: string }).code === "23505") return reply(false, a("This ID is taken. Open the file to replace it.", "Bu kimlik kullanılıyor. Değiştirmek için dosyayı açın.")); console.error("[upload]", e instanceof Error ? e.message : e); return reply(false, a("That didn’t work.", "İşlem yapılamadı."), 500); }
  await audit(s, replace ? "media.replace" : "media.create", "media_assets", id); revalidatePath("/", "layout");
  return reply(true, a("Uploaded.", "Yüklendi."));
}
