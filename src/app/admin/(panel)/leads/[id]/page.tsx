import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, Submit } from "@/components/tools/ActionForm";
import { fSize, fTime, langOf, leadStage, lKind, lStage, say } from "@/lib/say";
import { DAYS } from "@/lib/today";
import { addLeadNote, deleteLead, updateLead } from "@/server/actions/admin";
import { can, requireStaff } from "@/server/auth";
import { leadLabels } from "@/server/labels";
import { getLead, listSales } from "@/server/repos/admin";

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireStaff("leads"), a = say(s.locale), x = await getLead(s, (await params).id); if (!x) notFound();
  const [sales, w] = await Promise.all([listSales(s), leadLabels(s.locale)]), l = x.lead, e = l.extra as { model?: string; nda?: boolean; preferred?: string; timezone?: string };
  const web = l.website && (/^https?:\/\//.test(l.website) ? l.website : `https://${l.website}`), isTr = l.locale === "tr";
  const rows: [string, React.ReactNode][] = ([[a("Email", "E-posta"), <a key="m" href={`mailto:${l.email}`} className="ln">{l.email}</a>], [a("Phone", "Telefon"), l.phone && <a key="p" href={`tel:${l.phone.replace(/[^\d+]/g, "")}`} className="ln">{l.phone}</a>], [a("Company", "Şirket"), l.company], [a("Website", "Web sitesi"), web && <a key="w" href={web} target="_blank" rel="noreferrer noopener" className="ln">{l.website}</a>], [a("Industry", "Sektör"), l.industry], [a("Market", "Pazar"), l.market], [a("Needs", "İhtiyaç"), l.needs.map(w.need).join(", ")], [a("Budget", "Bütçe"), l.budget && w.budget(l.budget, l.budget_currency)], [a("Timeline", "Zaman"), l.timeline && w.timeline(l.timeline)], [a("Working model", "Çalışma modeli"), e.model && w.model(e.model)], ["NDA", e.nda ? a("Wants one before details", "Ayrıntıdan önce istiyor") : null], [a("Preferred time", "Uygun zaman"), e.preferred && `${e.preferred}${e.timezone ? ` (${e.timezone})` : ""}`], [a("Writes in", "Yazdığı dil"), isTr ? "Türkçe" : "English"], [a("Source", "Kaynak"), [l.source, ...Object.values(l.utm)].join(", ")], [a("First page", "İlk sayfa"), l.landing_path]] as [string, React.ReactNode][]).filter(([, v]) => v);
  const texts: [string, string | null][] = [[a("Message", "Mesaj"), l.description], [a("Goals", "Hedefler"), l.objectives], [a("Links", "Bağlantılar"), l.reference_links], [a("Anything else", "Diğer notlar"), l.notes]];
  return (
    <>
      <Link href="/admin/leads" className="inline-flex min-h-11 items-center"><span className="ln ln-in">{a("All leads", "Tüm talepler")}</span></Link>
      <h1 lang={langOf(l.full_name)} className="display t1 mt-3">{l.full_name}</h1><p className="mt-3 text-(--dim)">{l.ref}, {lKind(s.locale, l.kind)}, {fTime(s.locale, l.created_at)}{l.is_demo ? `, ${a("demo record", "demo kayıt")}` : ""}</p>
      <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-12 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          {texts.map(([t, v]) => v && <section key={t} className="mb-8"><h2 className="font-medium">{t}</h2><p lang={l.locale} className="mt-1 max-w-[68ch] whitespace-pre-wrap break-words text-[1.0625rem]">{v}</p></section>)}
          {x.files.length > 0 && <section className="mb-8"><h2 className="font-medium">{a("Files", "Dosyalar")}</h2><ul>{x.files.map((f) => <li key={f.id}><a href={`/api/admin/brief/${f.id}`} className="ln inline-flex min-h-11 items-center">{f.name}</a> <span className="text-(--dim)">{fSize(s.locale, f.size)}</span></li>)}</ul><p className="small text-(--dim)">{a("Sent by a visitor. Open with care.", "Bir ziyaretçi gönderdi. Dikkatle açın.")}</p></section>}
          <dl className="border-t border-(--fg)">{rows.map(([k, v]) => <div key={k} className="grid gap-x-6 border-b border-(--line) py-3 sm:grid-cols-[11rem_1fr]"><dt className="text-(--dim)">{k}</dt><dd className="break-words">{v}</dd></div>)}</dl>
        </div>
        <div>
          <ActionForm action={updateLead} className="grid gap-5" label={a("Status", "Durum")}><input type="hidden" name="id" value={l.id} />
            <div><label className="lbl" htmlFor="stage">{a("Stage", "Aşama")}</label><select id="stage" name="stage" defaultValue={l.stage} key={l.stage} className="inp">{Object.keys(leadStage).map((k) => <option key={k} value={k}>{lStage(s.locale, k)}</option>)}</select></div>
            <div><label className="lbl" htmlFor="owner">{a("Owner", "Sorumlu")}</label><select id="owner" name="assigned_to" defaultValue={l.assigned_to ?? ""} key={l.assigned_to} className="inp"><option value="">{a("Nobody", "Atanmamış")}</option>{sales.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select></div>
            <div><label className="lbl" htmlFor="fu">{a("Follow up on", "Takip tarihi")}</label><input id="fu" name="follow_up_on" type="date" {...DAYS} defaultValue={l.follow_up_on ?? ""} key={l.follow_up_on} className="inp" /></div>
            <Submit>{a("Save", "Kaydet")}</Submit></ActionForm>
          <section className="mt-12"><h2 className="display t2">{a("Notes", "Notlar")}</h2>
            <ActionForm action={addLeadNote} reset className="mt-4 grid gap-3" label={a("Add a note", "Not ekle")}><input type="hidden" name="id" value={l.id} /><textarea name="body" required maxLength={4000} aria-label={a("New note", "Yeni not")} className="inp" /><Submit className="btn">{a("Add note", "Not ekle")}</Submit></ActionForm>
            <ul className="mt-6">{x.notes.map((n) => <li key={n.id} className="border-t border-(--line) py-3"><p className="whitespace-pre-wrap break-words">{n.body}</p><p className="small text-(--dim)">{n.author ?? "–"}, {fTime(s.locale, n.created_at)}</p></li>)}</ul></section>
          {can(s, "settings") && <details className="mt-12 border-t border-(--line) pt-4"><summary className="min-h-11 cursor-pointer font-medium">{a("Delete this person’s data", "Bu kişinin verilerini sil")}</summary><ActionForm action={deleteLead} className="grid gap-3" label={a("Delete", "Sil")}><input type="hidden" name="id" value={l.id} /><input type="hidden" name="ref" value={l.ref} /><p className="text-(--dim)">{a("For privacy requests. The inquiry, its notes and files are removed for good.", "Gizlilik talepleri için. Talep, notlar ve dosyalar kalıcı olarak silinir.")}</p><div><label className="lbl" htmlFor="typed">{a(`Type ${l.ref} to confirm`, `Onay için ${l.ref} yazın`)}</label><input id="typed" name="typed" required autoComplete="off" className="inp" /></div><Submit className="btn">{a("Delete for good", "Kalıcı olarak sil")}</Submit></ActionForm></details>}
        </div>
      </div>
    </>
  );
}
