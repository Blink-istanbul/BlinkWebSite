import Link from "next/link";
import { LangForm, NavLink } from "@/components/tools/NavLink";
import { Logo } from "@/components/ui/Logo";
import { lRole, say } from "@/lib/say";
import { setLocale, signOut } from "@/server/actions/auth";
import { can, requireStaff, type Area } from "@/server/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const s = await requireStaff(), a = say(s.locale);
  const groups: { name: string; items: [Area, string, string][] }[] = [
    { name: a("Client portal", "Müşteri paneli"), items: [["clients", "/admin/clients", a("Clients", "Müşteriler")], ["projects", "/admin/projects", a("Projects", "Projeler")]] },
    { name: a("Business", "İş"), items: [["leads", "/admin/leads", a("Leads", "Talepler")], ["proposals", "/admin/proposals", a("Proposals", "Teklifler")], ["invoices", "/admin/invoices", a("Invoices", "Faturalar")]] },
    { name: a("Website", "Web sitesi"), items: [["content", "/admin/content", a("Content", "İçerik")], ["media", "/admin/media", a("Media", "Medya")], ["settings", "/admin/settings", a("Settings", "Ayarlar")]] },
    { name: a("Access", "Erişim"), items: [["users", "/admin/users", a("People", "Kişiler")], ["audit", "/admin/audit", a("Activity", "Kayıtlar")]] },
  ];
  return (
    <div data-tone="light" className="tool lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)]">
      <a href="#main" className="absolute left-4 top-2 z-50 -translate-y-24 bg-orange px-4 py-2 focus:translate-y-0">{a("Skip to content", "İçeriğe geç")}</a>
      <aside data-tone="dark" className="flex flex-col px-5 py-5 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
        <div className="flex items-center justify-between"><Link href="/admin" aria-label="BLINK Admin"><Logo className="h-7 w-auto" /></Link><Link href="/" target="_blank" className="ln text-[0.9375rem]">{a("Open site", "Siteyi aç")}</Link></div>
        <nav aria-label={a("Admin", "Yönetim")} className="no-bar -mx-5 mt-3 flex gap-x-6 overflow-x-auto px-5 lg:mt-5 lg:flex-1 lg:flex-col lg:overflow-visible">
          <NavLink href="/admin" exact className="whitespace-nowrap lg:min-h-9">{a("Overview", "Genel bakış")}</NavLink>
          {groups.map((g) => { const items = g.items.filter(([area]) => can(s, area)); return items.length ? <div key={g.name} role="group" aria-label={g.name} className="flex gap-x-6 lg:mt-3 lg:flex-col lg:border-t lg:border-(--line) lg:pt-2.5"><span aria-hidden="true" className="small pb-1 text-(--dim) max-lg:hidden">{g.name}</span>{items.map(([, href, label]) => <NavLink key={href} href={href} className="whitespace-nowrap lg:min-h-9">{label}</NavLink>)}</div> : null; })}
        </nav>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 border-t border-(--line) pt-3"><p className="w-full max-lg:hidden"><span className="font-medium">{s.fullName}</span><br /><span className="text-(--dim)">{lRole(s.locale, s.role)}</span></p><LangForm action={setLocale} area="admin" to={s.locale === "tr" ? "en" : "tr"} label={s.locale === "tr" ? "English" : "Türkçe"} /><form action={signOut}><input type="hidden" name="area" value="admin" /><button className="min-h-11 font-medium hover:underline">{a("Sign out", "Çıkış")}</button></form></div>
      </aside>
      <main id="main" className="min-w-0 px-[clamp(1.1rem,3vw,3rem)] pb-24 pt-[clamp(1.75rem,3vw,3rem)]">{children}</main>
    </div>
  );
}
