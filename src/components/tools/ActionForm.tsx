"use client";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** `made` is what an action has created. */
export type Made = { id: string; username?: string };
export type Result = { ok: boolean; message: string; at?: number; made?: Made } | null;
type Act = (prev: Result, data: FormData) => Promise<Result>;

/** A form around a server action that says what happened. Works before JavaScript loads. After a success `done` may take the place of the form. It gets what was really sent, so nothing secret has to come back from the server. */
export function ActionForm({ action, children, className, reset, label, done }: { action: Act; children: ReactNode; className?: string; reset?: boolean; label?: string; done?: (r: NonNullable<Result>, sent: FormData) => ReactNode }) {
  const [state, run] = useActionState(action, null), ref = useRef<HTMLFormElement>(null), meant = useRef(false), [sent, setSent] = useState<FormData | null>(null);
  useEffect(() => { if (state?.ok && reset) { meant.current = true; ref.current?.reset(); meant.current = false; } }, [state, reset]);
  const end = state?.ok && sent && done?.(state, sent); if (end) return end;
  return (
    // React empties a form after every action. Only a success may do that: nobody should type an answer twice.
    <form ref={ref} action={run} className={className} aria-label={label} onSubmit={done && ((e) => setSent(new FormData(e.currentTarget)))} onReset={(e) => { if (!meant.current) e.preventDefault(); }}>
      {children}
      <p role="status" className={`col-span-full text-[0.9375rem] font-medium ${state ? "mt-1" : "sr-only"}`}>{state && <span className="inline-flex items-center gap-2"><i aria-hidden="true" className={`size-2 ${state.ok ? "bg-current" : "bg-orange"}`} />{state.message}</span>}</p>
    </form>
  );
}
export function Submit({ children, className = "btn btn-p", confirm: ask, name, value, disabled }: { children: ReactNode; className?: string; confirm?: string; name?: string; value?: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return <button type="submit" name={name} value={value} disabled={pending || disabled} aria-busy={pending} className={className} onClick={(e) => { if (ask && !window.confirm(ask)) e.preventDefault(); }}>{children}</button>;
}
/** A select that saves as soon as it changes. */
export function AutoSelect({ action, name, value, label, options, hidden = {}, className = "" }: { action: Act; name: string; value: string; label: string; options: { value: string; label: string }[]; hidden?: Record<string, string>; className?: string }) {
  const [state, run, busy] = useActionState(action, null);
  return (
    <form action={run} className={className}>
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <select name={name} defaultValue={value} key={value} aria-label={label} aria-busy={busy} className="inp" onChange={(e) => e.currentTarget.form!.requestSubmit()}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
      <span role="status" className={state && !state.ok ? "small" : "sr-only"}>{state?.message}</span>
      <noscript><button className="btn mt-2">OK</button></noscript>
    </form>
  );
}
