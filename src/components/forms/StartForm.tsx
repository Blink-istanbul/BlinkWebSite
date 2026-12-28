"use client";
/* eslint-disable react-hooks/refs, react-hooks/set-state-in-effect -- refs are only read in event handlers; saved answers exist only in the browser */
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import type { Locale } from "@/content/types";
import { Arrow, ArrowLeft, ArrowRight } from "@/components/ui/icons";
import { TLink } from "@/components/ui/TLink";
import { track } from "@/lib/analytics";
import { NEEDS, projectSchema, TIMELINES, type ProjectForm } from "@/lib/lead-schema";
import { prefersReduced } from "@/lib/motion";
import { Area, Choice, Field, FieldError, Files, Privacy, Trap } from "./fields";
import { useLead } from "./useLead";

type F = FieldPath<ProjectForm>;
const STEPS: F[][] = [["needs"], ["company", "website", "industry", "market", "description", "objectives"], ["budget"], ["timeline"], ["fullName", "email", "phone", "links", "notes", "privacy"]];
const KEY = "blink-brief", big = "display text-[clamp(1.55rem,min(3.1vw,4.7svh),3.1rem)]";

export function StartForm({ locale, budgets, email, privacyHref, meetingHref, limits }: { locale: Locale; budgets: { value: string; label: string }[]; email: string; privacyHref: string; meetingHref: string; limits: { files: number; mb: number } }) {
  const t = useTranslations(), lead = useLead(locale);
  const [step, setStep] = useState(0), [shut, setShut] = useState(false), [files, setFiles] = useState<File[]>([]), [fileError, setFileError] = useState(""), [restored, setRestored] = useState(false), [trap, setTrap] = useState("");
  const head = useRef<HTMLHeadingElement>(null), begun = useRef(false), moved = useRef(false);
  const f = useForm<ProjectForm>({ resolver: zodResolver(projectSchema), mode: "onTouched", defaultValues: { kind: "project", needs: [], company: "", website: "", industry: "", market: "", description: "", objectives: "", budget: "", links: "", notes: "", fullName: "", email: "", phone: "" } });
  const { register, formState: { errors }, trigger, reset, getValues, setError, subscribe, handleSubmit } = f;

  // ── keep answers in this tab: refresh, back button and language switch don't lose them
  useEffect(() => {
    let from = 0;
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
      // Budget ranges differ per language, so that single answer doesn't travel between them.
      if (saved?.v) { if (!budgets.some((b) => b.value === saved.v.budget)) saved.v.budget = ""; reset({ ...getValues(), ...saved.v, privacy: undefined }); from = Math.min(4, saved.step ?? 0); if (!saved.v.budget) from = Math.min(from, 2); setRestored(true); setStep(from); begun.current = true; }
    } catch { /* storage blocked */ }
    const need = new URLSearchParams(location.search).get("need");
    if (need && (NEEDS as readonly string[]).includes(need) && !getValues("needs").length) reset({ ...getValues(), needs: [need as ProjectForm["needs"][number]] });
  }, [budgets, getValues, reset]);
  useEffect(() => subscribe({ formState: { values: true }, callback: ({ values }) => {
    lead.arm();
    if (!begun.current) { begun.current = true; track("brief_started"); }
    try { const { privacy: _, ...v } = values; void _; sessionStorage.setItem(KEY, JSON.stringify({ v, step })); } catch { /* storage blocked */ }
  } }), [subscribe, step, lead]);
  useEffect(() => { lead.arm(); }, [lead]);

  const show = (n: number) => {
    const swap = () => { setStep(n); setShut(false); moved.current = true; };
    if (prefersReduced()) { swap(); return; }
    setShut(true); setTimeout(swap, 280);
  };
  useEffect(() => { if (!moved.current) return; head.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }, [step]);

  const next = async () => { if (await trigger(STEPS[step], { shouldFocus: true })) { track("brief_step_completed", { step: step + 1 }); try { const s = JSON.parse(sessionStorage.getItem(KEY) ?? "{}"); sessionStorage.setItem(KEY, JSON.stringify({ v: s.v ?? getValues(), step: step + 1 })); } catch { /* storage blocked */ } show(step + 1); } };
  const submit = handleSubmit(async (data) => {
    const error = await lead.send(data, files, trap);
    if (!error) { try { sessionStorage.removeItem(KEY); } catch { /* storage blocked */ } track("brief_submitted"); window.scrollTo({ top: 0 }); return; }
    if (error.fields) {
      if (error.fields.files) setFileError(error.fields.files);
      const names = Object.keys(error.fields) as F[]; names.forEach((n) => { if (STEPS.flat().includes(n)) setError(n, { message: error.fields![n] }); });
      const at = STEPS.findIndex((s) => names.some((n) => s.includes(n))); if (at >= 0 && at !== step) show(at);
    }
  }, (bad) => { const at = STEPS.findIndex((s) => s.some((n) => n in bad)); if (at >= 0 && at !== step) show(at); });

  if (lead.ref) return (
    <div role="status" className="flex min-h-[70svh] flex-col justify-center">
      <h1 ref={(n) => n?.focus()} tabIndex={-1} className="display d1 outline-none" data-lines="">{t("start.doneTitle").split("\n").map((l, i) => <span key={l} className="l" style={{ "--i": i } as React.CSSProperties}>{l}</span>)}</h1>
      <p className="lead mt-10 max-w-2xl">{t.rich("start.doneCopy", { code: lead.ref, ref: (c) => <strong className="font-semibold tabular-nums">{c}</strong> })}</p>
      <p className="mt-10 flex flex-wrap items-center gap-5"><span>{t("start.doneMeeting")}</span><TLink href={meetingHref} className="cta">{t("cta.meeting")}<Arrow size={13} /></TLink></p>
    </div>
  );

  const err = (n: F) => errors[n as keyof typeof errors]?.message as string | undefined;
  const title = [t("start.s1"), t("start.s2"), t("start.s3"), t("start.s4"), t("start.s5")][step], hint = [t("start.s1hint"), "", `${t("start.s3hint")} ${t("start.budgetNote")}`, "", ""][step];
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); if (step < 4) next(); else submit(e); }}>
      <Trap onValue={setTrap} />
      <div className="mb-[clamp(1.5rem,4svh,3rem)] flex items-center gap-5">
        <p className="small shrink-0 tabular-nums">{t("start.step", { n: step + 1, total: 5 })}</p>
        <div role="progressbar" aria-label={t("start.stepsLabel")} aria-valuemin={1} aria-valuemax={5} aria-valuenow={step + 1} className="flex flex-1 items-center gap-1.5">{STEPS.map((_, i) => <i key={i} className={`h-1.5 flex-1 origin-center transition-[scale,background-color] duration-500 ease-lid ${i <= step ? "bg-orange" : "scale-y-[.17] bg-current opacity-50"}`} />)}</div>
        {restored && <button type="button" className="small ln shrink-0" onClick={() => { try { sessionStorage.removeItem(KEY); } catch { /* storage blocked */ } reset(); setFiles([]); setRestored(false); show(0); }}>{t("start.clear")}</button>}
      </div>
      {restored && step > 0 && <p className="small mb-4 text-(--dim)" role="status">{t("start.restored")}</p>}

      <div className="transition-[clip-path] duration-[280ms] ease-lid" style={{ clipPath: shut ? "inset(50% -2%)" : "inset(-3% -3% -30% -3%)" }}>
        <div className="grid gap-x-6 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-5"><h1 ref={head} tabIndex={-1} id="q" className="display d3 text-balance outline-none">{title}</h1>{hint && <p className="mt-5 max-w-sm text-(--dim)">{hint}</p>}</div>
          <div className="lg:col-span-6 lg:col-start-7">
            {step === 0 && <fieldset aria-labelledby="q" aria-describedby={err("needs") ? "needs-e" : undefined}><div className={big}>{NEEDS.map((n) => <Choice key={n} type="checkbox" value={n} label={t(`needs.${n}`)} {...register("needs")} />)}</div>{err("needs") && <FieldError id="needs-e" code={err("needs")!} />}</fieldset>}
            {step === 1 && <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
              <Field label={t("form.company")} autoComplete="organization" error={err("company")} {...register("company")} />
              <Field label={t("form.website")} optional autoComplete="url" inputMode="url" error={err("website")} {...register("website")} />
              <Field label={t("form.industry")} optional error={err("industry")} {...register("industry")} />
              <Field label={t("form.market")} optional error={err("market")} {...register("market")} />
              <Area className="sm:col-span-2" label={t("form.description")} rows={5} error={err("description")} {...register("description")} />
              <Area className="sm:col-span-2" label={t("form.objectives")} optional rows={2} error={err("objectives")} {...register("objectives")} />
            </div>}
            {step === 2 && <fieldset aria-labelledby="q"><div className={big}>{budgets.map((b) => <Choice key={b.value} type="radio" value={b.value} label={b.label} {...register("budget")} />)}</div>{err("budget") && <FieldError code={err("budget")!} />}</fieldset>}
            {step === 3 && <fieldset aria-labelledby="q"><div className={big}>{TIMELINES.map((n) => <Choice key={n} type="radio" value={n} label={t(`timeline.${n}`)} {...register("timeline")} />)}</div>{err("timeline") && <FieldError code={err("timeline")!} />}</fieldset>}
            {step === 4 && <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
              <Field label={t("form.fullName")} autoComplete="name" error={err("fullName")} {...register("fullName")} />
              <Field label={t("form.email")} type="email" autoComplete="email" inputMode="email" error={err("email")} {...register("email")} />
              <Field label={t("form.phone")} optional type="tel" autoComplete="tel" error={err("phone")} {...register("phone")} />
              <Field label={t("form.links")} optional error={err("links")} {...register("links")} />
              <div className="sm:col-span-2"><Files files={files} set={setFiles} max={limits.files} mb={limits.mb} error={fileError} setError={setFileError} /></div>
              <Area className="sm:col-span-2" label={t("form.notes")} optional rows={2} error={err("notes")} {...register("notes")} />
              <div className="sm:col-span-2"><Privacy href={privacyHref} error={err("privacy")} {...register("privacy")} /></div>
            </div>}
          </div>
        </div>
      </div>

      <div role="alert">{lead.error && <p className="mt-8 border-l-4 border-orange pl-4 font-medium">{t.has(`errors.${lead.error.code}` as never) ? t(`errors.${lead.error.code}` as never, { email } as never) : t("errors.generic")}</p>}</div>
      <div className="mt-[clamp(2rem,5svh,3.5rem)] flex items-center justify-between gap-4 border-t border-(--line) pt-6">
        {step > 0 ? <button type="button" onClick={() => show(step - 1)} className="cta"><ArrowLeft size={13} />{t("cta.back")}</button> : <span />}
        <button type="submit" disabled={lead.sending} className="cta cta-solid">{step < 4 ? <>{t("cta.next")}<ArrowRight size={13} /></> : lead.sending ? t("start.sending") : <>{t("start.submit")}<Arrow size={13} /></>}</button>
      </div>
    </form>
  );
}
