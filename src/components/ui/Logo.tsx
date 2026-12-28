/** The original BLINK logo as traced vectors. Shapes are never changed; only the i-dot may blink. Browsers round the edges of the box to whole pixels, so without `overflow` they shave a little off the curve of the b. */
export const LOGO = {
  viewBox: "0 0 2313 1013",
  b: "M150 1000H0V0H150Z M275 1013C248 1013 223 1006 200 993V884C208 886 216 888 225 888C246 888 264 880 278 866C293 851 300 834 300 813V388C300 365 293 347 278 333C264 319 246 313 225 313C216 313 208 314 200 316V208C223 194 248 188 275 188C325 188 367 205 400 241C433 276 450 325 450 388V813C450 875 433 924 400 960C367 995 325 1013 275 1013Z",
  l: "M588 0H738V1000H588Z",
  i: "M888 200H1038V1000H888Z",
  n: "M1413 313C1409 313 1404 313 1400 314C1396 315 1392 316 1388 318V208C1410 194 1435 188 1463 188C1513 188 1555 205 1588 241C1621 276 1638 325 1638 388V1000H1488V388C1488 365 1481 347 1466 333C1451 319 1434 313 1413 313Z M1338 1000H1188V200H1338Z",
  k: "M1775 0H1925V1000H1775Z M2063 526L2313 1000H2138L1975 651V428L2107 200H2275Z",
  dot: "M888 0H1038V150H888Z",
} as const;

export function Logo({ className, blink = false, title = "BLINK" }: { className?: string; blink?: boolean; title?: string }) {
  return (
    <svg viewBox={LOGO.viewBox} overflow="visible" className={className} fill="currentColor" role="img" aria-label={title}>
      {(["b", "l", "i", "n", "k"] as const).map((k) => <path key={k} d={LOGO[k]} />)}
      <path d={LOGO.dot} className={blink ? "dot-blink" : undefined} style={{ transformBox: "fill-box" }} />
    </svg>
  );
}
