import { draftMode } from "next/headers";
import { can, getSession } from "@/server/auth";

export const dynamic = "force-dynamic";
/** Lets signed-in editors see drafts on the real pages. ?off=1 ends it. */
export async function GET(req: Request) {
  const u = new URL(req.url).searchParams, to = u.get("to") ?? "/", path = /^\/(?![/\\])[\w\-/%.]*$/.test(to) ? to : "/", d = await draftMode();
  if (u.get("off")) d.disable(); else { const s = await getSession("admin"); if (!s || !can(s, "content")) return new Response(null, { status: 404 }); d.enable(); }
  return new Response(null, { status: 307, headers: { Location: path, "Cache-Control": "no-store" } });
}
