/** Smallest useful PDF writer: one page, Helvetica, ASCII text. Only used for demo documents. */
export function pdf(title, lines) {
  const esc = (s) => s.replace(/[()\\]/g, "\\$&").replace(/[^\x20-\x7e]/g, "?");
  const text = `BT /F2 26 Tf 64 760 Td (${esc(title)}) Tj /F1 12 Tf 0 -44 Td 18 TL ${lines.map((l) => `(${esc(l)}) Tj T*`).join(" ")} ET 1 0.302 0 rg 64 800 10 10 re f`;
  const objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>",
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"];
  let out = "%PDF-1.4\n"; const at = [];
  objs.forEach((o, i) => { at.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return Buffer.from(out, "latin1");
}
