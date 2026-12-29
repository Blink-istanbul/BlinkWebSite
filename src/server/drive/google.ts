import "server-only";
import { JWT } from "google-auth-library";
import { env } from "../env";
import { TREE_MAX, type DriveAdapter, type DriveFile, type Tree } from "./types";

/**
 * Google Drive through a service account, on the server only. Share the client folders
 * (or a Shared Drive) with the service account as "Viewer"; never make them public.
 */
const API = "https://www.googleapis.com/drive/v3/files";
const LIST = "id,name,mimeType,size,modifiedTime,createdTime,hasThumbnail,videoMediaMetadata(durationMillis)", FIELDS = `${LIST},thumbnailLink,parents,trashed`;
const ALL = "supportsAllDrives=true";
const FOLDER = "application/vnd.google-apps.folder";
type GFile = { id: string; name: string; mimeType: string; size?: string; modifiedTime: string; createdTime?: string; hasThumbnail?: boolean; thumbnailLink?: string; parents?: string[]; trashed?: boolean; videoMediaMetadata?: { durationMillis?: string } };

/** Why Google said no, in one word. The admin panel turns it into a sentence that says what to do. */
export class DriveError extends Error { constructor(readonly why: "key" | "api" | "busy" | "down" | "refused", detail: string) { super(`Google Drive: ${detail}`); this.name = "DriveError"; } }
export const googleReady = () => Boolean(env.googleEmail && env.googleKey);

