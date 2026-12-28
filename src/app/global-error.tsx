"use client";
import { useEffect } from "react";
import { fonts } from "@/lib/fonts";
import "./globals.css";

/** Last resort: a layout itself failed. No translations and no database here, so both languages stand next to each other. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => { console.error(error.digest ?? error.message); }, [error]);
  return (
    <html lang="en" className={fonts}>
      <body>
        <title>One moment | BLINK</title>
        <main data-tone="dark" className="flex min-h-svh items-end pb-16">
          <div className="wrap">
            <h1 className="display d2">One moment.</h1>
            <p className="lead mt-8 max-w-xl">This page couldn’t load. Please try again in a minute.</p>
            <p lang="tr" className="lead mt-3 max-w-xl">Sayfa yüklenemedi. Bir dakika sonra yeniden deneyin.</p>
            <button type="button" onClick={() => location.reload()} className="cta cta-solid mt-8">Try again <span lang="tr">/ Yeniden dene</span></button>
          </div>
        </main>
      </body>
    </html>
  );
}
