"use client";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("error");
  useEffect(() => { console.error(error.digest ?? error.message); }, [error]);
  return <section data-tone="dark" className="flex min-h-svh items-end pb-16"><div className="wrap"><h1 className="display d2 whitespace-pre-line">{t("title")}</h1><p className="lead mt-8 max-w-xl">{t("copy")}</p><button type="button" onClick={reset} className="cta cta-solid mt-8">{t("retry")}</button></div></section>;
}
