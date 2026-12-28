import type { ReactNode } from "react";
import type { LabExperiment, Locale } from "@/content/types";
import type { Media } from "@/server/content";
import { Frame } from "@/components/ui/Frame";
import { Headline, Paras } from "@/components/ui/Type";
import { FilmFrame, type FilmText } from "@/components/work/WatchFilm";

type P = {
  x: LabExperiment; locale: Locale; media: (id: string) => Media; filmText: FilmText;
  t: { title: string; brief: string; script: string; sketches: string; looks: string; film: string; picture: string; seconds: string[] };
};

const Step = ({ name, children }: { name: string; children: ReactNode }) => <div className="rule mt-[clamp(3.5rem,7vw,7rem)] pt-5"><h3 className="display d5">{name}</h3>{children}</div>;
const Beside = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="rule mt-[clamp(3.5rem,7vw,7rem)] grid gap-x-6 gap-y-5 pt-5 lg:grid-cols-12"><h3 className="display d5 lg:col-span-4">{name}</h3><div className="lg:col-span-7 lg:col-start-6">{children}</div></div>
);

/** How one answer was prepared, in the order it happened: brief, script, sketches, wardrobe, film. Steps an experiment doesn’t have are left out. */
export function Making({ x, locale, media, filmText, t }: P) {
  if (!x.brief || !x.board.length) return null;
  const final = media(x.hero.asset), moves = Boolean(final.video && x.hero.video);
  return (
    <section data-tone="light" aria-labelledby="making" className="py-[clamp(4.5rem,9vw,9.5rem)]">
      <div className="wrap">
        <Headline text={t.title} locale={locale} id="making" className="d3" />
        <Beside name={t.brief}><div className="prose-b text-[clamp(1.25rem,1.85vw,1.95rem)] leading-[1.24] tracking-[-0.018em]" data-fade=""><Paras text={x.brief[locale]} /></div></Beside>
        {x.script.length > 0 && (
          <Beside name={t.script}>
            <ol className="grid gap-y-6">{x.script.map((s, k) => (
              <li key={s.time} className="grid grid-cols-[4.75rem_1fr] gap-x-4 sm:grid-cols-[7rem_1fr]"><span className="small pt-[0.2em] tabular-nums text-(--dim)">{t.seconds[k]}</span><p className="measure text-[1.0625rem]">{s.text[locale]}</p></li>))}</ol>
          </Beside>
        )}
        <Step name={t.sketches}>
          <ol className="mt-8 grid gap-x-5 gap-y-10 md:grid-cols-3">{x.board.map((f, k) => (
            <li key={f.asset}><div className="border border-obsidian p-1.5"><Frame media={media(f.asset)} ratio="16:9" sizes="(min-width:768px) 33vw, 100vw" /></div>
              <p className="mt-3 flex gap-3 text-[1.0625rem]"><span className="display d5 text-(--dim)">{k + 1}</span><span>{f.note[locale]}</span></p></li>))}</ol>
        </Step>
        {x.looks.length > 0 && (
          <Step name={t.looks}>
            <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-12">{x.looks.map((f, k) => (
              <li key={f.asset} className={k % 2 ? "mt-[7vw] lg:col-span-5 lg:col-start-8" : "lg:col-span-5"}><Frame media={media(f.asset)} ratio="4:5" sizes="(min-width:1024px) 40vw, 46vw" open delay={k * 0.1} /><p className="measure mt-3 text-[1.0625rem]">{f.note[locale]}</p></li>))}</ul>
          </Step>
        )}
        <Step name={moves ? t.film : t.picture}>
          <div className="mt-8">{x.film ? <FilmFrame film={media(x.film)} name={x.name[locale]} t={filmText} locale={locale} /> : <Frame media={final} ratio="16:9" sizes="(min-width:1024px) 94vw, 92vw" video={moves ? "view" : false} open quality={82} />}</div>
        </Step>
      </div>
    </section>
  );
}
