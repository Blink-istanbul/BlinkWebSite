import "server-only";
import { createHash } from "node:crypto";
import type { Locale } from "@/content/types";
import type { Listed } from "@/lib/saver";
import { say } from "@/lib/say";
import { driveFor } from "./drive/access";
import type { Leaf } from "./drive/types";
import { env } from "./env";
import { foldersIn, type Branch } from "./files";
import { namer, safeName } from "./names";
import type { Shelf } from "./repos/portal";
import { Gone, planZip, type ZipBody, type ZipEntry, type ZipPlan } from "./zip";

/** Everything in a folder with the path it gets on a computer. A folder comes before what is in it, and without `f`. */
type Laid = { path: string; s?: undefined; f?: undefined } | { path: string; s: Shelf; f: Leaf };
function* laid(b: Branch, path: string): Generator<Laid> {
  const own = namer(); yield { path };
  for (const x of foldersIn(b)) yield* laid(x, `${path}${own(x.name)}/`);
  for (const { s, f } of b.files) yield { path: path + own(f.name), s, f };
}

/** How many bytes a folder holds, as far as the drive knows them. */
export const weigh = (top: Branch) => { let n = 0; for (const { f } of laid(top, "")) n += f?.size ?? 0; return n; };

/** For a browser that writes the folder onto the computer by itself, file by file (lib/saver.ts). */
export function listFolder(top: Branch): Listed {
  const out: Listed = { name: safeName(top.name), files: [], folders: [] };
  for (const { path, s, f } of laid(top, "")) if (f) out.files.push([path, `${s.mapping.id}/${f.id}`, f.size]); else if (path) out.folders.push(path.slice(0, -1));
  return out;
}

/**
 * A folder that is too large for one answer, in pieces of whole files. They stand in the order in which they came into the drive,
 * so what is added later only changes the last piece. `mark` names every file up to the end of a piece: as long as it is the same,
 * the piece fits those that somebody has taken before. What is too large for a piece by itself is `alone`.
 */
export type Piece = { files: Set<Leaf>; size: number; mark: string };
export function divide(top: Branch, most = env.most): { pieces: Piece[]; alone: Leaf[] } {
  const when = (f: Leaf) => `${f.created ?? f.modified} ${f.id}`, all = [...laid(top, "")].flatMap((x) => (x.f ? [x.f] : [])).sort((x, y) => (when(x) < when(y) ? -1 : 1)), pieces: Piece[] = [], alone: Leaf[] = [], sum = createHash("sha256");
  for (const f of all) {
    const size = f.size ?? 0; let p = pieces.at(-1); if (size > most) { alone.push(f); continue; }
    if (!p || p.size + size > most) pieces.push((p = { files: new Set(), size: 0, mark: "" }));
    p.files.add(f); p.size += size; sum.update(`${f.id}/${f.modified}/${f.size}\n`); p.mark = sum.copy().digest("base64url").slice(0, 16);
  }
  return { pieces, alone };
}

/** Files Google won't hand out, a suspected virus for example. Nobody knows before asking, so the first download breaks off, and from then on they are left out and named in a note. */
const refused = new Map<string, number>();
const lost = (id: string) => { refused.set(id, Date.now() + 10 * 60_000); return new Gone(`the drive won't hand out ${id}`); };
/** Google's own documents become PDFs the moment one asks for them, and nobody knows before how large. They are small, so they come first, and stay for a while in case the download has to go on later. */
const papers = new Map<string, { until: number; body: Promise<Uint8Array | null> }>();
function paper({ s, f }: { s: Shelf; f: Leaf }): Promise<Uint8Array | null> {
  const mark = `${f.id}/${f.modified}`, now = Date.now(), known = papers.get(mark);
  if (known && known.until > now) return known.body;
  for (const [k, v] of papers) if (v.until <= now) papers.delete(k);
  const body = driveFor(s.mapping).read(f).then(async (o) => (o ? new Uint8Array(await new Response(o.body).arrayBuffer()) : null));
  papers.set(mark, { until: now + 30 * 60_000, body }); body.catch(() => papers.delete(mark));
  return body;
}
const whole = (b: Uint8Array) => async (from: number, to: number): Promise<ZipBody> => new Blob([new Uint8Array(b.subarray(from, to))]).stream();

/** A folder of the archive, ready to travel: the folder itself and in it everything as it lies in the drive, or one piece of it. */
export async function packFolder(locale: Locale, top: Branch, piece?: Piece): Promise<{ name: string; count: number; plan: ZipPlan }> {
  const a = say(locale), name = safeName(top.name), out: (ZipEntry & { dir?: true })[] = [], missing: string[] = [], late: { path: string; s: Shelf; f: Leaf }[] = [], now = Date.now(); let count = 0, more = false, newest = 0;
  const add = (path: string, { s, f }: { s: Shelf; f: Leaf }, size: number, open: ZipEntry["open"]) => { const modified = Date.parse(f.modified) || 0; newest = Math.max(newest, modified); more ||= s.more; count++; out.push({ path, modified, size, mark: `${f.id}/${f.modified}/${size}`, open }); };
  // A piece has only the folders its files lie in.
  const list = [...laid(top, `${name}/`)].filter((x) => !piece || !x.f || piece.files.has(x.f)), on = new Set<string>();
  for (const { path, f } of list) if (f) for (let i = path.indexOf("/"); i >= 0; i = path.indexOf("/", i + 1)) on.add(path.slice(0, i + 1));
  for (const { path, s, f } of list) {
    if (!f) { if (!piece || on.has(path)) out.push({ path, modified: 0, size: 0, mark: "", dir: true }); continue; }
    const { size } = f;
    if ((refused.get(f.id) ?? 0) > now) missing.push(path);
    else if (size === null) late.push({ path, s, f });
    else add(path, { s, f }, size, async (from, to) => {
      const some = to - from < size, o = await driveFor(s.mapping).read(f, some ? `bytes=${from}-${to - 1}` : null);
      if (!o) throw lost(f.id);
      if (size !== (some ? Number(o.contentRange?.split("/")[1]) : (o.size ?? size))) { o.body.cancel().catch(() => {}); throw new Gone(`${f.id} has another size now`); }
      return o.body;
    });
  }
  for (let i = 0; i < late.length; i += 8) await Promise.all(late.slice(i, i + 8).map(async (x) => { const b = await paper(x); if (b) add(x.path, x, b.length, whole(b)); else missing.push(x.path); }));
  if (missing.length || more) {
    const note = Buffer.from(`${[missing.length && `${a("These files could not be downloaded and are not in this folder. Ask us for them:", "Bu dosyalar indirilemedi, bu klasörde yok. Bizden isteyin:")}\n\n${missing.sort().map((x) => x.slice(name.length + 1)).join("\n")}`, more && a("There are more files than one download can hold. Ask us for the rest.", "Burada bir indirmeye sığandan fazla dosya var. Kalanını bizden isteyin.")].filter(Boolean).join("\n\n")}\n`);
    out.push({ path: `${name}/${a("Missing files.txt", "Eksik dosyalar.txt")}`, modified: newest, size: note.length, mark: `note/${note.toString("base64url")}`, open: whole(note) });
  }
  // A folder has no date of its own here. That of its newest file is the same tomorrow, so an interrupted download can go on.
  for (const e of out) if (e.dir) e.modified = newest;
  return { name, count, plan: planZip(out) };
}
