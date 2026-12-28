import "server-only";
import type { Locale } from "@/content/types";
import { getSettings } from "./content";
/** Words for the keys a lead stores. Admin copy follows the language of the person reading, not of the visitor. */
export async function leadLabels(locale: Locale) {
  const m = (locale === "tr" ? await import("@/messages/tr.json") : await import("@/messages/en.json")).default as unknown as Record<string, Record<string, string>>, { budgets } = await getSettings();
  return { need: (k: string) => m.needs[k] ?? k, timeline: (k: string | null) => (k ? m.timeline[k] ?? k : "–"), model: (k: string) => m.models[k] ?? k, budget: (k: string | null, cur: string | null) => (k ? [...budgets[cur === "TRY" ? "try" : "usd"], ...budgets.usd, ...budgets.try].find((b) => b.value === k)?.label ?? k : "–") };
}
