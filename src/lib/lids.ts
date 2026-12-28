/** Geometry of the BLINK eyelids. One function, used for transitions, scroll scenes and image reveals. */
const N = 22;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const r = (n: number) => Math.round(n * 100) / 100;

/** Edge of the upper lid in % of the height. p = 0 fully open, p = 1 shut. Corners meet first, like a real eye. */
function edge(x: number, p: number): number {
  const side = lerp(-6, 50.4, clamp(p * 1.35)), mid = lerp(-72, 50.4, p);
  return lerp(side, mid, 1 - (2 * x - 1) ** 2);
}

export function lid(p: number, which: "top" | "bottom"): string {
  const pts: string[] = [];
  for (let i = N; i >= 0; i--) {
    const x = i / N, y = edge(x, p);
    pts.push(`${r(x * 100)}% ${r(which === "top" ? y : 100 - y)}%`);
  }
  return `polygon(${which === "top" ? "0% -8%, 100% -8%" : "0% 108%, 100% 108%"}, ${pts.join(", ")})`;
}

/** The opening between the lids, as a clip-path for images. */
export function aperture(p: number): string {
  const top: string[] = [], bottom: string[] = [];
  for (let i = 0; i <= N; i++) { const x = i / N, y = Math.min(50, edge(x, p)); top.push(`${r(x * 100)}% ${r(y)}%`); bottom.unshift(`${r(x * 100)}% ${r(100 - y)}%`); }
  return `polygon(${[...top, ...bottom].join(", ")})`;
}

/** Injected once in <head>. */
export const lidCss = `:root{--ap0:${aperture(0.985)};--ap1:${aperture(0)}}
@keyframes lid-t{0%,12%{clip-path:${lid(1, "top")}}45%{clip-path:${lid(0.66, "top")}}100%{clip-path:${lid(0, "top")}}}
@keyframes lid-b{0%,12%{clip-path:${lid(1, "bottom")}}45%{clip-path:${lid(0.66, "bottom")}}100%{clip-path:${lid(0, "bottom")}}}
.intro>i{position:absolute;inset:0;background:#090909;animation:lid-t 1.25s cubic-bezier(.6,0,.2,1) .1s both}.intro>i+i{animation-name:lid-b}
html.seen .intro{display:none}@media (prefers-reduced-motion:reduce){.intro{display:none}}`;
