import { describe, expect, it } from "vitest";
import { fDay, fLength, fSize, langOf, niceName } from "@/lib/say";
import { todayIn } from "@/lib/today";
import { archiveList, paperList } from "@/server/files";
import type { Folder } from "@/components/tools/Files";
import type { Shelf } from "@/server/repos/portal";
// @ts-expect-error plain JavaScript, also run on its own
import { cleanPath, withKey } from "../../scripts/connect-drive.mjs";

it("lives by the studio's day, not by the server's", () => { expect(todayIn("Europe/Istanbul", new Date("2026-12-31T21:30:00Z"))).toBe("2027-01-01"); expect(todayIn("Europe/Istanbul", new Date("2026-12-31T20:30:00Z"))).toBe("2026-12-31"); });

it("knows a Turkish name from an English one, because capitals differ: FİLMİ, but EDITION", () => {
  expect(["Tat Reklam Filmi", "Yeni Sezon Dijital", "Gizli Bahçe", "Özel Dikim", "Günün Hikayesi", "Deniz", "İlk Işık", "Kış Kampanyası"].filter((n) => langOf(n) !== "tr")).toEqual([]);
  expect(["Winter Edition", "The Art of Desire", "Beyond Gravity", "Golden Hour", "Maison Désir", "Kakao Prime", "Native Film Series", "Bigger Than Hunger", "Video Archive"].filter((n) => langOf(n) !== "en")).toEqual([]);
});

it("names the year only when it isn't this one", () => { expect(fDay("en", "2026-12-30", "2026-12-28")).toBe("Dec 30"); expect(fDay("en", "2027-01-12", "2026-12-28")).toBe("Jan 12, 2027"); expect(fDay("tr", "2026-12-30", "2026-12-28")).toBe("30 Ara"); });

describe("files as titles", () => {
  it("writes sizes the way each language does", () => { expect([fSize("tr", 4_018_399), fSize("en", 4_018_399), fSize("tr", 1_500_000_000), fSize("tr", 481_000), fSize("en", 12), fSize("en", null)]).toEqual(["4,0 MB", "4.0 MB", "1,5 GB", "481 KB", "1 KB", ""]); });
  it.each([["Golden_Hour_Master.mp4", "Golden Hour", "Master"], ["Golden Hour - Social 9x16.mp4", "Golden Hour", "Social 9x16"], ["Golden Hour.mp4", "Golden Hour", "Golden Hour"], ["Usage_Guide.pdf", null, "Usage Guide"], [".pdf", null, ".pdf"], ["Film v1.2", null, "Film v1"], ["Teklif 2026.12", null, "Teklif 2026"]])("%s", (file, project, title) => expect(niceName(file, project)).toBe(title));
  it("shows lengths like a player does", () => { expect(fLength(8_000)).toBe("0:08"); expect(fLength(75_400)).toBe("1:15"); expect(fLength(3_725_000)).toBe("1:02:05"); });
});

