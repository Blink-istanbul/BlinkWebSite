import { afterEach, describe, expect, it, vi } from "vitest";
import { leadSchema, metaSchema } from "@/lib/lead-schema";
import { aperture, lid } from "@/lib/lids";

const person = { fullName: "Test Person", email: " Someone@Example.com ", phone: "", privacy: true };
const project = { kind: "project", needs: ["film"], company: "Example", website: "example.com", description: "A film about a very quiet elevator.", budget: "discuss", timeline: "flexible", ...person };
describe("inquiries", () => {
  it("accepts a complete brief and normalizes the address", () => { const r = leadSchema.parse(project); expect(r.email).toBe("someone@example.com"); });
  it.each([["needs", []], ["description", "short"], ["budget", ""], ["timeline", "someday"], ["email", "nope"], ["privacy", false], ["website", "javascript:alert(1)"]])("refuses a bad %s", (k, v) => { const r = leadSchema.safeParse({ ...project, [k]: v }); expect(r.success).toBe(false); expect(r.error!.issues[0].path[0]).toBe(k); });
  it("refuses a filled honeypot", () => { const m = { locale: "en", key: crypto.randomUUID(), startedAt: 1, trap: "" }; expect(metaSchema.safeParse(m).success).toBe(true); expect(metaSchema.safeParse({ ...m, trap: "x" }).success).toBe(false); });
});

describe("demo mode", () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });
  const load = async (e: Record<string, string>) => { vi.resetModules(); for (const k of ["VERCEL", "FLY_APP_NAME", "RENDER", "RAILWAY_ENVIRONMENT", "K_SERVICE", "BLINK_LOCAL_PREVIEW", "AUTH_ADAPTER", "EMAIL_ADAPTER", "DRIVE_ADAPTER", "STORAGE_ADAPTER", "APP_SECRET"]) vi.stubEnv(k, ""); for (const [k, v] of Object.entries(e)) vi.stubEnv(k, v); return import("@/server/env"); };
  const local = { NODE_ENV: "development", NEXT_PUBLIC_SITE_URL: "http://localhost:4300", DATABASE_URL: "postgresql://a:b@127.0.0.1:54611/blink" };
  it("runs on a developer machine", async () => { const m = await load(local); expect(m.demoAllowed()).toBe(true); expect(m.env.auth).toBe("demo"); });
  it.each([
    ["a real domain", { NEXT_PUBLIC_SITE_URL: "https://blink.example" }], ["a remote database", { DATABASE_URL: "postgresql://a:b@db.example.com/blink" }], ["Vercel", { VERCEL: "1" }],
    ["a production build", { NODE_ENV: "production" }], ["a look-alike host", { NEXT_PUBLIC_SITE_URL: "https://localhost.evil.com" }], ["no database", { DATABASE_URL: "" }],
  ])("is impossible with %s, even when demo adapters are requested", async (_n, e) => {
    const m = await load({ ...local, AUTH_ADAPTER: "demo", EMAIL_ADAPTER: "outbox", DRIVE_ADAPTER: "demo", ...e } as Record<string, string>);
    expect(m.demoAllowed()).toBe(false); expect([m.env.auth, m.env.email, m.env.drive]).toEqual(["supabase", "resend", "google"]); expect(() => m.appSecret()).toThrow();
  });
  it("sends links to the panels' own addresses once they have some", async () => {
    expect((await load(local)).panelUrl("client")).toBe("http://localhost:4300"); const m = await load({ ...local, NEXT_PUBLIC_SITE_URL: "https://www.example.com", PANEL_DOMAIN: "example.com" }); expect([m.panelUrl("client"), m.panelUrl("admin")]).toEqual(["https://client.example.com", "https://admin.example.com"]);
  });
  it("only answers loopback hosts", async () => { const { isLoopbackHost } = await load(local); expect(isLoopbackHost("localhost:4300")).toBe(true); expect(isLoopbackHost("client.localhost:4300")).toBe(true); expect(isLoopbackHost("blink.example")).toBe(false); expect(isLoopbackHost("localhost.evil.com")).toBe(false); expect(isLoopbackHost(null)).toBe(false); });
});

describe("eyelids", () => {
  const ys = (p: string) => p.slice(8, -1).split(", ").map((xy) => Number(xy.split(" ")[1].replace("%", "")));
  it("close completely and open completely", () => { expect(Math.max(...ys(lid(1, "top")))).toBeGreaterThanOrEqual(50); expect(Math.min(...ys(lid(1, "bottom")))).toBeLessThanOrEqual(50); expect(Math.max(...ys(lid(0, "top")))).toBeLessThanOrEqual(0); });
  it("keep the same number of points, so they can be animated", () => { const n = (p: number) => aperture(p).split(",").length; expect(n(0)).toBe(n(0.5)); expect(n(0.5)).toBe(n(1)); });
});
