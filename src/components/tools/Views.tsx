"use client";
import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { keep, useKept } from "./Fold";

export type View = { key: string; name: string; icon: ReactNode; body: ReactNode };
/** The same work in several forms, and beside the choice what the page has to say about it. Which form was chosen is remembered like an open folder. */
export function Views({ id, tabs, label, children }: { id: string; tabs: View[]; label: string; children?: ReactNode }) {
  const uid = useId(), bar = useRef<HTMLDivElement>(null), at = `view/${id}`, was = useKept()[at], open = tabs.some((t) => t.key === was) ? was : tabs[0].key;
  const onKey = (e: KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.key === open), to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (to === undefined) return;
    e.preventDefault(); const next = tabs[(to + tabs.length) % tabs.length]; keep({ [at]: next.key }); bar.current?.querySelector<HTMLElement>(`[data-key="${next.key}"]`)?.focus();
  };
  if (tabs.length < 2) return <><div className="views">{children}</div>{tabs[0].body}</>;
  return (
    <>
      <div className="views">
        <div ref={bar} role="tablist" aria-label={label} onKeyDown={onKey}>
          {tabs.map((t) => { const on = t.key === open; return <button key={t.key} type="button" role="tab" id={`${uid}${t.key}`} data-key={t.key} aria-selected={on} aria-controls={`${uid}${t.key}p`} tabIndex={on ? 0 : -1} onClick={() => keep({ [at]: t.key })} className="view">{t.icon}{t.name}</button>; })}
        </div>
        {children}
      </div>
      {tabs.map((t) => <div key={t.key} role="tabpanel" id={`${uid}${t.key}p`} aria-labelledby={`${uid}${t.key}`} hidden={t.key !== open} tabIndex={0}>{t.body}</div>)}
    </>
  );
}
