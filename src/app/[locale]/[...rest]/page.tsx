import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { loc } from "@/lib/seo";
/** Every unknown address inside a language ends up on that language's 404. */
export default async function Rest({ params }: { params: Promise<{ locale: string }> }) { setRequestLocale(loc((await params).locale)); notFound(); }
