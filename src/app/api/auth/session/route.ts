import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/server/auth";
import { login } from "@/server/auth/login";
import { sameOrigin } from "@/server/request";

export const dynamic = "force-dynamic";
const Body = z.object({ username: z.string(), password: z.string(), locale: z.enum(["en", "tr"]).catch("en") });
const answer = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

/**
 * The sign-in panel on the public site. A plain address instead of a server action: those pages are
 * cached and may stay open for days, and an action from an older version would no longer be found.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return answer({ ok: false }, 403);
  const size = Number(req.headers.get("content-length"));
  if (!size || size > 4000) return answer({ ok: false }, 413);
  const d = Body.safeParse(await req.json().catch(() => null));
  if (!d.success) return answer({ ok: false }, 400);
  const r = await login(d.data.username, d.data.password, d.data.locale);
  return r.ok ? answer(r) : answer({ ok: false, message: r.message }, r.status);
}

/** Is a client already signed in? Yes or no, nothing else. */
export async function GET() {
  return answer({ client: !!(await getSession("client")) });
}
