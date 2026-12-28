import Link from "next/link";
import { AutoSelect } from "@/components/tools/ActionForm";
import { fDate, fMoney, lMoney, say } from "@/lib/say";
import { setPaperStatus } from "@/server/actions/admin";
import { requireStaff } from "@/server/auth";
import { listAllInvoices, listAllProjects, listAllProposals, listClients } from "@/server/repos/admin";
import { PaperForm } from "./forms";

/** Proposals and invoices share one screen; only words and columns differ. They are the studio's own records: clients never see them. */
export async function PapersPage({ kind }: { kind: "proposals" | "invoices" }) {
  const s = await requireStaff(kind), a = say(s.locale), inv = kind === "invoices", [rows, clients, projects] = await Promise.all([inv ? listAllInvoices(s) : listAllProposals(s), listClients(s), listAllProjects(s)]);
  const states = inv ? ["draft", "sent", "paid", "overdue", "void"] : ["draft", "sent", "approved", "declined", "expired"];
  return (
    <>
      <h1 className="display t1">{inv ? a("Invoices", "Faturalar") : a("Proposals", "Teklifler")}</h1><p className="mt-3 text-(--dim)">{a("For the team only. The client portal doesn’t show them.", "Yalnızca ekip içindir. Müşteri panelinde görünmez.")}</p>
      <details className="mt-8 border-y border-(--line)"><summary className="flex min-h-14 cursor-pointer items-center font-medium">{inv ? a("New invoice", "Yeni fatura") : a("New proposal", "Yeni teklif")}</summary><div className="max-w-3xl pb-8 pt-2"><PaperForm kind={kind} locale={s.locale} clients={clients} projects={projects} /></div></details>
      <div className="mt-8 overflow-x-auto"><table className="tbl min-w-[52rem]"><thead><tr><th scope="col">{a("Number", "Numara")}</th><th scope="col">{a("Client", "Müşteri")}</th><th scope="col">{inv ? a("Project", "Proje") : a("Title", "Başlık")}</th><th scope="col">{inv ? a("Due", "Vade") : a("Valid until", "Geçerlilik")}</th><th scope="col" className="text-right!">{a("Amount", "Tutar")}</th><th scope="col" className="w-44">{a("Status", "Durum")}</th></tr></thead>
        <tbody>{rows.map((x) => <tr key={x.id}><td className="tabular-nums">{x.number}</td><td><Link href={`/admin/clients/${x.client_id}#${kind}`} className="row">{x.client}</Link></td><td>{(inv ? x.project : x.title) ?? "–"}</td><td className="whitespace-nowrap">{fDate(s.locale, x.b)}</td><td className="text-right tabular-nums">{fMoney(s.locale, x.amount, x.currency)}</td><td><AutoSelect action={setPaperStatus} name="status" value={x.status} hidden={{ id: x.id, kind }} label={`${a("Status", "Durum")}: ${x.number}`} options={states.map((k) => ({ value: k, label: lMoney(s.locale, k) }))} /></td></tr>)}</tbody></table></div>
      {!rows.length && <p className="py-6 text-(--dim)">{a("Nothing here yet.", "Henüz kayıt yok.")}</p>}
    </>
  );
}
