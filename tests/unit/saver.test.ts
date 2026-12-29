import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { belongsTo, closeSaving, goOn, saveFile, saveFolder, saving, stopSaving, type Listed } from "@/lib/saver";

/** The engine that writes a folder onto the computer, against a pretend server and a pretend disk. Every byte is checked where it lands. */
const MB = 2 ** 20, salt = Uint8Array.from({ length: MB }, (_, i) => (i * 31 + (i >> 8) * 7 + (i >> 16) * 3) & 255), start = (id: string) => [...id].reduce((n, c) => (n * 33 + c.charCodeAt(0)) % MB, 7);
/** What file `id` holds between these two places. */
function bytes(id: string, from: number, to: number) { const out = new Uint8Array(to - from); for (let i = from, s = start(id); i < to; ) { const at = (i + s) % MB, n = Math.min(MB - at, to - i); out.set(salt.subarray(at, at + n), i - from); i += n; } return out; }

/** The disk. `full` is one without room, `bad` a name it doesn't take, `sealed` one it takes and then can't open. */
let full = false, stopped = 0, wrong: string[] = [];
const no = (name: string) => new DOMException("no", name);
class Dir {
  kids = new Map<string, Dir | Doc>(); gone = false; constructor(readonly name: string) {}
  private look() { if (this.gone) throw no("NotFoundError"); }
  async getDirectoryHandle(name: string, { create = false } = {}) { this.look(); const d = this.kids.get(name) ?? (create ? new Dir(name) : null); if (!d) throw no("NotFoundError"); this.kids.set(name, d); return d; }
  async getFileHandle(name: string, { create = false } = {}) { this.look(); if (name.startsWith("bad")) throw new TypeError("Name is not allowed."); const d = this.kids.get(name) ?? (create ? new Doc(name, this) : null); if (!d) throw no("NotFoundError"); this.kids.set(name, d); return d; }
  async removeEntry(name: string) { this.look(); this.kids.delete(name); }
  async *keys() { this.look(); yield* this.kids.keys(); }
  /** Every file with its size, every folder with a line of its own. */
  tree(at = ""): Record<string, number> { return Object.assign({}, ...[...this.kids].map(([k, x]) => (x instanceof Dir ? { [`${at}${k}/`]: -1, ...x.tree(`${at}${k}/`) } : { [at + k]: x.size }))); }
}
class Doc {
  size = 0; constructor(readonly name: string, readonly home: Dir) {}
  async getFile() { if (this.home.gone) throw no("NotFoundError"); return { size: this.size }; }
  async createWritable() {
    if (this.home.gone || this.name.startsWith("sealed")) throw no("NotFoundError"); let spans: [number, number][] = []; const id = this.name;
    return {
      write: async ({ position, data }: { position: number; data: Blob }) => { if (full) throw no("QuotaExceededError"); const b = Buffer.from(await data.arrayBuffer()); if (!b.equals(bytes(id, position, position + b.length))) { wrong.push(`${id} at ${position}`); throw new Error("wrong bytes"); } spans.push([position, position + b.length]); },
      truncate: async () => { spans = []; }, abort: async () => { stopped++; },
      close: async () => { let end = 0; for (const [a, b] of spans.sort((x, y) => x[0] - y[0])) { if (a > end) wrong.push(`a hole in ${id} at ${end}`); end = Math.max(end, b); } this.size = end; },
    };
  }
}

