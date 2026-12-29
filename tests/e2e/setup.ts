import { account, db, TURKISH } from "./kit";
import festival from "./large";

/** The tests read English pages, so everybody starts in English. Two people exist once more in Turkish, the language the studio and its clients really use. */
export default async function setup() {
  await db("update profiles set locale = 'en'");
  for (const key of TURKISH) await db(`with old as (select * from profiles where username = $1),
      p as (insert into profiles(id, email, username, full_name, role, locale) select gen_random_uuid(), 'tr.' || email, $2, full_name, role, 'tr' from old returning id),
      c as (insert into demo_auth.credentials(user_id, password_hash) select p.id, x.password_hash from p, demo_auth.credentials x, old where x.user_id = old.id)
    insert into client_members(client_id, user_id, can_view_finance) select m.client_id, p.id, m.can_view_finance from p, client_members m, old where m.user_id = old.id`, [account(key.split("-")[0]).username, account(key).username]);
  await festival();
}
