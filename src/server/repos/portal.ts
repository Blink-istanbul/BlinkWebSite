import "server-only";
import { cache } from "react";
import type { LogoInfo } from "@/components/tools/ClientLogo";
import type { L } from "@/content/types";
import { PHASES, type Task, type Update } from "@/lib/tasks";
import type { Session } from "../auth";
import { asUser } from "../db";
import { driveFor, type Mapping } from "../drive/access";
import type { Dir, Leaf } from "../drive/types";

/** Everything a client can see. No client id is ever taken from the browser: the database filters by the signed-in user. */
export type Membership = { client_id: string; name: string; can_view_finance: boolean; logo: LogoInfo | null };
export type PProject = { id: string; client_id: string; client: string; code: string; title: string; summary: L; status: string; starts_on: string | null; due_on: string | null; delivered_on: string | null };
export type PMapping = Mapping & { client: string; project: string | null; project_code: string | null };

/** What a page has to know about a logo. The picture itself comes from its own address. */
export const LOGO = "case when l.client_id is not null then json_build_object('width', l.width, 'height', l.height, 'look', l.look, 'v', (extract(epoch from l.updated_at) * 1000)::bigint::text) end";
export const memberships = cache((s: Session) => asUser(s.userId, (q) => q<Membership>(`select m.client_id, c.name, m.can_view_finance, ${LOGO} logo from client_members m join clients c on c.id = m.client_id left join client_logos l on l.client_id = c.id where m.user_id = $1 order by c.name`, [s.userId])));
/** What is due next stands first, then what has no date yet. What is over comes last, the newest first. */
export const listProjects = cache((s: Session) => asUser(s.userId, (q) => q<PProject>("select p.id, p.client_id, c.name client, p.code, p.title, p.summary, p.status, p.starts_on, p.due_on, p.delivered_on from projects p join clients c on c.id = p.client_id order by (p.status in ('completed','archived')), (case when p.status in ('completed','archived') then p.delivered_on end) desc nulls last, p.due_on nulls last, p.created_at, p.code")));
/** What a step of the plan says, and the order in which steps are read: stage by stage, and in each one as the studio has sorted them. */
export const TASK = "t.id, t.project_id, t.phase, t.status, t.title_en, t.title_tr, t.note_en, t.note_tr, t.owner, t.link, t.starts_on, t.due_on, t.total, t.ready", INORDER = `array_position(array[${PHASES.map((k) => `'${k}'`).join(",")}], t.phase), t.sort, t.created_at`;
export const listTasks = cache((s: Session) => asUser(s.userId, (q) => q<Task>(`select ${TASK} from project_tasks t order by ${INORDER}`)));
export const listUpdates = cache((s: Session) => asUser(s.userId, (q) => q<Update>("select id, project_id, lang, body, created_at from project_updates order by created_at desc")));
export const listMappings = cache((s: Session) => asUser(s.userId, (q) => q<PMapping>("select f.id, f.client_id, f.project_id, f.category, f.label, f.provider, f.folder_ref, c.name client, p.title project, p.code project_code from folder_mappings f join clients c on c.id = f.client_id left join projects p on p.id = f.project_id order by p.starts_on desc nulls last, f.created_at")));

/** One language is enough. Whoever reads the other one gets the text that is there. */
export const aboutOf = (p: { summary: L }, l: "en" | "tr") => p.summary[l] || p.summary.en || p.summary.tr;
/** Work that is over. Everything else is still moving. */
export const isDone = (p: { status: string }) => p.status === "completed" || p.status === "archived";

/** `folders` are all the ones below the connected folder, also while they are empty. */
export type Shelf = { mapping: Pick<PMapping, "id" | "label" | "category" | "project_id" | "project" | "client_id" | "client" | "provider">; files: Leaf[]; folders: Dir[]; failed: boolean; more: boolean };
/** Everything inside the connected folders one asks for. A drive that doesn't answer never takes the page down. */
export async function readShelves(s: Session, want: (m: PMapping) => boolean): Promise<Shelf[]> {
  const all = await listMappings(s), own = new Set(all.map((m) => m.folder_ref));
  return Promise.all(all.filter(want).map(async (m): Promise<Shelf> => {
    const { folder_ref: _, project_code: __, ...mapping } = m;
    try {
      const { files, folders, more } = await driveFor(m).tree(m.folder_ref);
      // A folder in here that is connected by itself has its own place, and nothing in it is listed twice.
      const here = (x: { via: string[] }) => !x.via.some((id) => own.has(id));
      return { mapping, files: files.filter(here), folders: more ? [] : folders.filter((d) => here(d) && !own.has(d.id)), failed: false, more };
    } catch (e) { console.error("[drive]", e instanceof Error ? e.message : e); return { mapping, files: [], folders: [], failed: true, more: false }; }
  }));
}
type Kind = { category: string };
export const inArchive = (m: Kind) => ["project", "archive", "video", "photo"].includes(m.category);
export const inPapers = (m: Kind) => ["project", "document", "contract"].includes(m.category);
const MEDIA = /^(image|video)\//;
/** A folder for a whole project feeds two tabs: films and photos go to the archive, everything else to the documents. Every other folder stays in one piece. */
const split = (shelves: Shelf[], here: (m: Kind) => boolean, media: boolean) => shelves.filter((s) => here(s.mapping)).map((s) => (s.mapping.category === "project" ? { ...s, files: s.files.filter((f) => MEDIA.test(f.mime) === media) } : s));
export const archiveOf = (shelves: Shelf[]) => split(shelves, inArchive, true);
export const papersOf = (shelves: Shelf[]) => split(shelves, inPapers, false);
