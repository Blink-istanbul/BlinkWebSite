import Link from "next/link";
import { notFound } from "next/navigation";
import { COLLECTIONS } from "@/cms/schema";
import { ActionForm, Submit } from "@/components/tools/ActionForm";
import { fTime, say } from "@/lib/say";
import { moveEntry } from "@/server/actions/cms";
import { requireStaff } from "@/server/auth";
import { listEntries } from "@/server/repos/admin";

const PAGE: Record<string, [string, string]> = { home: ["Home", "Ana sayfa"], agencies: ["For Agencies", "Ajanslar İçin"], studio: ["Studio", "Stüdyo"], lab: ["AI Lab", "AI Lab"], work: ["Work", "İşler"], capabilities: ["Capabilities", "Hizmetler"], process: ["How we work", "Nasıl çalışıyoruz"], notFound: ["Page not found", "Bulunamayan sayfa"], start: ["Start a Project", "Proje Başlat"], contact: ["Contact", "İletişim"], insights: ["Insights", "Yazılar"] };
export default async function Entries({ params }: { params: Promise<{ collection: string }> }) {
  const s = await requireStaff("content"), a = say(s.locale), { collection } = await params, def = COLLECTIONS[collection as keyof typeof COLLECTIONS], i = s.locale === "tr" ? 1 : 0; if (!Object.hasOwn(COLLECTIONS, collection)) notFound();
  const rows = await listEntries(s, collection), fixed = def.single || collection === "services";
  return (
    <>
      <Link href="/admin/content" className="inline-flex min-h-11 items-center"><span className="ln ln-in">{a("All content", "Tüm içerik")}</span></Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4"><h1 className="display t1">{def.name[i]}</h1>{!fixed && <Link href={`/admin/content/${collection}/new`} className="btn btn-p">{a("New entry", "Yeni kayıt")}</Link>}</div>
      {def.note && <p className="mt-5 max-w-[62ch]">{def.note[i]}</p>}
      <div className="mt-8 overflow-x-auto"><table className="tbl min-w-[40rem]"><thead><tr><th scope="col">{a("Title", "Başlık")}</th><th scope="col">{a("Status", "Durum")}</th><th scope="col">{a("Last change", "Son değişiklik")}</th>{!def.single && <th scope="col" className="text-right!">{a("Order", "Sıra")}</th>}</tr></thead>
        <tbody>{rows.map((r, n) => <tr key={r.id}><td><Link href={`/admin/content/${collection}/${r.id}`} className="row">{collection === "pages" ? PAGE[r.key]?.[i] ?? r.key : def.title(r.data)}</Link>{r.is_demo && <><br /><span className="text-(--dim)">{collection === "projects" ? a("Independent concept", "Bağımsız konsept") : a("Launch content", "Açılış içeriği")}</span></>}</td><td><span className="state" data-s={r.status === "published" ? "done" : "off"}>{r.status === "published" ? a("On the site", "Yayında") : a("Draft", "Taslak")}</span></td><td>{fTime(s.locale, r.updated_at)}<br /><span className="text-(--dim)">{r.editor ?? ""}</span></td>{!def.single && <td><ActionForm action={moveEntry} className="flex justify-end gap-2" label={a("Order", "Sıra")}><input type="hidden" name="id" value={r.id} /><Submit className="btn btn-x" name="dir" value="up" disabled={n === 0}>{a("Up", "Yukarı")}</Submit><Submit className="btn btn-x" name="dir" value="down" disabled={n === rows.length - 1}>{a("Down", "Aşağı")}</Submit></ActionForm></td>}</tr>)}</tbody></table></div>
      {!rows.length && <p className="py-6 text-(--dim)">{a("Nothing here yet.", "Henüz kayıt yok.")}</p>}
    </>
  );
}
