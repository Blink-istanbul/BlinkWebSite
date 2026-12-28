import { can, getSession } from "@/server/auth";
import { audit } from "@/server/audit";
import { asUser } from "@/server/db";
import { storage } from "@/server/storage";

export const dynamic = "force-dynamic";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession("admin");
  if (!s || !can(s, "leads")) return new Response(null, { status: 404 });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response(null, { status: 404 });
  const [f] = await asUser(s.userId, (sql) => sql<{ name: string; storage_key: string }>("select name, storage_key from lead_files where id = $1", [id]));
  const body = f && (await storage.open(f.storage_key));
  if (!body) return new Response(null, { status: 404 });
  await audit(s, "brief.download", "lead_files", id);
  // Visitor uploads are always downloaded, never opened in our origin.
  return new Response(body, { headers: { "Content-Type": "application/octet-stream", "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(f.name)}`, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" } });
}
