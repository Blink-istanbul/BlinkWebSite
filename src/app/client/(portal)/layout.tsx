import Link from "next/link";
import { ClientLogo, logoUrl } from "@/components/tools/ClientLogo";
import { LangForm, NavLink } from "@/components/tools/NavLink";
import { abs, path } from "@/lib/routes";
import { say } from "@/lib/say";
import { setLocale, signOut } from "@/server/actions/auth";
import { requireClient } from "@/server/auth";
import { memberships } from "@/server/repos/portal";

/** Dark from edge to edge: the panel is a screening room, not an office. */
export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const s = await requireClient(), a = say(s.locale), m = await memberships(s);
  const tabs = [["/client", a("Overview", "Genel Bakış")], ["/client/projects", a("Projects", "Projeler")], ["/client/archive", a("Archive", "Arşiv")], ["/client/documents", a("Documents", "Belgeler")]];
  return (
    <div data-tone="dark" className="tool flex flex-col">
      <a href="#main" className="absolute left-4 top-2 z-50 -translate-y-24 bg-orange px-4 py-2 text-obsidian focus:translate-y-0">{a("Skip to content", "İçeriğe geç")}</a>
      <header className="bar grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-8 border-b border-(--line) px-(--gut) pt-2 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:py-2">
        {/* It is the client's panel, so the client's logo stands in the corner: on every tab, and however far somebody scrolls. Until the studio has uploaded one, the name does. */}
        <Link href="/client" className="flex min-h-12 min-w-0 items-center gap-x-6 justify-self-start font-medium leading-tight">{m.length ? m.map((x) => (x.logo ? <ClientLogo key={x.client_id} src={logoUrl(x.client_id, x.logo)} name={x.name} {...x.logo} /> : <span key={x.client_id} className="text-balance">{x.name}</span>)) : "BLINK"}</Link>
        <div className="flex items-center justify-end gap-x-5 lg:order-3"><a href={abs(path(s.locale, "/"))} className="inline-flex min-h-11 items-center font-medium hover:underline max-[30rem]:hidden">{a("Website", "Siteye dön")}</a><LangForm action={setLocale} area="client" to={s.locale === "tr" ? "en" : "tr"} label={s.locale === "tr" ? "English" : "Türkçe"} /><form action={signOut}><input type="hidden" name="area" value="client" /><button className="min-h-11 font-medium hover:underline">{a("Sign out", "Çıkış")}</button></form></div>
        <nav aria-label={a("Client portal", "Müşteri paneli")} className="no-bar -mx-(--gut) flex gap-x-5 max-[23rem]:justify-between max-[23rem]:gap-x-2 max-[23rem]:text-[0.8125rem] overflow-x-auto whitespace-nowrap px-(--gut) max-lg:col-span-2 lg:mx-0 lg:gap-x-8 lg:px-0">
          {tabs.map(([href, name]) => <NavLink key={href} href={href} exact={href === "/client"} mark="max-lg:hidden">{name}</NavLink>)}
        </nav>
      </header>
      <main id="main" className="flex-1 px-(--gut) pb-24 pt-[clamp(1.75rem,4vw,3.5rem)]">{children}</main>
    </div>
  );
}
