import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withIntl = createNextIntlPlugin("./src/i18n/request.ts");
const dev = process.env.NODE_ENV !== "production";

/** Third parties are listed here once. Nothing loads from them unless it is configured and consented to. */
const analytics = "https://www.googletagmanager.com https://connect.facebook.net https://snap.licdn.com";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${dev ? "'unsafe-eval'" : ""} ${analytics}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://image.mux.com https://*.cloudflarestream.com https://www.facebook.com https://px.ads.linkedin.com https://www.google-analytics.com",
  "media-src 'self' blob: https://stream.mux.com https://*.cloudflarestream.com",
  "font-src 'self'",
  `connect-src 'self' ${dev ? "ws:" : ""} https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://px.ads.linkedin.com https://www.facebook.com https://stream.mux.com https://*.mux.com https://*.cloudflarestream.com https://*.supabase.co`,
  "frame-src 'self' https://calendly.com https://www.googletagmanager.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const config: NextConfig = {
  output: process.env.BUILD_STANDALONE === "1" ? "standalone" : undefined,
  // Local data (captured mails, uploads, demo accounts) must never travel with a deployment.
  outputFileTracingExcludes: { "/*": [".data/**", ".env*", "brand/**", "tests/**", "test-results/**", "playwright-report/**", "tools/**", "db/**", "*.md", "*.png"] },
  poweredByHeader: false,
  reactStrictMode: true,
  devIndicators: false,
  // `next dev` would write the arguments of every action into the terminal, and with them the passwords the studio sets.
  logging: { serverFunctions: false },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 72, 82],
    deviceSizes: [390, 640, 828, 1080, 1440, 1920, 2560],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Only the media library goes through the optimizer. Addresses carry a version (?v=…), so a replaced file is never served from an old cache.
    localPatterns: [{ pathname: "/media/**" }],
    maximumDiskCacheSize: 1_000_000_000,
  },
  // Forms may carry a logo. Every other upload has a route of its own.
  experimental: { globalNotFound: true, optimizePackageImports: ["gsap", "three"], serverActions: { bodySizeLimit: "5mb" } },
  serverExternalPackages: ["pg", "sharp"],
  /** Addresses from before the client portal had its four tabs, and from when every project had a page of its own. */
  async redirects() {
    return [
      { source: "/client/files", destination: "/client/archive", permanent: false },
      { source: "/client/billing", destination: "/client/documents", permanent: false },
      { source: "/client/projects/:id", destination: "/client/projects", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        // Client files set their own headers so PDFs can preview inside the portal.
        source: "/((?!api/client/files).*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      { source: "/(media|audio)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
      { source: "/(client|admin)/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "private, no-store" }] },
    ];
  },
};
export default withIntl(config);
