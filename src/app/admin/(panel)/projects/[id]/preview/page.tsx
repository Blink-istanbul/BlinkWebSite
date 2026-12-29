import Link from "next/link";
import { notFound } from "next/navigation";
import { Projects } from "@/components/tools/Projects";
import { ArrowLeft } from "@/components/ui/icons";
import { say } from "@/lib/say";
import { todayIn } from "@/lib/today";
import { requireStaff } from "@/server/auth";
import { getSettings } from "@/server/content";
import { getProject } from "@/server/repos/admin";
import { named } from "@/server/title";

export const generateMetadata = named(async (s, id) => { const x = await getProject(s, id); return x ? `${x.project.title}, ${say(s.locale)("client’s view", "müşterinin gördüğü")}` : undefined; });
/** The project exactly as the client follows it, opened, without having to sign in as the client. */
export default async function Preview({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireStaff("projects"), a = say(s.locale), { id } = await params, [x, { contact }] = await Promise.all([getProject(s, id), getSettings()]); if (!x) notFound();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3"><Link href={`/admin/projects/${id}`} className="inline-flex min-h-11 items-center gap-2"><ArrowLeft size={13} /><span className="ln ln-in">{a("Back to the plan", "Plana dön")}</span></Link><p className="text-(--dim)">{a("This is how the client sees the project once it is opened. The board and the timeline of the client show all projects together.", "Müşteri projeyi açınca bunu görüyor. Müşterinin panosunda ve zaman çizelgesinde bütün projeler bir arada durur.")}</p></div>
      <div data-tone="dark" className="app-in mt-4 px-[clamp(1.1rem,3vw,2.5rem)] pb-12 pt-[clamp(1.1rem,2vw,1.75rem)]"><Projects list={[x.project]} open tasks={x.tasks} updates={x.updates} locale={s.locale} today={todayIn()} contact={contact.email} /></div>
    </>
  );
}
