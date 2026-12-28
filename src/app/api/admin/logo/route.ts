import { say } from "@/lib/say";
import { can, getSession } from "@/server/auth";
import { maxLogoBytes, readLogo } from "@/server/logo";
import { sameOrigin } from "@/server/request";

export const dynamic = "force-dynamic";
/** What a logo will look like in the panel. Nothing is kept here: the form sends the file once more when it is saved. */
export async function POST(req: Request) {
  const s = await getSession("admin"); if (!s || !can(s, "clients")) return Response.json({ ok: false, message: "" }, { status: 404 });
  const a = say(s.locale), no = (message: string, status = 400) => Response.json({ ok: false, message }, { status }), large = a("The logo may be 4 MB at most.", "Logo en fazla 4 MB olabilir.");
  if (!sameOrigin(req)) return no(a("Please reload the page.", "Sayfayı yenileyin."), 403);
  if (Number(req.headers.get("content-length") ?? 0) > maxLogoBytes + 1e4) return no(large, 413);
  const file = (await req.formData().catch(() => null))?.get("logo"); if (!(file instanceof File) || !file.size) return no(a("The file didn’t arrive. Please try again.", "Dosya ulaşmadı. Yeniden deneyin."));
  const l = file.size > maxLogoBytes ? null : await readLogo(Buffer.from(await file.arrayBuffer()));
  if (!l) return no(file.size > maxLogoBytes ? large : a("This file can’t be read as a logo. Use PNG, SVG, JPG or WebP.", "Bu dosya logo olarak okunamıyor. PNG, SVG, JPG ya da WebP kullanın."));
  const uri = (b: Buffer) => `data:image/webp;base64,${b.toString("base64")}`;
  return Response.json({ ok: true, ...l, colour: uri(l.colour), white: uri(l.white), plate: uri(l.plate) }, { headers: { "Cache-Control": "no-store" } });
}
