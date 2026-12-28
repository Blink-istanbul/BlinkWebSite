"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
/** Marks the current section. The orange square is the logo's dot. */
export function NavLink({ href, children, exact, className = "", mark = "" }: { href: string; children: React.ReactNode; exact?: boolean; className?: string; mark?: string }) {
  const p = usePathname(), on = exact ? p === href : p === href || p.startsWith(`${href}/`);
  return <Link href={href} aria-current={on ? "page" : undefined} className={`group inline-flex min-h-11 items-center gap-2.5 font-medium ${className}`}><i aria-hidden="true" className={`size-[0.5rem] bg-orange transition-transform duration-200 ease-lid ${on ? "" : `scale-y-0 group-hover:scale-y-[.25] ${mark}`}`} />{children}</Link>;
}
export function LangForm({ action, area, to, label }: { action: (f: FormData) => Promise<void>; area: "client" | "admin"; to: "en" | "tr"; label: string }) {
  const p = usePathname();
  return <form action={action}><input type="hidden" name="area" value={area} /><input type="hidden" name="locale" value={to} /><input type="hidden" name="back" value={p} /><button type="submit" lang={to} className="min-h-11 font-medium hover:underline">{label}</button></form>;
}
