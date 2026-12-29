import { useSyncExternalStore } from "react";

/**
 * Saves a folder of the archive straight into a folder on the computer, file by file, in the browsers that can: Chrome and Edge.
 * Nothing is too large this way, and there is no ZIP to unpack. A lost line comes back by itself and only the rest is fetched.
 * What has arrived stays: whoever chooses the same place again, even tomorrow, gets only what is missing there.
 *
 * It belongs to the window, not to a part of the page, so it goes on while somebody looks at another tab of the panel.
 */

/** What the server says about a folder. `id` is the address of a file below /api/client/files; without a size the drive makes the file while one waits. */
export type Listed = { name: string; files: [path: string, id: string, size: number | null][]; folders: string[] };
/** Why it is held: signed out, no room, the browser wants to be asked again, the folder on the computer is gone, or nothing of it can be had. Without a reason somebody has pressed "Stop". */
export type Why = "session" | "disk" | "access" | "folder" | "gone";
/** `got` and `size` are bytes, `seconds` what is left, `lost` the files that couldn't be had, `who` the person it belongs to. */
export type Saving = { who: string; name: string; into: string; state: "counting" | "running" | "waiting" | "held" | "done"; why?: Why; files: number; ready: number; size: number; got: number; seconds: number | null; lost: string[] };

type Item = { path: string; id: string; size: number | null };
type Ask = <T>(url: string, init: () => RequestInit, read: (r: Response, still: (n: number) => void) => Promise<T>) => Promise<T>;
/** What to save, and the computer's side of it. `clear` takes away the empty file that stands for one that hasn't come, `alive` says whether the place itself is still there. */
type Job = { name: string; into: string; list: (ask: Ask, again: boolean) => Promise<Item[]>; there: (f: Item) => Promise<boolean>; file: (f: Item) => Promise<FileSystemFileHandle>; clear: (f: Item) => Promise<void>; alive: () => Promise<boolean>; access: () => Promise<unknown> };
/** A file on its way: `left` slices of it are still to come. */
type Own = { f: Item; left: number; got: number; failed: boolean; out?: Promise<FileSystemWritableFileStream> };

type Pick = { id?: string; startIn?: string };
type Granted = { requestPermission?: (x: { mode: "readwrite" }) => Promise<string> };
declare global { interface Window { showDirectoryPicker?: (x: Pick & { mode?: "readwrite" }) => Promise<FileSystemDirectoryHandle>; showSaveFilePicker?: (x: Pick & { suggestedName?: string }) => Promise<FileSystemFileHandle> } }

/** Five at a time fill the line. A slice is written in bites of two megabytes, and a line on which nothing has come for a minute is dead. */
const LANES = 5, SLICE = 128 * 2 ** 20, BITE = 2 ** 21, QUIET = 60_000, KEEP = 45_000;

/** This file can't be had, however often one asks. */
class Lost extends Error {}
/** The computer won't take it. */
class Disk extends Error { constructor(readonly why: Why) { super(why); } }
const disk = (e: unknown): never => {
  if (e instanceof Disk || e instanceof Lost) throw e;
  const { name = "" } = e as DOMException; if (name === "TypeError") throw new Lost("a name this computer doesn’t accept");
  throw new Disk(name === "QuotaExceededError" ? "disk" : name === "NotAllowedError" || name === "SecurityError" ? "access" : "folder");
};

let now: Saving | null = null, run: { hold: () => void; go: () => void; quit: () => void } | null = null, latest: Job | null = null, owner = "";
const heard = new Set<() => void>(), tell = (x: Saving | null) => { now = x; heard.forEach((f) => f()); };
export const useSaving = () => useSyncExternalStore((f) => { heard.add(f); return () => { heard.delete(f); }; }, () => now, () => null);
export const saving = () => now, isSaving = () => !!now && now.state !== "done";
export const canSave = () => typeof window !== "undefined" && !!window.showDirectoryPicker && !!window.showSaveFilePicker;

