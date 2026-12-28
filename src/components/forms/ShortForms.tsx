"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import type { Locale } from "@/content/types";
import { Arrow } from "@/components/ui/icons";
import { track, type EventName } from "@/lib/analytics";
import { AGENCY_MODELS, agencySchema, contactSchema, meetingSchema, type AgencyForm as Agency, type ContactForm as Contact, type LeadInput, type MeetingForm as Meeting } from "@/lib/lead-schema";
import { Area, Field, Privacy, Select, Trap } from "./fields";
import { useLead } from "./useLead";

type Common = { locale: Locale; email: string; privacyHref: string };

function Sent({ code, again }: { code: string; again: () => void }) {
  const t = useTranslations("form");
  return <div role="status" className="py-6"><p className="display d3">{t("sentTitle")}</p><p className="lead mt-6 max-w-xl">{t.rich("sentCopy", { code, ref: (c) => <strong className="font-semibold tabular-nums">{c}</strong> })}</p><button type="button" className="ln mt-6 min-h-11 font-medium" onClick={again}>{t("again")}</button></div>;
}
function Foot({ lead, label, email }: { lead: ReturnType<typeof useLead>; label: string; email: string }) {
  const t = useTranslations();
  return <>
    <div role="alert">{lead.error && <p className="border-l-4 border-orange pl-4 font-medium [[data-tone=orange]_&]:border-obsidian">{t.has(`errors.${lead.error.code}` as never) ? t(`errors.${lead.error.code}` as never, { email } as never) : t("errors.generic")}</p>}</div>
    <button type="submit" disabled={lead.sending} className="cta cta-solid justify-self-start">{lead.sending ? t("form.sending") : <>{label}<Arrow size={13} /></>}</button>
  </>;
}
/** Shared behaviour of the three short forms; what differs is the schema and the fields. */
function useShort<T extends LeadInput>(locale: Locale, event: EventName | null, setError: (n: never, e: { message: string }) => void, reset: () => void) {
  const lead = useLead(locale), [trap, setTrap] = useState("");
  useEffect(() => { lead.arm(); }, [lead]);
  const send = async (d: T) => { const e = await lead.send(d, [], trap); if (!e) { if (event) track(event); return; } Object.entries(e.fields ?? {}).forEach(([k, m]) => setError(k as never, { message: m })); };
  return { lead, send, trap: <Trap onValue={setTrap} />, again: () => { reset(); lead.reset(); } };
}
const Grid = ({ children, onSubmit }: { children: ReactNode; onSubmit: React.FormEventHandler }) => <form noValidate onSubmit={onSubmit} className="grid gap-3">{children}</form>;

export function AgencyForm({ locale, email, privacyHref }: Common) {
  const t = useTranslations(), f = useForm<Agency>({ resolver: zodResolver(agencySchema), mode: "onTouched", defaultValues: { kind: "agency", company: "", website: "", market: "", description: "", fullName: "", email: "", phone: "", nda: false } }), { register: r, formState: { errors: e } } = f;
  const s = useShort<Agency>(locale, "agency_partnership_requested", f.setError as never, f.reset);
  if (s.lead.ref) return <Sent code={s.lead.ref} again={s.again} />;
  return (
    <Grid onSubmit={f.handleSubmit(s.send)}>{s.trap}
      <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        <Field label={t("form.agency")} autoComplete="organization" error={e.company?.message} {...r("company")} />
        <Field label={t("form.website")} optional autoComplete="url" inputMode="url" error={e.website?.message} {...r("website")} />
        <Field label={t("form.fullName")} autoComplete="name" error={e.fullName?.message} {...r("fullName")} />
        <Field label={t("form.email")} type="email" autoComplete="email" error={e.email?.message} {...r("email")} />
        <Select label={t("form.model")} defaultValue="" error={e.model?.message} className="sm:col-span-2" {...r("model")}><option value="" disabled />{AGENCY_MODELS.map((m) => <option key={m} value={m}>{t(`models.${m}`)}</option>)}</Select>
        <Area className="sm:col-span-2" label={t("form.missing")} rows={3} error={e.description?.message} {...r("description")} />
      </div>
      <label className="flex min-h-11 items-center gap-3"><input type="checkbox" {...r("nda")} className="size-6 shrink-0 appearance-none border border-current checked:border-orange checked:bg-orange" /><span>{t("form.nda")}</span></label>
      <Privacy href={privacyHref} error={e.privacy?.message} {...r("privacy")} />
      <Foot lead={s.lead} label={t("cta.partner")} email={email} />
    </Grid>
  );
}

