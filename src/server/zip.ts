import "server-only";
import { createHash } from "node:crypto";
import { crc32 } from "node:zlib";

/**
 * A folder as one ZIP file that is written while it travels, never held in memory and never put on a disk.
 * Nothing is squeezed: films and photos are as small as they get. That way every size is known before the first byte,
 * the browser can say how long it takes, and a download that broke off goes on where it stopped.
 */
export type ZipBody = ReadableStream<Uint8Array>;
/** A folder is a path with a slash at the end and a size of 0. `mark` has to change whenever the file does, and `open` gives the bytes before `to`, beginning with `from`. */
export type ZipEntry = { path: string; modified: number; size: number; mark: string; open?: (from: number, to: number) => Promise<ZipBody> };
/** This file won't come, however often one asks. Every other error is worth another try. */
export class Gone extends Error {}

const BIG = 0xffffffff, MANY = 0xffff, UTF8 = 0x800, SUM_FOLLOWS = 8;
/** Numbers in a row, smallest byte first: [bytes, value]. */
function row(...n: [width: number, value: number][]) {
  const b = Buffer.alloc(n.reduce((s, [w]) => s + w, 0)); let at = 0;
  for (const [w, v] of n) { if (w === 8) b.writeBigUInt64LE(BigInt(v), at); else b.writeUIntLE(v, at, w); at += w; }
  return b;
}
/** The clock of a ZIP knows no time zone and ticks every two seconds, so it gets the studio's hour: Istanbul has kept the same one all year since 2016. The exact moment follows behind the name. */
const clock = (ms: number): [number, number][] => { const d = new Date(Math.max(ms, Date.UTC(1980, 0, 2)) + 3 * 36e5); return [[2, (d.getUTCHours() << 11) | (d.getUTCMinutes() << 5) | (d.getUTCSeconds() >> 1)], [2, ((d.getUTCFullYear() - 1980) << 9) | ((d.getUTCMonth() + 1) << 5) | d.getUTCDate()]]; };
const moment = (ms: number) => row([2, 0x5455], [2, 5], [1, 1], [4, Math.max(0, Math.floor(ms / 1000))]);

type Part = { e: ZipEntry; at: number; head: Buffer; body: number; end: number };
export type ZipPlan = { parts: Part[]; size: number; tag: string; index: (sum: (p: Part) => number) => Buffer };

/** Where every byte will stand. Files from 4 GB on, and everything behind the first 4 GB, need the longer numbers of ZIP64. */
export function planZip(entries: ZipEntry[]): ZipPlan {
  let at = 0; const tag = createHash("sha256");
  const parts = entries.map((e): Part => {
    const name = Buffer.from(e.path), big = e.size >= BIG, extra = Buffer.concat([moment(e.modified), ...(big ? [row([2, 1], [2, 16], [8, 0], [8, 0])] : [])]);
    const head = Buffer.concat([row([4, 0x04034b50], [2, big ? 45 : 20], [2, UTF8 | (e.size ? SUM_FOLLOWS : 0)], [2, 0], ...clock(e.modified), [4, 0], [4, big ? BIG : 0], [4, big ? BIG : 0], [2, name.length], [2, extra.length]), name, extra]);
    const p = { e, at, head, body: at + head.length, end: at + head.length + e.size + (e.size ? (big ? 24 : 16) : 0) };
    tag.update(JSON.stringify([e.path, e.modified, e.size, e.mark])); at = p.end;
    return p;
  });
  /** The list at the end of the file, by which programs find what is inside. */
  const index = (sum: (p: Part) => number) => {
    const list = parts.map((p) => {
      const name = Buffer.from(p.e.path), dir = p.e.path.endsWith("/"), big = p.e.size >= BIG, far = p.at >= BIG, long: [number, number][] = [...(big ? [[8, p.e.size], [8, p.e.size]] as [number, number][] : []), ...(far ? [[8, p.at]] as [number, number][] : [])];
      const extra = Buffer.concat([moment(p.e.modified), ...(long.length ? [row([2, 1], [2, long.length * 8], ...long)] : [])]);
      return Buffer.concat([row([4, 0x02014b50], [2, 0x032d], [2, long.length ? 45 : 20], [2, UTF8 | (p.e.size ? SUM_FOLLOWS : 0)], [2, 0], ...clock(p.e.modified), [4, sum(p)], [4, Math.min(p.e.size, BIG)], [4, Math.min(p.e.size, BIG)], [2, name.length], [2, extra.length], [2, 0], [2, 0], [2, 0], [4, (dir ? 0o40755 : 0o100644) * 65536 + (dir ? 16 : 0)], [4, Math.min(p.at, BIG)]), name, extra]);
    });
    const n = parts.length, length = list.reduce((s, b) => s + b.length, 0), wide = n >= MANY || at >= BIG || length >= BIG;
    return Buffer.concat([...list, ...(wide ? [row([4, 0x06064b50], [8, 44], [2, 0x032d], [2, 45], [4, 0], [4, 0], [8, n], [8, n], [8, length], [8, at]), row([4, 0x07064b50], [4, 0], [8, at + length], [4, 1])] : []), row([4, 0x06054b50], [2, 0], [2, 0], [2, Math.min(n, MANY)], [2, Math.min(n, MANY)], [4, Math.min(length, BIG)], [4, Math.min(at, BIG)], [2, 0])]);
  };
  return { parts, size: at + index(() => 0).length, tag: `"${tag.digest("base64url").slice(0, 27)}"`, index };
}

