import "server-only";
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { demoAllowed } from "../env";
import { TREE_MAX, type DriveAdapter, type DriveFile } from "./types";

/** Local stand-in for Google Drive: folders in .data/drive, opaque ids derived from the path. */
const ROOT = path.join(/* turbopackIgnore: true */ process.cwd(), ".data", "drive");
const MIME: Record<string, string> = { ".pdf": "application/pdf", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4", ".mov": "video/quicktime", ".m4v": "video/x-m4v", ".txt": "text/plain", ".zip": "application/zip" };
export const demoId = (rel: string) => `d_${createHash("sha256").update(rel).digest("hex").slice(0, 28)}`;

type Node = DriveFile & { rel: string; parent: string | null };
/** One request asks for the tree three or four times, so a reading counts for a second, from the moment it is complete: on a busy computer it may take longer than that. */
let last: { until: number; tree: Promise<Map<string, Node>> } | null = null;
function index(): Promise<Map<string, Node>> {
  if (!demoAllowed()) return Promise.reject(new Error("The demo drive is disabled outside local development."));
  if (last && Date.now() < last.until) return last.tree;
  const now = { until: Infinity, tree: readTree() }; last = now;
  now.tree.then(() => { now.until = Date.now() + 1000; }, () => { if (last === now) last = null; });
  return now.tree;
}
async function readTree(): Promise<Map<string, Node>> {
  const map = new Map<string, Node>();
  // Side by side, not one after the other: every look at the disk waits behind the pictures that are being prepared at the same time.
  const walk = async (rel: string, parent: string | null): Promise<void> => {
    await Promise.all((await readdir(path.join(ROOT, rel), { withFileTypes: true }).catch(() => [])).map(async (d) => {
      if (d.name.startsWith(".")) return;
      const r = rel ? `${rel}/${d.name}` : d.name;
      const s = await stat(path.join(ROOT, r)).catch(() => null); if (!s) return; // deleted a moment ago
      const id = demoId(r), ext = path.extname(d.name).toLowerCase();
      map.set(id, { id, name: d.name.normalize("NFC"), mime: d.isDirectory() ? "folder" : MIME[ext] ?? "application/octet-stream", size: d.isDirectory() ? null : s.size, modified: s.mtime.toISOString(), created: s.birthtime.toISOString(), folder: d.isDirectory(), thumb: [".jpg", ".png", ".webp"].includes(ext), rel: r, parent });
      if (d.isDirectory()) await walk(r, id);
    }));
  };
  await walk("", null);
  return map;
}
const pub = ({ rel: _r, parent: _p, ...f }: Node): DriveFile => f;
const byPlace = (a: Node, b: Node) => a.rel.localeCompare(b.rel, "en", { numeric: true });
const order = (a: DriveFile, b: DriveFile) => Number(b.folder) - Number(a.folder) || a.name.localeCompare(b.name);
const inside = (map: Map<string, Node>, id: string, root: string) => { for (let n = map.get(id); n; n = n.parent ? map.get(n.parent) : undefined) if (n.id === root) return true; return false; };

export const demoDrive: DriveAdapter = {
  async list(folder) { return [...(await index()).values()].filter((n) => n.parent === folder).map(pub).sort(order); },
  async get(id) { const n = (await index()).get(id); return n ? pub(n) : null; },
  async isInside(id, root) { return inside(await index(), id, root); },
  async open(id, range) {
    const n = (await index()).get(id);
    if (!n || n.folder || n.size === null) return null;
    const file = path.join(ROOT, n.rel), m = range?.match(/^bytes=(\d+)-(\d*)$/);
    if (m) {
      const start = Number(m[1]), end = m[2] ? Math.min(Number(m[2]), n.size - 1) : n.size - 1;
      if (start <= end) return { body: Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream, mime: n.mime, size: end - start + 1, status: 206, contentRange: `bytes ${start}-${end}/${n.size}` };
    }
    return { body: Readable.toWeb(createReadStream(file)) as ReadableStream, mime: n.mime, size: n.size, status: 200 };
  },
  read(f, range) { return demoDrive.open(f.id, range); },
  async thumbnail(id, size) {
    const n = (await index()).get(id);
    if (!n?.thumb) return null;
    const { default: sharp } = await import("sharp");
    const buf = await sharp(path.join(ROOT, n.rel)).rotate().resize({ width: size, height: size, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    return { body: new Blob([new Uint8Array(buf)]).stream(), mime: "image/webp" };
  },
  async tree(root) {
    const map = await index(), at = map.get(root)?.rel;
    if (at === undefined) return { files: [], folders: [], more: false };
    const all = [...map.values()].filter((n) => !n.folder && n.rel.startsWith(`${at}/`)).sort(byPlace);
    const between = (n: Node): Node[] => { const up = n.parent && n.parent !== root ? map.get(n.parent) : null; return up ? [...between(up), up] : []; }, place = (n: Node) => { const up = between(n); return { path: up.map((f) => f.name), via: up.map((f) => f.id) }; };
    return { files: all.slice(0, TREE_MAX).map((n) => ({ ...pub(n), ...place(n) })), folders: [...map.values()].filter((n) => n.folder && n.rel.startsWith(`${at}/`)).sort(byPlace).map((n) => ({ id: n.id, name: n.name, ...place(n) })), more: all.length > TREE_MAX };
  },
};