describe("connected folders as lists", () => {
  /** The id of a folder is its way there, so a file and its folder agree about it. */
  const ids = (path: string[]) => path.map((_, i) => `drive:${path.slice(0, i + 1).join("/")}`), dir = (...way: string[]): Shelf["folders"][number] => ({ id: ids(way).at(-1)!, name: way.at(-1)!, path: way.slice(0, -1), via: ids(way.slice(0, -1)) });
  const file = (name: string, mime: string, x: Partial<Shelf["files"][number]> = {}): Shelf["files"][number] => ({ id: name, name, mime, size: 1000, modified: "2026-12-01T10:00:00Z", folder: false, thumb: false, path: [], via: ids(x.path ?? []), ...x });
  const shelf = (id: string, category: string, files: Shelf["files"], x: Partial<Shelf> = {}, m: Partial<Shelf["mapping"]> = {}): Shelf => ({ mapping: { id, label: "", category: category as Shelf["mapping"]["category"], project_id: "p", project: "Golden Hour", client: "Maison", client_id: `id of ${m.client ?? "Maison"}`, provider: "demo", ...m }, files, folders: [], failed: false, more: false, ...x });
  const all = [shelf("whole", "project", [file("Board_02.jpg", "image/jpeg", { path: ["Storyboard"] }), file("Golden Hour - Master.mp4", "video/mp4", { ms: 8000, size: 4_018_399 }), file("Notes.pdf", "application/pdf")]), shelf("films", "video", [file("Cut.mp4", "video/mp4"), file("Subtitles.srt", "text/plain")]), shelf("deal", "contract", [file("Agreement.pdf", "application/pdf")], {}, { project_id: null, project: null })];
  /** Folders as they stand on the page when all of them are open: name and number of files, each level one step further in. */
  const draw = (f: Folder | null, n = 0): string[] => [...f!.folders.flatMap((x) => [`${"  ".repeat(n)}${x.name} (${x.count})`, ...draw(x, n + 1)]), ...f!.files.map((x) => `${"  ".repeat(n)}- ${x.title}`)];
  const tree = (list: ReturnType<typeof archiveList>) => { expect(list).toHaveLength(1); expect(list[0].groups).toEqual([]); return draw(list[0].tree); };
  const plain = (list: ReturnType<typeof paperList>) => list.map((s) => { expect(s.tree).toBeNull(); return [s.title, s.groups.map((g) => [g.label, g.files.map((f) => f.title)])]; });
  it("puts films and photos into the archive and everything else into the documents", () => {
    // Every project is a folder. A connected folder without a name of its own says what is in it.
    expect(tree(archiveList("en", all))).toEqual(["Golden Hour (4)", "  Films (2)", "    - Cut", "    - Subtitles", "  Storyboard (1)", "    - Board 02", "  - Master"]);
    expect(plain(paperList("en", all))).toEqual([["Contracts", [["", ["Agreement"]]]], ["Project documents", [["Golden Hour", ["Notes"]]]]]);
  });
  it("keeps the order of the projects, and two of the same name apart", () => {
    const of = (id: string, project: string, name: string) => shelf(id, "project", [file(name, "video/mp4")], {}, { project_id: id, project });
    expect(tree(archiveList("tr", [of("3", "Yaz", "C.mp4"), of("2", "Bahar", "B.mp4"), of("1", "Yaz", "A.mp4")]))).toEqual(["Yaz (1)", "  - C", "Bahar (1)", "  - B", "Yaz (1)", "  - A"]);
  });
  describe("the archive folder of a whole client", () => {
    const own = { project_id: null, project: null, client: "Ajans" }, deep = (name: string, mime: string, ...path: string[]) => file(name, mime, { path }), whole = (files: Shelf["files"], folders: Shelf["folders"] = [], x: Partial<Shelf> = {}) => [shelf("whole", "archive", files, { folders, ...x }, own)];
    it("shows folders inside folders, also while they are empty, in the order of the drive", () => {
      const all = whole([deep("Ham Kayıt.zip", "application/zip", "İmece 10"), deep("BizBize 2025 - Açılış.mp4", "video/mp4", "BizBize 2025"), deep("Kapak_02.jpg", "image/jpeg", "BizBize 2025", "Fotoğraf", "Seçilenler"), deep("Sunum.pdf", "application/pdf", "BizBize 2025")], [dir("İmece 10"), dir("Gourmoji"), dir("BizBize 2025"), dir("BizBize 2025", "Fotoğraf"), dir("BizBize 2025", "Fotoğraf", "Seçilenler"), dir("BizBize 2025", "Afiş"), dir("İmece 2")]);
      // A PDF stays where it was put: this folder is the archive, nothing of it moves to another tab. A folder counts what lies in the folders inside it as well.
      expect(tree(archiveList("tr", all))).toEqual(["BizBize 2025 (3)", "  Afiş (0)", "  Fotoğraf (1)", "    Seçilenler (1)", "      - Kapak 02", "  - Açılış", "  - Sunum", "Gourmoji (0)", "İmece 2 (0)", "İmece 10 (1)", "  - Ham Kayıt"]); expect(paperList("tr", all)).toEqual([]);
    });
    it("lists what lies directly in it below the folders, or in a folder of the given name", () => {
      const files = [file("Tanıtım.mp4", "video/mp4")]; expect(tree(archiveList("tr", whole(files, [dir("Ankol")])))).toEqual(["Ankol (0)", "- Tanıtım"]); expect(tree(archiveList("tr", [shelf("whole", "archive", files, {}, { ...own, label: "Genel" })]))).toEqual(["Genel (1)", "  - Tanıtım"]);
    });
    it("comes after the projects, and is a folder of its own for people who work with several clients", () => {
      const folders = [dir("Ankol")], mine = [...all.slice(1, 2), shelf("whole", "archive", [], { folders }, { ...own, client: "Maison" })]; expect(tree(archiveList("tr", mine))).toEqual(["Golden Hour (2)", "  Filmler (2)", "    - Cut", "    - Subtitles", "Ankol (0)"]);
      expect(tree(archiveList("tr", [...all.slice(1, 2), ...whole([], folders)]))).toEqual(["Maison (2)", "  Golden Hour (2)", "    Filmler (2)", "      - Cut", "      - Subtitles", "Ajans (0)", "  Ankol (0)"]);
    });
    it("tells the browser nothing about the drive but names: a folder goes by a key of our own", () => {
      const list = archiveList("tr", whole([deep("A.jpg", "image/jpeg", "Ankol", "Stand")], [dir("Ankol"), dir("Ankol", "Stand"), dir("Kadoo"), dir("Kadoo", "Stand")])), keys = (f: Folder): string[] => f.folders.flatMap((x) => [x.key, ...keys(x)]), found = keys(list[0].tree!);
      expect(JSON.stringify(list)).not.toContain("drive:"); expect(new Set(found).size, "also for folders of the same name").toBe(4); for (const k of found) expect(k).toMatch(/^[\w-]{12}$/); expect(keys(archiveList("tr", whole([], [dir("Ankol"), dir("Ankol", "Stand"), dir("Kadoo"), dir("Kadoo", "Stand")]))[0].tree!), "and the same key the next time").toEqual(found);
    });
    it("says once that the drive is silent or that there is more, and is empty without folders", () => { for (const x of [{ failed: true }, { more: true }]) expect(archiveList("tr", whole([], [], x)).map((s) => [draw(s.tree).length, s.failed, s.more])).toEqual([[0, "failed" in x, "more" in x]]); expect(archiveList("tr", whole([]))).toEqual([]); });
  });
  it("has no section for proposals and invoices, whatever a folder is called", () => {
    const old = ["invoice", "proposal"].map((c) => shelf(c, c, [file("INV-1.pdf", "application/pdf")])); expect(archiveList("en", old)).toEqual([]); expect(paperList("en", old)).toEqual([]);
  });
  it("says what a file is, and offers a preview only for what a browser can show", () => {
    const { files } = archiveList("tr", [shelf("x", "video", [file("Golden Hour - Master.mp4", "video/mp4", { ms: 8000, size: 4_018_399 }), file("Tape.mxf", "application/mxf"), file("Old.avi", "video/x-msvideo"), file("Key.psd", "image/vnd.adobe.photoshop"), file("Key_2.psd", "image/vnd.adobe.photoshop", { thumb: true }), file("Key.png", "image/png"), file("Brief", "application/pdf")])])[0].tree!.folders[0].folders[0];
    expect(files.map((f) => f.look)).toEqual(["film", null, null, null, "photo", "photo", "paper"]); expect(files.map((f) => f.facts[0])).toEqual(["MP4, 0:08", "MXF", "AVI", "PSD", "PSD", "PNG", "PDF"]); expect(files[0].facts.slice(1)).toEqual(["4,0 MB", "1 Ara 2026"]);
  });
  it("names the company only for people who work with several, and joins folders with the same heading", () => {
    const deals = [["a", "Maison"], ["b", "Halo"]].map(([id, client]) => shelf(id, "contract", [file(`${client}.pdf`, "application/pdf")], {}, { project_id: null, project: null, client }));
    expect(paperList("tr", deals)[0].groups.map((g) => g.label)).toEqual([""]); expect(paperList("tr", deals, { many: true })[0].groups.map((g) => g.label)).toEqual(["Maison", "Halo"]);
  });
  it("says when a drive is silent", () => { const silent = [shelf("whole", "project", [], { failed: true })]; expect(archiveList("en", silent).map((s) => [draw(s.tree).length, s.failed])).toEqual([[0, true]]); expect(paperList("en", silent).map((s) => [s.groups.length, s.failed])).toEqual([[0, true]]); expect(archiveList("en", [shelf("whole", "project", [])])).toEqual([]); });
});

