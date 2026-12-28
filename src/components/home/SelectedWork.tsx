import type { Locale, Project } from "@/content/types";
import type { Media } from "@/server/content";
import { WorkCard } from "@/components/work/WorkCard";

/** Eleven rooms of different sizes. The rhythm lives here, not in the projects, so any project can take any slot. */
const SLOTS: { ratio: string; crop: string; cls: string; sizes: string; cap?: string }[] = [
  { ratio: "21:9", crop: "hero", cls: "col-span-12 -mx-(--gut)", sizes: "100vw", cap: "px-(--gut)" },
  { ratio: "4:5", crop: "tall", cls: "col-span-12 sm:col-span-6 lg:col-span-5", sizes: "(min-width:1024px) 40vw, (min-width:640px) 50vw, 100vw" },
  { ratio: "16:9", crop: "hero", cls: "col-span-12 sm:col-span-6 lg:col-span-6 lg:col-start-7 lg:mt-[24vw]", sizes: "(min-width:1024px) 48vw, (min-width:640px) 50vw, 100vw" },
  { ratio: "1:1", crop: "square", cls: "col-span-8 sm:col-span-5 lg:col-span-4 lg:col-start-2", sizes: "(min-width:1024px) 32vw, (min-width:640px) 42vw, 66vw" },
  { ratio: "16:9", crop: "hero", cls: "col-span-12 sm:col-span-7 lg:col-span-7 lg:col-start-6 lg:mt-[13vw] lg:-mr-(--gut)", sizes: "(min-width:1024px) 60vw, (min-width:640px) 58vw, 100vw", cap: "lg:pr-(--gut)" },
  { ratio: "21:9", crop: "hero", cls: "col-span-12 -mx-(--gut) lg:mr-[8.5vw]", sizes: "92vw", cap: "px-(--gut)" },
  { ratio: "9:16", crop: "tall", cls: "col-span-7 sm:col-span-5 lg:col-span-3 lg:col-start-3", sizes: "(min-width:1024px) 25vw, (min-width:640px) 42vw, 58vw" },
  { ratio: "1:1", crop: "square", cls: "col-span-12 sm:col-span-7 lg:col-span-5 lg:col-start-7 lg:mt-[16vw]", sizes: "(min-width:1024px) 42vw, (min-width:640px) 58vw, 100vw" },
  { ratio: "16:9", crop: "hero", cls: "col-span-12 sm:col-span-7 lg:-ml-(--gut)", sizes: "(min-width:1024px) 60vw, (min-width:640px) 58vw, 100vw", cap: "lg:pl-(--gut)" },
  { ratio: "4:5", crop: "tall", cls: "col-span-9 col-start-4 sm:col-span-5 sm:col-start-8 lg:col-span-4 lg:col-start-9 lg:mt-[15vw]", sizes: "(min-width:1024px) 32vw, (min-width:640px) 42vw, 75vw" },
  { ratio: "21:9", crop: "hero", cls: "col-span-12 -mx-(--gut) lg:ml-[8.5vw]", sizes: "92vw", cap: "px-(--gut)" },
];
const CROPS: Record<string, string[]> = { square: ["square", "top", "detail", "wide", "hero"], tall: ["tall", "detail", "hero"], hero: ["hero"] };

export function SelectedWork({ projects, locale, media, has, concept, look }: { projects: Project[]; locale: Locale; media: (id: string) => Media; has: (id: string) => boolean; concept: string; look: string }) {
  return (
    <div className="grid grid-cols-12 gap-x-5 gap-y-14 sm:gap-y-20 lg:gap-y-28">
      {projects.slice(0, SLOTS.length).map((p, i) => {
        const s = SLOTS[i], base = p.cover.asset.replace(/-[a-z]+$/, "");
        const id = CROPS[s.crop].map((c) => `${base}-${c}`).find(has) ?? p.cover.asset;
        const m = media(id), video = m.video ?? media(p.hero.asset).video;
        // A landscape preview inside a portrait crop would jump, so only wide slots get motion.
        return <div key={p.slug.en} className={s.cls}><WorkCard project={p} media={{ ...m, video: s.crop === "hero" ? video : null }} ratio={s.ratio} locale={locale} sizes={s.sizes} concept={concept} look={look} captionClass={s.cap} /></div>;
      })}
    </div>
  );
}
