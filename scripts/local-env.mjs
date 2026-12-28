import { LOCAL_URL, loadEnv, migrate, startLocalPostgres } from "./lib-db.mjs";
import { seed } from "./seed.mjs";

/** Prepares database + demo data unless the developer brought their own DATABASE_URL. */
export async function prepare() {
  loadEnv();
  if (process.env.DATABASE_URL) return { stop: async () => {} };
  const db = await startLocalPostgres();
  process.env.DATABASE_URL = LOCAL_URL;
  (await migrate(LOCAL_URL, { demo: true })).forEach((l) => console.log(l));
  await seed(LOCAL_URL, { demo: true });
  return db;
}
