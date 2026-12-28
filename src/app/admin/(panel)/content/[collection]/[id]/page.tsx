import Link from "next/link";
import { notFound } from "next/navigation";
import { blank, COLLECTIONS, type Data } from "@/cms/schema";
import { Editor } from "@/components/admin/Editor";
import { ActionForm, Submit } from "@/components/tools/ActionForm";
import type { L } from "@/content/types";
import { say } from "@/lib/say";
import { deleteEntry, fieldsFor } from "@/server/actions/cms";
import { requireStaff } from "@/server/auth";
import { getPages } from "@/server/content";
import { getEntry, listMedia } from "@/server/repos/admin";

export default async function Entry({ params }: { params: Promise<{ collection: string; id: string }> }) {
  const s = await requireStaff("content"), a = say(s.locale), { collection, id } = await params; if (!Object.hasOwn(COLLECTIONS, collection)) notFound();
  const name = collection as keyof typeof COLLECTIONS, def = COLLECTIONS[name], fresh = id === "new", row = fresh ? null : await getEntry(s, id);
  if (fresh ? def.single || name === "services" : row?.collection !== collection) notFound();
  const [fields, media, pages] = await Promise.all([fieldsFor(name, row?.key ?? ""), listMedia(s), name === "pages" ? getPages() : null]);
  const data = (pages && row ? (pages as unknown as Record<string, Data>)[row.key] : row?.data) ?? blank(fields), slug = data.slug as L | undefined;
  const preview = def.route && slug ? `/api/admin/preview?to=${encodeURIComponent(`${def.route.replace("[slug]", slug.en)}`)}` : name === "pages" ? `/api/admin/preview?to=${encodeURIComponent({ home: "/", agencies: "/for-agencies", studio: "/studio", lab: "/ai-lab", work: "/work", capabilities: "/capabilities", start: "/start-a-project", contact: "/contact", insights: "/insights" }[row!.key] ?? "/")}` : null;
  return (
    <>
      <Link href={`/admin/content/${collection}`} className="inline-flex min-h-11 items-center"><span className="ln ln-in">{def.name[s.locale === "tr" ? 1 : 0]}</span></Link>
      <h1 lang={fresh ? s.locale : "en"} className="display t1 mb-6 mt-3 break-words">{fresh ? a("New entry", "Yeni kayıt") : name === "pages" ? row!.key : def.title(data)}</h1>
      <Editor key={row?.id ?? "new"} id={row?.id ?? null} collection={collection} entryKey={row?.key ?? ""} status={row?.status ?? "draft"} fields={fields} initial={data} locale={s.locale} preview={preview} lib={media.map((m) => ({ id: m.id, src: m.data.path, video: m.kind === "video" }))} />
      {row && !def.single && name !== "services" && <div className="mt-20 border-t border-(--line) pt-5"><ActionForm action={deleteEntry} label={a("Delete", "Sil")}><input type="hidden" name="id" value={row.id} /><Submit className="btn" confirm={a("Delete this entry for good? “Take offline” keeps it as a draft.", "Bu kayıt kalıcı olarak silinsin mi? “Yayından kaldır” kaydı taslak olarak saklar.")}>{a("Delete for good", "Kalıcı olarak sil")}</Submit></ActionForm></div>}
    </>
  );
}
