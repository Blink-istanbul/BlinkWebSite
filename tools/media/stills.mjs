#!/usr/bin/env node
/**
 * Generated photographs → site sizes.  node tools/media/stills.mjs <folder with the downloaded masters> [only ids starting with this]
 * Masters come from Dreamina (see tools/media/dreamina.md) and are named as in the list below.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const IN = path.resolve(process.argv[2] ?? "."), OUT = path.resolve("public/media");
const list = {
  "perfume-hero": ["p-hero", 2560, 1440], "perfume-tall": ["p-tall", 1440, 1800], "perfume-detail": ["p-detail", 1600, 1600],
  "hunger-hero": ["b-hero", 2560, 1440], "hunger-tall": ["b-tall", 1440, 1800], "hunger-detail": ["b-detail", 1600, 1600],
  "car-hero": ["c-B", 2560, 1440], "car-top": ["c-top", 1600, 1600], "car-detail": ["c-detail", 1440, 1800],
  "afterearth-hero": ["a-hero", 2560, 1440], "afterearth-tall": ["a-tall", 1440, 1800], "afterearth-wide": ["a-wide", 2560, 1440],
  "coffee-hero": ["wh-C", 2560, 1440], "coffee-top": ["wh-top", 1600, 1600], "coffee-tall": ["wh-bus", 1440, 1800],
  "skin-hero": ["fs-first", 2560, 1440], "skin-detail": ["fs-lens", 1600, 1600], "skin-tall": ["fs-face-r", 1440, 1800],
  "darkmatter-hero": ["dm-A", 2560, 1440], "darkmatter-detail": ["dm-detail", 1440, 1800], "darkmatter-square": ["dm-square", 1600, 1600],
  "lab-planet": ["lp-A", 2560, 1440], "lab-planet-tall": ["lp-tall", 1440, 1800],
  "lab-gravity": ["gr-A", 2560, 1440], "lab-gravity-tall": ["gr-tall", 1440, 1800], "lab-water": ["wa-A", 2560, 1440], "lab-water-tall": ["wa-tall", 1440, 1800],
  "lab-green": ["ks-6", 2560, 1440], "lab-green-tall": ["ks-tall", 1440, 1800], "lab-green-look-1": ["lk-A", 1440, 1800], "lab-green-look-2": ["lk-B2", 1440, 1800],
  "lab-coffee": ["kc-A1", 2560, 1440], "lab-coffee-night": ["kc-N2", 2560, 1440], "lab-coffee-tall": ["kc-bus", 1440, 1800],
  "lab-mars": ["mr-A2", 2560, 1440], "lab-mars-empty": ["mr-E2", 2560, 1440], "lab-mars-tall": ["mr-tall", 1440, 1800],
  "lab-burger": ["lab-burger", 2560, 1440], "lab-burger-tall": ["lab-burger-tall", 1440, 1800],
  "lab-city": ["lab-city", 2560, 1440], "lab-city-tall": ["lab-city-tall", 1440, 1800], "process-final": ["process-final", 1920, 1080],
  "process-sketch": ["sketch", 1920, 1080, true],
  ...Object.fromEntries([["perfume", "p"], ["hunger", "b"], ["car", "c"], ["afterearth", "a"], ["darkmatter", "d"], ["coffee", "q"], ["skin", "s"], ["lab-gravity", "g"], ["lab-water", "w"], ["lab-planet", "k"], ["lab-city", "y"], ["lab-coffee", "f"], ["lab-mars", "a", 3], ["lab-burger", "r"], ["lab-green", "m", 0, 6]].flatMap(([id, k, from = 0, count = 3]) => Array.from({ length: count }, (_, i) => i + 1).map((n) => [`${id}-board-${n}`, [`sb-${k}${n + from}`, 1200, 675, true]]))),
  // The films changed the boards: on Mars the train crosses before the collection arrives, in the valley the steam hides the road.
  "lab-mars-board-2": ["sb-a6", 1200, 675, true], "lab-mars-board-3": ["sb-a5", 1200, 675, true], "lab-coffee-board-2": ["sb-f4", 1200, 675, true],
};
// Turned around: the school bus came out on the wrong side of the road, and in the film the Martian sun sets on the left.
const mirrored = new Set(["lab-coffee-tall", "lab-mars-board-1", "lab-mars-board-2", "lab-mars-board-3"]);
// Cut only at the bottom: the hair is close to the upper edge.
const fromTop = new Set(["coffee-tall", "skin-tall"]);
await Promise.all(Object.entries(list).filter(([id]) => id.startsWith(process.argv[3] ?? "")).map(async ([id, [src, width, height, pencil]]) => {
  const file = ["img", "png", "jpg"].map((e) => `${IN}/${src}.${e}`).find(existsSync);
  if (!file) return console.log("missing", src);
  let img = sharp(file).resize(width, height, { fit: "cover", kernel: "lanczos3", position: fromTop.has(id) ? "top" : "centre" });
  if (mirrored.has(id)) img = img.flop();
  // Drawings share the paper of the other boards.
  if (pencil) img = sharp(await img.greyscale().png().toBuffer()).tint({ r: 245, g: 243, b: 239 });
  const { size } = await img.jpeg({ quality: 85, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(`${OUT}/${id}.jpg`);
  console.log(id, `${width}x${height}`, Math.round(size / 1024), "KB");
}));