export const stopSaving = () => run?.hold();
/** Goes on where it stopped. One that has ended begins again, and finds what is there already. Has to be called from a click. */
export const goOn = async () => { const job = latest; if (now?.why === "access") await job?.access().catch(() => {}); if (run) run.go(); else if (job) begin(job); };
/** Gives it up, or puts the finished one away. The files that are complete stay where they are. */
export const closeSaving = () => { run?.quit(); latest = null; tell(null); };
/** Whoever signs in next in the same window doesn't find the download of the person before. */
export const belongsTo = (who: string) => { if (who !== owner) { closeSaving(); owner = who; } };

function begin(job: Job) {
  run?.quit(); latest = job;
  const lines = new Set<AbortController>(), open = new Set<Own>(), done = new Set<string>(), naps = new Set<() => void>(), beats: [at: number, bytes: number][] = [], key = (f: Item) => `${f.path}\n${f.id}\n${f.size}`;
  let over = false, gate: Promise<void> | null = null, lift = () => {}, held = false, got = 0, ready = 0, came = 0, last = 0, failing = 0, trouble: Why = "gone", lock: WakeLockSentinel | null = null;
  const say = (x: Partial<Saving>) => { if (!over && now) tell({ ...now, ...x }); };
  const nap = (ms: number) => new Promise<void>((r) => { const end = () => { clearTimeout(t); naps.delete(end); r(); }, t = setTimeout(end, ms); naps.add(end); }), wake = () => naps.forEach((end) => end());

  const up = () => fetch("/api/health", { cache: "no-store", signal: AbortSignal.timeout(10_000) }).then(() => true, () => false);
  /** The line may be gone for hours, while the computer sleeps for example. This asks again until there is an answer, and nobody has to press anything. */
  const ask: Ask = async (url, init, read) => {
    let tries = 0, out = 0, bad = 0; const fine = () => { if (tries) failing--; tries = bad = 0; };
    for (;;) {
      if (gate) { await gate; fine(); }
      if (over) throw new Error("given up");
      const line = new AbortController(); let clock: ReturnType<typeof setTimeout> | undefined, answered = false; lines.add(line);
      const still = (n: number) => { clearTimeout(clock); clock = setTimeout(() => line.abort(), QUIET); if (n) { came += n; last = Date.now(); fine(); } };
      try {
        still(0); const r = await fetch(url, { ...init(), signal: line.signal, cache: "no-store" });
        // Once can be a hiccup. Four times mean that somebody has signed out.
        if (r.status === 401) { if (++out > 3) { out = 0; hold("session"); } else await nap(out * 2000); continue; }
        if (r.status === 404) throw new Lost(url);
        if (!r.ok) { answered = true; throw new Error(`answer ${r.status}`); }
        const x = await read(r, still); fine(); return x;
      } catch (e) {
        if (over || e instanceof Lost || e instanceof Disk) { fine(); throw e; }
        if (gate) continue;
        if (!tries++) failing++;
        // While the site can be reached and only this won't come, it isn't the line. After three minutes of that the others go on without it.
        if ((answered || (await up())) && ++bad > 12) { fine(); throw new Lost(url); }
        await nap(Math.min(2 ** tries, 15) * 1000);
      } finally { clearTimeout(clock); lines.delete(line); line.abort(); }
    }
  };

  async function pull(own: Own, out: FileSystemWritableFileStream, from: number, to: number) {
    const { id, size } = own.f; let at = from;
    await ask(`/api/client/files/${id}?download=1`, () => ({ headers: { Range: size === null ? "bytes=0-" : `bytes=${at}-${to - 1}` } }), async (r, still) => {
      // A document without a size begins again each time, so its bytes are no progress. If a file has been replaced in the meantime, the next look at the list brings the new one.
      if (size === null) { got -= own.got; own.got = at = 0; await out.truncate(0).catch(disk); } else if (r.headers.get("content-range") !== `bytes ${at}-${to - 1}/${size}`) throw new Lost(id);
      const q = r.body!.getReader(); let bits: Uint8Array<ArrayBuffer>[] = [], n = 0;
      for (let end = false; !end; ) {
        const x = await q.read(); end = x.done;
        if (x.value) { still(size === null ? 0 : x.value.length); bits.push(x.value); n += x.value.length; }
        if (n && (end || n >= BITE)) { await out.write({ type: "write", position: at, data: new Blob(bits) }).catch(disk); at += n; if (!own.failed) { got += n; own.got += n; } bits = []; n = 0; }
      }
      if (size !== null && at < to) throw new Error("broke off");
    });
  }
  const drop = (own: Own) => { own.failed = true; got -= own.got; open.delete(own); own.out?.then((o) => o.abort()).catch(() => {}).then(() => job.clear(own.f)).catch(() => {}); };
  async function take(own: Own, from: number, to: number) {
    if (gate) await gate;
    if (over) throw new Error("given up");
    if (own.failed) return;
    try {
      const out = await (own.out ??= (open.add(own), job.file(own.f).then((h) => h.createWritable()).catch(disk)));
      if (to > from || own.f.size === null) await pull(own, out, from, to);
      if (own.failed || --own.left) return;
      await out.close().catch(disk); open.delete(own); done.add(key(own.f)); say({ ready: ++ready, got });
    } catch (e) {
      if (own.failed) return; // another slice has said it already
      drop(own); if (e instanceof Lost) return;
      if (!(e instanceof Disk)) throw e;
      // Once there is room again, the next look at the list finds that this file is missing.
      if (e.why !== "folder") hold(e.why);
      // One name can be too long for this computer while everything else is fine.
      else if (await job.alive()) trouble = e.why; else throw e;
    }
  }
  function* slices(todo: Item[]): Generator<[Own, number, number]> {
    for (const f of todo) { const size = f.size ?? 0, left = Math.max(1, Math.ceil(size / SLICE)), own: Own = { f, left, got: 0, failed: false }; for (let i = 0; i < left; i++) yield [own, i * SLICE, Math.min(size, (i + 1) * SLICE)]; }
  }
  /** What isn't on the computer yet. */
  async function missing(all: Item[]) { const out: Item[] = []; for (let i = 0; i < all.length; i += 24) { const some = all.slice(i, i + 24), is = await Promise.all(some.map((f) => done.has(key(f)) || job.there(f))); out.push(...some.filter((_, k) => !is[k])); } return out; }

  // While it runs, the computer stays awake and the browser asks before it closes the page.
  const rest = () => { lock?.release().catch(() => {}); lock = null; }, warn = (e: Event) => e.preventDefault();
  const awake = () => { if (document.visibilityState === "visible" && !gate) navigator.wakeLock?.request("screen").then((l) => { if (over || gate) l.release().catch(() => {}); else lock = l; }, () => {}); };
  const beat = setInterval(() => {
    if (gate || !now || now.state === "counting") { beats.length = 0; return; }
    const t = Date.now(); beats.push([t, came]); while (t - beats[0][0] > KEEP) beats.shift();
    const [[t0, b0]] = beats, speed = (came - b0) / (t - t0);
    say({ got, state: failing && t - last > 8000 ? "waiting" : "running", seconds: t - t0 > 4000 && speed > 0 ? (now.size - got) / speed / 1000 : null });
  }, 1000);
  function hold(why?: Why) { if (gate || over) return; held = true; gate = new Promise((r) => { lift = () => { gate = null; r(); }; }); lines.forEach((l) => l.abort()); wake(); rest(); say({ state: "held", why, seconds: null }); }
  const me = (run = {
    hold: () => hold(),
    go() { last = Date.now(); say({ state: now?.files ? "running" : "counting", why: undefined }); lift(); awake(); },
    quit() { if (over) return; over = true; if (run === me) run = null; clearInterval(beat); removeEventListener("beforeunload", warn); removeEventListener("online", wake); document.removeEventListener("visibilitychange", awake); rest(); lift(); wake(); lines.forEach((l) => l.abort()); open.forEach(drop); },
  });
  tell({ who: owner, name: job.name, into: job.into, state: "counting", files: 0, ready: 0, size: 0, got: 0, seconds: null, lost: [] });
  addEventListener("beforeunload", warn); addEventListener("online", wake); document.addEventListener("visibilitychange", awake); awake();

  (async () => {
    // The studio may add files while the first ones are on their way. So it looks again at the end, until a round has brought nothing new.
    for (let again = false; ; again = true) {
      const all = await job.list(ask, again), todo = await missing(all), full = (x: Item[]) => x.reduce((n, f) => n + (f.size ?? 0), 0), before = done.size;
      got = full(all) - full(todo); ready = all.length - todo.length; last = Date.now(); held = !!gate;
      say({ state: gate ? "held" : "running", files: all.length, ready, size: full(all), got, lost: todo.map((f) => f.path) });
      const next = slices(todo); await Promise.all(Array.from({ length: LANES }, async () => { for (let x = next.next(); !x.done; x = next.next()) await take(...x.value); }));
      if (!todo.length) break;
      if (again && done.size === before && !held) { if (ready) break; throw new Disk(trouble); }
    }
    say({ state: "done", got, seconds: null }); me.quit();
  })().catch((e) => { if (over) return; if (!(e instanceof Disk || e instanceof Lost)) console.error("[saver]", e); say({ state: "held", why: e instanceof Disk ? e.why : "gone", seconds: null }); me.quit(); });
}

