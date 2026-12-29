import { createHash } from "node:crypto";
import { measured } from "@/server/answer";
import { getSession } from "@/server/auth";
import { audit } from "@/server/audit";
import { authorizeFile } from "@/server/drive/access";
import { env } from "@/server/env";

export const dynamic = "force-dynamic";
const INLINE = /^(image\/(jpeg|png|webp|gif|avif)|video\/(mp4|webm|quicktime|x-m4v)|audio\/|application\/pdf|text\/plain$)/;
const deny = (s: number) => new Response(null, { status: s, headers: { "Cache-Control": "private, no-store" } });

/** Three sizes are enough, and nobody can make the server draw a thousand others. */
const SIZES = [640, 1600, 2400];
/** The drive or the database can't be reached. That passes, so it isn't the same answer as "there is no such file". */
const down = (e: Error) => { console.error("[files]", e.message); return "down" as const; };

/** Authorization happens on every single request. */
async function find(params: At["params"]) {
  const session = await getSession("client");
  if (!session) return deny(401);
  const { mapping, file } = await params, hit = await authorizeFile(session, mapping, file).catch(down);
  return hit === "down" ? deny(503) : !hit || hit.file.folder ? deny(404) : { session, file, hit }; // same answer for "not yours" and "doesn't exist"
}
type At = { params: Promise<{ mapping: string; file: string }> };

/** Somebody begins to save this file in slices, because it is too large for one answer: a line in the log. */
export async function POST(_: Request, { params }: At) {
  const at = await find(params); if (at instanceof Response) return at;
  await audit(at.session, "file.download", at.hit.mapping.category, at.file, { name: at.hit.file.name }); return deny(204);
}

/** /api/client/files/{mapping}/{file}?thumb=640 | ?download=1 */
export async function GET(req: Request, { params }: At) {
  const at = await find(params); if (at instanceof Response) return at;
  const { session, file, hit } = at;

  const q = new URL(req.url).searchParams, { size, modified } = hit.file, download = q.has("download") || !INLINE.test(hit.file.mime);
  if (q.has("thumb")) {
    const n = Number(q.get("thumb")), t = await hit.drive.thumbnail(file, SIZES.includes(n) ? n : SIZES[0]).catch(down);
    return t === "down" ? deny(503) : t ? new Response(t.body, { headers: { "Content-Type": t.mime, "Cache-Control": "private, max-age=600", "X-Content-Type-Options": "nosniff" } }) : deny(404);
  }
  // A browser that lost the line asks for the rest and names what it has begun. If the file has changed since, it gets everything again.
  const tag = size === null ? null : `"${createHash("sha256").update(`${file}/${modified}/${size}`).digest("base64url").slice(0, 27)}"`, begun = req.headers.get("if-range");
  let range = begun && begun !== tag ? null : req.headers.get("range");
  // A player wants "everything from here on". Where that is more than one answer may hold it gets a part, and asks again at its end.
  const on = download || size === null ? null : /^bytes=(\d+)-$/.exec(range ?? ""), from = Number(on?.[1]); if (on && size! - from > env.most) range = `bytes=${from}-${from + env.most - 1}`;
  const out = await hit.drive.open(file, range).catch(down);
  if (out === "down") return deny(503);
  if (!out) return deny(404);
  if (download && !range && req.method === "GET") await audit(session, "file.download", hit.mapping.category, file, { name: hit.file.name });
  const name = out.mime === "application/pdf" && !/\.pdf$/i.test(hit.file.name) ? `${hit.file.name}.pdf` : hit.file.name;
  const headers = new Headers({
    "Content-Type": out.mime,
    "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(name)}`,
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'self'",
  });
  if (tag) headers.set("ETag", tag);
  if (out.contentRange) headers.set("Content-Range", out.contentRange);
  return measured(out.body, out.size, { status: out.status, headers });
}
