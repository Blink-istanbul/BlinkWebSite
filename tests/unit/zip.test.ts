import { crc32 } from "node:zlib";
import { describe, expect, it, vi } from "vitest";
import type { Folder } from "@/components/tools/Files";
import type { DriveFile } from "@/server/drive/types";
import { canStartAt, Gone, planZip, zipStream, type ZipBody, type ZipEntry } from "@/server/zip";

const drive = { read: vi.fn<(f: Pick<DriveFile, "id" | "size">, range?: string | null) => Promise<unknown>>() };
vi.mock("@/server/drive/access", () => ({ driveFor: () => drive }));
vi.mock("@/server/repos/portal", () => ({ archiveOf: (x: unknown) => x, papersOf: () => [] }));
const { divide, listFolder, packFolder } = await import("@/server/pack"), { safeName } = await import("@/server/names"), { archiveFolder } = await import("@/server/files");

const flow = (...bits: (Uint8Array | Error)[]): ZipBody => { let i = 0; return new ReadableStream({ pull(c) { const b = bits[i++]; if (!b) c.close(); else if (b instanceof Error) c.error(b); else c.enqueue(b); } }); };
/** Bytes that differ everywhere, so that a shift by one is noticed. */
const noise = (n: number, seed: number) => Uint8Array.from({ length: n }, (_, i) => (i * 31 + (i >> 8) * 7 + seed) & 255), parts = (b: Uint8Array, by = 700) => Array.from({ length: Math.ceil(b.length / by) }, (_, i) => b.subarray(i * by, (i + 1) * by));
let made = 0;
const file = (path: string, data: Uint8Array, x: Partial<ZipEntry> = {}): ZipEntry => ({ path, modified: Date.UTC(2026, 11, 1, 10, 0, 5), size: data.length, mark: `${path}#${made++}`, open: async (from, to) => flow(...parts(data.subarray(from, to))), ...x }), dir = (path: string): ZipEntry => ({ path, modified: Date.UTC(2026, 11, 1), size: 0, mark: "" });
const read = async (s: ZipBody) => Buffer.from(await new Response(s).arrayBuffer());

/** A reader of its own, by the book: it starts at the end, goes through the index and checks every file it finds. */
function unzip(z: Buffer) {
  let end = z.length - 22; expect(z.readUInt32LE(end)).toBe(0x06054b50);
  let n = z.readUInt16LE(end + 10), at = z.readUInt32LE(end + 16); const out: Record<string, { data: Buffer; date: Date; mode: string }> = {};
  if (n === 0xffff) { end = Number(z.readBigUInt64LE(end - 20 + 8)); expect(z.readUInt32LE(end)).toBe(0x06064b50); n = Number(z.readBigUInt64LE(end + 32)); at = Number(z.readBigUInt64LE(end + 48)); }
  for (; n--;) {
    expect(z.readUInt32LE(at)).toBe(0x02014b50); const [sum, size, len, extra, attr, head] = [z.readUInt32LE(at + 16), z.readUInt32LE(at + 24), z.readUInt16LE(at + 28), z.readUInt16LE(at + 30), z.readUInt32LE(at + 38), z.readUInt32LE(at + 42)], name = z.subarray(at + 46, at + 46 + len), body = head + 30 + len + z.readUInt16LE(head + 28), data = z.subarray(body, body + size);
    expect(z.readUInt32LE(head)).toBe(0x04034b50); expect(z.subarray(head + 30, head + 30 + len).equals(name), "the same name in both places").toBe(true); expect(crc32(data)).toBe(sum); expect(z.readUInt16LE(at + 8) & 0x800, "names are UTF-8").toBeTruthy();
    if (size) expect([z.readUInt32LE(body + size), z.readUInt32LE(body + size + 4), z.readUInt32LE(body + size + 8)]).toEqual([0x08074b50, sum, size]);
    out[name.toString()] = { data, date: new Date(z.readUInt32LE(at + 46 + len + 5) * 1000), mode: (attr >>> 16).toString(8) }; at += 46 + len + extra;
  }
  return out;
}

