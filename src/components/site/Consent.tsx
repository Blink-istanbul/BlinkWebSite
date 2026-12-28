"use client";
import { useEffect, useRef, useState } from "react";
import { configured, load, readConsent, writeConsent } from "@/lib/analytics";
import { TLink } from "@/components/ui/TLink";

type T = Record<string, string>;
const Row = ({ title, copy, on, set }: { title: string; copy: string; on: boolean; set?: (v: boolean) => void }) => (
  <label className="flex gap-3 py-2"><input type="checkbox" checked={on} disabled={!set} onChange={(e) => set?.(e.target.checked)} className="mt-1 size-5 shrink-0 accent-orange" /><span><span className="font-medium">{title}</span><span className="small dim block">{copy}</span></span></label>
);
/** Appears by itself only when a tracking tool is configured. The footer can open it any time. Both answers are equally easy. */
export function Consent({ t, cookiesHref, cookiesLabel }: { t: T; cookiesHref: string; cookiesLabel: string }) {
  const [open, setOpen] = useState(false), [detail, setDetail] = useState(false), [c, setC] = useState({ analytics: false, marketing: false }), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const now = readConsent(); if (now) load(now);
    const id = setTimeout(() => { if (configured && !now) setOpen(true); if (now) setC(now); }, 1200);
    const show = () => { setC(readConsent() ?? { analytics: false, marketing: false }); setDetail(true); setOpen(true); setTimeout(() => box.current?.focus(), 30); };
    addEventListener("blink:consent", show);
    return () => { clearTimeout(id); removeEventListener("blink:consent", show); };
  }, []);
  if (!open) return null;
  const save = (v: typeof c) => { writeConsent(v); setOpen(false); };
  return (
    <div ref={box} role="region" aria-label={t.settings} tabIndex={-1} data-tone="dark" data-no-tone className="no-print fixed bottom-0 left-0 z-[60] w-full border-t border-(--line) p-6 outline-none sm:bottom-4 sm:left-4 sm:w-[25rem] sm:border">
      <p className="display d5">{t.title}</p>
      <p className="small mt-3">{configured ? t.copy : t.none} <TLink href={cookiesHref} className="underline underline-offset-4">{cookiesLabel}</TLink></p>
      {detail && configured && <div className="mt-3"><Row title={t.necessary} copy={t.necessaryCopy} on /><Row title={t.analytics} copy={t.analyticsCopy} on={c.analytics} set={(v) => setC({ ...c, analytics: v })} /><Row title={t.marketing} copy={t.marketingCopy} on={c.marketing} set={(v) => setC({ ...c, marketing: v })} /></div>}
      <div className="mt-5 flex flex-wrap gap-2.5">
        {!configured ? <button type="button" className="cta" onClick={() => setOpen(false)}>OK</button> : detail ? <button type="button" className="cta" onClick={() => save(c)}>{t.save}</button> : <>
          <button type="button" className="cta" onClick={() => save({ analytics: false, marketing: false })}>{t.decline}</button><button type="button" className="cta" onClick={() => save({ analytics: true, marketing: true })}>{t.accept}</button>
          <button type="button" className="min-h-11 px-2 underline underline-offset-4" onClick={() => setDetail(true)}>{t.choose}</button></>}
      </div>
    </div>
  );
}
