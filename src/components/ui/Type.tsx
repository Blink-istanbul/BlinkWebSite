import type { CSSProperties, ElementType, ReactNode } from "react";
import type { Locale } from "@/content/types";

/** English names inside Turkish headlines keep English capitals (BLINKERS, not BLİNKERS). */
const EN = /(Blinkers|Blink|AI Lab|White-label|white-label|Storyboard|Showreel|showreel|brief|Brief)/g;
export function enify(text: string, locale: Locale): ReactNode {
  if (locale === "en") return text;
  const parts = text.split(EN);
  return parts.length === 1 ? text : parts.map((p, i) => (i % 2 ? <span key={i} lang="en">{p}</span> : p));
}

type Props = { text: string; locale: Locale; as?: ElementType; className?: string; accent?: boolean; reveal?: boolean; delay?: number; id?: string; lang?: string; style?: CSSProperties };

/** Display headline. "\n" = a line, each line opens like an eyelid. The last full stop is the logo's square dot. */
export function Headline({ text, locale, as: Tag = "h2", className = "d2", accent = true, reveal = true, delay = 0, id, lang, style }: Props) {
  const lines = text.split("\n");
  return (
    <Tag id={id} lang={lang} className={`display ${className}`} data-lines={reveal ? "" : undefined} style={{ ...style, ...(delay ? { "--d": `${delay}s` } : {}) } as CSSProperties}>
      {lines.map((l, i) => {
        const last = i === lines.length - 1, stop = accent && last && l.endsWith(".");
        return (
          <span key={i} className="l" style={{ "--i": i } as CSSProperties}>
            {enify(stop ? l.slice(0, -1) : l, locale)}{stop && <span className="text-orange [[data-tone=orange]_&]:text-obsidian">.</span>}{!last && " "}
          </span>
        );
      })}
    </Tag>
  );
}

export const Paras = ({ text, className }: { text: string; className?: string }) => <>{text.split("\n\n").map((p, i) => <p key={i} className={className}>{p}</p>)}</>;
