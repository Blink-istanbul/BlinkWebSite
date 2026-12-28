import type { ReactNode } from "react";

type Head = { name: string; hide?: boolean; className?: string };
/**
 * A table nobody has to push sideways: where it gets narrow, every row becomes an entry of its own and every value carries its heading.
 * The roles are written out because a table that is laid out as something else stops being one for some screen readers.
 */
export function Rows({ heads, rows, label, caption, className = "" }: { heads: Head[]; rows: { key: string; cells: ReactNode[] }[]; label?: string; caption?: ReactNode; className?: string }) {
  return (
    <div className={`fold ${className}`}><table role="table" aria-label={label} className="tbl">{caption}
      <thead role="rowgroup"><tr role="row">{heads.map((h) => <th key={h.name} role="columnheader" scope="col" className={h.className}>{h.hide ? <span className="sr-only">{h.name}</span> : h.name}</th>)}</tr></thead>
      <tbody role="rowgroup">{rows.map((r) => <tr key={r.key} role="row">{r.cells.map((c, i) => <td key={heads[i].name} role="cell" data-th={i && !heads[i].hide ? heads[i].name : undefined}>{c}</td>)}</tr>)}</tbody></table></div>
  );
}
