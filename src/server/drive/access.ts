import "server-only";
import { asUser } from "../db";
import type { Session } from "../auth/types";
import { demoDrive } from "./demo";
import { googleDrive } from "./google";
import type { DriveAdapter, DriveFile } from "./types";

export type Mapping = { id: string; client_id: string; project_id: string | null; category: "project" | "archive" | "video" | "photo" | "document" | "contract"; label: string; provider: "demo" | "google"; folder_ref: string };
export const driveFor = (m: Pick<Mapping, "provider">): DriveAdapter => (m.provider === "google" ? googleDrive : demoDrive);
const UUID = /^[0-9a-f-]{36}$/i;

/** RLS answers this query: a mapping of another client simply does not exist for this user. */
export async function getMapping(s: Session, id: string): Promise<Mapping | null> {
  if (!UUID.test(id)) return null;
  const [m] = await asUser(s.userId, (sql) => sql<Mapping>("select id, client_id, project_id, category, label, provider, folder_ref from folder_mappings where id = $1", [id]));
  return m ?? null;
}

/**
 * The only way to reach a file. Knowing a file id is never enough:
 * 1. the user must be able to see the mapping (membership, and for contracts the permission, checked by the database)
 * 2. the file must really live below that mapping's folder (checked against the drive itself)
 */
export async function authorizeFile(s: Session, mappingId: string, fileId: string): Promise<{ mapping: Mapping; drive: DriveAdapter; file: DriveFile } | null> {
  const mapping = await getMapping(s, mappingId);
  if (!mapping) return null;
  const drive = driveFor(mapping);
  if (!(await drive.isInside(fileId, mapping.folder_ref))) return null;
  const file = await drive.get(fileId);
  return file ? { mapping, drive, file } : null;
}