/** Checksums of what has been sent before. They stand at the end of the file, so without them nobody can begin in the middle. */
const sums = new Map<string, number>();
export const canStartAt = ({ parts }: ZipPlan, from: number) => parts.every((p) => p.end > from || !p.e.size || sums.has(p.e.mark));

/** A drive gives one connection only so much. So the next stretches are read ahead, a few at a time, and wait in memory: never more than LANES x STRETCH of them. */
const LANES = 5, STRETCH = 8 << 20, pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
type Stretch = { p: Part; from: number; to: number };
/** Reads one stretch and hands on what has come so far. If the line breaks, it goes on behind the last byte that arrived. */
function lane({ p: { e }, from, to }: Stretch, stop: AbortSignal) {
  const bits: Uint8Array[] = []; let over = false, failed: unknown, wake = () => {};
  const run = async () => {
    for (let at = from, tries = 0; at < to;) {
      let r: ReadableStreamDefaultReader<Uint8Array> | undefined; const leave = () => { r?.cancel().catch(() => {}); };
      try {
        r = (await e.open!(at, to)).getReader(); stop.addEventListener("abort", leave);
        if (stop.aborted) return;
        for (let x = await r.read(); !x.done; x = await r.read()) { at += x.value.length; tries = 0; if (at > to) throw new Gone(`${e.path} has changed`); bits.push(x.value); wake(); }
        if (at < to) throw new Error(`${e.path} broke off`);
      } catch (err) {
        if (stop.aborted || err instanceof Gone || ++tries > 5) throw err;
        await pause(2 ** tries * 250);
      } finally { stop.removeEventListener("abort", leave); leave(); }
    }
  };
  run().catch((err) => { failed = err ?? new Error(e.path); }).finally(() => { over = true; wake(); });
  return async function* () { for (;;) { while (bits.length) yield bits.shift()!; if (failed) throw failed; if (over) return; await new Promise<void>((r) => { wake = r; }); } };
}

async function* write({ parts, index }: ZipPlan, from: number, stop: AbortSignal): AsyncGenerator<Uint8Array> {
  const own = new Map<Part, number>(), lanes: ReturnType<typeof lane>[] = [], cut = (b: Uint8Array, at: number) => (from > at ? b.subarray(from - at) : b);
  // In the middle of a file whose sum isn't known, it is read once more from its beginning, and what the browser has already isn't sent.
  const start = (p: Part) => (sums.has(p.e.mark) ? Math.min(p.e.size, Math.max(0, from - p.body)) : 0);
  const todo = parts.filter((p) => p.end > from).flatMap((p) => { const out: Stretch[] = []; for (let at = start(p); at < p.e.size; at += STRETCH) out.push({ p, from: at, to: Math.min(p.e.size, at + STRETCH) }); return out; }); let next = 0;
  for (const p of parts) {
    const { size, mark } = p.e, first = start(p), known = first ? sums.get(mark)! : 0;
    if (p.end <= from) { own.set(p, size ? sums.get(mark)! : 0); continue; }
    const head = cut(p.head, p.at); if (head.length) yield head;
    if (!size) continue;
    let sum = 0;
    for (let at = first; at < size; lanes.shift()) {
      while (lanes.length < LANES && next < todo.length) lanes.push(lane(todo[next++], stop));
      for await (const chunk of lanes[0]()) { if (!first) sum = crc32(chunk, sum); const rest = cut(chunk, p.body + at); at += chunk.length; if (rest.length) yield rest; }
    }
    if (first) sum = known;
    if (sums.size > 2e5) sums.delete(sums.keys().next().value!);
    sums.set(mark, sum); own.set(p, sum);
    const w = size >= BIG ? 8 : 4, tail = cut(row([4, 0x08074b50], [4, sum], [w, size], [w, size]), p.body + size); if (tail.length) yield tail;
  }
  yield cut(index((p) => own.get(p)!), parts.at(-1)?.end ?? 0);
}

/** The bytes `from` to `to`. When the browser leaves, every open file is let go. */
export function zipStream(plan: ZipPlan, from = 0, to = plan.size - 1): ZipBody {
  const stop = new AbortController(), it = write(plan, from, stop.signal); let left = to - from + 1;
  const leave = () => { stop.abort(); it.return(undefined).catch(() => {}); };
  return new ReadableStream<Uint8Array>({
    async pull(c) {
      const { done, value } = await it.next().catch((e) => { leave(); throw e; });
      if (done) { c.close(); return; }
      c.enqueue(value.length > left ? value.subarray(0, left) : value); left -= value.length;
      if (left <= 0) { c.close(); leave(); }
    },
    cancel: leave,
  }, { highWaterMark: 0 });
}
