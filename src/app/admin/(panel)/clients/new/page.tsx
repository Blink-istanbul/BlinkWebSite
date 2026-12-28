import Link from "next/link";
import { NewPanel } from "@/components/admin/Access";
import { FolderField } from "@/components/admin/forms";
import { suggestPassword } from "@/lib/password";
import { say } from "@/lib/say";
import { can, requireStaff } from "@/server/auth";
import { titled } from "@/server/title";

export const generateMetadata = titled("New client portal", "Yeni müşteri paneli");
/** One page from the first contact to a working panel. */
export default async function NewClient() {
  const s = await requireStaff("clients"), a = say(s.locale), admin = can(s, "users");
  return (
    <>
      <Link href="/admin/clients" className="inline-flex min-h-11 items-center"><span className="ln ln-in">{a("All clients", "Tüm müşteriler")}</span></Link>
      <h1 className="display t1 mt-3">{a("New client portal", "Yeni müşteri paneli")}</h1>
      <div className="mt-10"><NewPanel locale={s.locale} admin={admin} first={suggestPassword()} folder={<FolderField locale={s.locale} id="folder" optional />} /></div>
    </>
  );
}
