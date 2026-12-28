"use client";
import { useTranslations } from "next-intl";
import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Close, Plus } from "@/components/ui/icons";
import { TLink } from "@/components/ui/TLink";

type Base = { label: ReactNode; error?: string; optional?: boolean; hint?: string; className?: string };

function Shell({ id, label, error, optional, hint, className = "", children }: Base & { id: string; children: ReactNode }) {
  const t = useTranslations();
  return (
    <div className={className}>
      <label htmlFor={id} className="flex items-baseline gap-2 text-[0.9375rem] font-medium">{label}{optional && <span className="font-normal text-(--dim)">{t("form.optional")}</span>}</label>
      {children}
      {hint && <p id={`${id}-h`} className="small mt-2 text-(--dim)">{hint}</p>}
      {/* The line is always there: a message that comes or goes must not move the button away under the pointer. */}
      <div className="min-h-7 pt-1">{error && <FieldError id={`${id}-e`} code={error} className="" />}</div>
    </div>
  );
}
export function FieldError({ id, code, className = "mt-2" }: { id?: string; code: string; className?: string }) {
  const t = useTranslations("errors");
  return <p id={id} className={`small ${className} flex items-center gap-2 font-medium`}><i className="dot text-[0.8rem]" aria-hidden="true" />{t.has(code as never) ? t(code as never) : t("required")}</p>;
}
const aria = (id: string, error?: string, hint?: string) => ({ id, "aria-invalid": error ? true : undefined, "aria-describedby": [error && `${id}-e`, hint && `${id}-h`].filter(Boolean).join(" ") || undefined } as const);

export function Field({ label, error, optional, hint, className, ...rest }: Base & ComponentProps<"input">) {
  const id = useId();
  return <Shell {...{ id, label, error, optional, hint, className }}><input {...rest} {...aria(id, error, hint)} required={!optional} className="field" /></Shell>;
}
export function Area({ label, error, optional, hint, className, rows = 4, ...rest }: Base & ComponentProps<"textarea">) {
  const id = useId();
  return <Shell {...{ id, label, error, optional, hint, className }}><textarea {...rest} rows={rows} data-lenis-prevent="" {...aria(id, error, hint)} required={!optional} className="field resize-y" /></Shell>;
}
export function Select({ label, error, optional, hint, className, children, ...rest }: Base & ComponentProps<"select">) {
  const id = useId();
  return <Shell {...{ id, label, error, optional, hint, className }}><select {...rest} {...aria(id, error, hint)} required={!optional} className="field">{children}</select></Shell>;
}

/** Large typographic answers. A real checkbox or radio sits underneath each word. */
export function Choice({ label, ...rest }: { label: string } & ComponentProps<"input">) {
  return (
    <label className="group relative flex cursor-pointer items-center gap-[0.35em] border-b border-(--line) py-[0.16em] text-(--dim) transition-colors duration-200 hover:text-(--fg) has-checked:text-(--fg) has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-(--focus)">
      <input {...rest} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      <i aria-hidden="true" className="size-[0.34em] shrink-0 origin-center border-[0.045em] border-current transition-[background-color,border-color,scale] duration-200 ease-lid group-active:scale-y-[.1] group-has-checked:border-orange group-has-checked:bg-orange" />
      <span>{label}</span>
    </label>
  );
}

export function Privacy({ error, href, ...rest }: { error?: string; href: string } & ComponentProps<"input">) {
  const t = useTranslations("form"), id = useId();
  return (
    <div>
      <div className="flex items-start gap-3">
        <input type="checkbox" {...rest} {...aria(id, error)} required className="mt-0.5 size-6 shrink-0 appearance-none border border-current bg-transparent checked:border-orange checked:bg-orange" />
        <label htmlFor={id} className="small">{t.rich("privacy", { link: (c) => <TLink href={href} target="_blank" className="underline underline-offset-2">{c}</TLink> })}</label>
      </div>
      {error && <FieldError id={`${id}-e`} code={error} />}
    </div>
  );
}

/** Hidden from people, irresistible to bots. */
export const Trap = ({ onValue }: { onValue: (v: string) => void }) => <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden"><label>Fax<input tabIndex={-1} autoComplete="off" name="fax_number" onChange={(e) => onValue(e.target.value)} /></label></div>;

const EXT = /\.(pdf|png|jpe?g|webp|docx|pptx|key|zip)$/i;
export function Files({ files, set, max, mb, error, setError }: { files: File[]; set: (f: File[]) => void; max: number; mb: number; error?: string; setError: (c: string) => void }) {
  const t = useTranslations("form"), input = useRef<HTMLInputElement>(null), id = useId(), [over, setOver] = useState(false);
  const add = (list: FileList | null) => {
    if (!list) return;
    const next = [...files, ...[...list].filter((f) => !files.some((x) => x.name === f.name && x.size === f.size))];
    if (next.some((f) => !EXT.test(f.name))) { setError("fileType"); return; }
    if (next.length > max || next.reduce((n, f) => n + f.size, 0) > mb * 1024 * 1024) { setError("tooLarge"); return; }
    setError(""); set(next); if (input.current) input.current.value = "";
  };
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline gap-2 text-[0.9375rem] font-medium">{t("files")}<span className="font-normal text-(--dim)">{t("optional")}</span></label>
      <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }} className={`mt-3 border border-dashed p-5 transition-colors ${over ? "border-orange" : "border-[color-mix(in_srgb,var(--fg)_45%,transparent)]"}`}>
        <input ref={input} id={id} type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.pptx,.key,.zip" aria-describedby={`${id}-h`} onChange={(e) => add(e.target.files)} className="peer sr-only" />
        <label htmlFor={id} className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-medium underline underline-offset-4 peer-focus-visible:outline-2"><Plus size={13} />{t("addFiles")}</label> <span className="text-(--dim) max-sm:hidden">{t("dropHere")}</span>
        <p id={`${id}-h`} className="small text-(--dim)">{t("filesHint", { n: max, mb })}</p>
        {files.length > 0 && <ul className="mt-4 border-t border-(--line)">{files.map((f) => <li key={f.name + f.size} className="flex items-center gap-3 border-b border-(--line) py-1"><span className="min-w-0 flex-1 truncate">{f.name}</span><span className="small tabular-nums text-(--dim)">{(f.size / 1048576).toFixed(1)} MB</span><button type="button" aria-label={t("remove", { name: f.name })} onClick={() => { set(files.filter((x) => x !== f)); setError(""); }} className="grid size-11 place-items-center"><Close size={12} /></button></li>)}</ul>}
      </div>
      {error && <FieldError code={error} />}
    </div>
  );
}
