import Link from "next/link";
import { fTime, say } from "@/lib/say";
import { requireStaff } from "@/server/auth";
import { recentAudit, recentMail } from "@/server/repos/admin";
import { titled } from "@/server/title";

export const generateMetadata = titled("Activity", "Kayıtlar");
export default async function Audit({ searchParams }: { searchParams: Promise<{ page?: string; q?: string }> }) {
  const s = await requireStaff("audit"), a = say(s.locale), { page: p, q = "" } = await searchParams, page = Math.max(1, Number(p) || 1), [rows, mail] = await Promise.all([recentAudit(s, page, q), recentMail(s)]);
  return (
    <>
      <h1 className="display t1">{a("Activity", "Kayıtlar")}</h1>
      <form className="mt-8 flex max-w-xl items-end gap-4"><div className="flex-1"><label className="lbl" htmlFor="q">{a("Person, action or area", "Kişi, işlem ya da alan")}</label><input id="q" name="q" type="search" defaultValue={q} className="inp" /></div><button className="btn">{a("Filter", "Filtrele")}</button></form>
      <div tabIndex={0} role="region" aria-label={a("Changes", "Değişiklikler")} className="mt-8 overflow-x-auto"><table className="tbl min-w-[46rem]"><thead><tr><th scope="col">{a("When", "Zaman")}</th><th scope="col">{a("Who", "Kim")}</th><th scope="col">{a("What", "İşlem")}</th><th scope="col">{a("Details", "Ayrıntı")}</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td className="whitespace-nowrap">{fTime(s.locale, r.created_at)}</td><td>{r.who ?? a("Visitor", "Ziyaretçi")}</td><td className="font-medium">{r.action}</td><td className="break-words text-(--dim)">{r.entity}{Object.entries(r.meta).map(([k, v]) => `, ${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`).join("")}</td></tr>)}</tbody></table></div>
      <div className="mt-5 flex gap-3">{page > 1 && <Link href={`?page=${page - 1}&q=${encodeURIComponent(q)}`} className="btn">{a("Newer", "Daha yeni")}</Link>}{rows.length === 100 && <Link href={`?page=${page + 1}&q=${encodeURIComponent(q)}`} className="btn">{a("Older", "Daha eski")}</Link>}</div>
      <section id="mail" tabIndex={0} aria-label={a("Emails", "E-postalar")} className="mt-16 overflow-x-auto"><table className="tbl min-w-[40rem]"><caption className="display t2 pb-2 text-left">{a("Emails", "E-postalar")}</caption><thead><tr><th scope="col">{a("When", "Zaman")}</th><th scope="col">{a("Template", "Şablon")}</th><th scope="col">{a("To", "Alıcı")}</th><th scope="col">{a("Via", "Kanal")}</th><th scope="col">{a("Status", "Durum")}</th></tr></thead><tbody>{mail.map((m) => <tr key={m.id}><td className="whitespace-nowrap">{fTime(s.locale, m.created_at)}</td><td>{m.template}</td><td>{m.recipient_masked}</td><td>{m.provider}</td><td><span className="state" data-s={m.status === "failed" ? "on" : "done"}>{m.status}</span></td></tr>)}</tbody></table>{!mail.length && <p className="py-4 text-(--dim)">{a("No emails yet.", "Henüz e-posta yok.")}</p>}</section>
    </>
  );
}