/** The server. A file is called by its name, so that the disk knows what belongs into it. `trap` lets it misbehave: "broken" and "short" end after a while, "whole" begins at the beginning whatever it is asked. */
type Act = number | "broken" | "short" | "whole" | "silent" | "offline" | undefined;
let listed: () => Listed, sizes: Record<string, number | null>, asked: { id: string; from: number; to: number }[], calls: string[], open = 0, most = 0, paper = 5 * MB, trap: (id: string, n: number, from: number) => Act;
const name = (id: string) => id.slice(id.indexOf("/") + 1);
async function answer(url: string, init: RequestInit): Promise<Response> {
  const signal = init.signal!; signal.throwIfAborted(); await new Promise((r) => setImmediate(r)); if (url === "/api/health") { if (trap("health", 1, 0) === "offline") throw new TypeError("Failed to fetch"); return Response.json({ ok: true }); }
  if (url.startsWith("/api/client/folders/") || init.method === "POST") { calls.push(`${init.method} ${url}`); const act = trap("list", calls.length, 0); if (act === "offline") throw new TypeError("Failed to fetch"); return typeof act === "number" ? new Response(null, { status: act }) : Response.json(url.includes("/folders/") ? listed() : null); }
  const id = decodeURIComponent(/files\/(.+)\?download=1$/.exec(url)![1]), [, a, b] = /^bytes=(\d+)-(\d*)$/.exec(new Headers(init.headers).get("range")!)!, asks = { id: name(id), from: Number(a), to: Number(b) + 1 };
  asked.push(asks); const act = trap(asks.id, asked.filter((x) => x.id === asks.id).length, asks.from), size = sizes[asks.id], from = act === "whole" ? 0 : asks.from, to = b && act !== "whole" ? asks.to : (size ?? paper);
  if (act === "offline") throw new TypeError("Failed to fetch"); if (typeof act === "number") return new Response(null, { status: act }); if (size === undefined) return new Response(null, { status: 404 });
  let at = from; most = Math.max(most, ++open); const end = () => { open--; signal.removeEventListener("abort", stop); }; let c!: ReadableStreamDefaultController<Uint8Array>; const stop = () => { end(); c.error(no("AbortError")); };
  const body = new ReadableStream<Uint8Array>({
    start(x) { c = x; signal.addEventListener("abort", stop); }, cancel() { end(); },
    async pull() { await new Promise((r) => setImmediate(r)); if (signal.aborted) return; if (act === "silent") return new Promise(() => {}); if (act === "broken" && at - from > 3 * MB) { end(); c.error(new TypeError("network error")); return; } if (at >= to || (act === "short" && at - from > 3 * MB)) { end(); c.close(); return; } const n = Math.min(at + 700_000, to); c.enqueue(bytes(name(id), at, n)); at = n; },
  });
  return size === null || act === "whole" ? new Response(body, { status: 200 }) : new Response(body, { status: 206, headers: { "content-range": `bytes ${from}-${to - 1}/${size}` } });
}

const window_ = new EventTarget(), document_ = Object.assign(new EventTarget(), { visibilityState: "visible" }); let downloads: Dir;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date"] });
  vi.stubGlobal("window", { showDirectoryPicker: async () => downloads, showSaveFilePicker: async ({ suggestedName }: { suggestedName: string }) => downloads.getFileHandle(suggestedName, { create: true }) }); vi.stubGlobal("document", document_);
  vi.stubGlobal("addEventListener", window_.addEventListener.bind(window_)); vi.stubGlobal("removeEventListener", window_.removeEventListener.bind(window_)); vi.stubGlobal("fetch", vi.fn(answer));
  downloads = new Dir("Müşteri"); full = false; wrong = []; paper = 5 * MB; stopped = open = most = 0; asked = []; calls = []; trap = () => undefined; sizes = {};
});
afterEach(() => { expect(wrong, "every byte where it belongs").toEqual([]); closeSaving(); vi.useRealTimers(); vi.unstubAllGlobals(); });

const put = (files: Record<string, number | null>, folders: string[] = []) => { sizes = Object.fromEntries(Object.entries(files).map(([p, n]) => [p.slice(p.lastIndexOf("/") + 1), n])); listed = () => ({ name: "WorldFood", files: Object.entries(files).map(([p, n]) => [p, `m/${p.slice(p.lastIndexOf("/") + 1)}`, n]), folders }); };
/** Lets time pass until this is so. Gives up after `minutes`. */
async function until(so: () => boolean, minutes = 3) { for (let t = 0; !so(); t += 250) { if (t > minutes * 60_000) throw new Error(`still ${JSON.stringify(saving())}`); await vi.advanceTimersByTimeAsync(250); for (let i = 0; i < 12; i++) await new Promise((r) => setImmediate(r)); } }
const is = (state: string, why?: string) => () => saving()?.state === state && saving()?.why === why, leaving = () => !window_.dispatchEvent(new Event("beforeunload", { cancelable: true }));

