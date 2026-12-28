"use client";
import { useEffect } from "react";

/** Shown when the portal or the panel can't load, for example while the database is away. Language is unknown here, so both. */
export default function Broken({ error, reset, tone = "light" }: { error: Error & { digest?: string }; reset: () => void; tone?: "light" | "dark" }) {
  useEffect(() => { console.error(error.digest ?? error.message); }, [error]);
  return (
    <main data-tone={tone} className="tool grid place-items-center p-8 text-center">
      <div>
        <h1 className="display t1">One moment.</h1>
        <p className="mt-4">This page couldn’t load. Nothing was lost. Please try again in a minute.<br /><span lang="tr">Sayfa yüklenemedi. Hiçbir şey kaybolmadı. Bir dakika sonra yeniden deneyin.</span></p>
        <button type="button" onClick={() => { reset(); location.reload(); }} className="btn mt-8">Try again <span lang="tr">/ Yeniden dene</span></button>
      </div>
    </main>
  );
}
