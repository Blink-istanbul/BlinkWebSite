import "server-only";
import { system } from "./db";
import { ipHash } from "./crypto";
import { clientIp } from "./request";
import type { Session } from "./auth/types";

/** Append-only. The `authenticated` role can read this table (admins) but never write to it. */
export async function audit(actor: Session | null, action: string, entity: string, entityId?: string | null, meta: Record<string, unknown> = {}) {
  await system("insert into audit_log(actor_id, actor_email, action, entity, entity_id, meta, ip_hash) values ($1,$2,$3,$4,$5,$6,$7)",
    [actor?.userId ?? null, actor?.email ?? null, action, entity, entityId ?? null, JSON.stringify(meta), ipHash(await clientIp())]);
}