describe("a folder as a ZIP", () => {
  const film = noise(5000, 3), photo = noise(1234, 9), make = () => planZip([dir("Çekim/"), file("Çekim/Açılış Filmi.mp4", film), dir("Çekim/Boş/"), file("Çekim/boş.txt", new Uint8Array(0)), file("Çekim/Fotoğraf/1.jpg", photo)]);
  it("holds every file, folder, name and date, and is exactly as long as announced", async () => {
    const plan = make(), z = await read(zipStream(plan)), got = unzip(z); expect(z.length).toBe(plan.size);
    expect(Object.keys(got)).toEqual(["Çekim/", "Çekim/Açılış Filmi.mp4", "Çekim/Boş/", "Çekim/boş.txt", "Çekim/Fotoğraf/1.jpg"]); expect(got["Çekim/Açılış Filmi.mp4"].data.equals(film)).toBe(true); expect(got["Çekim/Fotoğraf/1.jpg"].data.equals(photo)).toBe(true); expect(got["Çekim/boş.txt"].data).toHaveLength(0);
    expect(got["Çekim/Açılış Filmi.mp4"]).toMatchObject({ date: new Date("2026-12-01T10:00:05Z"), mode: "100644" }); expect(got["Çekim/Boş/"].mode).toBe("40755");
    // For programs that only know the old clock: 13:00:04 in Istanbul.
    const at = plan.parts[1].at; expect([z.readUInt16LE(at + 10) >> 11, (z.readUInt16LE(at + 10) >> 5) & 63, (z.readUInt16LE(at + 10) & 31) * 2, (z.readUInt16LE(at + 12) >> 9) + 1980, (z.readUInt16LE(at + 12) >> 5) & 15, z.readUInt16LE(at + 12) & 31]).toEqual([13, 0, 4, 2026, 12, 1]);
  });
  it("goes on from any byte once it has been sent, and never pretends to before", async () => {
    const plan = make(), first = plan.parts[1]; expect(canStartAt(plan, 0)).toBe(true); expect(canStartAt(plan, first.end - 1), "inside the first file it only has to be read again").toBe(true); expect(canStartAt(plan, first.end)).toBe(false);
    expect((await read(zipStream(plan, first.body + 1000, first.body + 1099))).equals(Buffer.from(film.subarray(1000, 1100)))).toBe(true); expect(canStartAt(plan, first.end), "a part alone tells nothing").toBe(false);
    const z = await read(zipStream(plan)), spots = new Set([1, plan.size - 1, plan.size - 23, ...plan.parts.flatMap((p) => [p.at, p.body, p.end].flatMap((x) => [x - 1, x, x + 1, x + 777]))]); expect(canStartAt(plan, plan.size - 1)).toBe(true);
    for (const x of spots) if (x >= 0 && x < plan.size) expect((await read(zipStream(plan, x))).equals(z.subarray(x)), `from ${x}`).toBe(true);
    expect((await read(zipStream(plan, 40, 60))).equals(z.subarray(40, 61))).toBe(true);
  });
  it("has another tag as soon as one file is another one", () => { const of = (x: Partial<ZipEntry>) => planZip([file("a", photo, { mark: "a", ...x })]).tag; expect(of({})).toBe(of({})); expect(new Set([of({}), of({ path: "b" }), of({ size: 7 }), of({ mark: "x" }), of({ modified: 0 })]).size).toBe(5); expect(of({})).toMatch(/^"[\w-]{27}"$/); });
  it("goes on where a file broke off, asks again when the drive is silent, and gives up when it says no", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] }); const asked: number[] = [];
    const open = async (from: number) => { asked.push(from); if (asked.length === 1) throw new Error("silent"); return asked.length === 2 ? flow(film.subarray(0, 2000), new Error("broken")) : asked.length === 3 ? flow(film.subarray(from, 2500)) : flow(film.subarray(from)); };
    try {
      const z = read(zipStream(planZip([file("f", film, { open })]))); await vi.runAllTimersAsync(); expect(unzip(await z).f.data.equals(film)).toBe(true); expect(asked).toEqual([0, 0, 2000, 2500]);
      const no = vi.fn(async () => { throw new Gone("no"); }), end = read(zipStream(planZip([file("f", film, { open: no })]))).catch((e) => e); await vi.runAllTimersAsync(); expect(await end).toBeInstanceOf(Error); expect(no).toHaveBeenCalledTimes(1);
      const grown = read(zipStream(planZip([file("f", film, { size: 4000, open: async (from) => flow(film.subarray(from)) })]))).catch((e) => e); await vi.runAllTimersAsync(); expect(await grown, "a file that has changed meanwhile is never half of each").toBeInstanceOf(Error);
    } finally { vi.useRealTimers(); }
  });
  it("reads a large file in stretches, several at a time, and puts them back in order", async () => {
    const large = noise(20e6, 5), asked: [number, number][] = [], open = async (from: number, to: number) => { asked.push([from, to]); await new Promise((r) => setTimeout(r, from ? 1 : 15)); return flow(...parts(large.subarray(from, to), 65_536)); };
    const plan = planZip([file("film", large, { open }), file("photo", photo)]), z = await read(zipStream(plan)), mb = 1 << 20; expect(unzip(z).film.data.equals(large)).toBe(true); expect(asked).toEqual([[0, 8 * mb], [8 * mb, 16 * mb], [16 * mb, 20e6]]); asked.length = 0;
    expect((await read(zipStream(plan, plan.parts[0].body + 10e6))).equals(z.subarray(plan.parts[0].body + 10e6)), "once its sum is known, the first part isn't read again").toBe(true); expect(asked[0][0]).toBe(10e6);
  });
  it("asks for the next files early, for a few at a time, and lets all of them go when the browser leaves", async () => {
    let open = 0, most = 0, gone = 0; const all = Array.from({ length: 40 }, (_, i) => file(`${i}`, photo, { open: async () => { most = Math.max(most, ++open); const bits = parts(photo); return new ReadableStream({ pull(c) { const b = bits.shift(); if (b) c.enqueue(b); else { open--; c.close(); } }, cancel() { open--; gone++; } }); } }));
    const r = zipStream(planZip(all)).getReader(); for (let i = 0; i < 6; i++) await r.read(); expect(most).toBeGreaterThan(3); expect(most).toBeLessThan(6); await r.cancel(); await new Promise((x) => setTimeout(x, 20)); expect(open).toBe(0);
    most = 0; const z = unzip(await read(zipStream(planZip(all)))); expect(Object.keys(z)).toHaveLength(40); expect(open).toBe(0); expect(most).toBeLessThan(6);
    const slow = Array.from({ length: 4 }, (_, i) => file(`slow ${i}`, photo, { open: async () => new ReadableStream({ cancel() { gone++; } }) })), waiting = zipStream(planZip(slow)).getReader(); await waiting.read(); const never = waiting.read(); await new Promise((x) => setTimeout(x, 5)); await waiting.cancel(); await never; await new Promise((x) => setTimeout(x, 5)); expect(gone, "also while the drive is silent").toBe(4);
  });
  it("writes the long numbers for large files, for everything behind them, and for very many", () => {
    const plan = planZip([file("small", photo), file("large", photo, { size: 5e9 }), file("behind", photo)]), [, large, behind] = plan.parts, list = plan.index((p) => (p === large ? 7 : 8)), at = (name: string) => list.indexOf(name) - 46, extra = (name: string) => { const p = at(name) + 46 + name.length, len = list.readUInt16LE(at(name) + 30); return [...Array((len - 9 - 4) / 8).keys()].map((i) => Number(list.readBigUInt64LE(p + 9 + 4 + i * 8))); };
    expect(large.end - large.body).toBe(5e9 + 24); expect([large.head.readUInt16LE(4), large.head.readUInt32LE(18), large.head.readUInt32LE(22)]).toEqual([45, 0xffffffff, 0xffffffff]); expect(plan.size).toBe(behind.end + list.length);
    expect([list.readUInt32LE(at("large") + 24), extra("large")]).toEqual([0xffffffff, [5e9, 5e9]]); expect([list.readUInt32LE(at("behind") + 24), list.readUInt32LE(at("behind") + 42), extra("behind")]).toEqual([photo.length, 0xffffffff, [behind.at]]); expect(list.readUInt16LE(at("small") + 30), "short numbers for the small one").toBe(9);
    const end = list.length - 22; expect([list.readUInt32LE(end - 20), list.readUInt32LE(end - 76), Number(list.readBigUInt64LE(end - 12)), Number(list.readBigUInt64LE(end - 76 + 48))]).toEqual([0x07064b50, 0x06064b50, plan.size - 98, behind.end]);
    const many = planZip(Array.from({ length: 70_000 }, (_, i) => dir(`${i}/`))).index(() => 0), e = many.length - 98; expect([many.readUInt32LE(e), Number(many.readBigUInt64LE(e + 32)), many.readUInt16LE(many.length - 12)]).toEqual([0x06064b50, 70_000, 0xffff]);
  });
});

