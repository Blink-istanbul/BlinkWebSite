import { LOOKS, type Look } from "@/lib/logo";
import { getSession } from "@/server/auth";
import { asUser } from "@/server/db";

export const dynamic = "force-dynamic";
/** The logo of one client, for the people of this client and for the studio. The database decides who that is, for each panel this browser is signed in to. */
export async function GET(req: Request, { params }: { params: Promise<{ client: string }> }) {
  const { client } = await params, people = [await getSession("admin"), await getSession("client")].filter((s) => s !== null); if (!people.length) return new Response(null, { status: 401 });
  if (!/^[0-9a-f-]{36}$/i.test(client)) return new Response(null, { status: 404 });
  const as = new URL(req.url).searchParams.get("as") as Look; if (!LOOKS.includes(as)) return new Response(null, { status: 404 });
  let l: { picture: Buffer } | undefined; for (const s of people) if (!l) [l] = await asUser(s.userId, (q) => q<{ picture: Buffer }>(`select ${as} picture from client_logos where client_id = $1`, [client]));
  if (!l) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(l.picture), { headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
