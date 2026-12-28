import type { Viewport } from "next";
import "../globals.css";
import "../tools.css";
import { fonts } from "@/lib/fonts";
import { getSession } from "@/server/auth";
import { adminTitle } from "@/server/title";

export const generateMetadata = adminTitle;
export const viewport: Viewport = { themeColor: "#090909" };
export const dynamic = "force-dynamic";

export default async function Layout({ children }: { children: React.ReactNode }) {
  // An error here would skip error.tsx and show a bare 500, so the language falls back instead.
  const s = await getSession("admin").catch(() => null);
  return <html lang={s?.locale ?? "en"} className={fonts}><body>{children}</body></html>;
}
