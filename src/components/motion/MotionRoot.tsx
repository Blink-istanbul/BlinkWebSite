"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import type Lenis from "lenis";
import { isFine, prefersReduced } from "@/lib/motion";
import { rememberVisit } from "@/components/forms/useLead";
import { mountLids, stage } from "./stage";

type Nav = { go: (href: string, label?: string) => void };
const Ctx = createContext<Nav>({ go: () => {} });
export const useNav = () => useContext(Ctx);

/** Page transitions, reveal observer and smooth scrolling. Everything degrades to plain pages without JavaScript. */
export function MotionRoot({ children }: { children: React.ReactNode }) {
  const router = useRouter(), pathname = usePathname();
  const root = useRef<HTMLDivElement>(null), pending = useRef<{ timer: number; since: number; label: boolean } | null>(null), lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    const r = root.current!;
    const [top, bottom, label] = [...r.children] as HTMLElement[];
    mountLids({ root: r, top, bottom, label: label.firstElementChild as HTMLElement });
    (window as unknown as { __blinkReady?: boolean }).__blinkReady = true;
    rememberVisit();
    try { sessionStorage.setItem("blink-seen", "1"); } catch { /* storage blocked */ }
    return () => mountLids(null);
  }, []);

  // ── reveals: one observer for the whole site, new nodes are picked up as they appear
  useEffect(() => {
    const SEL = "[data-lines],[data-fade],[data-ap]";
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in"); io.unobserve(e.target);
      if (e.target.hasAttribute("data-ap")) setTimeout(() => e.target.classList.add("done"), 2400);
    }), { rootMargin: "0px 0px -9% 0px" });
    const scan = (n: ParentNode) => n.querySelectorAll?.(SEL).forEach((x) => { if (!x.classList.contains("in")) io.observe(x); });
    scan(document);
    const mo = new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n instanceof HTMLElement) { if (n.matches(SEL)) io.observe(n); scan(n); } })));
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);

  // ── smooth wheel scrolling on desktop only; touch keeps its native physics
  useEffect(() => {
    if (!isFine() || prefersReduced()) return;
    let alive = true, raf = 0;
    import("lenis").then(({ default: L }) => {
      if (!alive) return;
      const l = new L({ lerp: 0.12, wheelMultiplier: 1, prevent: (n) => n.hasAttribute?.("data-lenis-prevent") });
      lenis.current = l;
      (window as unknown as { __lenis?: Lenis }).__lenis = l;
      const loop = (t: number) => { l.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    });
    return () => { alive = false; cancelAnimationFrame(raf); lenis.current?.destroy(); lenis.current = null; };
  }, []);

  // ── arrive: open the eyes on the new page
  useEffect(() => {
    lenis.current?.resize();
    if (!pending.current) return;
    const { timer, since, label } = pending.current;
    clearTimeout(timer); pending.current = null;
    if (!location.hash) { window.scrollTo(0, 0); lenis.current?.scrollTo(0, { immediate: true, force: true }); }
    // A project title stays up long enough to be read.
    stage.open(Math.max(60, (label ? 620 : 120) - (performance.now() - since)));
  }, [pathname]);

  const go = useCallback(async (href: string, label = "") => {
    if (pending.current) return;
    if (!stage.allowed || new URL(href, location.href).pathname === location.pathname) { router.push(href); return; }
    pending.current = { timer: window.setTimeout(() => { pending.current = null; stage.open(0); }, 5000), since: performance.now() + 340, label: Boolean(label) };
    router.prefetch(href);
    await stage.close(label);
    router.push(href);
  }, [router]);

  return (
    <Ctx.Provider value={useMemo(() => ({ go }), [go])}>
      {children}
      <div ref={root} aria-hidden="true" className="fixed inset-0 z-[90]" style={{ visibility: "hidden", contain: "strict" }}>
        <div className="absolute inset-0 bg-obsidian" /><div className="absolute inset-0 bg-obsidian" />
        <div className="absolute inset-0 grid place-items-center px-6 text-center text-warm"><span lang="en" className="display d3 transition-[clip-path,opacity] duration-300 ease-lid" style={{ clipPath: "inset(50% -5% 50% -5%)" }} /></div>
      </div>
    </Ctx.Provider>
  );
}
