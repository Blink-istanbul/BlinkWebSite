import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { fitLogo, LOOKS } from "@/lib/logo";
import { readLogo, type LogoFile } from "@/server/logo";

/** Shapes instead of letters, so that the result doesn't depend on the fonts of a computer. */
const svg = (body: string, w: number, h: number) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`);
const box = (x: number, y: number, w: number, h: number, fill: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const jpg = (b: Buffer) => sharp(b, { density: 110 }).flatten({ background: "#fff" }).jpeg({ quality: 78 }).toBuffer();
const read = async (b: Buffer): Promise<LogoFile> => { const l = await readLogo(b); expect(l).not.toBeNull(); return l!; };
/** The colour at a place, counted from 0 to 1 in both directions, and how much of it there is. */
const at = async (picture: Buffer, x: number, y: number) => { const { data, info } = await sharp(picture).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), i = (Math.round(y * (info.height - 1)) * info.width + Math.round(x * (info.width - 1))) * 4; return [...data.subarray(i, i + 4)]; };
const near = (got: number[], want: number[], by = 6) => { expect(got[3], `${got} covers`).toBeGreaterThan(245); want.forEach((v, k) => expect(Math.abs(got[k] - v), `${got} instead of ${want}`).toBeLessThanOrEqual(by)); }, gone = (got: number[]) => expect(got[3], `${got} is gone`).toBeLessThan(8);
const LIGHT = [245, 243, 239], ORANGE = [255, 77, 0], INK = [17, 17, 17];

describe("a client's logo on the dark panel", () => {
  // An orange disc and a black bar, somewhere on a wide sheet of white paper. Cut to its edge it is 620 by 140.
  const sheet = svg(`${box(0, 0, 760, 300, "#fff")}<circle cx="130" cy="150" r="70" fill="#ff4d00"/>${box(240, 100, 440, 100, "#111")}`, 760, 300), DISC = [70 / 620, 0.5] as const, BAR = [400 / 620, 0.5] as const, GAP = [160 / 620, 0.5] as const, ABOVE = [400 / 620, 0.09] as const;
  it.each([["a drawing", async () => sheet, 6], ["a PNG", () => sharp(sheet).png().toBuffer(), 6], ["a JPEG with its haze", () => jpg(sheet), 14]] as const)("loses the paper and the margin, keeps its colours, and black turns light: %s", async (_, make, by) => {
    const l = await read(await make()); expect(Math.abs(l.width / l.height - 620 / 140)).toBeLessThan(0.15); expect([l.look, l.small]).toEqual(["colour", false]);
    for (const k of LOOKS) for (const [x, y] of [GAP, ABOVE, [0, 0], [1, 1]]) gone(await at(l[k], x, y));
    near(await at(l.colour, ...DISC), ORANGE, by); near(await at(l.colour, ...BAR), LIGHT, by); near(await at(l.plate, ...DISC), ORANGE, by); near(await at(l.plate, ...BAR), INK, by); for (const [x, y] of [DISC, BAR]) near(await at(l.white, x, y), LIGHT);
  });
  it("in black alone comes in the light colour of the text", async () => { const l = await read(await jpg(svg(`${box(40, 40, 60, 200, "#000")}${box(140, 40, 400, 60, "#000")}`, 600, 300))); expect(l.look).toBe("white"); near(await at(l.white, 0.05, 0.5), LIGHT); gone(await at(l.white, 0.6, 0.9)); });
  it("in a dark blue alone does too, because nobody could see it", async () => { expect((await read(svg(box(20, 20, 400, 100, "#0033a0"), 440, 140))).look).toBe("white"); });
  const SIGN = `${box(0, 0, 200, 200, "#ffcc00")}${box(70, 40, 60, 120, "#000")}${box(240, 50, 400, 100, "#000")}`;
  it.each([["on nothing", async () => svg(SIGN, 640, 200), 6], ["on white paper", async () => svg(`${box(-60, -40, 760, 280, "#fff")}${SIGN}`, 760, 280).toString().replace("0 0 760", "-60 -40 760"), 6], ["as a JPEG", () => jpg(Buffer.from(svg(SIGN, 760, 280).toString().replace("0 0 760", "-60 -40 760"))), 14]] as const)("keeps a black letter black where it lies on a colour, and leaves it open where all is one colour: %s", async (_, make, by) => {
    const l = await read(Buffer.from(await make())), sign = [20 / 640, 0.5] as const, letter = [100 / 640, 0.5] as const, word = [440 / 640, 0.5] as const; expect(l.look).toBe("colour");
    near(await at(l.colour, ...sign), [255, 204, 0], by); near(await at(l.colour, ...letter), [0, 0, 0], by); near(await at(l.colour, ...word), LIGHT, by); near(await at(l.white, ...sign), LIGHT); gone(await at(l.white, ...letter)); near(await at(l.white, ...word), LIGHT);
  });
  it("keeps the coloured field it stands on, and in one colour only what is written on it", async () => { const l = await read(svg(`${box(0, 0, 400, 400, "#e30613")}${box(150, 100, 100, 200, "#fff")}`, 400, 400)); expect(l.look).toBe("colour"); near(await at(l.colour, 0.02, 0.02), [227, 6, 19]); near(await at(l.colour, 0.5, 0.5), [255, 255, 255]); gone(await at(l.white, 0.02, 0.02)); near(await at(l.white, 0.5, 0.5), LIGHT); });
  it("in white on a black field is only the white", async () => { const l = await read(svg(`${box(0, 0, 400, 200, "#111")}${box(100, 60, 200, 80, "#fff")}`, 400, 200)); expect(l.look).toBe("colour"); expect(l.width / l.height).toBeCloseTo(2.5, 1); near(await at(l.colour, 0.5, 0.5), [255, 255, 255]); });
  it("with shadows and runs of colour is not torn apart", async () => { const l = await read(svg(`<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#fafafa"/><stop offset=".5" stop-color="#555"/><stop offset=".55" stop-color="#1c1c1c"/><stop offset="1" stop-color="#cfcfcf"/></linearGradient></defs>${box(20, 20, 400, 160, "url(#g)")}`, 440, 200)); expect(l.colour.equals(l.plate)).toBe(true); expect(l.look).toBe("white"); });
  it("says when the file is too small to be sharp", async () => { const tiny = await sharp(sheet).resize(60).png().toBuffer(); expect((await read(tiny)).small).toBe(true); });
  it("is refused when it is no picture, broken, or empty paper", async () => {
    const png = await sharp(sheet).png().toBuffer(), paper = await sharp({ create: { width: 300, height: 200, channels: 3, background: "#fff" } }).png().toBuffer(), nothing = await sharp({ create: { width: 300, height: 200, channels: 4, background: "#0000" } }).png().toBuffer();
    for (const [name, b] of Object.entries({ text: Buffer.from("no picture"), empty: Buffer.alloc(0), pdf: Buffer.from("%PDF-1.4\n%%EOF"), half: png.subarray(0, png.length >> 1), page: Buffer.from("<html><body>x</body></html>"), paper, nothing })) expect(await readLogo(b), name).toBeNull();
  });
  it("gets about the same weight in every shape, and never more room than the corner has", () => {
    for (const look of LOOKS) { const [tall, wide] = look === "plate" ? [36, 176] : [48, 208]; for (const r of [0.3, 0.8, 1, 2, 4.4, 9, 25]) { const f = fitLogo(r * 1000, 1000, look); expect(f.height).toBeLessThanOrEqual(tall); expect(f.width).toBeLessThanOrEqual(wide); expect(f.height).toBeGreaterThan(0); expect(Math.abs(f.width / r - f.height), `${look} ${r}`).toBeLessThan(2); } }
    const [square, long] = [fitLogo(100, 100, "colour"), fitLogo(500, 100, "colour")]; expect(square.height).toBeGreaterThan(long.height); expect(long.width).toBeGreaterThan(square.width);
  });
});