let jwt: JWT | null = null;
async function call(url: string, headers: Record<string, string> = {}): Promise<Response> {
  if (!env.googleEmail || !env.googleKey) throw new DriveError("key", "the service account is not configured");
  jwt ??= new JWT({ email: env.googleEmail, key: env.googleKey, scopes: ["https://www.googleapis.com/auth/drive.readonly"] });
  const { token } = await jwt.getAccessToken().catch((e: Error) => { throw new DriveError("key", e.message); });
  for (let i = 0; ; i++) {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}`, ...headers }, cache: "no-store" });
    if (r.ok || r.status === 404) return r;
    const text = await r.text().catch(() => ""), busy = r.status === 429 || r.status >= 500 || /rateLimitExceeded/i.test(text);
    if (busy && i < 3) { await new Promise((s) => setTimeout(s, 2 ** i * 400)); continue; }
    throw new DriveError(busy ? (r.status >= 500 ? "down" : "busy") : /accessNotConfigured|SERVICE_DISABLED/.test(text) ? "api" : r.status === 401 ? "key" : r.status === 403 ? "refused" : "down", `answer ${r.status}`);
  }
}

const validId = (id: string) => /^[A-Za-z0-9_-]{10,}$/.test(id);
/** Google's own formats have no file of their own and travel as PDF. Forms, maps and shortcuts can't, so nobody sees them. */
const native = (mime: string) => mime.startsWith("application/vnd.google-apps.");
const usable = (f: GFile) => !native(f.mimeType) || /\.(folder|document|spreadsheet|presentation|drawing)$/.test(f.mimeType);
/** A Mac writes ç as c and a tail. Put together again, the letter looks right in every font and sorts where it belongs. */
const named = (f: GFile) => f.name.normalize("NFC").trim();
function map(f: GFile): DriveFile {
  const folder = f.mimeType === FOLDER, own = native(f.mimeType) && !folder, ms = Number(f.videoMediaMetadata?.durationMillis);
  return {
    id: f.id, name: own && !/\.pdf$/i.test(f.name) ? `${named(f)}.pdf` : named(f), mime: folder ? "folder" : own ? "application/pdf" : f.mimeType, size: f.size && !own ? Number(f.size) : null, modified: f.modifiedTime, created: f.createdTime, folder, thumb: Boolean(f.hasThumbnail), ...(ms > 0 ? { ms } : {}),
  };
}

/** A page full of pictures asks about the same folders again and again. Files are remembered for seconds, folders for a minute. */
const memory = new Map<string, { until: number; file: Promise<GFile | null> }>();
async function meta(id: string): Promise<GFile | null> {
  if (!validId(id)) return null;
  const now = Date.now(), known = memory.get(id);
  if (known && known.until > now) return known.file;
  if (memory.size > 4000) for (const [k, v] of memory) if (v.until <= now) memory.delete(k);
  const entry = { until: now + 5_000, file: (async () => { const r = await call(`${API}/${id}?${ALL}&fields=${FIELDS}`); if (!r.ok) return null; const f = (await r.json()) as GFile; return f.trashed ? null : f; })() };
  memory.set(id, entry);
  try { const f = await entry.file; if (f?.mimeType === FOLDER) entry.until = now + 60_000; if (!f) memory.delete(id); return f; } catch (e) { memory.delete(id); throw e; }
}
/** Everything right inside these folders, or null when one of them doesn't exist: then Google refuses the whole question. */
async function query(folders: string[]): Promise<GFile[] | null> {
  // Without the parents a page holds 1000 files, with them only 460.
  const out: GFile[] = [], q = `(${folders.map((f) => `'${f}' in parents`).join(" or ")}) and trashed = false`, fields = `nextPageToken,files(${LIST}${folders.length > 1 ? ",parents" : ""})`;
  let page = "";
  do {
    const u = new URLSearchParams({ q, fields, pageSize: "1000", orderBy: "folder,name_natural", supportsAllDrives: "true", includeItemsFromAllDrives: "true", ...(page ? { pageToken: page } : {}) });
    const r = await call(`${API}?${u}`);
    if (!r.ok) return null;
    const j = (await r.json()) as { files: GFile[]; nextPageToken?: string };
    out.push(...j.files.filter(usable)); page = j.nextPageToken ?? "";
  } while (page && out.length <= TREE_MAX);
  return out;
}
/** Asks about many folders at the same moment. Pages of one answer come one after the other, so each folder has a question of its own, and only more than 32 share theirs. */
function inside(ids: string[]) {
  const out = new Map<string, Promise<GFile[] | null>>(), size = Math.min(25, Math.ceil(ids.length / 32));
  for (let i = 0; i < ids.length; i += size) {
    const some = ids.slice(i, i + size), all = query(some);
    for (const id of some) { const own = some.length > 1 ? all.then((x) => (x ? x.filter((f) => f.parents?.includes(id)) : query([id]))) : all; own.catch(() => {}); out.set(id, own); }
  }
  return out;
}

/**
 * Goes down level by level. The folders of the last time are asked together with the first one:
 * as a rule they are all still there, and an archive that has been read before is complete after one round, however deep it is.
 */
async function walk(root: string, last?: Promise<Tree>): Promise<Tree> {
  const files: Tree["files"] = [], folders: Tree["folders"] = [], before = (await last?.catch(() => null))?.folders.map((d) => d.id) ?? [], asked = inside([root, ...before]);
  let level = [{ id: root, path: [] as string[], via: [] as string[] }], seen = 1, more = false;
  for (let depth = 0; level.length && files.length <= TREE_MAX; depth++) {
    if (depth > 8) { more = true; break; }
    const fresh = inside(level.map((d) => d.id).filter((id) => !asked.has(id))), lists = await Promise.all(level.map((d) => asked.get(d.id) ?? fresh.get(d.id))), next: typeof level = [];
    if (!depth && !lists[0]) throw new DriveError("down", "no such folder");
    level.forEach(({ id: _, ...at }, i) => {
      for (const f of lists[i] ?? []) {
        if (f.mimeType !== FOLDER) files.push({ ...map(f), ...at });
        else if (seen++ < 400) { folders.push({ id: f.id, name: named(f), ...at }); next.push({ id: f.id, path: [...at.path, named(f)], via: [...at.via, f.id] }); } else more = true;
      }
    });
    level = next;
  }
  return { files: files.slice(0, TREE_MAX), folders, more: more || files.length > TREE_MAX };
}
const trees = new Map<string, { until: number; tree: Promise<Tree> }>();

export const googleDrive: DriveAdapter = {
  async list(folder) { return validId(folder) ? ((await query([folder])) ?? []).map(map) : []; },
  async tree(root) {
    if (!validId(root)) return { files: [], folders: [], more: false };
    const known = trees.get(root);
    if (known && known.until > Date.now()) return known.tree;
    if (trees.size > 500) trees.clear();
    // Half a minute: new files appear quickly, and moving between two pages doesn't ask Google twice.
    const tree = walk(root, known?.tree); trees.set(root, { until: Date.now() + 30_000, tree });
    tree.catch(() => trees.delete(root));
    return tree;
  },
  async get(id) { const f = await meta(id); return f ? map(f) : null; },
  async isInside(id, root) {
    // Walk up the real parent chain. Depth is capped so a malformed tree can't loop.
    let level = [id];
    for (let d = 0; d < 20 && level.length; d++) {
      if (level.includes(root)) return true;
      level = (await Promise.all(level.map(meta))).flatMap((f) => f?.parents ?? []);
    }
    return false;
  },
  async open(id, range) {
    const f = await meta(id), out = f && f.mimeType !== FOLDER ? await googleDrive.read(map(f), range) : null;
    return out && { ...out, mime: map(f!).mime };
  },
  async read({ id, size }, range) {
    const own = size === null, url = own ? `${API}/${id}/export?mimeType=application/pdf` : `${API}/${id}?alt=media&${ALL}`;
    const r = await call(url, { "Accept-Encoding": "identity", ...(range && !own ? { Range: range } : {}) }).catch((e) => { if (e instanceof DriveError && e.why === "refused") return null; throw e; });
    if (!r?.ok || !r.body) return null;
    const len = r.headers.get("content-length");
    return { body: r.body, mime: own ? "application/pdf" : "application/octet-stream", size: len ? Number(len) : null, status: r.status === 206 ? 206 : 200, contentRange: r.headers.get("content-range") ?? undefined };
  },
  async thumbnail(id, size) {
    const f = await meta(id);
    if (!f?.thumbnailLink) return null;
    const r = await call(f.thumbnailLink.replace(/=[swh]\d+[\w-]*$/, `=s${size}`));
    return r.ok && r.body ? { body: r.body, mime: r.headers.get("content-type") ?? "image/jpeg" } : null;
  },
};
