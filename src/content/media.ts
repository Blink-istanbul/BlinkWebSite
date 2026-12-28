import type { MediaAsset } from "./types";
import { clientAlts } from "./client-work-alt.ts";
import { altFor } from "./media-alt.ts";
import generated from "./media.generated.json" with { type: "json" };

type Gen = { id: string; path: string; width: number; height: number; video: { hd: string; sd: string } | null; duration: number | null; captions?: string };
/** Subjects that stand off center. */
const focus: Record<string, string> = { "perfume-hero": "70% 50%", "afterearth-hero": "72% 50%", "car-hero": "44% 50%", "darkmatter-hero": "68% 50%", "coffee-hero": "73% 8%", "coffee-tall": "47% 0%", "skin-hero": "64% 50%", "skin-tall": "50% 26%", "lab-planet": "64% 50%", "lab-gravity": "61% 50%", "lab-water": "60% 50%", "lab-green": "49% 50%", "lab-coffee": "55% 50%", "lab-mars": "59% 50%", "showreel-loop": "62% 50%",
  "fuzul-hero": "46% 50%", "sahibinden-hero": "42% 50%", "englishhome-hero": "56% 10%", "otto-hero": "50% 15%", "deichmann-hero": "60% 10%", "sevil-hero": "62% 50%", "netflix-hero": "17% 10%" };
/** How each picture was made. Kept per file, because the library mixes 3D renders and generated photography. */
const CGI = "Original CGI made for this site (Blender Cycles, tools/cgi)";
const STILL = "Generated for this site in Dreamina (Seedream 5.0 Pro, Nano Banana 3)";
const FILM = "Generated for this site in Dreamina (still: Seedream 5.0 Pro, Nano Banana 3; film: Seedance 2.5)", FILM_HW = FILM.replace("Seedance 2.5", "HappyWan");
/** Cut from films of real brands. Nothing here is owned by BLINK until a contract says so. */
const CLIENT = "Client film, supplied by BLINK (tools/media/client-films.mjs)";
const client = (id: string) => id in clientAlts;
/** The opening is cut from four client films. The showreel starts with the same four and goes on with generated ones. Both need the same permission. */
const REEL = "Edited from client films supplied by BLINK (Deichmann, Folkart, Tat, Netflix; tools/media/reel.mjs)", REEL_FULL = `${REEL} and from films generated for this site in Dreamina (Seedance 2.5, HappyWan)`;
const borrowed = (id: string) => client(id) || /^showreel/.test(id);
const source = (id: string) => client(id) ? CLIENT : id === "showreel-loop" ? REEL : id === "showreel" ? REEL_FULL : /^(darkmatter-hero|lab-(gravity|water|planet))$/.test(id) ? FILM_HW : /^(perfume|hunger|car|afterearth|coffee|skin)-hero$|^lab-(green|coffee|mars)(-film)?$/.test(id) ? FILM : /^process-(final|sketch)$/.test(id) ? "Drawn over original CGI (Blender Cycles) in Dreamina (Nano Banana 3)" : /^(perfume|hunger|car|afterearth|darkmatter|coffee|skin)-|^lab-(burger|city|planet|gravity|water|green|coffee|mars)/.test(id) ? STILL : CGI;
/** The media library as shipped. The database copy (Admin → Media) takes over once it is seeded. */
export const media: MediaAsset[] = (generated as Gen[]).map((g) => ({
  id: g.id, kind: g.video ? "video" : "image", path: g.path, width: g.width, height: g.height,
  provider: "local", video: g.video, playbackId: null, duration: g.duration, captions: g.captions ?? null, focus: focus[g.id] ?? null, alt: altFor(g.id),
  source: source(g.id), license: borrowed(g.id) ? "Brand, talent and music rights: to be confirmed" : "Owned by BLINK", approval: borrowed(g.id) ? "pending" : "demo",
}));
