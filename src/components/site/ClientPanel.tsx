"use client";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { Locale } from "@/content/types";
import { ArrowRight, Close } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { aperture } from "@/lib/lids";
import { prefersReduced } from "@/lib/motion";
import { MailLink } from "./MailLink";

type Props = { locale: Locale; t: Record<string, string>; title: string; closeLabel: string; email: string };
const wait = (ms: number) => new Promise<false>((r) => setTimeout(() => r(false), ms));
const SESSION = "/api/auth/session";
/** The portal is a document of its own, so this is a real page load and not a page change within the site. */
const enter = (to: string) => location.assign(to);

/** Answers every "Client Portal" button on the page. Clients who are signed in go straight to their panel, everybody else gets the sign-in. */
export function ClientPanel(props: Props) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let asking = false;
    const show = async (e: Event) => {
      e.preventDefault(); if (asking) return; asking = true;
      const inside: Promise<boolean> = fetch(SESSION).then((r) => r.json()).then((d) => d.client === true).catch(() => false);
      inside.then((yes) => { if (yes) enter("/client"); });
      // A slow connection must not hold the button up: after a blink the panel opens anyway.
      const gone = await Promise.race([inside, wait(300)]);
      asking = false; if (!gone) setOpen(true);
    };
    addEventListener("blink:panel", show);
    return () => removeEventListener("blink:panel", show);
  }, []);
  return open ? <SignIn {...props} onClosed={() => setOpen(false)} /> : null;
}

