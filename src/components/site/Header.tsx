"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/content/types";
import type { Settings } from "@/content/settings";
import { path, type Route, type Slugs } from "@/lib/routes";
import { Logo } from "@/components/ui/Logo";
import { TLink } from "@/components/ui/TLink";
import { Arrow, Person } from "@/components/ui/icons";
import { enify } from "@/components/ui/Type";
import { lid } from "@/lib/lids";
import { prefersReduced } from "@/lib/motion";
import { LangSwitch } from "./LangSwitch";
import { MailLink } from "./MailLink";
import { MusicButton } from "./MusicButton";
import { PanelButton } from "./PanelButton";

const MAIN = [["work", "/work"], ["capabilities", "/capabilities"], ["lab", "/ai-lab"], ["studio", "/studio"], ["agencies", "/for-agencies"]] as const;
type T = Record<string, string>;

type Props = { locale: Locale; t: T; email: string; social: Settings["contact"]["social"]; slugs: Slugs };

export function Header({ locale, t, email, social, slugs }: Props) {
  const pathname = usePathname(), bar = useRef<HTMLElement>(null), [open, setOpen] = useState(false);
  const active = (r: Route) => pathname === r || pathname.startsWith(`${r}/`) || pathname.startsWith(path(locale, r));

  // The bar reads what is really underneath it and borrows that section's tone.
  useEffect(() => {
    const el = bar.current!; let last = scrollY, queued = false, gone = false;
    const read = () => {
      queued = false;
      const y = scrollY, under = document.elementsFromPoint(innerWidth * 0.5, 34).find((n) => !el.contains(n) && !n.closest("dialog,[data-no-tone]"));
      const tone = under?.closest<HTMLElement>("[data-tone]")?.dataset.tone;
      if (tone && el.dataset.tone !== tone) el.dataset.tone = tone;
      if (Math.abs(y - last) > 6) { const g = y > last && y > innerHeight * 0.6; if (g !== gone) { gone = g; el.style.transform = g && !el.contains(document.activeElement) ? "translateY(-105%)" : ""; } last = y; }
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(read); } };
    read(); const again = [120, 700, 1500].map((ms) => setTimeout(ask, ms));
    addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); addEventListener("blink:tone", ask);
    el.addEventListener("focusin", () => { el.style.transform = ""; gone = false; });
    return () => { again.forEach(clearTimeout); removeEventListener("scroll", ask); removeEventListener("resize", ask); removeEventListener("blink:tone", ask); };
  }, [pathname]);

  return (
    <>
      <header ref={bar} data-tone="dark" className="bare no-print fixed inset-x-0 top-0 z-50 transition-[transform,color] duration-500 ease-out">
        <div className="wrap flex h-(--head) items-center justify-between gap-6">
          <TLink href={path(locale, "/")} aria-label={`BLINK, ${t.home}`} className="-m-2 p-2"><Logo className="h-[1.55rem] w-auto" blink title="BLINK" /></TLink>
          <nav aria-label={t.main} className="ml-auto hidden items-center gap-[clamp(1.1rem,2.1vw,2.4rem)] text-[0.9688rem] font-medium tracking-[-0.01em] lg:flex">
            {MAIN.map(([k, r]) => <TLink key={k} href={path(locale, r)} aria-current={active(r) ? "page" : undefined} className="ln ln-in aria-[current]:bg-[size:100%_1px]">{t[k]}</TLink>)}
            {/* A conversation starts with an email, not with a form. */}
            <MailLink email={email} subject={t.talkSubject} eventId="header" className="ln inline-flex items-center gap-1.5">{t.talk}<Arrow size={12} /></MailLink>
            <LangSwitch locale={locale} label={t.switchTo} slugs={slugs} />
          </nav>
          <MusicButton label={t.music} turnOn={t.musicOn} turnOff={t.musicOff} className="-mx-3 max-lg:ml-auto max-sm:-mr-6" />
          {/* The corner belongs to the clients: a framed word, on phones a small figure. */}
          <PanelButton locale={locale} form="max-sm:-mr-4" className="cta min-h-11 px-4 pb-0.5 pt-0 text-[0.9688rem] max-sm:w-11 max-sm:justify-center max-sm:border-transparent max-sm:px-0"><Person size={20} className="sm:hidden" /><span className="max-sm:sr-only">{t.clientPanel}</span></PanelButton>
          <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} className="-mr-2 inline-flex min-h-11 items-center gap-3 px-2 font-medium lg:hidden">
            {t.menu}<span aria-hidden="true" className="grid h-3 w-6 content-between"><i className="block h-[2px] w-full bg-current" /><i className="block h-[2px] w-full bg-current" /></span>
          </button>
        </div>
      </header>
      {open && <Menu locale={locale} t={t} email={email} social={social} slugs={slugs} onClose={() => setOpen(false)} active={active} />}
    </>
  );
}