export function ContactForm({ locale, email, privacyHref }: Common) {
  const t = useTranslations(), f = useForm<Contact>({ resolver: zodResolver(contactSchema), mode: "onTouched", defaultValues: { kind: "contact", company: "", description: "", fullName: "", email: "", phone: "" } }), { register: r, formState: { errors: e } } = f;
  const s = useShort<Contact>(locale, null, f.setError as never, f.reset);
  if (s.lead.ref) return <Sent code={s.lead.ref} again={s.again} />;
  return (
    <Grid onSubmit={f.handleSubmit(s.send)}>{s.trap}
      <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        <Field label={t("form.fullName")} autoComplete="name" error={e.fullName?.message} {...r("fullName")} />
        <Field label={t("form.email")} type="email" autoComplete="email" error={e.email?.message} {...r("email")} />
        <Field className="sm:col-span-2" label={t("form.company")} optional autoComplete="organization" error={e.company?.message} {...r("company")} />
        <Area className="sm:col-span-2" label={t("form.message")} rows={4} error={e.description?.message} {...r("description")} />
      </div>
      <Privacy href={privacyHref} error={e.privacy?.message} {...r("privacy")} />
      <Foot lead={s.lead} label={t("form.send")} email={email} />
    </Grid>
  );
}

function MeetingForm({ locale, email, privacyHref }: Common) {
  const t = useTranslations(), f = useForm<Meeting>({ resolver: zodResolver(meetingSchema), mode: "onTouched", defaultValues: { kind: "meeting", company: "", preferred: "", timezone: "", description: "", fullName: "", email: "", phone: "" } }), { register: r, formState: { errors: e }, setValue } = f;
  const s = useShort<Meeting>(locale, "meeting_booked", f.setError as never, f.reset);
  useEffect(() => { setValue("timezone", Intl.DateTimeFormat().resolvedOptions().timeZone); }, [setValue, s.lead.ref]);
  if (s.lead.ref) return <Sent code={s.lead.ref} again={s.again} />;
  return (
    <Grid onSubmit={f.handleSubmit(s.send)}>{s.trap}
      <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        <Field label={t("form.fullName")} autoComplete="name" error={e.fullName?.message} {...r("fullName")} />
        <Field label={t("form.email")} type="email" autoComplete="email" error={e.email?.message} {...r("email")} />
        <Field label={t("form.preferred")} error={e.preferred?.message} {...r("preferred")} />
        <Field label={t("form.timezone")} optional error={e.timezone?.message} {...r("timezone")} />
      </div>
      <Privacy href={privacyHref} error={e.privacy?.message} {...r("privacy")} />
      <Foot lead={s.lead} label={t("form.sendMeeting")} email={email} />
    </Grid>
  );
}

/** Calendly when an address is configured (loaded only on click), otherwise a request that lands in the admin panel. */
export function MeetingBox({ calendly, ...c }: Common & { calendly: string }) {
  const t = useTranslations("contact"), [open, setOpen] = useState(false), ok = /^https:\/\/calendly\.com\/[\w-]+/.test(calendly);
  useEffect(() => {
    if (!open) return;
    const on = (e: MessageEvent) => { if (e.origin === "https://calendly.com" && e.data?.event === "calendly.event_scheduled") track("meeting_booked"); };
    addEventListener("message", on); return () => removeEventListener("message", on);
  }, [open]);
  if (!ok) return <><p className="mb-8 max-w-xl text-(--dim)">{t("meetRequest")}</p><MeetingForm {...c} /></>;
  if (!open) return <div><button type="button" className="cta cta-solid" onClick={() => setOpen(true)}>{t("calOpen")}<Arrow size={13} /></button><p className="small mt-4 text-(--dim)">{t("calNote")}</p></div>;
  const u = new URL(calendly); u.searchParams.set("embed_domain", location.host); u.searchParams.set("embed_type", "Inline");
  return <iframe src={u.toString()} title="Calendly" className="h-[44rem] w-full border-0 bg-warm" />;
}
