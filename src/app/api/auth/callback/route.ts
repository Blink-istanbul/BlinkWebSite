import { NextResponse, type NextRequest } from "next/server";
import { siteUrl } from "@/lib/routes";
import { env, panelUrl } from "@/server/env";
import { supabaseServer } from "@/server/auth/supabase";

/** Supabase e-mail links land here. Exchanges the code for a session, then opens the password screen. */
export async function GET(req: NextRequest) {
  const next = req.nextUrl.searchParams.get("next") ?? "";
  const target = /^\/(client|admin)\/reset$/.test(next) ? next : "/client/login";
  if (env.auth !== "supabase") return NextResponse.redirect(new URL("/client/login", siteUrl));
  const code = req.nextUrl.searchParams.get("code"), hash = req.nextUrl.searchParams.get("token_hash"), type = req.nextUrl.searchParams.get("type");
  const panel = target.startsWith("/admin") ? "admin" : "client", sb = await supabaseServer(panel);
  const { error } = code ? await sb.auth.exchangeCodeForSession(code) : hash && (type === "invite" || type === "recovery") ? await sb.auth.verifyOtp({ token_hash: hash, type }) : { error: new Error("missing code") };
  return NextResponse.redirect(new URL(error ? `${target.replace("reset", "login")}?error=link` : target, panelUrl(panel)));
}
