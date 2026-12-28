"use client";
import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { keep, useKept } from "./Fold";

/** The same plan in several forms. Which one was chosen is remembered like an open folder. */
export function Views({ id, tabs, label }: { id: string; tabs: { key: string; name: string; body: ReactNode }[]; label: string }) {
  const uid = useId(), bar = useRef<HTMLDivElement>(null), at = `view/${id}`, was = useKept()[at], open = tabs.some((t) => t.key === was) ? was : tabs[0].key;
  const onKey = (e: KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.key === open), to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (to === undefined) return;
    e.preventDefault(); const next = tabs[(to + tabs.length) % tabs.length]; keep({ [at]: next.key }); bar.current?.querySelector<HTMLElement>(`[data-key="${next.key}"]`)?.focus();
  };
  return (
    <div>
      <div ref={bar} role="tablist" aria-label={label} onKeyDown={onKey} className="flex flex-wrap gap-x-4 border-b border-(--line) sm:gap-x-6">
        {tabs.map((t) => { const on = t.key === open; return <button key={t.key} type="button" role="tab" id={`${uid}${t.key}`} data-key={t.key} aria-selected={on} aria-controls={`${uid}${t.key}p`} tabIndex={on ? 0 : -1} onClick={() => keep({ [at]: t.key })} className={`group inline-flex min-h-11 items-center gap-2 ${on ? "font-medium" : "text-(--dim) hover:text-(--fg)"}`}><i aria-hidden="true" className={`size-[0.45rem] bg-orange transition-transform duration-200 ease-lid ${on ? "" : "scale-y-0 group-hover:scale-y-[.25]"}`} />{t.name}</button>; })}
      </div>
      {tabs.map((t) => <div key={t.key} role="tabpanel" id={`${uid}${t.key}p`} aria-labelledby={`${uid}${t.key}`} hidden={t.key !== open} tabIndex={0}>{t.body}</div>)}
    </div>
  );
}
