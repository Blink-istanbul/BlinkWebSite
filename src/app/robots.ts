import type { MetadataRoute } from "next";
import { abs, siteUrl } from "@/lib/routes";

/** Only the real domain may be indexed. Preview deployments and local addresses are closed. */
export default function robots(): MetadataRoute.Robots {
  const open = siteUrl.startsWith("https://") && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
  return open ? { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/client", "/api/"] }, sitemap: abs("/sitemap.xml") } : { rules: { userAgent: "*", disallow: "/" } };
}
