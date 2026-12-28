"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clean, COLLECTIONS, infer, type Data, type F } from "@/cms/schema";
import type { Result } from "@/components/tools/ActionForm";
import { defaultSettings } from "@/content/settings";
import { audit } from "../audit";
import type { Session } from "../auth";
import { asUser } from "../db";
import { act, Problem } from "./kit";

/** Public pages are static; one save refreshes all of them, in both languages. */
const publish = () => revalidatePath("/", "layout");
export async function fieldsFor(collection: keyof typeof COLLECTIONS, key: string): Promise<F[]> {
  if (collection !== "pages") return COLLECTIONS[collection].fields;
  const { pages } = await import("@/content/pages"), shape = (pages as Record<string, object>)[key];
  return shape ? Object.entries(shape).map(([k, v]) => infer(k, v)) : [];
}

const Entry = z.object({ id: z.uuid().nullable(), collection: z.enum(Object.keys(COLLECTIONS) as [keyof typeof COLLECTIONS]), key: z.string().max(120), status: z.enum(["draft", "published"]), data: z.record(z.string(), z.unknown()) });
export async function saveEntry(input: z.infer<typeof Entry>): Promise<Result & { id?: string }> {
  let id: string | undefined;
  const r = await act("content", async (s, a) => {
    const d = Entry.parse(input), def = COLLECTIONS[d.collection], { data, problems } = clean(await fieldsFor(d.collection, d.key), d.data);
    if (d.status === "published" && problems.length) throw new Problem(`${a("Missing before it can be published", "Yayınlanmadan önce eksik")}: ${problems.slice(0, 6).join(" · ")}${problems.length > 6 ? ` +${problems.length - 6}` : ""}`);
    if (JSON.stringify(data).length > 400_000) throw new Problem(a("This entry is too large.", "Bu kayıt fazla büyük."));
    // Fixed documents keep their key; the rest follow their address or name.
    const key = def.single || d.collection === "services" ? d.key || def.key(data) : def.key(data) || d.key;
    if (!key) throw new Problem(a("Give it a title and an address first.", "Önce başlık ve adres girin."));
    if (!d.id && def.single) throw new Problem(a("New entries aren’t possible here.", "Buraya yeni kayıt eklenemez."));
    await unique(s, d.collection, d.id, data, a);
    const [row] = await asUser(s.userId, (q) => d.id
      ? q<{ id: string }>("update cms_entries set data = $2, status = $3, key = $4, updated_by = $5, updated_at = now() where id = $1 returning id", [d.id, JSON.stringify(data), d.status, key, s.userId])
      : q<{ id: string }>("insert into cms_entries(collection, key, status, data, updated_by, sort) values ($1,$2,$3,$4,$5,(select coalesce(max(sort),0)+1 from cms_entries where collection = $1)) returning id", [d.collection, key, d.status, JSON.stringify(data), s.userId]));
    if (!row) throw Object.assign(new Error("rls"), { code: "42501" });
    id = row.id; await audit(s, d.id ? "content.update" : "content.create", d.collection, key, { status: d.status }); publish();
    return d.status === "published" ? a("Saved. It’s on the site.", "Kaydedildi. Sitede yayında.") : a("Draft saved.", "Taslak kaydedildi.");
  });
  return { ok: Boolean(r?.ok), message: r?.message ?? "", id };
}
async function unique(s: Session, collection: string, id: string | null, data: Data, a: (en: string, tr: string) => string) {
  const x = data.slug as { en: string; tr: string } | undefined; if (!x) return;
  const [hit] = await asUser(s.userId, (q) => q("select 1 from cms_entries where collection = $1 and id is distinct from $2 and (data->'slug'->>'en' = $3 or data->'slug'->>'tr' = $4)", [collection, id, x.en, x.tr]));
  if (hit) throw new Problem(a("Another entry already uses this address.", "Bu adresi başka bir kayıt kullanıyor."));
}
const Id = z.object({ id: z.uuid() });
export async function moveEntry(_: Result, f: FormData): Promise<Result> {
  return act("content", async (s, a) => {
    const { id } = Id.parse({ id: f.get("id") }), up = f.get("dir") === "up";
    await asUser(s.userId, async (q) => {
      const [me] = await q<{ collection: string }>("select collection from cms_entries where id = $1", [id]); if (!me) return;
      const rows = await q<{ id: string }>("select id from cms_entries where collection = $1 order by sort, created_at", [me.collection]), i = rows.findIndex((r) => r.id === id), j = i + (up ? -1 : 1);
      if (j < 0 || j >= rows.length) return; [rows[i], rows[j]] = [rows[j], rows[i]];
      await q("update cms_entries c set sort = x.n from (select unnest($1::uuid[]) id, generate_series(1, $2::int) n) x where c.id = x.id", [rows.map((r) => r.id), rows.length]);
    });
    publish(); return a("Order saved.", "Sıra kaydedildi.");
  });
}
export async function deleteEntry(_: Result, f: FormData): Promise<Result> {
  return act("content", async (s) => {
    const { id } = Id.parse({ id: f.get("id") });
    const [row] = await asUser(s.userId, (q) => q<{ collection: string; key: string }>("delete from cms_entries where id = $1 and collection not in ('pages','legal','services') returning collection, key", [id]));
    if (!row) throw Object.assign(new Error("rls"), { code: "42501" });
    await audit(s, "content.delete", row.collection, row.key); publish(); redirect(`/admin/content/${row.collection}`);
  });
}

