import { fitLogo, type Look } from "@/lib/logo";

/** `v` changes with every new file, so a browser may keep the picture for good. */
export type LogoInfo = { width: number; height: number; look: Look; v: string };
export const logoUrl = (client: string, l: Pick<LogoInfo, "look" | "v">) => `/api/client/logo/${client}?as=${l.look}&v=${l.v}`;

/** A client's logo at the size it has in the corner of the panel. The box is the same for every shape, only the weight is evened out. */
export function ClientLogo({ src, name, width, height, look }: { src: string; name: string; width: number; height: number; look: Look }) {
  const f = fitLogo(width, height, look);
  return (
    <span className="logo" data-look={look}>
      {/* eslint-disable-next-line @next/next/no-img-element -- private, already small, and never to pass through the public image cache */}
      <img src={src} alt={name} width={f.width} height={f.height} decoding="async" style={{ aspectRatio: `${f.width} / ${f.height}` }} />
    </span>
  );
}
