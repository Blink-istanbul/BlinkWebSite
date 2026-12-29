"use client";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
/** Marks the current section. The orange square is the logo's dot. */
export function NavLink({ href, children, exact, className = "" }: { href: string; children: React.ReactNode; exact?: boolean; className?: string }) {
  const p = usePathname(), on = exact ? p === href : p === href || p.startsWith(`${href}/`);
  return <Link href={href} aria-current={on ? "page" : undefined} className={`group inline-flex min-h-11 items-center gap-2.5 font-medium ${className}`}><i aria-hidden="true" className={`size-[0.5rem] bg-orange transition-transform duration-200 ease-lid ${on ? "" : "scale-y-0 group-hover:scale-y-[.25]"}`} />{children}</Link>;
}
/** What a tab shows. While its page is on the way, the square in the sign says so. */
function Inside({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) { const { pending } = useLinkStatus(); return <span className="tab-in" data-wait={pending || undefined}>{icon}<span>{children}</span></span>; }
/** A tab of the client panel: its sign and its name. Where somebody is, the square in the sign is orange. */
export function Tab({ href, exact, ...x }: { href: string; exact?: boolean; icon: React.ReactNode; children: React.ReactNode }) {
  const p = usePathname(), on = exact ? p === href : p === href || p.startsWith(`${href}/`);
  return <Link href={href} aria-current={on ? "page" : undefined} className="tab"><Inside {...x} /></Link>;
}
export function LangForm({ action, area, to, label }: { action: (f: FormData) => Promise<void>; area: "client" | "admin"; to: "en" | "tr"; label: string }) {
  const p = usePathname();
  return <form action={action}><input type="hidden" name="area" value={area} /><input type="hidden" name="locale" value={to} /><input type="hidden" name="back" value={p} /><button type="submit" lang={to} className="min-h-11 font-medium hover:underline">{label}</button></form>;
}
