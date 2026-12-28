import type { CSSProperties } from "react";
import type { Block, Locale } from "@/content/types";
import type { Media } from "@/server/content";
import { Frame, RATIO } from "@/components/ui/Frame";
import { enify, Headline, Paras } from "@/components/ui/Type";
import { FilmFrame, type FilmText } from "./WatchFilm";

type P = { blocks: Block[]; locale: Locale; media: (id: string) => Media; t: { storyboard: string; applications: string; results: string }; film: { name: string; t: FilmText } };

/** Case studies are written as a list of blocks. Order, number and rhythm are up to the editor. */
export function Blocks({ blocks, locale, media, t, film }: P) {
  let chapter = 0;
  return <>{blocks.map((b, i) => {
    switch (b.type) {
      case "chapter": {
        const right = chapter++ % 2 === 1;
        return (
          <section key={i} className="wrap grid gap-x-6 gap-y-6 py-[clamp(4rem,9vw,9.5rem)] lg:grid-cols-12">
            <p className={`small flex items-center gap-2.5 font-medium lg:col-span-12 ${right ? "lg:pl-[34%]" : ""}`}><i className="dot" aria-hidden="true" />{b.label[locale]}</p>
            <Headline text={b.heading[locale]} locale={locale} className={`d3 lg:col-span-8 ${right ? "lg:col-start-5" : ""}`} accent={false} />
            <div className={`prose-b lead measure lg:col-span-5 lg:mt-6 ${right ? "lg:col-start-5" : "lg:col-start-7"}`} data-fade=""><Paras text={b.body[locale]} /></div>
          </section>
        );
      }
      case "text": return <div key={i} className="wrap grid py-[clamp(3rem,6vw,6rem)] lg:grid-cols-12"><div className={`prose-b lg:col-start-4 ${b.size === "lg" ? "text-[clamp(1.25rem,1.85vw,1.95rem)] leading-[1.24] tracking-[-0.018em] lg:col-span-8" : "lead lg:col-span-6"}`} data-fade=""><Paras text={b.body[locale]} /></div></div>;
      case "quote": return <blockquote key={i} className="wrap py-[clamp(5rem,12vw,13rem)]"><Headline as="p" text={b.text[locale]} locale={locale} className="d2 max-w-[16ch] text-balance" /></blockquote>;
      case "full": return (
        <figure key={i} className="py-[clamp(1rem,2vw,2rem)]">
          <Frame media={media(b.asset)} ratio={b.ratio ?? "21:9"} sizes="100vw" video={b.video ? "view" : false} open quality={82} />
          {b.caption && <figcaption className="wrap small dim mt-3">{b.caption[locale]}</figcaption>}
        </figure>);
      case "film": return (
        <figure key={i} className="wrap py-[clamp(1rem,3vw,3rem)]">
          <FilmFrame film={media(b.asset)} name={b.title ? `${film.name}, ${b.title[locale]}` : film.name} t={film.t} locale={locale} />
          {b.title && <figcaption className="display d5 mt-4">{b.title[locale]}</figcaption>}
        </figure>);
      case "pair": return (
        <figure key={i} className="wrap grid grid-cols-12 items-start gap-5 py-[clamp(1rem,3vw,3rem)]">
          <div className={`col-span-12 sm:col-span-7 ${b.flip ? "sm:order-2" : ""}`}><Frame media={media(b.left)} ratio="4:5" sizes="(min-width:640px) 58vw, 100vw" open /></div>
          <div className="col-span-9 max-sm:col-start-4 sm:col-span-5 sm:mt-[16vw]"><Frame media={media(b.right)} ratio="1:1" sizes="(min-width:640px) 41vw, 75vw" open delay={0.12} /></div>
          {b.caption && <figcaption className="small dim col-span-12">{b.caption[locale]}</figcaption>}
        </figure>);
      case "sequence": return (
        <figure key={i} className="py-[clamp(1rem,3vw,3rem)]">
          <div className="no-bar flex snap-x gap-3 overflow-x-auto px-(--gut) sm:grid sm:auto-cols-fr sm:grid-flow-col sm:gap-5" tabIndex={0} role="group" aria-label={b.caption?.[locale] ?? t.storyboard}>{b.assets.map((a, k) => <Frame key={a + k} media={media(a)} ratio="4:5" sizes="(min-width:640px) 33vw, 78vw" open delay={k * 0.1} className="w-[78vw] shrink-0 snap-center sm:w-auto" />)}</div>
          {b.caption && <figcaption className="wrap small dim mt-3">{b.caption[locale]}</figcaption>}
        </figure>);
      case "portrait": return (
        <figure key={i} className="wrap grid grid-cols-12 gap-5 py-[clamp(1rem,3vw,3rem)]">
          {b.assets.map((a, k) => <div key={a + k} className={k % 2 ? "col-span-6 sm:col-span-4 sm:mt-[9vw]" : "col-span-6 sm:col-span-4 sm:col-start-3"}><Frame media={media(a)} ratio="4:5" sizes="(min-width:640px) 33vw, 50vw" open delay={k * 0.1} /></div>)}
          {b.caption && <figcaption className="small dim col-span-12 sm:col-start-3">{b.caption[locale]}</figcaption>}
        </figure>);
      case "storyboard": return (
        <section key={i} data-tone="light" className="my-[clamp(3rem,6vw,6rem)] py-[clamp(4rem,8vw,8rem)]">
          <div className="wrap"><h2 className="display d4">{enify(t.storyboard, locale)}</h2>
            <ol className="mt-10 grid gap-x-5 gap-y-10 md:grid-cols-3">{b.frames.map((f, k) => (
              <li key={k} className={k === 1 ? "md:mt-16" : ""}><div className="border border-obsidian p-1.5"><Frame media={media(f.asset)} ratio="16:9" sizes="(min-width:768px) 33vw, 100vw" /></div><p className="mt-3 flex gap-3 text-[1.0625rem]"><span className="display d5 text-(--dim)">{k + 1}</span><span>{f.note[locale]}</span></p></li>))}</ol></div>
        </section>);
      case "applications": return (
        <section key={i} className="wrap py-[clamp(4rem,8vw,8rem)]">
          <h2 className="display d4">{t.applications}</h2>
          <div className="mt-10 flex flex-wrap items-end gap-x-5 gap-y-12">{b.items.map((a, k) => {
            const [w, h] = RATIO[a.ratio].split(" / ").map(Number);
            // Every placement gets the same visual weight: width grows with the format.
            return (
              <figure key={k} className="min-w-[9rem] max-w-full" style={{ flex: `${w / h} 1 ${Math.round((w / h) * 13)}rem` }}>
                <div className="relative"><Frame media={{ ...media(a.asset), video: null }} ratio={a.ratio} sizes={`(min-width:640px) ${Math.min(100, Math.round((w / h) * 38))}vw, 100vw`} open delay={k * 0.08} />
                  {a.line && <div className="absolute inset-0 flex items-end bg-linear-to-t from-obsidian/70 to-transparent to-50% p-[5%] text-warm"><p className="display" style={{ fontSize: `clamp(1rem, ${Math.min(3.1, 1.35 * Math.sqrt(w / h) + 0.7)}vw, 2.9rem)` } as CSSProperties}>{a.line[locale]}</p></div>}</div>
                <figcaption className="small dim mt-3">{a.label[locale]}</figcaption>
              </figure>);
          })}</div>
        </section>);
      case "results": return b.items.length ? (
        <section key={i} className="wrap py-[clamp(4rem,8vw,8rem)]"><h2 className="display d4">{t.results}</h2>
          <dl className="mt-10 grid gap-10 sm:grid-cols-3">{b.items.map((r, k) => <div key={k} className="rule pt-4"><dd className="display d2">{r.value}</dd><dt className="mt-3">{r.label[locale]}<span className="small dim block">{r.source[locale]}</span></dt></div>)}</dl></section>) : null;
    }
  })}</>;
}