const changedMind = (e: DOMException) => { if (e.name === "AbortError") return null; throw e; };
/** Asks for a place on the computer and saves the folder there. Has to be called from a click. False when somebody changed their mind. */
export async function saveFolder(key: string, name: string): Promise<boolean> {
  const dir = await window.showDirectoryPicker!({ id: "blink", mode: "readwrite", startIn: "downloads" }).catch(changedMind);
  if (!dir) return false;
  const known = new Map<string, Promise<FileSystemDirectoryHandle>>(), cut = (path: string) => { const i = path.lastIndexOf("/"); return [i < 0 ? "" : path.slice(0, i), path.slice(i + 1)] as const; };
  const place = (path: string): Promise<FileSystemDirectoryHandle> => { let p = known.get(path); if (!p) { const [up, own] = cut(path); known.set(path, (p = place(up).then((d) => d.getDirectoryHandle(own, { create: true })))); p.catch(() => known.delete(path)); } return p; };
  const at = async (path: string, create = false) => { const [up, own] = cut(path); return (await place(up)).getFileHandle(own, { create }); };
  begin({
    name, into: dir.name,
    async list(ask, again) {
      const x = await ask(`/api/client/folders/${key}${again ? "?list" : ""}`, () => ({ method: again ? "GET" : "POST" }), (r) => r.json() as Promise<Listed>);
      // Whoever has made a folder of this name for it, or chooses the one from last time, means that folder itself.
      const top = (again && (await known.get(""))) || (dir.name.normalize("NFC") === x.name ? dir : await dir.getDirectoryHandle(x.name, { create: true }).catch(disk));
      known.clear(); known.set("", Promise.resolve(top)); for (const f of x.folders) await place(f).catch(() => {}); // the files in it will say what is wrong
      return x.files.map(([path, id, size]) => ({ path, id, size }));
    },
    async there({ path, size }) { try { const f = await (await at(path)).getFile(); return size === null ? f.size > 0 : f.size === size; } catch { return false; } },
    file: ({ path }) => at(path, true),
    async clear({ path }) { if (!(await (await at(path)).getFile()).size) { const [up, own] = cut(path); await (await place(up)).removeEntry(own); } },
    async alive() { try { await (await place("")).keys().next(); return true; } catch { return false; } },
    access: async () => (dir as Granted).requestPermission?.({ mode: "readwrite" }),
  });
  return true;
}

/** The same for one file that is too large for one answer. */
export async function saveFile(id: string, name: string, size: number): Promise<boolean> {
  const h = await window.showSaveFilePicker!({ id: "blink", suggestedName: name, startIn: "downloads" }).catch(changedMind);
  if (!h) return false;
  begin({
    name: h.name, into: "",
    async list(ask, again) { if (!again) await ask(`/api/client/files/${id}`, () => ({ method: "POST" }), async () => {}); return [{ path: h.name, id, size }]; },
    there: async () => false, file: async () => h, clear: async () => {}, alive: () => h.getFile().then(() => true, () => false), access: async () => (h as Granted).requestPermission?.({ mode: "readwrite" }),
  });
  return true;
}