describe("saving a folder onto the computer", () => {
  it("writes every file where it belongs, five at a time, and large ones in slices", async () => {
    const photos = Object.fromEntries(Array.from({ length: 14 }, (_, i) => [`Fotoğraf/${i + 1}.jpg`, 3 * MB + i])); put({ "film.mxf": 300 * MB + 5, ...photos, "Fotoğraf/Seçki/a.jpg": 10, "boş.txt": 0, "Sunum.pdf": null }, ["Boş", "Fotoğraf", "Fotoğraf/Seçki"]);
    expect(await saveFolder("key", "WorldFood")).toBe(true); expect(saving()).toMatchObject({ state: "counting", name: "WorldFood", into: "Müşteri" }); expect(leaving(), "the browser asks before it closes the page").toBe(true);
    await until(is("done"), 10); expect(downloads.tree()).toEqual({ "WorldFood/": -1, "WorldFood/Boş/": -1, "WorldFood/Fotoğraf/": -1, "WorldFood/Fotoğraf/Seçki/": -1, "WorldFood/film.mxf": 300 * MB + 5, "WorldFood/boş.txt": 0, "WorldFood/Sunum.pdf": 5 * MB, "WorldFood/Fotoğraf/Seçki/a.jpg": 10, ...Object.fromEntries(Object.entries(photos).map(([k, v]) => [`WorldFood/${k}`, v])) });
    expect(asked.filter((x) => x.id === "film.mxf").map((x) => [x.from, x.to])).toEqual([[0, 128 * MB], [128 * MB, 256 * MB], [256 * MB, 300 * MB + 5]]); expect(most).toBe(5); expect(saving()).toMatchObject({ files: 18, ready: 18, lost: [] }); expect(saving()!.got).toBe(saving()!.size);
    expect(calls, "one line in the log, and a second look at the end").toEqual(["POST /api/client/folders/key", "GET /api/client/folders/key?list"]); expect(leaving()).toBe(false); expect(stopped).toBe(0);
  });
  it("goes on behind the last byte when the line breaks, and tells nobody", async () => {
    put({ "film.mp4": 20 * MB, "Sunum.pdf": null }); trap = (id, n) => { if (n === 4) paper = MB; return n < 4 ? (n === 2 && id === "film.mp4" ? "short" : "broken") : undefined; }; await saveFolder("key", "WorldFood"); await until(is("done"));
    expect(downloads.tree()).toMatchObject({ "WorldFood/film.mp4": 20 * MB, "WorldFood/Sunum.pdf": MB }); const film = asked.filter((x) => x.id === "film.mp4").map((x) => x.from); expect(film).toHaveLength(4); expect(film[0]).toBe(0); expect(film.every((x, i) => !i || x > film[i - 1])).toBe(true); expect(asked.filter((x) => x.id === "Sunum.pdf").every((x) => x.from === 0), "nobody knows how long a document will be, so it begins again").toBe(true);
    closeSaving(); downloads = new Dir("x"); asked = []; trap = (_, n) => (n === 1 ? "broken" : n === 2 ? "whole" : undefined); put({ "film.mp4": 20 * MB }); await saveFolder("key", "WorldFood"); await until(is("done")); expect(downloads.tree()).toMatchObject({ "WorldFood/film.mp4": 20 * MB }); expect(asked[1].from).toBeGreaterThan(0); expect(asked[2].from, "an answer to another question is no answer").toBe(0);
  });
  it("waits for the connection as long as it takes, also when it falls silent, and says so", async () => {
    let on = true; put({ "1.jpg": 9 * MB, "2.jpg": 9 * MB, "3.jpg": 9 * MB }); trap = (_, n) => (on ? (n === 1 ? "broken" : undefined) : "offline"); await saveFolder("key", "WorldFood"); await until(() => asked.length >= 3); on = false;
    await until(is("waiting")); await vi.advanceTimersByTimeAsync(3 * 60 * 60_000); expect(saving()).toMatchObject({ state: "waiting", seconds: null }); on = true; window_.dispatchEvent(new Event("online")); await until(is("done"), 0.05); expect(downloads.tree()).toMatchObject({ "WorldFood/3.jpg": 9 * MB });
    closeSaving(); downloads = new Dir("x"); asked = []; trap = (_, n) => (n === 1 ? "silent" : undefined); await saveFolder("key", "WorldFood"); await until(is("waiting")); await until(is("done")); expect(downloads.tree()).toMatchObject({ "WorldFood/1.jpg": 9 * MB });
  });
  it("gives no file up because the line was gone for long, only one that won't come while the site can be reached", async () => {
    let state: "up" | "gone" | "busy" = "gone"; const rounds = () => calls.filter((x) => x.includes("?list")).length; put({ "1.jpg": 9 * MB, "2.jpg": 9 * MB }); trap = (id) => (id === "list" ? undefined : state === "gone" ? "offline" : state === "busy" ? 503 : undefined);
    await saveFolder("key", "WorldFood"); await until(is("waiting")); await vi.advanceTimersByTimeAsync(30 * 60_000); state = "busy"; window_.dispatchEvent(new Event("online")); await vi.advanceTimersByTimeAsync(20_000); state = "up"; await until(is("done")); expect(downloads.tree()).toMatchObject({ "WorldFood/1.jpg": 9 * MB, "WorldFood/2.jpg": 9 * MB }); expect(rounds(), "nothing had to be fetched in a second round").toBe(1);
    closeSaving(); downloads = new Dir("x"); put({ "1.jpg": 9 * MB, "2.jpg": 9 * MB, "Sunum.pdf": null }); trap = (id) => (id === "1.jpg" ? "offline" : id === "Sunum.pdf" ? "broken" : undefined); await saveFolder("key", "WorldFood"); await until(is("done"), 15); expect(saving()).toMatchObject({ files: 3, ready: 1, lost: ["1.jpg", "Sunum.pdf"] }); expect(downloads.tree()).toEqual({ "WorldFood/": -1, "WorldFood/2.jpg": 9 * MB });
  });
  it("fetches only what is missing when the same place is chosen again, from above or the folder itself", async () => {
    put({ "a.jpg": 5, "b.jpg": 6, "Gün 1/c.jpg": 7 }, ["Gün 1"]); await saveFolder("key", "WorldFood"); await until(is("done")); expect(asked).toHaveLength(3); asked = [];
    const home = downloads.kids.get("WorldFood") as Dir; home.kids.delete("a.jpg"); (home.kids.get("b.jpg") as Doc).size = 2; await saveFolder("key", "WorldFood"); await until(is("done")); expect(asked.map((x) => x.id).sort(), "half a file counts as none").toEqual(["a.jpg", "b.jpg"]); asked = [];
    downloads = home; await saveFolder("key", "WorldFood"); await until(is("done")); expect(asked).toEqual([]); expect(home.tree()).toEqual({ "a.jpg": 5, "b.jpg": 6, "Gün 1/": -1, "Gün 1/c.jpg": 7 }); expect(saving()).toMatchObject({ files: 3, ready: 3, got: 18, size: 18 });
  });
  it("also brings what the studio adds meanwhile, or replaces", async () => {
    put({ "a.jpg": 5, "b.jpg": 6 }); const before = listed; put({ "a.jpg": 5, "b.jpg": 60, "new.jpg": 8 }); const after = listed; let looks = 0; listed = () => (looks++ ? after() : before());
    await saveFolder("key", "WorldFood"); await until(is("done")); expect(downloads.tree()).toEqual({ "WorldFood/": -1, "WorldFood/a.jpg": 5, "WorldFood/b.jpg": 60, "WorldFood/new.jpg": 8 }); expect(saving()).toMatchObject({ files: 3, ready: 3, size: 73 });
  });
  it("names what can't be had and saves everything else, without leaving empty files behind", async () => {
    put({ "a.jpg": 5, "virus.exe": 6, "bad?.jpg": 7, "Uzun/sealed.jpg": 8, "error.jpg": 9 }, ["Uzun"]); delete sizes["virus.exe"]; trap = (id) => (id === "error.jpg" ? 500 : undefined); await saveFolder("key", "WorldFood"); await until(is("done"), 20);
    expect(downloads.tree()).toEqual({ "WorldFood/": -1, "WorldFood/a.jpg": 5, "WorldFood/Uzun/": -1 }); expect(saving()).toMatchObject({ files: 5, ready: 1, lost: ["virus.exe", "bad?.jpg", "Uzun/sealed.jpg", "error.jpg"] });
    trap = () => undefined; goOn(); await until(is("done"), 20); expect(saving()!.lost, "another try").toEqual(["virus.exe", "bad?.jpg", "Uzun/sealed.jpg"]); expect(calls.filter((x) => x.startsWith("POST"))).toHaveLength(2);
  });
  it("says that nothing can be had when that is so, and tries again on request", async () => {
    put({ "a.jpg": 5, "b.jpg": 6 }); trap = (id) => (id === "list" ? undefined : 404); await saveFolder("key", "WorldFood"); await until(is("held", "gone")); trap = () => undefined; goOn(); await until(is("done")); expect(saving()!.ready).toBe(2);
    closeSaving(); trap = () => 404; await saveFolder("key", "WorldFood"); await until(is("held", "gone")); expect(leaving()).toBe(false);
  });
  it("stops when somebody says so, and goes on from there", async () => {
    put({ "film.mp4": 90 * MB }); await saveFolder("key", "WorldFood"); await until(() => asked.length > 0); for (let i = 0; i < 40; i++) await new Promise((r) => setImmediate(r)); stopSaving(); expect(saving()).toMatchObject({ state: "held", why: undefined }); await until(() => open === 0); const n = asked.length;
    await vi.advanceTimersByTimeAsync(600_000); expect(asked).toHaveLength(n); expect(saving()!.state).toBe("held"); goOn(); await until(is("done"), 5); expect(downloads.tree()).toMatchObject({ "WorldFood/film.mp4": 90 * MB }); expect(asked.at(-1)!.from).toBeGreaterThan(0); expect(stopped).toBe(0);
  });
  it("stops when somebody has signed out, not at the first hiccup, and goes on after they are back", async () => {
    let signed = true; put({ "a.jpg": 5, "b.jpg": 6 }); trap = (id, n) => (id !== "list" && (!signed || n === 1) ? 401 : undefined); await saveFolder("key", "WorldFood"); await until(is("done")); expect(asked).toHaveLength(4); closeSaving(); downloads = new Dir("x"); signed = false; asked = [];
    await saveFolder("key", "WorldFood"); await until(is("held", "session"), 0.25); goOn(); await until(is("held", "session")); signed = true; asked = []; goOn(); await until(is("done")); expect(downloads.tree()).toMatchObject({ "WorldFood/a.jpg": 5, "WorldFood/b.jpg": 6 });
  });
  it("stops when the disk is full, and brings what is missing once there is room", async () => {
    put({ "a.jpg": 5, "b.jpg": 6 * MB, "c.jpg": 7 }); full = true; await saveFolder("key", "WorldFood"); await until(is("held", "disk")); full = false; goOn(); await until(is("done")); expect(downloads.tree()).toEqual({ "WorldFood/": -1, "WorldFood/a.jpg": 5, "WorldFood/b.jpg": 6 * MB, "WorldFood/c.jpg": 7 });
    closeSaving(); downloads = new Dir("x"); put({ "a.jpg": 5 }); full = true; await saveFolder("key", "WorldFood"); await until(is("held", "disk")); goOn(); await until(is("held", "disk")); full = false; goOn(); await until(is("done")); expect(saving()).toMatchObject({ ready: 1, lost: [] });
  });
  it("stops when the folder on the computer is gone, and begins again when it is back", async () => {
    const home = downloads, files = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`${i}.jpg`, i + 1])), away = (is: boolean) => { home.gone = is; (home.kids.get("WorldFood") as Dir).gone = is; }; put(files); trap = (id) => { if (id === "3.jpg") away(true); return undefined; };
    await saveFolder("key", "WorldFood"); await until(is("held", "folder")); expect(leaving()).toBe(false); trap = () => undefined; goOn(); await until(is("held", "folder")); away(false); goOn(); await until(is("done")); expect(home.tree()).toEqual({ "WorldFood/": -1, ...Object.fromEntries(Object.entries(files).map(([k, v]) => [`WorldFood/${k}`, v])) });
  });
  it("asks the browser again when it has taken the permission back", async () => {
    let may = false; const asks = vi.fn(async () => { may = true; return "granted"; }); Object.assign(downloads, { requestPermission: asks }); const get = downloads.getDirectoryHandle.bind(downloads); downloads.getDirectoryHandle = async (n, o) => { if (!may) throw no("NotAllowedError"); return get(n, o); };
    put({ "a.jpg": 5 }); await saveFolder("key", "WorldFood"); await until(is("held", "access")); goOn(); await until(is("done")); expect(asks).toHaveBeenCalledTimes(1); expect(downloads.tree()).toMatchObject({ "WorldFood/a.jpg": 5 });
  });
  it("belongs to the person who began it", async () => {
    belongsTo("one"); put({ "film.mp4": 90 * MB }); await saveFolder("key", "WorldFood"); await until(() => asked.length > 0); belongsTo("one"); expect(saving()).toMatchObject({ who: "one" }); belongsTo("two"); expect(saving()).toBeNull(); await until(() => open === 0); const n = asked.length; await vi.advanceTimersByTimeAsync(60_000); expect(asked).toHaveLength(n); for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); expect(downloads.tree(), "nothing half is left").toEqual({ "WorldFood/": -1 }); expect(leaving()).toBe(false);
  });
  it("does nothing when somebody closes the browser's window without choosing", async () => {
    vi.stubGlobal("window", { showDirectoryPicker: async () => { throw no("AbortError"); }, showSaveFilePicker: async () => { throw no("AbortError"); } }); put({ "a.jpg": 5 }); expect(await saveFolder("key", "WorldFood")).toBe(false); expect(await saveFile("m/a.jpg", "a.jpg", 5)).toBe(false); expect(saving()).toBeNull(); expect(calls).toEqual([]);
  });
  it("saves a single large file the same way", async () => {
    put({ "master.mxf": 200 * MB }); trap = (id, n) => (n === 2 ? "broken" : undefined); await saveFile("m/master.mxf", "master.mxf", 200 * MB); await until(is("done"), 5); expect(downloads.tree()).toEqual({ "master.mxf": 200 * MB }); expect(saving()).toMatchObject({ name: "master.mxf", into: "", files: 1, ready: 1 }); expect(calls).toEqual(["POST /api/client/files/m/master.mxf"]);
  });
});