describe("what goes into the folder", () => {
  it("gives names every computer accepts", () => {
    expect(["Kapak: 1/2?.jpg", "..", "Film. ", "CON.txt", "com1", "a\u0000b", " x ", "İmza.pdf", "se\u0063\u0327ki"].map(safeName)).toEqual(["Kapak- 1-2-.jpg", "_", "Film", "_CON.txt", "_com1", "a-b", "x", "İmza.pdf", "seçki"]);
    const long = safeName(`${"ş".repeat(300)}.jpeg`); expect(Buffer.byteLength(long)).toBeLessThanOrEqual(200); expect(long.endsWith("ş.jpeg")).toBe(true);
  });
  const leaf = (id: string, name: string, path: string[] = [], size: number | null = 3) => ({ id, name, mime: "image/jpeg", size, modified: "2026-12-01T10:00:00Z", folder: false, thumb: false, path, via: path.map((p) => `drive-${p}`) }), shelf = (files: ReturnType<typeof leaf>[], x = {}, m = {}) => [{ mapping: { id: "m", label: "", category: "archive" as const, project_id: null, project: null, client: "Ajans", client_id: "c", provider: "google" as const, ...m }, files, folders: ["Çekim", "Boş"].map((name) => ({ id: `drive-${name}`, name, path: [], via: [] })), failed: false, more: false, ...x }];
  const get = async (shelves: ReturnType<typeof shelf>, name: string, locale: "en" | "tr" = "tr") => { const { archiveList } = await import("@/server/files"), all = (d: Folder): Folder[] => d.folders.flatMap((x) => [x, ...all(x)]), { key } = all(archiveList(locale, shelves)[0].tree!).find((x) => x.name === name)!; return archiveFolder(locale, shelves, key)!; };
  const say = (text: string) => ({ body: new Blob([text]).stream(), mime: "", size: null, status: 200 });
  it("lies in it as it lies in the drive, and two of the same name side by side", async () => {
    drive.read.mockImplementation(async (f) => say(f.id.padEnd(3)));
    const files = [leaf("1", "A.jpg", ["Çekim"]), leaf("2", "a.jpg", ["Çekim"]), leaf("3", "a.jpg", ["Çekim", "Seçki"]), leaf("4", "Dışarıda.jpg")], pack = await packFolder("tr", await get(shelf(files), "Çekim")), z = unzip(await read(zipStream(pack.plan)));
    expect([pack.name, pack.count]).toEqual(["Çekim", 3]); expect(Object.fromEntries(Object.entries(z).map(([k, v]) => [k, v.data.toString().trim()]))).toEqual({ "Çekim/": "", "Çekim/Seçki/": "", "Çekim/Seçki/a.jpg": "3", "Çekim/A.jpg": "1", "Çekim/a (2).jpg": "2" });
  });
  it("turns Google's own documents into files first, once, and names what the drive won't hand out", async () => {
    const asked: string[] = []; drive.read.mockImplementation(async (f) => { asked.push(f.id); return f.id === "virus" || f.id === "locked" ? null : say(f.id === "doc" ? "%PDF" : "abc"); });
    const files = [leaf("ok", "Tamam.jpg", ["Çekim"]), leaf("doc", "Sunum.pdf", ["Çekim"], null), leaf("locked", "Kilitli.pdf", ["Çekim"], null), leaf("virus", "Kötü.exe", ["Çekim"])], top = await get(shelf(files, { more: true }), "Çekim");
    const first = await packFolder("tr", top); await expect(read(zipStream(first.plan))).rejects.toThrow(); expect(asked.sort()).toEqual(["doc", "locked", "ok", "virus"]); asked.length = 0;
    const { plan, count } = await packFolder("tr", top), z = unzip(await read(zipStream(plan))); expect(count).toBe(2); expect(Object.keys(z)).toEqual(["Çekim/", "Çekim/Tamam.jpg", "Çekim/Sunum.pdf", "Çekim/Eksik dosyalar.txt"]); expect(z["Çekim/Sunum.pdf"].data.toString()).toBe("%PDF"); expect(asked, "the document is still there from before").toEqual(["ok"]);
    const note = z["Çekim/Eksik dosyalar.txt"].data.toString(); expect(note).toContain("Kilitli.pdf\nKötü.exe\n"); expect(note).toContain("sığandan fazla dosya"); expect((await packFolder("tr", top)).plan.tag, "nothing changed, so a download can go on").toBe(plan.tag);
  });
  it("is told to a browser that saves it by itself, with the same names and also when it is empty", async () => {
    const files = [leaf("1", "A.jpg", ["Çekim"], 4), leaf("2", "a.jpg", ["Çekim"], 5), leaf("3", "Sunum.pdf", ["Çekim", "Seçki"], null)], top = await get(shelf(files), "Çekim"); expect(listFolder(top)).toEqual({ name: "Çekim", files: [["Seçki/Sunum.pdf", "m/3", null], ["A.jpg", "m/1", 4], ["a (2).jpg", "m/2", 5]], folders: ["Seçki"] });
    expect(listFolder(archiveFolder("tr", shelf(files), (await import("node:crypto")).createHash("sha256").update("/drive-Boş").digest("base64url").slice(0, 12))!)).toEqual({ name: "Boş", files: [], folders: [] });
  });
  const day = (n: number) => `2026-12-${String(n).padStart(2, "0")}T10:00:00Z`, came = (n: number, id: string, size: number | null, path: string[] = ["Çekim"]) => ({ ...leaf(id, `${id}.jpg`, path, size), created: day(n) }), cut = async (files: ReturnType<typeof leaf>[], most: number) => { const { pieces, alone } = divide(await get(shelf(files), "Çekim"), most); return { ids: pieces.map((p) => [...p.files].map((f) => f.id)), sizes: pieces.map((p) => p.size), marks: pieces.map((p) => p.mark), alone: alone.map((f) => f.id) }; };
  it("is divided into pieces of whole files, in the order they came in, and names what is too large for one", async () => {
    const files = [came(3, "c", 4), came(1, "a", 6), came(2, "b", 4, ["Çekim", "Seçki"]), came(2, "huge", 11), came(4, "d", 10), came(5, "e", null), came(6, "f", 1)], { ids, sizes, alone, marks } = await cut(files, 10);
    expect(ids).toEqual([["a", "b"], ["c"], ["d", "e"], ["f"]]); expect(sizes).toEqual([10, 4, 10, 1]); expect(alone).toEqual(["huge"]); expect(new Set(marks).size).toBe(4); expect(marks.every((m) => /^[\w-]{16}$/.test(m))).toBe(true); expect(await cut([came(1, "x", 99)], 10)).toMatchObject({ ids: [], alone: ["x"] });
    const { created: _, ...old } = came(9, "old", 1); expect((await cut([came(3, "c", 1), { ...old, modified: day(2) }], 1)).ids, "without a day of arrival the last change counts").toEqual([["old"], ["c"]]);
  });
  it("keeps the pieces somebody has taken already when files are added, and says so when others have changed", async () => {
    const files = [came(1, "a", 6), came(2, "b", 4), came(3, "c", 7), came(4, "d", 2)], { marks } = await cut(files, 10), now = async (x: ReturnType<typeof leaf>[]) => (await cut(x, 10)).marks;
    const more = await now([came(9, "z", 5), ...files, came(8, "y", 1)]); expect(more[0]).toBe(marks[0]); expect(more[1], "the last one is still open").not.toBe(marks[1]); expect(more).toHaveLength(3); expect(await now([...files].reverse()), "whatever the order of the list").toEqual(marks);
    const other = await now([files[0], files[1], { ...files[2], modified: day(20) }, files[3]]); expect([other[0] === marks[0], other[1] === marks[1]]).toEqual([true, false]); expect((await now(files.slice(1)))[0]).not.toBe(marks[0]); expect((await now([{ ...files[0], size: 5 }, ...files.slice(1)])).some((m) => marks.includes(m)), "everything behind a changed file is another piece").toBe(false);
  });
  it("travels piece by piece, and together the pieces are the whole folder", async () => {
    drive.read.mockImplementation(async (f) => say(f.id.padEnd(f.size ?? 3))); const files = [came(1, "a", 6), { ...came(2, "b", 4, ["Çekim", "Seçki"]), name: "a.jpg" }, { ...came(3, "c", 7), name: "A.jpg" }, came(4, "d", 5, ["Çekim", "Gün 2"])], top = await get(shelf(files), "Çekim"), { pieces } = divide(top, 10), all = [];
    for (const p of pieces) { const pack = await packFolder("tr", top, p); expect([pack.name, pack.count]).toEqual(["Çekim", p.files.size]); all.push(Object.fromEntries(Object.entries(unzip(await read(zipStream(pack.plan)))).map(([k, v]) => [k, v.data.toString().trim()]))); }
    expect(all).toEqual([{ "Çekim/": "", "Çekim/Seçki/": "", "Çekim/Seçki/a.jpg": "b", "Çekim/a.jpg": "a" }, { "Çekim/": "", "Çekim/A (2).jpg": "c" }, { "Çekim/": "", "Çekim/Gün 2/": "", "Çekim/Gün 2/d.jpg": "d" }]);
    const whole = Object.keys(unzip(await read(zipStream((await packFolder("tr", top)).plan)))); expect(new Set(all.flatMap((x) => Object.keys(x)))).toEqual(new Set(whole));
  });
  it("is found by the same key in both languages, and by nothing else", async () => {
    const { archiveList } = await import("@/server/files"), one = shelf([leaf("1", "A.mp4", ["Kurgu"])], { folders: [] }, { category: "video", project_id: "p", project: "Yaz" }), keys = (d: Folder | null): string[] => d!.folders.flatMap((x) => [x.key, ...keys(x)]);
    const all = keys(archiveList("tr", one)[0].tree); expect(all).toHaveLength(3); expect(keys(archiveList("en", one)[0].tree)).toEqual(all);
    expect(all.map((k) => archiveFolder("tr", one, k)?.name)).toEqual(["Yaz", "Filmler", "Kurgu"]); for (const k of ["", "Yaz", all[0].slice(1), "drive-Kurgu"]) expect(archiveFolder("tr", one, k)).toBeNull(); expect(archiveFolder("tr", shelf([leaf("1", "A.mp4", ["Kurgu"])]), all[0]), "somebody else's archive").toBeNull();
  });
});
