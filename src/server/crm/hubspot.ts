import "server-only";
import { env } from "../env";

/** Contact basics only. Project descriptions, budgets and files stay in our own database. */
export async function pushToCrm(c: { ref: string; kind: string; name: string; email: string; phone?: string; company?: string; website?: string }) {
  if (!env.hubspotToken) return;
  const [firstname, ...rest] = c.name.split(" ");
  const r = await fetch("https://api.hubapi.com/crm/v3/objects/contacts/batch/upsert", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.hubspotToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ inputs: [{ idProperty: "email", id: c.email, properties: { email: c.email, firstname, lastname: rest.join(" "), phone: c.phone || "", company: c.company || "", website: c.website || "", lifecyclestage: "lead" } }] }),
  });
  if (!r.ok) console.error("[hubspot]", r.status, c.ref);
}
