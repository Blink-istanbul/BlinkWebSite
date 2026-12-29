import { measured } from "@/server/answer";
import { getSession } from "@/server/auth";
import { audit } from "@/server/audit";
import { archiveFolder } from "@/server/files";
import { env } from "@/server/env";
import { divide, listFolder, packFolder, weigh } from "@/server/pack";
import { inArchive, readShelves } from "@/server/repos/portal";
import { canStartAt, zipStream } from "@/server/zip";

export const dynamic = "force-dynamic";
const quiet = { "Cache-Control": "private, no-store" }, deny = (status: number, more: Record<string, string> = {}) => new Response(null, { status, headers: { ...quiet, ...more } });

/** The key is looked up in the archive of the person who asks, read from the drive at this moment. What isn't on their page can't be downloaded either. */
async function find(params: Promise<{ key: string }>) {
  const session = await getSession("client");
  if (!session) return deny(401);
  const { key } = await params, shelves = await readShelves(session, inArchive);
  if (shelves.some((s) => s.failed)) return deny(503); // half a folder would look like a whole one
  const folder = archiveFolder(session.locale, shelves, key);
  return folder ? { session, key, folder } : deny(404); // same answer for "not yours" and "doesn't exist"
}
type At = { params: Promise<{ key: string }> };

/** Somebody begins to save this folder file by file: the names of all of them, and a line in the log. */
export async function POST(_: Request, { params }: At) {
  const at = await find(params); if (at instanceof Response) return at;
  const list = listFolder(at.folder); await audit(at.session, "folder.download", "archive", at.key, { name: list.name, files: list.files.length, size: weigh(at.folder) });
  return Response.json(list, { headers: quiet });
}

/**
 * /api/client/folders/{key}: a folder of the archive with everything in it, as one ZIP file. 413 when it is too large for that.
 *   ?pieces             how a folder is divided that is too large for one answer
 *   ?piece=2&mark=…     one of these pieces, a ZIP of its own. 409 when files have changed since the list was made
 *   ?list               the names of all files, for a browser that saves them one by one
 */
export async function GET(req: Request, { params }: At) {
  const at = await find(params); if (at instanceof Response) return at;
  const { session, key, folder } = at, q = new URL(req.url).searchParams, number = q.get("piece");
  if (q.has("list")) return Response.json(listFolder(folder), { headers: quiet });
  if (q.has("pieces")) { const { pieces, alone } = divide(folder); return Response.json({ pieces: pieces.map(({ files, size, mark }) => ({ count: files.size, size, mark })), alone: alone.map((f) => f.name) }, { headers: quiet }); }
  const all = number === null ? [] : divide(folder).pieces, piece = number === null ? undefined : all[Number(number) - 1];
  if (number !== null && (!piece || piece.mark !== q.get("mark"))) return deny(409);
  if (!piece && weigh(folder) > env.most) return deny(413); // the page then offers the pieces

  const pack = await packFolder(session.locale, folder, piece).catch((e: Error) => { console.error("[folders]", e.message); return null; });
  if (!pack) return deny(503);
  const { plan, count } = pack, { size, tag } = plan, name = piece ? `${pack.name} ${number!.padStart(String(all.length).length, "0")}` : pack.name, ascii = name.replace(/ı/g, "i").normalize("NFD").replace(/[^\x20-\x7e]|["\\]/g, "") || "folder", full = encodeURIComponent(`${name}.zip`).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
  if (!count) return deny(404);
  const headers = new Headers({ "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${ascii}.zip"; filename*=UTF-8''${full}`, "Accept-Ranges": "bytes", ETag: tag, ...quiet });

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