describe("connecting Google Drive", () => {
  it("understands what the terminal makes of a dragged file", () => { for (const [typed, file] of [["/Users/a/key.json ", "/Users/a/key.json"], ["'/Users/a/my key.json'", "/Users/a/my key.json"], ["/Users/a/my\\ key\\ \\(1\\).json", "/Users/a/my key (1).json"]]) expect(cleanPath(typed)).toBe(file); });
  it("changes two lines of the settings and leaves the others alone", () => {
    const before = "SITE_URL=https://example.com\nGOOGLE_SERVICE_ACCOUNT_EMAIL=old@x\nGOOGLE_SERVICE_ACCOUNT_KEY_BASE64=b2xk\n# note\n", after = withKey(before, { email: "new@x", key: "SECRET\nKEY" }) as string;
    expect(after).toBe(`SITE_URL=https://example.com\n# note\nGOOGLE_SERVICE_ACCOUNT_EMAIL=new@x\nGOOGLE_SERVICE_ACCOUNT_KEY_BASE64=${Buffer.from("SECRET\nKEY").toString("base64")}\n`); expect(withKey(after, { email: "new@x", key: "SECRET\nKEY" })).toBe(after); expect((withKey("", { email: "e", key: "k" }) as string).split("\n")).toHaveLength(3);
  });
});
