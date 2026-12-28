import { measured } from "@/server/answer";
import { getSession } from "@/server/auth";
import { audit } from "@/server/audit";
import { authorizeFile } from "@/server/drive/access";

export const dynamic = "force-dynamic";
const INLINE = /^(image\/(jpeg|png|webp|gif|avif)|video\/(mp4|webm|quicktime|x-m4v)|audio\/|application\/pdf|text\/plain$)/;
const deny = (s: number) => new Response(null, { status: s, headers: { "Cache-Control": "private, no-store" } });

/** Three sizes are enough, and nobody can make the server draw a thousand others. */
const SIZES = [640, 1600, 2400];
const quiet = (e: Error) => { console.error("[files]", e.message); return null; };

/** /api/client/files/{mapping}/{file}?thumb=640 | ?download=1. Authorization happens on every single request. */
export async function GET(req: Request, { params }: { params: Promise<{ mapping: string; file: string }> }) {
  const session = await getSession("client");
  if (!session) return deny(401);
  const { mapping, file } = await params;
  const hit = await authorizeFile(session, mapping, file).catch(quiet);
  if (!hit || hit.file.folder) return deny(404); // same answer for "not yours" and "doesn't exist"

  const q = new URL(req.url).searchParams;
  if (q.has("thumb")) {
    const n = Number(q.get("thumb")), t = await hit.drive.thumbnail(file, SIZES.includes(n) ? n : SIZES[0]).catch(quiet);
    return t ? new Response(t.body, { headers: { "Content-Type": t.mime, "Cache-Control": "private, max-age=600", "X-Content-Type-Options": "nosniff" } }) : deny(404);
  }
  const range = req.headers.get("range");
  const out = await hit.drive.open(file, range).catch(quiet);
  if (!out) return deny(404);
  const download = q.has("download") || !INLINE.test(out.mime);
  if (download && !range) await audit(session, "file.download", hit.mapping.category, file, { name: hit.file.name });
  const name = out.mime === "application/pdf" && !/\.pdf$/i.test(hit.file.name) ? `${hit.file.name}.pdf` : hit.file.name;
  const headers = new Headers({
    "Content-Type": out.mime,
    "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(name)}`,
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'self'",
  });
  if (out.contentRange) headers.set("Content-Range", out.contentRange);
  return measured(out.body, out.size, { status: out.status, headers });
}
