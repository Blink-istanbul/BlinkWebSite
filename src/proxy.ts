import { createServerClient } from "@supabase/ssr";
import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { sessionCookie, sessionName } from "@/server/auth/cookie";
import type { Panel } from "@/server/auth/types";

const intl = createMiddleware(routing);

/**
 * Renews an expiring Supabase session before a page of the panel it belongs to renders. Pages can't write
 * cookies, and a renewed token that isn't saved would sign the person out after an hour.
 * This is only about the cookie: every page and route still checks who is asking.
 */
async function renew(req: NextRequest, panel: Panel, answer: () => NextResponse): Promise<NextResponse> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, name = sessionName[panel];
  if (!url || !key || !req.cookies.getAll().some((c) => c.name.startsWith(name))) return answer();
  let res = answer();
  const supabase = createServerClient(url, key, {
    cookieOptions: { ...sessionCookie, name },
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = answer();
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser().catch(() => null);
  return res;
}

/** client.example.com → /client, admin.example.com → /admin. Everything else is the public site. */
export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const host = (req.headers.get("host") ?? "").split(":")[0];
  const area: Panel | null = host.startsWith("client.") ? "client" : host.startsWith("admin.") ? "admin" : null;

  if (area && !pathname.startsWith("/client") && !pathname.startsWith("/admin")) {
    const url = req.nextUrl.clone();
    url.pathname = `/${area}${pathname === "/" ? "" : pathname}`;
    return renew(req, area, () => NextResponse.rewrite(url, { request: req }));
  }
  const inside = /^\/(client|admin)(?=\/|$)/.exec(pathname)?.[1] as Panel | undefined;
  if (inside) return renew(req, inside, () => NextResponse.next({ request: req }));
  return intl(req);
}

export const config = {
  matcher: ["/((?!api|_next|media|brand|.*\\..*).*)"],
};
