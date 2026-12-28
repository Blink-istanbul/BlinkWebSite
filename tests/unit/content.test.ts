import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clean, COLLECTIONS, infer, type Data } from "@/cms/schema";
import { articles } from "@/content/articles";
import { clientWork } from "@/content/client-work";
import { clientAlts } from "@/content/client-work-alt";
import { lab } from "@/content/lab";
import { landings } from "@/content/landings";
import { legal } from "@/content/legal";
import { media } from "@/content/media";
import { alts, altFor } from "@/content/media-alt";
import { pages } from "@/content/pages";
import { projects } from "@/content/projects";
import { services } from "@/content/services";
import en from "@/messages/en.json";
import tr from "@/messages/tr.json";

const all = { projects, lab, services, landings, articles, legal } as Record<string, object[]>;
const walk = (v: unknown, at: string, see: (v: unknown, at: string) => void) => { see(v, at); if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, `${at}.${k}`, see); };
const ids = new Set(media.map((m) => m.id));
const concepts = projects.filter((p) => !clientWork.includes(p));

/** The kinds of track inside an MP4 file: "vide", "soun", "text". */
const tracks = (file: string) => { const b = readFileSync(file), at = b.indexOf("moov"), moov = b.subarray(at, at + b.readUInt32BE(at - 4)), out: string[] = []; for (let i = moov.indexOf("hdlr"); i >= 0; i = moov.indexOf("hdlr", i + 4)) out.push(moov.toString("latin1", i + 12, i + 16)); return out.filter((k) => /^(vide|soun|text)$/.test(k)); };

describe("sound", () => {
  it("keeps the showreel silent, because the music of the site is a file of its own", () => {
    for (const f of ["showreel", "showreel-sd", "showreel-loop", "showreel-loop-sd"]) expect(tracks(`public/media/${f}.mp4`), f).toEqual(["vide"]);
    expect(tracks("public/media/lab-coffee-film.mp4").sort()).toEqual(["soun", "vide"]); // the check itself can hear
    expect(readFileSync("src/lib/music.ts", "utf8")).toContain('"/audio/blink-loop.mp3'); expect(existsSync("public/audio/blink-loop.mp3")).toBe(true);
  });
});

