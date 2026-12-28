import type { Locale, Project } from "@/content/types";
import type { Media } from "@/server/content";
import { path } from "@/lib/routes";
import { Frame } from "@/components/ui/Frame";
import { TLink } from "@/components/ui/TLink";

type Props = { project: Project; media: Media; ratio: string; locale: Locale; sizes: string; concept: string; priority?: boolean; captionClass?: string; look: string; h?: "h2" | "h3" };
/** Picture first, caption quiet. The whole card is one link; the preview plays on hover or when centred on touch. */
export function WorkCard({ project: p, media, ratio, locale, sizes, concept, priority, captionClass = "", look, h: H = "h3" }: Props) {
  return (
    <article data-loop className="group">
      <TLink href={path(locale, "/work/[slug]", p.slug[locale])} label={p.title} data-cursor={look} className="cursor-zone block focus-visible:outline-offset-8">
        <Frame media={media} ratio={ratio} sizes={sizes} video="hover" open priority={priority} decorative />
        <div className={`mt-4 flex items-start justify-between gap-6 max-[23rem]:flex-col max-[23rem]:gap-2 ${captionClass}`} data-fade="">
          <div>
            <H lang={p.titleLang ?? "en"} className="display d5">{p.title}</H>
            <p className="small mt-1.5">{p.kind[locale]}</p>
          </div>
          <p className="small dim max-w-[48%] shrink-0 text-right text-balance max-[23rem]:max-w-full max-[23rem]:text-left">{p.client[locale] === p.title ? p.industry[locale] : p.client[locale] || concept}{p.year ? <><br />{p.year}</> : null}</p>
        </div>
      </TLink>
    </article>
  );
}