// ───────────────────────────── media
const Media = z.object({ id: z.string().regex(/^[a-z0-9][a-z0-9-]*$/), alt_en: z.string().trim().min(1).max(300), alt_tr: z.string().trim().min(1).max(300), source: z.string().trim().max(300), license: z.string().trim().max(300), approval: z.enum(["demo", "pending", "approved"]), provider: z.enum(["", "local", "mux", "cloudflare"]), playbackId: z.string().trim().regex(/^[A-Za-z0-9_-]*$/).max(120), hd: z.string().trim().regex(/^(\/[\w\-./]+)?$/).max(300), sd: z.string().trim().regex(/^(\/[\w\-./]+)?$/).max(300), duration: z.coerce.number().min(0).max(36000), captions: z.string().trim().regex(/^(\/[\w\-./]+)?$/).max(300) });
export async function saveMedia(_: Result, f: FormData): Promise<Result> {
  return act("media", async (s, a) => {
    const d = Media.parse(Object.fromEntries(f)), video = Boolean(d.provider) && (d.provider === "local" ? Boolean(d.hd) : Boolean(d.playbackId));
    if (d.provider && !video) throw new Problem(a("A film needs a file address or a playback ID.", "Film için dosya adresi ya da playback ID gerekli."));
    const patch = { alt: { en: d.alt_en, tr: d.alt_tr }, source: d.source, license: d.license, approval: d.approval, provider: video ? d.provider : undefined, playbackId: video && d.provider !== "local" ? d.playbackId : null, video: video && d.provider === "local" ? { hd: d.hd, sd: d.sd || d.hd } : null, duration: d.duration || null, captions: d.captions || null };
    const [row] = await asUser(s.userId, (q) => q("update media_assets set data = data || $2::jsonb, kind = $3, updated_by = $4, updated_at = now() where id = $1 returning id", [d.id, JSON.stringify(patch), video ? "video" : "image", s.userId]));
    if (!row) throw Object.assign(new Error("rls"), { code: "42501" });
    await audit(s, "media.update", "media_assets", d.id); publish(); return a("Saved.", "Kaydedildi.");
  });
}

