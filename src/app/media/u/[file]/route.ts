import { MEDIA_TYPES, openMedia } from "@/server/storage/media";

/** Public files uploaded in the admin. Names contain a hash, so they can be cached forever. */
export async function GET(req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params, range = req.headers.get("range"), p = await openMedia(file, range).catch(() => null);
  if (!p) return new Response(null, { status: 404 });
  const part = Boolean(range) && p.size < p.total;
  return new Response(p.body, { status: part ? 206 : 200, headers: { "Content-Type": MEDIA_TYPES[file.split(".").pop()!], "Content-Length": String(p.size), "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", ...(part ? { "Content-Range": `bytes ${p.start}-${p.start + p.size - 1}/${p.total}` } : {}) } });
}
