import { Suspense } from "react";
import { Files } from "@/components/tools/Files";
import { say } from "@/lib/say";
import en from "@/messages/en.json";
import tr from "@/messages/tr.json";
import { requireClient, type Session } from "@/server/auth";
import { paperList } from "@/server/files";
import { inPapers, memberships, readShelves } from "@/server/repos/portal";
import { portalTitled } from "@/server/title";

export const generateMetadata = portalTitled("Documents", "Belgeler");
async function Index({ s }: { s: Session }) {
  const a = say(s.locale), [who, shelves] = await Promise.all([memberships(s), readShelves(s, inPapers)]);
  const list = paperList(s.locale, shelves, { many: who.length > 1 });
  return list.length ? <Files sections={list} locale={s.locale} player={(s.locale === "tr" ? tr : en).player} /> : <p className="mt-8 border-t border-(--line) pt-5 text-(--dim)">{a("Documents will appear here.", "Belgeler burada görünecek.")}</p>;
}
/** Contracts and project documents. Contracts are only there for people the studio has opened them to. */
export default async function Page() {
  const s = await requireClient(), a = say(s.locale);
  return <><h1 className="display t1">{a("Documents", "Belgeler")}</h1><Suspense fallback={<p role="status" className="mt-8 border-t border-(--line) pt-5 text-(--dim)">{a("Opening the documents…", "Belgeler açılıyor…")}</p>}><Index s={s} /></Suspense></>;
}
