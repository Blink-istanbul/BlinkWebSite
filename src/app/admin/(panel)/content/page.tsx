import Link from "next/link";
import { COLLECTIONS } from "@/cms/schema";
import { say } from "@/lib/say";
import { requireStaff } from "@/server/auth";
import { countEntries } from "@/server/repos/admin";
import { titled } from "@/server/title";

export const generateMetadata = titled("Content", "İçerik");
export default async function Content() {
  const s = await requireStaff("content"), a = say(s.locale), n = Object.fromEntries((await countEntries(s)).map((c) => [c.collection, c]));
  return (
    <>
      <h1 className="display t1">{a("Content", "İçerik")}</h1>
      <ul className="mt-10 border-t border-(--fg)">{Object.entries(COLLECTIONS).map(([k, c]) => <li key={k} className="border-b border-(--line)"><Link href={`/admin/content/${k}`} className="group flex min-h-20 flex-wrap items-center justify-between gap-x-6 py-3"><span className="display t2 group-hover:text-[#c23a00]">{c.name[s.locale === "tr" ? 1 : 0]}</span><span className="tabular-nums">{n[k]?.n ?? 0} {a("entries", "kayıt")}{n[k]?.drafts ? `, ${n[k].drafts} ${a("drafts", "taslak")}` : ""}</span></Link></li>)}</ul>
    </>
  );
}