// ───────────────────────────── settings
const url = z.string().trim().max(300).refine((v) => v === "" || /^https:\/\/[^\s]+$/.test(v), "url"), str = (n: number) => z.string().trim().max(n);
const lines = (v: FormDataEntryValue | null) => String(v ?? "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 12);
export async function saveSettings(_: Result, f: FormData): Promise<Result> {
  return act("settings", async (s, a) => {
    const part = z.enum(["contact", "showreel", "budgets", "seo", "visibility", "legal"]).parse(f.get("part")), g = (k: string) => f.get(k) ?? "";
    let value: unknown;
    if (part === "contact") {
      const time = z.string().trim().regex(/^(([01]\d|2[0-3]):[0-5]\d)?$/, a("the opening hours", "çalışma saatleri")), opens = time.parse(g("opens")), closes = time.parse(g("closes"));
      if (!opens !== !closes || (opens && opens >= closes)) throw new Problem(a("Opening hours need a start and a later end. Or leave both empty.", "Çalışma saatlerinde açılış ve daha geç bir kapanış olmalı. Ya da ikisini de boş bırakın."));
      value = { email: z.string().trim().toLowerCase().pipe(z.email()).parse(g("email")), phone: str(40).parse(g("phone")), street: str(160).parse(g("street")), district: str(60).parse(g("district")), postal: z.string().trim().regex(/^(\d{5})?$/, a("the postal code, five digits", "posta kodu, beş rakam")).parse(g("postal")), opens, closes,
        map: url.refine((v) => v === "" || /^https:\/\/([\w-]+\.)*(google(\.[a-z]{2,3}){1,2}|goo\.gl|g\.page|g\.co|share\.google)\//.test(v), a("the Google Maps link", "Google Haritalar bağlantısı")).parse(g("map")),
        geo: z.string().trim().regex(/^(-?\d{1,2}\.\d+, ?-?\d{1,3}\.\d+)?$/, a("the position, like 41.0000, 29.0000", "konum, örneğin 41.0000, 29.0000")).parse(g("geo")), city: { en: str(120).min(1).parse(g("city_en")), tr: str(120).min(1).parse(g("city_tr")) }, calendly: url.refine((v) => v === "" || v.startsWith("https://calendly.com/"), "Calendly").parse(g("calendly")), social: Object.fromEntries(Object.keys(defaultSettings.contact.social).map((k) => [k, url.parse(g(k))])) };
    }
    if (part === "showreel") value = { loop: str(80).min(1).parse(g("loop")), full: str(80).min(1).parse(g("full")) };
    if (part === "seo") value = { title: { en: str(120).min(1).parse(g("title_en")), tr: str(120).min(1).parse(g("title_tr")) }, description: { en: str(300).min(1).parse(g("description_en")), tr: str(300).min(1).parse(g("description_tr")) } };
    if (part === "visibility") value = { demo: g("demo") === "on" };
    if (part === "legal") value = { reviewed: g("reviewed") === "on" };
    if (part === "budgets") {
      // One range per line. The stored key is what the lead keeps, so existing keys survive a change of wording by position.
      const old = JSON.parse(str(6000).parse(g("old"))) as { usd: { value: string }[]; try: { value: string }[] };
      const make = (k: "usd" | "try") => { const l = lines(g(k)); if (l.length < 2) throw new Problem(a("At least two ranges, please.", "En az iki aralık girin.")); return l.map((label, i) => ({ value: i === l.length - 1 ? "discuss" : (old[k][i]?.value !== "discuss" && old[k][i]?.value) || `${k}-${i + 1}`, label: label.slice(0, 60) })); };
      value = { usd: make("usd"), try: make("try") };
    }
    const [row] = await asUser(s.userId, (q) => q("insert into settings(key, value, is_public) values ($1,$2,true) on conflict (key) do update set value = excluded.value, updated_at = now() returning key", [part, JSON.stringify(value)]));
    if (!row) throw Object.assign(new Error("rls"), { code: "42501" });
    await audit(s, "settings.update", "settings", part); publish(); return a("Saved. The site is updated.", "Kaydedildi. Site güncellendi.");
  });
}
