import "server-only";
import type { Locale } from "@/content/types";
import { say } from "@/lib/say";
import { driveFor } from "./drive/access";
import type { Leaf } from "./drive/types";
import { foldersIn, type Branch } from "./files";
import type { Shelf } from "./repos/portal";
import { Gone, planZip, type ZipBody, type ZipEntry, type ZipPlan } from "./zip";

/** A name every computer accepts: a drive allows more than Windows and the Mac do. */
export function safeName(name: string): string {
  const n = name.normalize("NFC").replace(/[\u0000-\u001f\u007f/\\:*?"<>|]+/g, "-").trim().replace(/[. ]+$/, "") || "_", dot = n.lastIndexOf("."), end = dot > 0 && n.length - dot < 12 ? n.slice(dot) : "";
  let stem = n.slice(0, n.length - end.length); while (Buffer.byteLength(stem + end) > 200) stem = stem.slice(0, -1);
  return /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(stem) ? `_${stem}${end}` : stem + end;
}
/** Two things of the same name lie side by side in a drive, but not on a computer. There "a.jpg" and "A.jpg" are the same name as well. */
function namer() {
  const used = new Set<string>();
  return (name: string) => {
    const n = safeName(name), dot = n.lastIndexOf("."), end = dot > 0 ? n.slice(dot) : ""; let out = n;
    for (let i = 2; used.has(out.toLowerCase()); i++) out = `${n.slice(0, n.length - end.length)} (${i})${end}`;
    used.add(out.toLowerCase()); return out;
  };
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

/** A folder of the archive, ready to travel: the folder itself and in it everything as it lies in the drive. */
export async function packFolder(locale: Locale, top: Branch): Promise<{ name: string; count: number; plan: ZipPlan }> {
  const a = say(locale), name = safeName(top.name), out: (ZipEntry & { dir?: true })[] = [], missing: string[] = [], late: { path: string; s: Shelf; f: Leaf }[] = [], now = Date.now(); let count = 0, more = false, newest = 0;
  const add = (path: string, { s, f }: { s: Shelf; f: Leaf }, size: number, open: ZipEntry["open"]) => { const modified = Date.parse(f.modified) || 0; newest = Math.max(newest, modified); more ||= s.more; count++; out.push({ path, modified, size, mark: `${f.id}/${f.modified}/${size}`, open }); };
  const walk = (b: Branch, path: string) => {
    const own = namer(); out.push({ path, modified: 0, size: 0, mark: "", dir: true });
    for (const x of foldersIn(b)) walk(x, `${path}${own(x.name)}/`);
    for (const { s, f } of b.files) {
      const at = path + own(f.name), { size } = f;
      if ((refused.get(f.id) ?? 0) > now) missing.push(at);
      else if (size === null) late.push({ path: at, s, f });
      else add(at, { s, f }, size, async (from, to) => {
        const some = to - from < size, o = await driveFor(s.mapping).read(f, some ? `bytes=${from}-${to - 1}` : null);
        if (!o) throw lost(f.id);
        if (size !== (some ? Number(o.contentRange?.split("/")[1]) : (o.size ?? size))) { o.body.cancel().catch(() => {}); throw new Gone(`${f.id} has another size now`); }
        return o.body;
      });
    }
  };
  walk(top, `${name}/`);
  for (let i = 0; i < late.length; i += 8) await Promise.all(late.slice(i, i + 8).map(async (x) => { const b = await paper(x); if (b) add(x.path, x, b.length, whole(b)); else missing.push(x.path); }));
  if (missing.length || more) {
    const note = Buffer.from(`${[missing.length && `${a("These files could not be downloaded and are not in this folder. Ask us for them:", "Bu dosyalar indirilemedi, bu klasörde yok. Bizden isteyin:")}\n\n${missing.sort().map((x) => x.slice(name.length + 1)).join("\n")}`, more && a("There are more files than one download can hold. Ask us for the rest.", "Burada bir indirmeye sığandan fazla dosya var. Kalanını bizden isteyin.")].filter(Boolean).join("\n\n")}\n`);
    out.push({ path: `${name}/${a("Missing files.txt", "Eksik dosyalar.txt")}`, modified: newest, size: note.length, mark: `note/${note.toString("base64url")}`, open: whole(note) });
  }
  // A folder has no date of its own here. That of its newest file is the same tomorrow, so an interrupted download can go on.
  for (const e of out) if (e.dir) e.modified = newest;
  return { name, count, plan: planZip(out) };
}
