import Link from "next/link";
import { ClientLogo, logoUrl } from "@/components/tools/ClientLogo";
import { LangForm, Tab } from "@/components/tools/NavLink";
import { SaveBar } from "@/components/tools/SaveBar";
import { TabArchive, TabDocuments, TabOverview, TabProjects } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { abs, path } from "@/lib/routes";
import { say } from "@/lib/say";
import { setLocale, signOut } from "@/server/actions/auth";
import { requireClient } from "@/server/auth";
import { memberships } from "@/server/repos/portal";

/** Dark from edge to edge, and built like an app: the client's logo and the four tabs stay where they are, everything else is what one came for. */
export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const s = await requireClient(), a = say(s.locale), m = await memberships(s), site = abs(path(s.locale, "/"));
  const tabs = [
    ["/client", a("Overview", "Genel Bakış"), <TabOverview key="i" />], ["/client/projects", a("Projects", "Projeler"), <TabProjects key="i" />],
    ["/client/archive", a("Archive", "Arşiv"), <TabArchive key="i" />], ["/client/documents", a("Documents", "Belgeler"), <TabDocuments key="i" />],
  ] as const;
  return (
    <div data-tone="dark" className="tool app">
      <a href="#main" className="absolute left-4 top-2 z-50 -translate-y-24 bg-orange px-4 py-2 text-obsidian focus:translate-y-0">{a("Skip to content", "İçeriğe geç")}</a>
      <header className="side">
        {/* It is the client's panel, so the client's logo stands in the corner: on every tab, and however far somebody scrolls. Until the studio has uploaded one, the name does. */}
        <Link href="/client" className="side-l">{m.length ? m.map((x) => (x.logo ? <ClientLogo key={x.client_id} src={logoUrl(x.client_id, x.logo)} name={x.name} {...x.logo} /> : <span key={x.client_id} className="text-balance">{x.name}</span>)) : "BLINK"}</Link>
        {/* On a phone the tabs lie at the lower edge, where the thumb is. */}
        <nav aria-label={a("Client portal", "Müşteri paneli")} className="tabs">{tabs.map(([href, name, icon]) => <Tab key={href} href={href} exact={href === "/client"} icon={icon}>{name}</Tab>)}</nav>
        <div className="side-f">
          <a href={site} className="side-s max-lg:hidden"><Logo className="h-[1.1rem] w-auto" />{a("Website", "Siteye dön")}</a>
          <LangForm action={setLocale} area="client" to={s.locale === "tr" ? "en" : "tr"} label={s.locale === "tr" ? "English" : "Türkçe"} />
          <form action={signOut}><input type="hidden" name="area" value="client" /><button className="min-h-11 font-medium hover:underline">{a("Sign out", "Çıkış")}</button></form>
        </div>
      </header>
      <div className="page"><main id="main">{children}</main><footer className="px-(--gut) pb-6 lg:hidden"><a href={site} className="side-s"><Logo className="h-[1.1rem] w-auto" />{a("Website", "Siteye dön")}</a></footer><SaveBar locale={s.locale} who={m.map((x) => x.client_id).join()} /></div>
    </div>
  );
}
