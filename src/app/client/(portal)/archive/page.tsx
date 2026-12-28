import { Suspense } from "react";
import { Files } from "@/components/tools/Files";
import { say } from "@/lib/say";
import en from "@/messages/en.json";
import tr from "@/messages/tr.json";
import { requireClient, type Session } from "@/server/auth";
import { archiveList } from "@/server/files";
import { inArchive, readShelves } from "@/server/repos/portal";
import { portalTitled } from "@/server/title";

export const generateMetadata = portalTitled("Archive", "Arşiv");
async function Shelves({ s }: { s: Session }) {
  const a = say(s.locale), list = archiveList(s.locale, await readShelves(s, inArchive));
  return list.length ? <Files sections={list} locale={s.locale} player={(s.locale === "tr" ? tr : en).player} /> : <p className="mt-8 border-t border-(--line) pt-5 text-(--dim)">{a("Films and photos will appear here as soon as they are ready.", "Filmler ve fotoğraflar hazır oldukça burada görünecek.")}</p>;
}
/** Films and photos by name. The page is there at once, the list follows as soon as the drive has answered. */
export default async function Page() {
  const s = await requireClient(), a = say(s.locale);
  return <><h1 className="display t1">{a("Archive", "Arşiv")}</h1><Suspense fallback={<p role="status" className="mt-8 border-t border-(--line) pt-5 text-(--dim)">{a("Opening the archive…", "Arşiv açılıyor…")}</p>}><Shelves s={s} /></Suspense></>;
}
