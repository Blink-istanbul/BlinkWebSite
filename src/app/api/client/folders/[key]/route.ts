import { measured } from "@/server/answer";
import { getSession } from "@/server/auth";
import { audit } from "@/server/audit";
import { archiveFolder } from "@/server/files";
import { packFolder } from "@/server/pack";
import { inArchive, readShelves } from "@/server/repos/portal";
import { canStartAt, zipStream } from "@/server/zip";

export const dynamic = "force-dynamic";
const deny = (status: number, more: Record<string, string> = {}) => new Response(null, { status, headers: { "Cache-Control": "private, no-store", ...more } });

/**
 * /api/client/folders/{key}: a folder of the archive with everything in it, as one ZIP file.
 * The key is looked up in the archive of the person who asks, read from the drive at this moment. What isn't on their page can't be downloaded either.
 */
export async function GET(req: Request, { params }: { params: Promise<{ key: string }> }) {
  const session = await getSession("client");
  if (!session) return deny(401);
  const { key } = await params, shelves = await readShelves(session, inArchive);
  if (shelves.some((s) => s.failed)) return deny(503); // half a folder would look like a whole one
  const folder = archiveFolder(session.locale, shelves, key);
  if (!folder) return deny(404); // same answer for "not yours" and "doesn't exist"

  const pack = await packFolder(session.locale, folder).catch((e: Error) => { console.error("[folders]", e.message); return null; });
  if (!pack) return deny(503);
  const { plan, name, count } = pack, { size, tag } = plan, ascii = name.replace(/ı/g, "i").normalize("NFD").replace(/[^\x20-\x7e]|["\\]/g, "") || "folder", full = encodeURIComponent(`${name}.zip`).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
  if (!count) return deny(404);
  const headers = new Headers({ "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${ascii}.zip"; filename*=UTF-8''${full}`, "Accept-Ranges": "bytes", ETag: tag, "Cache-Control": "private, no-store" });

  // A browser that lost the line asks for the rest and names what it has begun. If anything changed since, it gets everything again.
  const want = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get("range") ?? ""), same = [null, tag].includes(req.headers.get("if-range"));
  if (want && same) {
    const from = Number(want[1]), to = want[2] ? Math.min(Number(want[2]), size - 1) : size - 1;
    if (from >= size || from > to) return deny(416, { "Content-Range": `bytes */${size}` });
    if (canStartAt(plan, from)) {
      headers.set("Content-Range", `bytes ${from}-${to}/${size}`);
      return measured(zipStream(plan, from, to), to - from + 1, { status: 206, headers });
    }
  }
  if (req.method === "GET") await audit(session, "folder.download", "archive", key, { name, files: count, size });
  return measured(zipStream(plan), size, { headers });
}
