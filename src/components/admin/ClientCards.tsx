import Link from "next/link";
import { ClientLogo, logoUrl } from "@/components/tools/ClientLogo";
import type { Locale } from "@/content/types";
import { langOf, say } from "@/lib/say";
import type { listClients } from "@/server/repos/admin";

/** The panels by their logos, on the black they stand on. */
export function ClientCards({ list, locale }: { list: Awaited<ReturnType<typeof listClients>>; locale: Locale }) {
  const a = say(locale);
  return (
    <ul className="grid gap-x-4 gap-y-8 min-[26rem]:grid-cols-2 md:grid-cols-3 2xl:grid-cols-4">{list.map((c) => (
      <li key={c.id} className="group relative min-w-0">
        <div data-tone="dark" aria-hidden="true" className="grid h-28 place-items-center px-5">{c.logo ? <ClientLogo src={logoUrl(c.id, c.logo)} name="" {...c.logo} /> : <span lang={langOf(c.name)} className="display t2 text-balance text-center">{c.name}</span>}</div>
        <p className="mt-2.5 font-medium"><Link href={`/admin/clients/${c.id}`} className="after:absolute after:inset-0 group-hover:underline">{c.name}</Link></p>
        <p className="text-(--dim) [overflow-wrap:anywhere]">{c.usernames ?? a("No login yet", "Henüz girişi yok")}</p>
        <p className="text-(--dim)">{c.live ? a(`${c.live} ${c.live === 1 ? "project" : "projects"} in progress`, `${c.live} proje devam ediyor`) : a("No project in progress", "Devam eden proje yok")}</p>
      </li>))}</ul>
  );
}
