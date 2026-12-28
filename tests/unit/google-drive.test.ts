import { beforeEach, describe, expect, it, vi } from "vitest";

/** The Google adapter against a pretend Google: the same questions and answers as the real one, without a network. */
vi.hoisted(() => { process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = "panel@example.iam.gserviceaccount.com"; process.env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64 = "a2V5"; });
vi.mock("google-auth-library", () => ({ JWT: class { getAccessToken = async () => ({ token: "pretend" }); } }));
const { googleDrive, DriveError } = await import("@/server/drive/google");

const FOLDER = "application/vnd.google-apps.folder", n = (s: string) => s.replace(/\W/g, "-").padEnd(12, "_");
type G = { id: string; name: string; mimeType: string; parents: string[]; [k: string]: unknown };
const make = (id: string, parent: string, mimeType = FOLDER, more = {}): G => ({ id: n(id), name: id, mimeType, parents: [n(parent)], modifiedTime: "2026-12-01T10:00:00Z", ...more });
const files: G[] = [
  make("client", "elsewhere"), make("project", "client"), make("stills", "project"), make("deep", "stills"), make("other", "elsewhere"),
  make("film.mp4", "project", "video/mp4", { size: "10", videoMediaMetadata: { durationMillis: "15000" } }), make("tall.jpg", "stills", "image/jpeg", { size: "5", hasThumbnail: true, thumbnailLink: "https://lh3.example/abc=s220" }),
  make("Brief", "deep", "application/vnd.google-apps.document", { size: "1024" }), make("Form", "deep", "application/vnd.google-apps.form"), make("secret.pdf", "other", "application/pdf", { size: "9" }), make("binned.jpg", "project", "image/jpeg", { trashed: true }),
];
/** `rounds` counts how often a question had to wait for the answer to the one before. */
let asked: string[] = [], ranges: (string | null)[] = [], refuse: Response[] = [], rounds = 0, waiting = 0;
const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status });
vi.stubGlobal("fetch", async (input: string, init: RequestInit) => {
  const u = new URL(input), h = new Headers(init.headers), id = u.pathname.split("/")[4], q = u.searchParams.get("q"); asked.push(`${u.host}${u.pathname}${q ? `?${q}` : ""}`); expect(h.get("authorization")).toBe("Bearer pretend");
  if (!waiting++) rounds++; await new Promise((r) => setImmediate(r)); waiting--;
  const no = refuse.shift(); if (no) return no;
  if (u.host === "lh3.example") return new Response("picture", { headers: { "content-type": "image/jpeg" } });
  expect(u.searchParams.get("supportsAllDrives") ?? "export").toMatch(/true|export/);
  if (q) { const parents = [...q.matchAll(/'([^']+)' in parents/g)].map((m) => m[1]); if (parents.some((p) => !files.some((f) => f.id === p))) return json({ error: { code: 404 } }, 404); const hits = files.filter((f) => !f.trashed && parents.includes(f.parents[0])), page = Number(u.searchParams.get("pageToken") ?? 0), size = 2; return json({ files: hits.slice(page, page + size), ...(hits.length > page + size ? { nextPageToken: String(page + size) } : {}) }); }
  const f = files.find((x) => x.id === id); if (!f) return json({ error: { code: 404 } }, 404);
  if (u.pathname.endsWith("/export")) return new Response("%PDF", { headers: { "content-type": "application/pdf" } });
  if (u.searchParams.get("alt") === "media") { ranges.push(h.get("range")); return h.get("range") ? new Response("part", { status: 206, headers: { "content-range": "bytes 0-3/10" } }) : new Response("everything"); }
  return json(f);
});
beforeEach(() => { asked = []; ranges = []; refuse = []; rounds = 0; });

describe("Google Drive", () => {
  it("reads a folder with everything below it, page by page", async () => {
    const { files: all, folders, more } = await googleDrive.tree(n("project")); expect(more).toBe(false); expect(folders).toEqual([{ id: n("stills"), name: "stills", path: [], via: [] }, { id: n("deep"), name: "deep", path: ["stills"], via: [n("stills")] }]);
    expect(all.map((f) => [...f.path, f.name].join("/")).sort()).toEqual(["film.mp4", "stills/deep/Brief.pdf", "stills/tall.jpg"]); // no form, nothing from the bin
    const by = (x: string) => all.find((f) => f.name === x)!; expect(by("film.mp4")).toMatchObject({ ms: 15_000, size: 10, thumb: false }); expect(by("tall.jpg")).toMatchObject({ size: 5, thumb: true }); expect(by("Brief.pdf")).toMatchObject({ mime: "application/pdf", size: null, path: ["stills", "deep"], via: [n("stills"), n("deep")] });
    const n1 = asked.length; await googleDrive.tree(n("project")); expect(asked.length).toBe(n1); // asked once, remembered for a moment
  });
  it("names the folders of a client even when they are empty", async () => { files.push(make("empty", "client")); try { const { files: all, folders } = await googleDrive.tree(n("client")); expect(folders.map((f) => [...f.path, f.name].join("/")).sort()).toEqual(["empty", "project", "project/stills", "project/stills/deep"]); expect(all.every((f) => f.via[0] === n("project"))).toBe(true); } finally { files.pop(); } });
  it("reads an archive it knows in one go, however deep it is, and still finds what is new and misses what is gone", async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); const later = () => { vi.setSystemTime(Date.now() + 31_000); asked = []; rounds = 0; }, names = (t: Awaited<ReturnType<typeof googleDrive.tree>>) => [...t.folders, ...t.files].map((f) => [...f.path, f.name].join("/")).sort();
    // Thirty-seven folders are more than there are questions at once, so some of them share one.
    const way = ["a1", "a2", "a3", "a4", "a5"].map((id, i, all) => make(id, i ? all[i - 1] : "big")), wide = Array.from({ length: 30 }, (_, i) => make(`w${i}`, "big")), pic = make("last.jpg", "a5", "image/jpeg"), mac = make("se\u0063\u0327ki", "a5"); files.push(make("big", "elsewhere"), ...way, ...wide, pic, mac);
    try {
      const first = await googleDrive.tree(n("big")), slow = rounds; expect(first.folders).toHaveLength(36); expect(names(first)).toContain("a1/a2/a3/a4/a5/last.jpg"); expect(first.folders.map((d) => d.name), "a Mac's letters, put together").toContain("seçki"); later();
      expect(names(await googleDrive.tree(n("big")))).toEqual(names(first)); expect(slow).toBeGreaterThan(rounds + 4); later();
      const gone = files.splice(files.indexOf(wide[0]), 1); files.push(make("new", "a5"), make("inside.jpg", "new", "image/jpeg")); const now = names(await googleDrive.tree(n("big"))); expect(now).toEqual([...names(first).filter((x) => x !== gone[0].name), "a1/a2/a3/a4/a5/new", "a1/a2/a3/a4/a5/new/inside.jpg"].sort()); later();
      files.splice(files.findIndex((f) => f.id === n("big")), 1); await expect(googleDrive.tree(n("big"))).rejects.toMatchObject({ why: "down" });
    } finally { files.length = 11; vi.useRealTimers(); }
  });
  it("only calls a file its own when it really lies below the connected folder", async () => {
    expect(await googleDrive.isInside(n("Brief"), n("project"))).toBe(true); expect(await googleDrive.isInside(n("Brief"), n("client"))).toBe(true); expect(await googleDrive.isInside(n("secret.pdf"), n("client"))).toBe(false); expect(await googleDrive.isInside(n("client"), n("project"))).toBe(false); expect(await googleDrive.isInside(n("nothing"), n("client"))).toBe(false);
  });
  it("never lets an id become part of a question to Google", async () => { for (const id of ["' or name contains 'x", "../files", "a b", ""]) { expect(await googleDrive.get(id)).toBeNull(); expect(await googleDrive.list(id)).toEqual([]); expect((await googleDrive.tree(id)).files).toEqual([]); expect(await googleDrive.open(id)).toBeNull(); } expect(asked).toEqual([]); });
  it("streams films in parts and turns Google documents into PDF", async () => {
    expect(await googleDrive.open(n("film.mp4"), "bytes=0-3")).toMatchObject({ status: 206, contentRange: "bytes 0-3/10", mime: "video/mp4" }); expect(await googleDrive.open(n("film.mp4"))).toMatchObject({ status: 200 }); expect(ranges).toEqual(["bytes=0-3", null]);
    expect(await googleDrive.open(n("Brief"), "bytes=0-3")).toMatchObject({ status: 200, mime: "application/pdf" }); expect(asked.at(-1)).toMatch(/\/export$/); expect(await googleDrive.open(n("stills"))).toBeNull(); expect(await googleDrive.open(n("binned.jpg"))).toBeNull();
  });
  it("reads a file it has listed without asking about it again, and says when Google won't hand it out", async () => {
    expect(await googleDrive.read({ id: n("film.mp4"), size: 10 }, "bytes=0-3")).toMatchObject({ status: 206, contentRange: "bytes 0-3/10" }); expect(await googleDrive.read({ id: n("Brief"), size: null })).toMatchObject({ status: 200, mime: "application/pdf" }); expect(asked).toHaveLength(2); expect(await googleDrive.read({ id: n("nothing"), size: 1 })).toBeNull();
    refuse = [json({ error: { errors: [{ reason: "cannotDownloadAbusiveFile" }] } }, 403)]; expect(await googleDrive.read({ id: n("film.mp4"), size: 10 })).toBeNull(); refuse = [json({}, 400)]; await expect(googleDrive.read({ id: n("film.mp4"), size: 10 })).rejects.toMatchObject({ why: "down" });
  });
  it("asks for pictures in the size the preview needs", async () => { expect(await googleDrive.thumbnail(n("tall.jpg"), 600)).toMatchObject({ mime: "image/jpeg" }); expect(asked.at(-1)).toBe("lh3.example/abc=s600"); expect(await googleDrive.thumbnail(n("film.mp4"), 600)).toBeNull(); });
  it("waits and tries again when Google is busy, and says why when it gives up", async () => {
    refuse = [json({}, 429), json({}, 503)]; expect((await googleDrive.list(n("deep"))).map((f) => f.name)).toEqual(["Brief.pdf"]); expect(asked).toHaveLength(3);
    for (const [answer, why] of [[json({ error: { errors: [{ reason: "accessNotConfigured" }] } }, 403), "api"], [json({}, 401), "key"], [json({}, 400), "down"]] as const) { refuse = [answer]; const e = await googleDrive.list(n("deep")).catch((x: unknown) => x); expect(e).toBeInstanceOf(DriveError); expect(e).toMatchObject({ why }); }
  });
});
