import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

/** A stand-in for the account service of Supabase. It answers like the real one and remembers what it was asked. */
type Asked = { method: string; path: string; key: unknown; body: Record<string, unknown> };
const asked: Asked[] = [], conf = { supabaseUrl: "", supabaseAnonKey: "anon", supabaseServiceKey: "service" }, system = vi.fn(async (..._a: unknown[]) => [] as unknown[]), ID = "3f0f7d5e-6f0a-4c55-9d43-0d5f5a0b9f11";
let server: Server, refuse = false;
const jar = new Map<string, string>(), put = (name: string, value: string, o?: { maxAge?: number }) => { if (o?.maxAge === 0) jar.delete(name); else jar.set(name, value); };
vi.mock("@/server/env", () => ({ env: conf, panelUrl: (p: string) => `https://${p}.example.com` })); vi.mock("@/server/db", () => ({ system })); vi.mock("next/headers", () => ({ cookies: async () => ({ getAll: () => [...jar].map(([name, value]) => ({ name, value })), set: put }) }));
const { supabaseAuth: auth } = await import("@/server/auth/supabase");

beforeAll(async () => {
  server = createServer(async (req, res) => {
    let text = ""; for await (const b of req) text += b; asked.push({ method: req.method!, path: req.url!, key: req.headers.apikey, body: text ? JSON.parse(text) : {} });
    res.setHeader("content-type", "application/json"); if (refuse) { res.statusCode = 422; res.end(JSON.stringify({ code: 422, error_code: "email_exists", msg: "A user with this email address has already been registered" })); return; }
    const user = { id: ID, aud: "authenticated", role: "authenticated", email: "x@panel.invalid", app_metadata: {}, user_metadata: {}, created_at: "2026-12-28T00:00:00Z" };
    if (req.url!.includes("/logout")) { res.statusCode = 204; res.end(); return; }
    res.end(JSON.stringify(req.url!.includes("/token") ? { access_token: `a.${asked.length}.c`, token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: `r${asked.length}`, user } : user));
  });
  await new Promise<void>((r) => { server.listen(0, "127.0.0.1", r); }); conf.supabaseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise((r) => { server.close(r); server.closeAllConnections(); }));
beforeEach(() => { asked.length = 0; refuse = false; jar.clear(); system.mockClear(); });

/** What was changed. The library may look something up before it does so. */
const changes = () => asked.filter((r) => r.method !== "GET").map((r) => `${r.method} ${r.path}`);

describe("accounts at Supabase", () => {
  it("are opened with the password of the studio, confirmed at once, so that nobody gets a mail", async () => {
    const stored: string[] = []; expect(await auth.create("x@panel.invalid", "kahve-deniz-kartal-748", "kadooglu", async (id) => { stored.push(id); })).toBe(ID); expect(stored).toEqual([ID]);
    expect(asked).toEqual([{ method: "POST", path: "/auth/v1/admin/users", key: "service", body: { email: "x@panel.invalid", password: "kahve-deniz-kartal-748", email_confirm: true, user_metadata: { username: "kadooglu" } } }]);
  });
  it("disappear again when the profile can't be stored, and the reason is passed on", async () => {
    await expect(auth.create("x@panel.invalid", "kahve-deniz-kartal-748", "kadooglu", async () => { throw new Error("duplicate key"); })).rejects.toThrow("duplicate key"); expect(changes()).toEqual(["POST /auth/v1/admin/users", `DELETE /auth/v1/admin/users/${ID}`]);
  });
  it("aren't stored here when Supabase refuses", async () => { refuse = true; const store = vi.fn(); await expect(auth.create("x@panel.invalid", "kahve-deniz-kartal-748", "kadooglu", store)).rejects.toThrow(/already been registered/); expect(store).not.toHaveBeenCalled(); });
  it("get another password, and every open visit ends", async () => {
    await auth.assignPassword(ID, "limon-vapur-orman-204"); expect(asked).toMatchObject([{ method: "PUT", path: `/auth/v1/admin/users/${ID}`, key: "service", body: { password: "limon-vapur-orman-204" } }]); expect(system).toHaveBeenCalledWith(expect.stringContaining("delete from auth.sessions"), [ID]);
    // Where the database role may not touch the sessions, the password counts all the same.
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {}); system.mockRejectedValueOnce(new Error("permission denied for table sessions")); await expect(auth.assignPassword(ID, "limon-vapur-orman-204")).resolves.toBeUndefined(); expect(quiet).toHaveBeenCalled(); quiet.mockRestore();
    refuse = true; system.mockClear(); await expect(auth.assignPassword(ID, "x")).rejects.toThrow(); expect(system).not.toHaveBeenCalled();
  });
  it("get their links to the address of their own panel", async () => {
    await auth.invite("n@e.test", "client", "tr", "yeni", async () => {}); await auth.requestReset("n@e.test", "admin", "tr");
    expect(asked.map((r) => new URL(r.path, "http://x")).map((u) => [u.pathname, u.searchParams.get("redirect_to")])).toEqual([["/auth/v1/invite", "https://client.example.com/api/auth/callback?next=/client/reset"], ["/auth/v1/recover", "https://admin.example.com/api/auth/callback?next=/admin/reset"]]);
  });
  it("are removed for good", async () => { await auth.remove(ID); expect(changes()).toEqual([`DELETE /auth/v1/admin/users/${ID}`]); });
});

describe("a session at Supabase", () => {
  it("belongs to one panel: signing in and out there leaves the other one alone", async () => {
    expect([await auth.currentUserId("client"), await auth.currentUserId("admin")]).toEqual([null, null]); expect(asked).toEqual([]);
    expect(await auth.signIn("client", "x@panel.invalid", "one")).toEqual({ ok: true }); expect([...jar.keys()]).toEqual(["sb-client"]); expect([await auth.currentUserId("client"), await auth.currentUserId("admin")]).toEqual([ID, null]);
    const first = jar.get("sb-client"); expect(await auth.signIn("admin", "y@blink.test", "two")).toEqual({ ok: true }); expect([...jar.keys()].sort()).toEqual(["sb-client", "sb-studio"]); expect(jar.get("sb-client")).toBe(first);
    // Only the session of this browser ends. Others may be signed in with the same account.
    asked.length = 0; await auth.signOut("client"); expect(changes()).toEqual(["POST /auth/v1/logout?scope=local"]); expect([...jar.keys()]).toEqual(["sb-studio"]); expect([await auth.currentUserId("client"), await auth.currentUserId("admin")]).toEqual([null, ID]);
  });
  it("isn't touched when somebody only looks whether a password is right", async () => {
    await auth.signIn("client", "x@panel.invalid", "one"); const open = [...jar]; asked.length = 0;
    expect(await auth.check("x@panel.invalid", "one")).toEqual({ ok: true }); expect(changes()).toEqual(["POST /auth/v1/token?grant_type=password", "POST /auth/v1/logout?scope=local"]); expect([...jar]).toEqual(open);
    asked.length = 0; refuse = true; expect(await auth.check("x@panel.invalid", "two")).toEqual({ ok: false }); expect(changes()).toEqual(["POST /auth/v1/token?grant_type=password"]); expect([...jar]).toEqual(open);
  });
});
