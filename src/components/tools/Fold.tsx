"use client";
import { useSyncExternalStore, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { Chevron } from "@/components/ui/icons";

/** What somebody opened, closed or chose in the lists of the panel. The tab of the browser remembers it, so a reload or a look at another page leaves everything as it was. */
type Kept = Record<string, boolean | string>;
const KEY = "blink-folders", NONE: Kept = {}, heard = new Set<() => void>();
let now: Kept | null = null;
const kept = (): Kept => { if (!now) try { now = JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Kept; } catch { now = NONE; } return now ?? NONE; };
const hear = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };
export function keep(change: Kept) {
  now = { ...kept(), ...change };
  try { sessionStorage.setItem(KEY, JSON.stringify(now)); } catch { /* A browser that stores nothing remembers it until the page is closed. */ }
  heard.forEach((f) => f());
}
export const useKept = () => useSyncExternalStore(hear, kept, () => NONE);

const lineAt = (e: { target: EventTarget }) => (e.target as Element).closest("details[data-key] > summary")?.parentElement as HTMLDetailsElement | undefined;
/** Like on a Mac: the right arrow opens a folder and the left one closes it. On a closed folder, left goes up to the one around it. */
function onArrow(e: KeyboardEvent) {
  const d = lineAt(e); if (!d || e.altKey || e.ctrlKey || e.metaKey || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
  e.preventDefault(); if (d.open !== (e.key === "ArrowRight")) keep({ [d.dataset.key!]: !d.open }); else if (d.open === false) d.parentElement!.closest("details")?.querySelector("summary")?.focus();
}
/** Also like on a Mac: with the Option key a click opens or closes everything inside as well. */
function onOption(e: MouseEvent) {
  const d = lineAt(e); if (!d || !e.altKey) return;
  e.preventDefault(); keep(Object.fromEntries([d, ...d.querySelectorAll<HTMLElement>("details[data-key]")].map((x) => [x.dataset.key!, !d.open])));
}

/** Lines that open downwards, like the list in the Finder: the folders of the archive, and the projects. */
export const Folds = ({ children }: { children: ReactNode }) => <div className="tree" onKeyDown={onArrow} onClick={onOption}>{children}</div>;
/** One of these lines and what is in it. `first` says whether it is open until somebody closes it, `line` what it looks like. */
export function Fold({ id, first = false, line = "dir", head, children }: { id: string; first?: boolean; line?: string; head: ReactNode; children: ReactNode }) {
  const was = useKept()[id], on = typeof was === "boolean" ? was : first;
  return <details data-key={id} open={on} onToggle={(e) => { if (e.target === e.currentTarget && e.currentTarget.open !== on) keep({ [id]: !on }); }}><summary className={line}><Chevron className="dir-c" />{head}</summary>{children}</details>;
}
