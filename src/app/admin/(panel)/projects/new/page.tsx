import Link from "next/link";
import { ProjectForm } from "@/components/admin/forms";
import { say } from "@/lib/say";
import { todayIn } from "@/lib/today";
import { requireStaff } from "@/server/auth";
import { listClients } from "@/server/repos/admin";
import { titled } from "@/server/title";

export const generateMetadata = titled("New project", "Yeni proje");
/** Every "add a project" button leads here. The page of a client brings the client along. */
export default async function NewProject({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  const s = await requireStaff("projects"), a = say(s.locale), { client } = await searchParams, clients = await listClients(s), own = clients.find((c) => c.id === client);
  return (
    <>
      <Link href={own ? `/admin/clients/${own.id}` : "/admin/projects"} className="inline-flex min-h-11 items-center"><span className="ln ln-in">{own ? own.name : a("All projects", "Tüm projeler")}</span></Link>
      <h1 className="display t1 mt-3">{a("New project", "Yeni proje")}</h1>
      <p className="mt-3 max-w-[60ch] text-(--dim)">{a("It appears in the client’s panel right away. The to-do list comes next, on the project’s own page.", "Kaydettiğiniz anda müşterinin panelinde görünür. Yapılacaklar listesini bir sonraki sayfada yazarsınız.")}</p>
      <div className="mt-8 max-w-3xl"><ProjectForm locale={s.locale} clients={clients} client={own?.id} today={todayIn()} /></div>
    </>
  );
}
