import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript, what runs before every build
import { gaps, insist, isLocal } from "../../scripts/ready.mjs";
// @ts-expect-error plain JavaScript, the settings for somebody else
import { forOthers } from "../../scripts/live/share.mjs";

const jwt = (role: string) => ["{}", JSON.stringify({ role }), "x"].map((p) => Buffer.from(p).toString("base64url")).join(".");
const good = {
  NEXT_PUBLIC_SITE_URL: "https://www.blink.test", DATABASE_URL: "postgresql://postgres.abc:0f9a@pooler.supabase.test:6543/postgres", DATABASE_SSL: "verify", DATABASE_CA_BASE64: "LS0t",
  NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.test", NEXT_PUBLIC_SUPABASE_ANON_KEY: "sb_publishable_1", SUPABASE_SERVICE_ROLE_KEY: "sb_secret_1", APP_SECRET: "x".repeat(32),
};
const bad = (change: Record<string, string>) => (gaps({ ...good, ...change }) as string[]).map((l) => l.split(":")[0]);

describe("settings before a build", () => {
  it("are fine when everything is there, in the old and the new spelling of the keys", () => {
    expect(gaps(good)).toEqual([]); expect(bad({ NEXT_PUBLIC_SUPABASE_ANON_KEY: jwt("anon"), SUPABASE_SERVICE_ROLE_KEY: jwt("service_role") })).toEqual([]);
    expect(bad({ NEXT_PUBLIC_SITE_URL: "http://localhost:4301" })).toEqual([]); // a look at the real data on this computer
  });
  it("name everything that is missing, and never a value", () => {
    const all = gaps({}) as string[]; expect(all.map((l) => l.split(":")[0])).toEqual(["NEXT_PUBLIC_SITE_URL", "DATABASE_URL", "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY", "APP_SECRET"]);
    const wrong = { ...good, APP_SECRET: "kisa-sir", DATABASE_SSL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "sb_secret_gizli" }; for (const l of gaps(wrong) as string[]) expect(l).not.toMatch(/kisa-sir|gizli_|sb_secret_gizli|0f9a/);
  });
  it("catch what would fail or leak later", () => {
    expect(bad({ NEXT_PUBLIC_SITE_URL: "http://www.blink.test" })).toEqual(["NEXT_PUBLIC_SITE_URL"]); expect(bad({ NEXT_PUBLIC_SITE_URL: "https://www.blink.test/" })).toEqual(["NEXT_PUBLIC_SITE_URL"]);
    expect(bad({ NEXT_PUBLIC_SITE_URL: "https://www.example.com" })).toEqual(["NEXT_PUBLIC_SITE_URL"]); expect(bad({ DATABASE_URL: "sb_secret_1" })).toContain("DATABASE_URL");
    expect(bad({ DATABASE_SSL: "" })).toEqual(["DATABASE_SSL"]); expect(bad({ DATABASE_CA_BASE64: "" })).toEqual(["DATABASE_CA_BASE64"]); expect(bad({ APP_SECRET: "short" })).toEqual(["APP_SECRET"]);
    for (const k of ["sb_secret_1", jwt("service_role")]) expect(bad({ NEXT_PUBLIC_SUPABASE_ANON_KEY: k })).toEqual(["NEXT_PUBLIC_SUPABASE_ANON_KEY"]);
    expect(bad({ SUPABASE_SERVICE_ROLE_KEY: "sb_publishable_1" })).toEqual(["SUPABASE_SERVICE_ROLE_KEY"]);
    expect(bad({ STORAGE_ADAPTER: "local" })).toEqual([]); expect(bad({ STORAGE_ADAPTER: "local", VERCEL: "1" })).toEqual(["STORAGE_ADAPTER"]);
  });
  it("stop the build with a sentence, not with a page of errors", async () => { await expect(insist({})).rejects.toThrow(/gerçek verilere bağlı değil[\s\S]*DATABASE_URL: yok[\s\S]*DEPLOYMENT\.md/); });
  it("tell this computer from the rest of the world", () => { expect(["postgresql://a:b@127.0.0.1:54611/blink", "http://localhost:4301", "https://www.blink.test", "", undefined].map((u) => isLocal(u))).toEqual([true, true, false, false, false]); });
});

describe("the settings for somebody who publishes the site", () => {
  it("send uploads to Supabase and keep everything else", () => {
    const text = forOthers('# BLINK\nNEXT_PUBLIC_SITE_URL=https://www.blink.test\nSTORAGE_ADAPTER=local\nUPLOAD_DIR=/var/lib/blink/uploads\nEMAIL_FROM="BLINK <hello@blink.test>"\n') as string;
    expect(text.split("\n").filter((l) => l && !l.startsWith("#"))).toEqual(["NEXT_PUBLIC_SITE_URL=https://www.blink.test", 'EMAIL_FROM="BLINK <hello@blink.test>"', "STORAGE_ADAPTER=supabase"]);
  });
});
