import type { ReactNode } from "react";
import type { Locale } from "@/content/types";
import { path, type Route } from "@/lib/routes";
import { TLink } from "./TLink";

/** Maps link tokens such as (service:ai-filmmaking) to the right URL in the reader's language. */
export type Resolver = (kind: string, id: string) => string | null;
export const resolver = (locale: Locale, slugs: Partial<Record<string, Record<string, string>>>): Resolver => (kind, id) => {
  const routes: Record<string, Route> = { service: "/capabilities/[slug]", landing: "/expertise/[slug]", work: "/work/[slug]", lab: "/ai-lab/[slug]", article: "/insights/[slug]" };
  if (kind === "page") return path(locale, `/${id}` as Route);
  return routes[kind] ? path(locale, routes[kind], slugs[kind]?.[id] ?? id) : null;
};

function inline(text: string, to: Resolver): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((s, i) => {
    if (s.startsWith("**")) return <strong key={i} className="font-semibold">{s.slice(2, -2)}</strong>;
    const m = s.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return s;
    const [, label, href] = m, tok = href.match(/^([a-z]+):([a-z0-9-]+)$/), url = tok ? to(tok[1], tok[2]) : href;
    if (!url) return label;
    // Editors can only link to pages, web addresses and e-mail.
    if (/^https:\/\//.test(url)) return <a key={i} href={url} target="_blank" rel="noreferrer">{label}</a>;
    if (/^mailto:/.test(url)) return <a key={i} href={url}>{label}</a>;
    return url.startsWith("/") ? <TLink key={i} href={url}>{label}</TLink> : label;
  });
}
export const slugify = (s: string) => s.toLocaleLowerCase("tr").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ç/g, "c").normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const headings = (md: string) => [...md.matchAll(/^## (.+)$/gm)].map((m) => ({ id: slugify(m[1]), text: m[1] }));

/** A deliberately small Markdown: ##, ###, paragraphs, lists, bold, links. No raw HTML, so nothing to sanitize. */
export function Markdown({ text, to, base = 2 }: { text: string; to: Resolver; base?: 2 | 3 }) {
  const H2 = `h${base}` as "h2", H3 = `h${base + 1}` as "h3";
  return <>{text.trim().split(/\n{2,}/).map((b, i) => {
    if (b.startsWith("### ")) return <H3 key={i}>{inline(b.slice(4), to)}</H3>;
    if (b.startsWith("## ")) return <H2 key={i} id={slugify(b.slice(3))} className="scroll-mt-28">{inline(b.slice(3), to)}</H2>;
    const lines = b.split("\n");
    if (lines.every((l) => /^[-*] /.test(l))) return <ul key={i}>{lines.map((l, k) => <li key={k}>{inline(l.slice(2), to)}</li>)}</ul>;
    if (lines.every((l) => /^\d+\. /.test(l))) return <ul key={i}>{lines.map((l, k) => <li key={k}>{inline(l.replace(/^\d+\. /, ""), to)}</li>)}</ul>;
    return <p key={i}>{lines.flatMap((l, k) => (k ? [<br key={`b${k}`} />, ...inline(l, to)] : inline(l, to)))}</p>;
  })}</>;
}