/** User name and password on a sheet that opens like an eye. A wrong answer makes it blink. */
function SignIn({ locale, t, title, closeLabel, email, onClosed }: Props & { onClosed: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null), sheet = useRef<HTMLDivElement>(null), name = useRef<HTMLInputElement>(null), word = useRef<HTMLInputElement>(null);
  const [shown, setShown] = useState(false), [seen, setSeen] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const leaving = useRef(false), outside = useRef(false), done = useRef(onClosed);

  const eye = useCallback(async (steps: number[], duration: number, stay = false) => {
    if (prefersReduced()) return;
    const move = sheet.current!.animate(steps.map((p) => ({ clipPath: aperture(p) })), { duration, easing: "cubic-bezier(.7,0,.2,1)", fill: "both" });
    // In a tab nobody looks at, animations stand still. The panel must close there as well.
    await Promise.race([move.finished.catch(() => {}), wait(duration + 300)]);
    if (!stay) move.cancel();
  }, []);

  useEffect(() => {
    const d = dlg.current!, html = document.documentElement, { overflow, scrollbarGutter } = html.style, finish = done.current;
    const lenis = (window as unknown as { __lenis?: { isStopped: boolean; stop(): void; start(): void } }).__lenis, moving = lenis && !lenis.isStopped;
    d.showModal(); name.current?.focus();
    // The page keeps its width where scroll bars take up room, so nothing jumps behind the panel.
    if (innerWidth > html.clientWidth) html.style.scrollbarGutter = "stable";
    html.style.overflow = "hidden"; if (moving) lenis.stop();
    const id = requestAnimationFrame(() => setShown(true)); eye([1, 0], 620);
    // Back from the portal with the browser's own button: the page returns as it was, but without the panel.
    const back = (e: PageTransitionEvent) => { if (e.persisted) finish(); };
    addEventListener("pageshow", back);
    return () => { cancelAnimationFrame(id); removeEventListener("pageshow", back); html.style.overflow = overflow; html.style.scrollbarGutter = scrollbarGutter; if (moving) lenis.start(); };
  }, [eye]);

  const close = async () => {
    if (leaving.current) return;
    leaving.current = true; setShown(false); await eye([0, 1], 340, true);
    // Without the movement the closed panel stays a moment, so a quick second tap can't reach the page beneath.
    if (prefersReduced()) await wait(420);
    dlg.current?.close();
  };
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (busy) return;
    const f = new FormData(e.currentTarget); setBusy(true); setSeen(false); setError("");
    let r: { ok?: boolean; to?: string; message?: string } = {};
    try { r = await (await fetch(SESSION, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: f.get("username"), password: f.get("password"), locale }) })).json(); } catch { /* said below */ }
    if (r.ok && r.to) { enter(r.to); return; }
    setBusy(false); setError(r.message ?? t.offline); eye([0, 0.8, 0], 300); word.current?.focus(); word.current?.select();
  };
  const field = { required: true, maxLength: 200, "aria-invalid": error ? true : undefined, "aria-describedby": error ? "cp-error" : undefined } as const;

  return (
    <dialog ref={dlg} aria-labelledby="cp-title" data-no-tone="" data-lenis-prevent="" onCancel={(e) => { e.preventDefault(); close(); }} onClose={onClosed} className="no-print fixed inset-0 size-full overflow-y-auto overscroll-contain">
      <div className={`grid min-h-full transition-opacity duration-300 sm:place-items-center sm:bg-obsidian/80 sm:p-6 ${shown ? "" : "opacity-0"}`}
        onPointerDown={(e) => { outside.current = e.target === e.currentTarget; }} onClick={(e) => { if (outside.current && e.target === e.currentTarget) close(); }}>
        <div ref={sheet} data-tone="dark" className="flex min-h-dvh w-full min-w-0 flex-col px-(--gut) pb-7 pt-4 sm:min-h-0 sm:w-[30rem] sm:border sm:border-(--line) sm:px-10 sm:pb-8 sm:pt-8">
          <div className="flex items-start justify-between gap-4">
            <Logo className="mt-2 h-14 w-auto sm:h-16" />
            <button type="button" onClick={close} aria-label={closeLabel} className="-mr-3 grid size-11 shrink-0 place-items-center hover:text-orange"><Close size={18} /></button>
          </div>
          <h2 id="cp-title" className="display mt-9 text-[clamp(2.25rem,9vw,2.75rem)]">{title}</h2>
          <p className="mt-3 text-balance text-(--dim)">{t.copy}</p>
          <form onSubmit={send} aria-labelledby="cp-title" className="mt-8">
            <label htmlFor="cp-user" className="block text-[0.9375rem] font-medium">{t.user}</label>
            <input ref={name} id="cp-user" name="username" type="text" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} {...field} className="field" />
            <label htmlFor="cp-word" className="mt-6 block text-[0.9375rem] font-medium">{t.password}</label>
            <div className="relative">
              <input ref={word} id="cp-word" name="password" type={seen ? "text" : "password"} autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} {...field} className="field pr-20" />
              <button type="button" onClick={() => setSeen(!seen)} aria-label={seen ? t.hideLong : t.showLong} className="absolute bottom-0 right-0 min-h-11 pl-3 text-[0.9375rem]"><span className="ln ln-in">{seen ? t.hide : t.show}</span></button>
            </div>
            {/* The line is always there, so the button never moves away under the pointer. */}
            <p id="cp-error" role="alert" className="flex min-h-16 items-start gap-2.5 pb-2 pt-3 text-[0.9375rem] font-medium leading-snug">{error && <><i className="dot mt-[0.42em] text-[0.9rem]" aria-hidden="true" /><span>{error.split("\n").map((l) => <span key={l} className="block">{l} </span>)}</span></>}</p>
            <button type="submit" aria-busy={busy} className="cta cta-solid w-full justify-between">{busy ? t.opening : t.submit}<ArrowRight size={18} /></button>
          </form>
          <p className="mt-3"><a href={`/client/forgot${locale === "tr" ? "?lang=tr" : ""}`} className="inline-flex min-h-11 items-center"><span className="ln ln-in">{t.forgot}</span></a></p>
          <p className="small mt-auto border-t border-(--line) pt-5 text-(--dim) sm:mt-5">{t.none} <MailLink email={email} subject={t.subject} eventId="panel" className="text-(--fg) underline underline-offset-4" /></p>
        </div>
      </div>
    </dialog>
  );
}
