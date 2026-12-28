/**
 * How a client's logo is shown on the dark panel. `colour`: its colours, with black parts turned light. `white`: all of it in the light colour of the text.
 * `plate`: exactly as it is, on a light plate. Every look has a picture of its own.
 */
export const LOOKS = ["colour", "white", "plate"] as const;
export type Look = (typeof LOOKS)[number];

/** Every shape gets about the same weight: a wide logo is lower, a square one higher. The numbers are CSS pixels. */
export function fitLogo(width: number, height: number, look: Look) {
  const r = width / height, [area, tall, wide] = look === "plate" ? [3400, 36, 176] : [5200, 48, 208], h = Math.min(tall, Math.sqrt(area / r), wide / r);
  return { width: Math.round(h * r), height: Math.max(1, Math.round(h)) };
}
