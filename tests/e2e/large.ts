import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { account, db } from "./kit";

/**
 * A client whose archive is larger than one answer of the site may be. In the copy for the tests that is 20 MB (scripts/e2e.mjs), on the real site 9 GB.
 * The numbers are bytes. "Master.mxf" is too large even by itself, "Seçki" is a folder like any other.
 */
export const HOME = "E2E Festival", FAIR = "WorldFood İstanbul", FILES: Record<string, number> = {
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`Gün 1/IMG_000${n}.jpg`, 2_000_000 + n])), "Gün 2/Drone Çekimi.mov": 12_000_000, "Gün 2/Kapak.jpg": 700_000, "Master.mxf": 26_000_000, "Notlar.txt": 900,
};
export const place = (...p: string[]) => path.join(process.cwd(), ".data", "drive", HOME, ...p);
/** Never the same twice, so that a byte in the wrong place is noticed. */
const noise = (name: string, size: number) => { const b = Buffer.alloc(size); let x = createHash("sha256").update(name).digest().readUInt32LE() | 1; for (let i = 0; i + 4 <= size; i += 4) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; b.writeInt32LE(x, i); } return b; };

export default async function festival() {
  for (const [f, size] of [...Object.entries(FILES).map(([k, v]) => [`${FAIR}/${k}`, v] as const), ["Seçki/Kapak.jpg", 400_000] as const]) { mkdirSync(path.dirname(place(f)), { recursive: true }); writeFileSync(place(f), noise(f, size)); }
  mkdirSync(place(FAIR, "Gün 2", "Boş"), { recursive: true });
  const [{ id }] = await db<{ id: string }>("insert into clients(slug, name) values ('e2e-festival', $1) on conflict (slug) do update set name = excluded.name returning id", [HOME]);
  await db("insert into folder_mappings(client_id, category, provider, folder_ref) values ($1, 'archive', 'demo', $2) on conflict do nothing", [id, `d_${createHash("sha256").update(HOME).digest("hex").slice(0, 28)}`]);
  for (const [key, locale] of [["halo-big", "en"], ["halo-buyuk", "tr"]]) await db(`with old as (select * from profiles where username = $1),
      p as (insert into profiles(id, email, username, full_name, role, locale) select gen_random_uuid(), $4 || '.' || email, $2, 'E2E Festival', role, $4 from old on conflict do nothing returning id),
      c as (insert into demo_auth.credentials(user_id, password_hash) select p.id, x.password_hash from p, demo_auth.credentials x, old where x.user_id = old.id)
    insert into client_members(client_id, user_id) select $3, id from p`, [account("halo").username, account(key).username, id, locale]);
}
