import Link from "next/link";
import { ClientCards } from "@/components/admin/ClientCards";
import { say } from "@/lib/say";
import { requireStaff } from "@/server/auth";
import { listClients } from "@/server/repos/admin";
import { titled } from "@/server/title";

export const generateMetadata = titled("Clients", "Müşteriler");
export default async function Clients() {
  const s = await requireStaff("clients"), a = say(s.locale), list = await listClients(s);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4"><h1 className="display t1">{a("Clients", "Müşteriler")}</h1><Link href="/admin/clients/new" className="btn btn-p">{a("New client portal", "Yeni müşteri paneli")}</Link></div>
      <div className="mt-10"><ClientCards list={list} locale={s.locale} /></div>
      {!list.length && <p className="text-(--dim)">{a("No clients yet.", "Henüz müşteri yok.")}</p>}
    </>
  );
}