/** Full-screen menu. The upper and lower lids close over the page and the navigation is written on them. */
function Menu({ locale, t, email, social, slugs, onClose, active }: Props & { onClose: () => void; active: (r: Route) => boolean }) {
  const dlg = useRef<HTMLDialogElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null), [shown, setShown] = useState(false);
  const run = useCallback((from: number, to: number, ms: number) => new Promise<void>((done) => {
    const paint = (p: number) => { if (a.current && b.current) { a.current.style.clipPath = lid(p, "top"); b.current.style.clipPath = lid(p, "bottom"); } };
    if (prefersReduced()) { paint(to); done(); return; }
    const t0 = performance.now(), stop = setTimeout(() => { paint(to); done(); }, ms + 300);
    const step = (now: number) => { const x = Math.min(1, (now - t0) / ms), e = x * x * (3 - 2 * x); paint(from + (to - from) * e); if (x < 1) requestAnimationFrame(step); else { clearTimeout(stop); done(); } };
    requestAnimationFrame(step);
  }), []);

  useEffect(() => {
    const d = dlg.current!; d.showModal();
    document.documentElement.style.overflow = "hidden";
    (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis?.stop();
    run(0, 1, 420).then(() => setShown(true));
    return () => { document.documentElement.style.overflow = ""; (window as unknown as { __lenis?: { start(): void } }).__lenis?.start(); };
  }, [run]);
  // With reduced motion the menu is gone at once. It keeps catching taps for a moment, so the second tap of a double tap does not hit the page beneath.
  const close = async () => { setShown(false); await run(1, 0, 520); if (prefersReduced()) await new Promise((r) => setTimeout(r, 420)); dlg.current?.close(); onClose(); };

  const line = (i: number) => ({ className: `display flex items-center gap-[0.18em] px-2 py-[0.05em] text-[min(11vw,7.4svh)] -outline-offset-2 transition-[transform,clip-path] duration-700 ease-out aria-[current]:text-orange ${shown ? "translate-y-0" : "translate-y-full"}`, style: { transitionDelay: `${i * 45}ms` } });
  const soc = Object.entries(social).filter(([, u]) => u);
  return (
    <dialog ref={dlg} data-tone="dark" aria-label={t.menu} onCancel={(e) => { e.preventDefault(); close(); }} className="bare fixed inset-0 h-dvh w-screen overflow-hidden backdrop:bg-transparent">
      <div ref={a} className="absolute inset-0 bg-obsidian" style={{ clipPath: lid(0, "top") }} /><div ref={b} className="absolute inset-0 bg-obsidian" style={{ clipPath: lid(0, "bottom") }} />
      <div data-lenis-prevent className={`absolute inset-0 flex flex-col overflow-y-auto transition-opacity duration-300 ${shown ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <div className="wrap flex h-(--head) shrink-0 items-center justify-between gap-6">
          <Logo className="h-[1.55rem] w-auto" blink />
          <MusicButton label={t.music} turnOn={t.musicOn} turnOff={t.musicOff} className="-mr-5 ml-auto" />
          <button type="button" onClick={close} className="-mr-2 inline-flex min-h-11 items-center gap-3 px-2 font-medium">{t.close}<span aria-hidden="true" className="block h-[2px] w-6 bg-current" /></button>
        </div>
        <nav aria-label={t.main} className="wrap flex grow flex-col justify-center py-6">
          <ul>
            {MAIN.map(([k, r], i) => <li key={k} className="-mx-2 overflow-clip"><TLink href={path(locale, r)} onClick={() => { setTimeout(onClose, 420); }} aria-current={active(r) ? "page" : undefined} {...line(i)}>{enify(t[k], locale)}</TLink></li>)}
            <li className="-mx-2 overflow-clip"><MailLink email={email} subject={t.talkSubject} eventId="menu" onClick={close} {...line(MAIN.length)}>{enify(t.talk, locale)}<Arrow className="size-[0.42em]" /></MailLink></li>
          </ul>
        </nav>
        <div className="wrap rule grid shrink-0 grid-cols-2 gap-x-6 gap-y-1 py-5 text-[1rem]">
          <ul>{([["insights", "/insights"], ["contact", "/contact"]] as const).map(([k, r]) => <li key={k}><TLink href={path(locale, r)} onClick={() => setTimeout(onClose, 420)} className="inline-flex min-h-11 items-center">{t[k]}</TLink></li>)}<li><PanelButton locale={locale} className="inline-flex min-h-11 items-center">{t.clientPanel}</PanelButton></li></ul>
          {soc.length > 0 && <ul>{soc.map(([k, u]) => <li key={k}><a href={u} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center" lang="en">{k === "linkedin" ? "LinkedIn" : k[0].toUpperCase() + k.slice(1)}</a></li>)}</ul>}
          <LangSwitch locale={locale} label={t.switchTo} slugs={slugs} />
        </div>
      </div>
    </dialog>
  );
}