describe("content", () => {
  it("has the pieces the brief asks for", () => { expect(concepts).toHaveLength(12); expect(clientWork).toHaveLength(12); expect(lab).toHaveLength(9); expect(services).toHaveLength(6); expect(articles).toHaveLength(6); expect(legal).toHaveLength(3); });
  it("is written in both languages everywhere", () => {
    const gaps: string[] = [];
    walk({ ...all, pages }, "content", (v, at) => { if (v && typeof v === "object" && !Array.isArray(v) && "en" in v && "tr" in v) { const e = v.en as string, t = v.tr as string; if (!e?.length || !t?.length) gaps.push(at); } });
    expect(gaps).toEqual([]);
  });
  it("labels every fictional project as an independent concept", () => { for (const p of concepts) { expect(p.client.en).toMatch(/Independent Concept/); expect(p.client.tr).toMatch(/Bağımsız Konsept/); } });
  it("never mixes up real films and concepts", () => {
    for (const p of clientWork) {
      expect(p.client.en).not.toMatch(/concept/i); expect(p.categories, p.title).not.toContain("ai-commercials");
      const film = p.blocks.find((b) => b.type === "film") as { asset: string } | undefined, m = media.find((x) => x.id === film?.asset); expect(m?.video, p.title).toBeTruthy();
    }
    // Pages that promise AI production only show work we know was made that way.
    for (const s of landings) for (const x of s.projects ?? []) expect(clientWork.some((p) => p.slug.en === x), `${s.slug.en}: ${x}`).toBe(false);
  });
  it("says honestly how every picture of a concept was made", () => {
    for (const p of concepts) walk([p.cover, p.hero, p.blocks], p.title, (v, at) => {
      const m = typeof v === "string" ? media.find((x) => x.id === v) : undefined; if (!m) return;
      expect(/^Generated/.test(m.source), `${at}: ${m.id}`).toBe(/^AI-generated/.test(p.method?.en ?? ""));
    });
  });
  it("keeps client films marked as waiting for permission", () => { for (const m of media) expect(m.approval, m.id).toBe(m.id in clientAlts || /^showreel/.test(m.id) ? "pending" : "demo"); });
  it("opens with real films only, and shows the four chosen brands before the generated films", () => {
    const tool = readFileSync("tools/media/reel.mjs", "utf8"), shots = tool.slice(tool.indexOf("const LOOP"), tool.indexOf("const one")).match(/\[("[^"]+"|\d+), [\d.]+, [\d.]+, \{/g)!;
    expect(shots.length).toBeGreaterThan(8); for (const x of shots) expect(x).toMatch(/^\[(1|2|4|5), /); // a number is a client film, a name would be a generated one
    const home = projects.filter((p) => p.featured).sort((a, b) => a.featured! - b.featured!); expect(home.slice(0, 4).map((p) => p.slug.en)).toEqual(["deichmann", "folkart", "tat-mayonez", "netflix-kus-ucusu"]);
    expect(home).toHaveLength(11); expect(new Set(home.map((p) => p.featured)).size).toBe(home.length);
    for (const p of home.slice(4)) { expect(clientWork, p.title).not.toContain(p); expect(p.method?.en, p.title).toMatch(/^AI-generated/); }
  });
  it("never shows the same project twice at the end of a case", () => projects.forEach((p, i) => { expect(new Set(p.related).size, p.title).toBe(p.related.length); expect(p.related, p.title).not.toContain(p.slug.en); expect(p.related, p.title).not.toContain(projects[(i + 1) % projects.length].slug.en); }));
  it("keeps work that was taken down off the site", () => { for (const x of [all, media, pages, en, tr]) expect(JSON.stringify(x).match(/škoda|skoda|samsung|mediamarkt|turkiye-?sigorta|türkiye sigorta/gi)).toBeNull(); });
  it("has readable captions", () => {
    for (const m of media.filter((x) => x.captions)) {
      const s = readFileSync(`public${m.captions!.split("?")[0]}`, "utf8"), sec = (x: string) => x.split(":").reduce((n, y) => n * 60 + Number(y), 0); expect(s.startsWith("WEBVTT\n")).toBe(true); let end = 0;
      for (const [, a, b, line] of s.matchAll(/^([\d:.]+) --> ([\d:.]+)[^\n]*\n([\s\S]+?)(?=\n\n|\n$|$)/gm)) { expect(sec(a), m.id).toBeGreaterThanOrEqual(end); expect(sec(b)).toBeGreaterThan(sec(a)); end = sec(b); expect(line.split("\n").length, line).toBeLessThanOrEqual(2); for (const l of line.split("\n")) expect(l.length, l).toBeLessThanOrEqual(64); }
      expect(end, m.id).toBeGreaterThan(0); expect(end, m.id).toBeLessThanOrEqual((m.duration ?? 0) + 1);
    }
  });
  it("claims no results for any work", () => { for (const p of projects) expect(p.blocks.some((b) => (b as { type: string }).type === "results")).toBe(false); });
  it("only points at pictures that exist", () => {
    const missing: string[] = [];
    walk({ projects, lab, services, landings, articles }, "content", (v, at) => { if (typeof v === "string" && /\.(asset|left|right|assets\.\d+|gallery\.\d+)$/.test(at) && !ids.has(v)) missing.push(`${at}: ${v}`); });
    expect(missing).toEqual([]);
    for (const m of media) for (const u of [m.path, ...Object.values(m.video ?? {})] as string[]) {
      const [file, v] = u.split("?v=");
      expect(existsSync(`public${file}`), u).toBe(true);
      // A replaced file must get a new address, or returning visitors keep the old one for 30 days.
      expect(createHash("sha1").update(readFileSync(`public${file}`)).digest("hex").slice(0, 8), `${file}: run tools/media/build.mjs … manifest`).toBe(v);
    }
  });
  it("describes every picture in both languages", () => { for (const m of media) { const a = altFor(m.id); expect(a.en, m.id).not.toBe(m.id); expect(a.tr.length).toBeGreaterThan(5); } for (const k of Object.keys(alts)) expect(ids.has(k), k).toBe(true); });
  it("has unique addresses and working relations", () => {
    for (const [name, list] of Object.entries({ projects, lab, services, landings, articles })) {
      for (const l of ["en", "tr"] as const) { const s = list.map((x) => x.slug[l]); expect(new Set(s).size, `${name} ${l}`).toBe(s.length); for (const x of s) expect(x).toMatch(/^[a-z0-9-]+$/); }
      for (const x of list as { slug: { en: string }; related?: string[] }[]) for (const r of x.related ?? []) expect(list.some((y) => y.slug.en === r), `${name}: ${x.slug.en} → ${r}`).toBe(true);
    }
  });
  it("keeps titles and descriptions within search result lengths", () => {
    const long: string[] = [];
    walk(all, "content", (v, at) => { if (at.endsWith(".seo")) for (const l of ["en", "tr"] as const) { const s = v as { title: Record<string, string>; description: Record<string, string> }; if (s.title[l].length > 65) long.push(`${at}.title.${l} ${s.title[l].length}`); if (s.description[l].length > 170) long.push(`${at}.description.${l} ${s.description[l].length}`); } });
    expect(long).toEqual([]);
  });
});

describe("content editor", () => {
  it("saves every existing entry without losing anything", () => {
    for (const [name, list] of Object.entries(all)) for (const entry of list) {
      const { data, problems } = clean(COLLECTIONS[name as keyof typeof COLLECTIONS].fields, JSON.parse(JSON.stringify(entry))), id = `${name} ${JSON.stringify((entry as Data).slug ?? (entry as Data).key)}`;
      expect(problems, id).toEqual([]);
      const lost: string[] = [], json = (v: unknown) => JSON.parse(JSON.stringify(v)) as unknown;
      walk(json(entry), "", (v, at) => { if (v === null || typeof v === "object" || v === false || v === "") return; const now = at.split(".").slice(1).reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], json(data)); if (now !== v) lost.push(at); });
      expect(lost, id).toEqual([]);
    }
  });
  it("saves page copy without losing anything", () => {
    for (const [k, page] of Object.entries(pages)) { const { data, problems } = clean(Object.entries(page).map(([a, b]) => infer(a, b)), JSON.parse(JSON.stringify(page))); expect(problems, k).toEqual([]); expect(data, k).toEqual(JSON.parse(JSON.stringify(page))); }
  });
  it("drops unknown keys, wrong types and unknown blocks", () => {
    const { data, problems } = clean(COLLECTIONS.projects.fields, { title: 5, evil: "<script>", blocks: [{ type: "nope" }, { type: "quote", text: { en: "a", tr: "b" }, evil: 1 }] });
    expect(data).not.toHaveProperty("evil"); expect(data.blocks).toEqual([{ type: "quote", text: { en: "a", tr: "b" } }]); expect(problems.length).toBeGreaterThan(3);
  });
});

describe("interface texts", () => {
  const flat = (o: object, at = ""): [string, string][] => Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? flat(v as object, `${at}${k}.`) : [[at + k, String(v)] as [string, string]]));
  it("has the same keys and placeholders in both languages", () => {
    const e = new Map(flat(en)), t = new Map(flat(tr)); expect([...t.keys()].sort()).toEqual([...e.keys()].sort());
    const holes = (s: string) => (s.match(/\{\w+|<\w+>/g) ?? []).sort(); for (const [k, v] of e) expect(holes(t.get(k)!), k).toEqual(holes(v));
  });
  it("contains no emoji", () => { for (const f of ["src/messages/en.json", "src/messages/tr.json", "src/content/pages.ts", "src/content/projects.ts", "src/content/client-work.ts"]) expect(readFileSync(f, "utf8").match(/(?![©®™])\p{Extended_Pictographic}/gu), f).toBeNull(); });
});
