import "server-only";

/** A name every computer accepts: a drive allows more than Windows and the Mac do. */
export function safeName(name: string): string {
  const n = name.normalize("NFC").replace(/[\u0000-\u001f\u007f/\\:*?"<>|]+/g, "-").trim().replace(/[. ]+$/, "") || "_", dot = n.lastIndexOf("."), end = dot > 0 && n.length - dot < 12 ? n.slice(dot) : "";
  let stem = n.slice(0, n.length - end.length); while (Buffer.byteLength(stem + end) > 200) stem = stem.slice(0, -1);
  return /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(stem) ? `_${stem}${end}` : stem + end;
}
/** Two things of the same name lie side by side in a drive, but not on a computer. There "a.jpg" and "A.jpg" are the same name as well. */
export function namer() {
  const used = new Set<string>();
  return (name: string) => {
    const n = safeName(name), dot = n.lastIndexOf("."), end = dot > 0 ? n.slice(dot) : ""; let out = n;
    for (let i = 2; used.has(out.toLowerCase()); i++) out = `${n.slice(0, n.length - end.length)} (${i})${end}`;
    used.add(out.toLowerCase()); return out;
  };
}
