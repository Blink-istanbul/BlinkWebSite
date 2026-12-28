import type { Metadata } from "next";
import "./globals.css";
/** Only for addresses outside the site's language routes, such as a missing file. Pages use [locale]/not-found. */
export const metadata: Metadata = { title: "404 | BLINK", robots: { index: false } };
export default function GlobalNotFound() {
  return <html lang="en"><body style={{ background: "#090909", color: "#f5f3ef", fontFamily: "Arial, sans-serif", minHeight: "100vh", display: "grid", placeItems: "center", textAlign: "center" }}><main><h1 style={{ fontSize: "3rem", fontWeight: 600 }}>You blinked.</h1><p style={{ margin: "1rem 0 2rem" }}>This address doesn’t exist.</p><a href="/" style={{ textDecoration: "underline" }}>blink</a></main></body></html>;
}
