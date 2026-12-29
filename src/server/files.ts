import "server-only";
import { createHash } from "node:crypto";
import type { FileGroup, FileItem, FileSection, Folder } from "@/components/tools/Files";
import type { Locale } from "@/content/types";
import { fDate, fLength, fSize, niceName, say } from "@/lib/say";
import type { Leaf } from "./drive/types";
import { env } from "./env";
import { safeName } from "./names";
import { archiveOf, papersOf, type Shelf } from "./repos/portal";

const TYPE: Record<string, string> = { "application/pdf": "PDF", "image/jpeg": "JPG", "video/mp4": "MP4", "video/quicktime": "MOV" };
/** What a browser can show by itself. Everything else is there to be downloaded. */
const lookOf = (f: Leaf): FileItem["look"] => (f.mime === "application/pdf" ? "paper" : /^video\/(mp4|webm|quicktime|x-m4v)$/.test(f.mime) ? "film" : f.mime.startsWith("image/") && (f.thumb || /\/(jpeg|png|webp|gif|avif)$/.test(f.mime)) ? "photo" : null);
/** `under` is the project or folder the file belongs to. Its title doesn't say that name again. */
const itemOf = (locale: Locale, s: Shelf, f: Leaf, under: string | null): FileItem => ({
  id: `${s.mapping.id}/${f.id}`, title: niceName(f.name, under), look: lookOf(f), thumb: f.thumb, seconds: f.ms ? f.ms / 1000 : null, ...((f.size ?? 0) > env.most ? { large: { name: safeName(f.name), size: f.size! } } : {}),
  facts: [[TYPE[f.mime] ?? /\.([a-z0-9]{1,5})$/i.exec(f.name)?.[1].toUpperCase(), f.ms && fLength(f.ms)].filter(Boolean).join(", "), fSize(locale, f.size), fDate(locale, f.modified)],
});
/** The order a drive shows: 2 before 10, and Turkish letters where they belong. */
const byName = (x: string, y: string) => x.localeCompare(y, "tr", { numeric: true });

/** Folders inside folders, as they lie in the drive. `rank` keeps projects in the order of their dates; everything else goes by name. */
export type Branch = { key: string; name: string; rank: number; folders: Map<string, Branch>; files: { s: Shelf; f: Leaf }[] };
/** The folder with this id in `at`, made when it is needed for the first time. The browser gets a key of our own, never the folder's address in the drive. */
function into(at: Branch, id: string, name: string, rank = 1e4) {
  const key = createHash("sha256").update(id).digest("base64url").slice(0, 12); let b = at.folders.get(key);
  if (!b) at.folders.set(key, (b = { key, name, rank, folders: new Map(), files: [] }));
  return b;
}
export const foldersIn = (b: Branch) => [...b.folders.values()].sort((x, y) => x.rank - y.rank || byName(x.name, y.name));

/**
 * What was delivered, as folders that open downwards. A project is a folder of its own, the newest first.
 * The archive folder of a whole client isn't: the folders in it are the first thing one sees, also while they are empty.
 * A folder has the same key on every page and in both languages, because the download asks for it by that key.
 */
function grow(locale: Locale, own: Shelf[]): Branch {
  const a = say(locale), kind: Record<string, string> = { video: a("Films", "Filmler"), photo: a("Photos", "Fotoğraflar") }, root: Branch = { key: "", name: "", rank: 0, folders: new Map(), files: [] }, many = new Set(own.map((s) => s.mapping.client_id)).size > 1;
  own.forEach((s, i) => {
    const m = s.mapping, label = m.label || kind[m.category], empty = m.category === "archive" ? s.folders : []; let top = root;
    if (!s.files.length && !empty.length) return;
    if (many) top = into(top, `client/${m.client_id}`, m.client, i);
    if (m.project_id) top = into(top, `project/${m.project_id}`, m.project ?? "", i);
    if (label) top = into(top, `part/${m.project_id ?? m.client_id}/${m.label || m.category}`, label, i);
    const at = (path: string[], via: string[]) => via.reduce((b, id, k) => into(b, `${b.key}/${id}`, path[k]), top);
    for (const d of empty) at([...d.path, d.name], [...d.via, d.id]);
    for (const f of s.files) at(f.path, f.via).files.push({ s, f });
  });
  return root;
}
/** One folder of the archive with everything in it, or nothing when this person has no such folder. */
export function archiveFolder(locale: Locale, shelves: Shelf[], key: string): Branch | null {
  const find = (b: Branch): Branch | null => { for (const x of b.folders.values()) { const hit = x.key === key ? x : find(x); if (hit) return hit; } return null; };
  return find(grow(locale, archiveOf(shelves)));
}

/** The tree for the page. */
export function archiveList(locale: Locale, shelves: Shelf[]): FileSection[] {
  const own = archiveOf(shelves);
  const sealed = (b: Branch): Folder => {
    const folders = foldersIn(b).map(sealed), total = (of: "count" | "size", here: number) => folders.reduce((n, f) => n + f[of], here);
    const size = total("size", b.files.reduce((n, { f }) => n + (f.size ?? 0), 0));
    return { key: b.key, name: b.name, folders, files: b.files.map(({ s, f }) => itemOf(locale, s, f, s.mapping.project ?? f.path[0] ?? s.mapping.client)), count: total("count", b.files.length), size, large: size > env.most };
  };
  const tree = sealed(grow(locale, own)), failed = own.some((s) => s.failed), more = own.some((s) => s.more);
  return tree.folders.length || tree.files.length || failed || more ? [{ title: "", groups: [], tree, failed, more }] : [];
}

const direct = (f: Leaf) => (f.path.length ? 1 : 0);
/** One heading with its files. What lies directly in a folder comes first, then the subfolders by name; folders with the same label become one. */
function sectionOf(locale: Locale, title: string, shelves: Shelf[], label: (s: Shelf, path: string) => string): FileSection {
  const groups = new Map<string, FileItem[]>();
  for (const s of shelves) for (const f of [...s.files].sort((x, y) => direct(x) - direct(y) || byName(x.path.join("/"), y.path.join("/")))) {
    const k = label(s, f.path.join(", ")), item = itemOf(locale, s, f, s.mapping.project), list = groups.get(k); if (list) list.push(item); else groups.set(k, [item]);
  }
  return { title, groups: [...groups].map(([k, files]): FileGroup => ({ label: k, files })), tree: null, failed: shelves.some((s) => s.failed), more: shelves.some((s) => s.more) };
}
/** Contracts and project documents, nothing else. Who may see contracts is decided by the database: others never get that folder. */
export function paperList(locale: Locale, shelves: Shelf[], { many = false } = {}): FileSection[] {
  const a = say(locale), all = papersOf(shelves), part = (title: string, contract: boolean) => sectionOf(locale, title, all.filter((s) => (s.mapping.category === "contract") === contract), (s, path) => [s.mapping.project ?? (many ? s.mapping.client : ""), path].filter(Boolean).join(", "));
  return [part(a("Contracts", "Sözleşmeler"), true), part(a("Project documents", "Proje belgeleri"), false)].filter((s) => s.groups.length > 0 || s.failed || s.more);
}
