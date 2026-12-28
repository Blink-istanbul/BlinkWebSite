#!/usr/bin/env node
/**
 * Creates the first Super Admin on a real Supabase project.
 *   npm run admin:create -- you@company.com "Full Name"
 * Sends a Supabase invitation; the person chooses their own password. No password is ever typed here.
 */
import { createClient } from "@supabase/supabase-js";
import { connect, loadEnv } from "./lib-db.mjs";

loadEnv();
const [email, name = ""] = process.argv.slice(2);
const { DATABASE_URL, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SITE_URL } = process.env;
if (!email || !DATABASE_URL || !NEXT_PUBLIC_SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !NEXT_PUBLIC_SITE_URL) {
  console.error('Usage: npm run admin:create -- you@company.com "Full Name"\nNeeds DATABASE_URL, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SITE_URL in the environment or .env.local.'); process.exit(1);
}
const sb = createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const { data, error } = await sb.auth.admin.inviteUserByEmail(email.toLowerCase(), { redirectTo: `${NEXT_PUBLIC_SITE_URL}/api/auth/callback?next=/admin/reset` });
if (error) { console.error("Supabase:", error.message); process.exit(1); }
const c = await connect(DATABASE_URL);
const { rows: [{ username }] } = await c.query("insert into profiles(id, email, full_name, role) values ($1,$2,$3,'super_admin') on conflict (id) do update set role = 'super_admin', active = true returning username", [data.user.id, email.toLowerCase(), name]);
await c.end();
console.log(`Invitation sent to ${email}. They become Super Admin after choosing a password.\nUsername: ${username} (the email address works too)`);
