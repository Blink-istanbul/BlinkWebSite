import type { Collection } from "@/server/content";

/** Describes every editable collection once. The admin draws its forms from this and the server validates with it. */
type T2 = [en: string, tr: string];
type Base = { k: string; label: T2; hint?: T2; opt?: boolean };
export type F =
  | (Base & { t: "text" | "area" | "md" | "slug"; l?: boolean })
  | (Base & { t: "number" | "date" | "bool" | "media" })
  | (Base & { t: "select" | "multi"; options: [string, ...T2][] })
  | (Base & { t: "tags" }) // string[], one per line
  | (Base & { t: "lines" }) // { en: string[], tr: string[] }, one per line
  | (Base & { t: "group"; of: F[] })
  | (Base & { t: "list"; of: F[] })
  | (Base & { t: "blocks" });
export type Data = Record<string, unknown>;

const L = (k: string, en: string, tr: string, t: "text" | "area" | "md" | "slug" = "text", x: Partial<Base> = {}): F => ({ k, t, l: true, label: [en, tr], ...x });
const X = (k: string, t: "text" | "number" | "date" | "bool" | "media" | "tags" | "lines", en: string, tr: string, x: Partial<Base> = {}): F => ({ k, t, label: [en, tr], ...x }) as F;
const list = (k: string, en: string, tr: string, of: F[], x: Partial<Base> = {}): F => ({ k, t: "list", label: [en, tr], of, ...x });
const group = (k: string, en: string, tr: string, of: F[]): F => ({ k, t: "group", label: [en, tr], of });
const select = (k: string, en: string, tr: string, options: [string, ...T2][], t: "select" | "multi" = "select", x: Partial<Base> = {}): F => ({ k, t, label: [en, tr], options, ...x });

const same = (...v: string[]): [string, string, string][] => v.map((x) => [x, x, x]);
const RATIOS = same("16:9", "4:5", "1:1", "21:9", "9:16");
const SERVICES: [string, string, string][] = [["creative-strategy", "Creative Strategy", "Yaratıcı Strateji"], ["advertising-campaigns", "Advertising Campaigns", "Reklam Kampanyaları"], ["ai-filmmaking", "AI Filmmaking", "Yapay Zekâ ile Film"], ["film-production", "Film Production", "Film Prodüksiyonu"], ["post-production", "Post-Production", "Post Prodüksiyon"], ["content-studio", "Content Studio", "İçerik Stüdyosu"]];
const CATS: [string, string, string][] = [["campaigns", "Advertising Campaigns", "Reklam Kampanyaları"], ["ai-commercials", "AI Commercials", "Yapay Zekâ Reklamları"], ["film", "Film Production", "Film Prodüksiyonu"], ["photography", "Photography", "Fotoğraf"], ["cgi-vfx", "CGI & VFX", "CGI ve VFX"], ["social", "Social Content", "Sosyal İçerik"], ["experimental", "Experimental", "Deneysel"]];
const lines: Partial<Base> = { hint: ["A line break here is a line break on the page.", "Buradaki satır sonu sayfada da satır sonudur."] };
const seo = group("seo", "Search engines", "Arama motorları", [L("title", "Title (under 60 characters)", "Başlık (60 karakterden kısa)"), L("description", "Description (under 160 characters)", "Açıklama (160 karakterden kısa)", "area")]);
const hero = group("hero", "Main image", "Ana görsel", [X("asset", "media", "Image or film", "Görsel ya da film"), X("video", "bool", "Play the film version", "Film sürümünü oynat", { opt: true })]);
const slugs: Partial<Base> = { hint: ["English slugs, one per line.", "İngilizce adresler, her satıra bir tane."], opt: true };
const faqs = list("faqs", "Questions and answers", "Sorular ve cevaplar", [L("q", "Question", "Soru"), L("a", "Answer", "Cevap", "area")]);

export const BLOCKS: Record<string, { label: T2; of: F[] }> = {
  chapter: { label: ["Chapter: label, headline, text", "Bölüm: etiket, başlık, metin"], of: [L("label", "Label", "Etiket"), L("heading", "Headline", "Başlık", "area", lines), L("body", "Text", "Metin", "area")] },
  text: { label: ["Text", "Metin"], of: [L("body", "Text", "Metin", "area"), select("size", "Size", "Boyut", [["md", "Normal", "Normal"], ["lg", "Large", "Büyük"]])] },
  quote: { label: ["Large sentence", "Büyük cümle"], of: [L("text", "Sentence", "Cümle", "area", lines)] },
  full: { label: ["Full-width image or film", "Tam genişlik görsel ya da film"], of: [X("asset", "media", "Asset", "Görsel"), X("video", "bool", "Play the film version", "Film sürümünü oynat", { opt: true }), select("ratio", "Format", "Format", RATIOS, "select", { opt: true }), L("caption", "Caption", "Alt yazı", "text", { opt: true })] },
  film: { label: ["Film with sound and player", "Sesli film ve oynatıcı"], of: [X("asset", "media", "Film", "Film"), L("title", "Title under the film", "Filmin altındaki başlık", "text", { opt: true })] },
  pair: { label: ["Two images", "İki görsel"], of: [X("left", "media", "Large", "Büyük"), X("right", "media", "Small", "Küçük"), X("flip", "bool", "Swap sides", "Yer değiştir", { opt: true }), L("caption", "Caption", "Alt yazı", "text", { opt: true })] },
  sequence: { label: ["Sequence", "Dizi"], of: [X("assets", "tags", "Asset IDs, one per line", "Görsel kimlikleri, her satıra bir tane"), L("caption", "Caption", "Alt yazı", "text", { opt: true })] },
  portrait: { label: ["Portrait images", "Dikey görseller"], of: [X("assets", "tags", "Asset IDs, one per line", "Görsel kimlikleri, her satıra bir tane"), L("caption", "Caption", "Alt yazı", "text", { opt: true })] },
  storyboard: { label: ["Storyboard", "Storyboard"], of: [list("frames", "Frames", "Kareler", [X("asset", "media", "Drawing", "Çizim"), L("note", "Note", "Not")])] },
  applications: { label: ["Applications (posters, social)", "Uygulamalar (afiş, sosyal medya)"], of: [list("items", "Items", "Öğeler", [X("asset", "media", "Asset", "Görsel"), select("ratio", "Format", "Format", RATIOS), L("label", "Label", "Etiket"), L("line", "Headline on the image", "Görselin üzerindeki başlık", "text", { opt: true })])] },
  results: { label: ["Results (only with a source)", "Sonuçlar (yalnızca kaynağıyla)"], of: [list("items", "Results", "Sonuçlar", [X("value", "text", "Value", "Değer"), L("label", "What it measures", "Neyi ölçüyor"), L("source", "Source", "Kaynak")])] },
};

type Def = { name: T2; fields: F[]; title: (d: Data) => string; key: (d: Data) => string; route?: string; single?: boolean; note?: T2 };
const l = (v: unknown): string => (v && typeof v === "object" && "en" in v ? String((v as { en: unknown }).en) : String(v ?? ""));
const bySlug = (d: Data) => l(d.slug);
export const COLLECTIONS: Record<Collection | "pages", Def> = {
  pages: { name: ["Page copy", "Sayfa metinleri"], fields: [], title: () => "", key: () => "", single: true },
  projects: { name: ["Portfolio", "Portfolyo"], route: "/work/[slug]", title: (d) => String(d.title), key: bySlug, note: ["Real client work needs written approval before it is published.", "Gerçek müşteri işleri, yayınlanmadan önce yazılı onay gerektirir."], fields: [
    X("title", "text", "Title", "Başlık"), select("titleLang", "Language of the title", "Başlığın dili", [["en", "English", "İngilizce"], ["tr", "Turkish", "Türkçe"]], "select", { opt: true }), L("slug", "Address", "Adres", "slug"), L("kind", "Type of work", "İşin türü"), L("client", "Client", "Müşteri", "text", { hint: ["Contains “Concept” = shown as an independent concept.", "“Concept” içeriyorsa bağımsız konsept olarak gösterilir."] }), X("year", "number", "Year", "Yıl", { opt: true }), select("categories", "Categories", "Kategoriler", CATS, "multi"), L("industry", "Industry", "Sektör"), L("market", "Market", "Pazar"), select("services", "Services", "Hizmetler", SERVICES, "multi", { opt: true }), L("method", "Production", "Prodüksiyon", "text", { opt: true }), L("tagline", "One line", "Tek cümle"), L("summary", "Summary", "Özet", "area"),
    group("cover", "Cover", "Kapak", [X("asset", "media", "Image", "Görsel"), select("ratio", "Format", "Format", RATIOS)]), hero, X("lightHero", "bool", "Bright picture: black title at the top", "Aydınlık görsel: başlık üstte ve siyah", { opt: true, hint: ["For pictures with an empty, bright sky.", "Üst kısmı boş ve aydınlık görseller için."] }), select("tone", "Page tone", "Sayfa tonu", [["dark", "Dark", "Koyu"], ["light", "Light", "Açık"]]), X("featured", "number", "Position on the home page", "Ana sayfadaki sırası", { opt: true, hint: ["Empty = not on the home page.", "Boş = ana sayfada yok."] }),
    { k: "blocks", t: "blocks", label: ["Case study", "Vaka anlatımı"] }, list("credits", "Credits", "Künye", [L("role", "Role", "Görev"), L("name", "Name", "Ad")]), X("related", "tags", "Related projects", "İlgili projeler", slugs), seo] },
  lab: { name: ["AI Lab", "AI Lab"], route: "/ai-lab/[slug]", title: (d) => `What if ${l(d.question)}`, key: bySlug, fields: [L("question", "Question, after “What if”", "Soru, “Ya” sözcüğünden sonra"), L("slug", "Address", "Adres", "slug"), L("name", "Name", "Ad"), L("thought", "One line", "Tek cümle"), hero, X("film", "media", "Whole film with sound", "Sesli filmin tamamı", { opt: true }), X("gallery", "tags", "Gallery: asset IDs, one per line", "Galeri: görsel kimlikleri, her satıra bir tane", { opt: true }), L("direction", "Direction", "Yaklaşım", "area"), L("notes", "Lab notes", "Lab notları", "area"), L("brief", "Brief", "Brief", "area", { opt: true }), list("script", "Script", "Senaryo", [X("time", "text", "Seconds", "Saniye"), L("text", "Scene", "Sahne", "area")], { opt: true }), list("board", "Sketches", "Eskizler", [X("asset", "media", "Drawing", "Çizim"), L("note", "Note", "Not")], { opt: true }), list("looks", "Wardrobe and light", "Kostüm ve ışık", [X("asset", "media", "Picture", "Görsel"), L("note", "Note", "Not")], { opt: true }), X("tools", "tags", "Tools that were really used", "Gerçekten kullanılan araçlar", { opt: true }), X("related", "tags", "Related experiments", "İlgili deneyler", slugs), seo] },
  services: { name: ["Services", "Hizmetler"], route: "/capabilities/[slug]", title: (d) => l(d.title), key: (d) => String(d.key), fields: [select("key", "Service", "Hizmet", SERVICES), X("number", "text", "Number", "Numara"), L("slug", "Address", "Adres", "slug"), L("title", "Title", "Başlık"), L("headline", "Headline", "Manşet", "area", lines), L("promise", "Promise", "Vaat", "area"), L("intro", "Introduction", "Giriş", "area"), hero, list("items", "What’s included", "Neler var", [L("title", "Title", "Başlık"), L("body", "Text", "Metin", "area")]), X("deliverables", "lines", "Deliverables, one per line", "Teslimler, her satıra bir tane"), list("process", "Process", "Süreç", [L("title", "Title", "Başlık"), L("body", "Text", "Metin", "area")]), X("projects", "tags", "Related projects", "İlgili projeler", slugs), faqs, seo] },
  landings: { name: ["Expertise pages", "Uzmanlık sayfaları"], route: "/expertise/[slug]", title: (d) => l(d.title), key: bySlug, fields: [L("title", "Short title", "Kısa başlık"), L("slug", "Address", "Adres", "slug"), X("topic", "text", "Search topic", "Arama konusu"), L("h1", "Headline", "Manşet", "area", lines), L("lead", "Lead", "Spot", "area"), hero, list("sections", "Sections", "Bölümler", [L("heading", "Heading", "Başlık"), L("body", "Text", "Metin", "area"), X("list", "lines", "List, one per line", "Liste, her satıra bir tane", { opt: true })]), faqs, select("services", "Services", "Hizmetler", SERVICES, "multi"), X("projects", "tags", "Related projects", "İlgili projeler", slugs), seo] },
  articles: { name: ["Insights", "Yazılar"], route: "/insights/[slug]", title: (d) => l(d.title), key: bySlug, note: ["An article stays out of search engines until its fact list is empty.", "Kontrol listesi boşalana kadar yazı arama motorlarına kapalı kalır."], fields: [L("title", "Title", "Başlık"), L("slug", "Address", "Adres", "slug"), L("excerpt", "Excerpt", "Özet", "area"), X("date", "date", "Date", "Tarih"), X("minutes", "number", "Reading time (minutes)", "Okuma süresi (dakika)"), L("topic", "Topic", "Konu"), X("cover", "media", "Cover", "Kapak"), L("body", "Article", "Yazı", "md", { hint: ["## heading, ### subheading, - list, **bold**, [text](https://…) or [text](service:ai-filmmaking)", "## başlık, ### alt başlık, - liste, **kalın**, [metin](https://…) ya da [metin](service:ai-filmmaking)"] }), X("factChecks", "tags", "Facts to verify before publishing, one per line", "Yayından önce doğrulanacaklar, her satıra bir tane", { opt: true }), seo] },
  team: { name: ["Team", "Ekip"], title: (d) => String(d.name), key: (d) => slug(String(d.name)), fields: [X("name", "text", "Name", "Ad"), L("role", "Role", "Görev"), L("bio", "Short bio", "Kısa tanıtım", "area", { opt: true }), X("asset", "media", "Portrait", "Portre", { opt: true })] },
  logos: { name: ["Client logos", "Müşteri logoları"], title: (d) => String(d.name), key: (d) => slug(String(d.name)), note: ["Only approved logos are shown. Without any, the section disappears from the home page.", "Yalnızca onaylı logolar gösterilir. Hiç yoksa bölüm ana sayfadan kalkar."], fields: [X("name", "text", "Client", "Müşteri"), X("path", "text", "Logo file (address from the media library)", "Logo dosyası (medya kütüphanesindeki adresi)"), X("url", "text", "Website", "Web sitesi", { opt: true }), X("approved", "bool", "We have written permission to show this logo", "Bu logoyu göstermek için yazılı iznimiz var", { opt: true })] },
  legal: { name: ["Legal", "Yasal"], title: (d) => l(d.title), key: (d) => String(d.key), single: true, fields: [select("key", "Document", "Belge", [["privacy", "Privacy", "Gizlilik"], ["cookies", "Cookies", "Çerezler"], ["terms", "Terms", "Koşullar"]]), L("title", "Title", "Başlık"), X("updated", "date", "Last updated", "Son güncelleme"), L("intro", "Introduction", "Giriş", "md"), list("sections", "Sections", "Bölümler", [L("heading", "Heading", "Başlık"), L("body", "Text", "Metin", "md")])] },
};
export const slug = (s: string) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c").normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ── page copy has no fixed list of fields: its form follows the shape of the text itself
const isL = (v: unknown): v is { en: unknown; tr: unknown } => Boolean(v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length === 2 && "en" in v && "tr" in v);
const words = (k: string) => { const s = k.replace(/([A-Z0-9])/g, " $1").toLowerCase(); return s[0].toUpperCase() + s.slice(1); };
export function infer(k: string, v: unknown): F {
  if (k === "seo") return seo;
  const label: T2 = [words(k), words(k)];
  if (isL(v)) return Array.isArray(v.en) ? { k, t: "lines", label } : { k, l: true, label, t: /\n/.test(String(v.en)) || String(v.en).length > 80 ? "area" : "text" };
  if (Array.isArray(v)) return { k, t: "list", label, of: Object.entries(v[0] as object).map(([a, b]) => infer(a, b)) };
  if (v && typeof v === "object") return { k, t: "group", label, of: Object.entries(v).map(([a, b]) => infer(a, b)) };
  return { k, t: "text", label };
}

// ── blank values and validation, both driven by the same description
export function blank(fields: F[]): Data {
  return Object.fromEntries(fields.map((f) => [f.k, "l" in f && f.l ? { en: "", tr: "" } : f.t === "lines" ? { en: [], tr: [] } : f.t === "group" ? blank(f.of) : ["list", "blocks", "tags", "multi"].includes(f.t) ? [] : f.t === "bool" ? false : f.t === "number" ? (f.opt ? null : 0) : f.t === "select" ? f.options[0][0] : ""]));
}
const str = (v: unknown, max = 60_000) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").slice(0, max) : "");
const arr = (v: unknown) => (Array.isArray(v) ? v : []).slice(0, 200);
const strings = (v: unknown) => arr(v).map((x) => str(x, 600).trim()).filter(Boolean);
const obj = (v: unknown): Data => (v && typeof v === "object" && !Array.isArray(v) ? (v as Data) : {});

/** Rebuilds the entry from the description: unknown keys are dropped, wrong types can't get in, problems are listed. */
export function clean(fields: F[], input: unknown, at = ""): { data: Data; problems: string[] } {
  const src = obj(input), data: Data = {}, problems: string[] = [];
  for (const f of fields) {
    const v = src[f.k], where = `${at}${f.label[0]}`, miss = (bad: boolean) => { if (bad && !f.opt) problems.push(where); };
    if (f.t === "blocks") { data[f.k] = arr(v).flatMap((b, i) => { const type = String(obj(b).type), d = BLOCKS[type]; if (!d) return []; const r = clean(d.of, b, `${where} ${i + 1}: `); problems.push(...r.problems); return [{ type, ...r.data }]; }); continue; }
    if (f.t === "list") { data[f.k] = arr(v).map((x, i) => { const r = clean(f.of, x, `${where} ${i + 1}: `); problems.push(...r.problems); return r.data; }); continue; }
    if (f.t === "group") { const r = clean(f.of, v, `${where}: `); data[f.k] = r.data; problems.push(...r.problems); continue; }
    if (f.t === "lines") { const o = obj(v), x = { en: strings(o.en), tr: strings(o.tr) }; if (f.opt && !x.en.length && !x.tr.length) continue; data[f.k] = x; miss(!x.en.length || !x.tr.length); continue; }
    if (f.t === "tags" || f.t === "multi") { const x = strings(v); data[f.k] = f.t === "multi" ? x.filter((y) => f.options.some((o) => o[0] === y)) : x; miss(!x.length); continue; }
    if (f.t === "bool") { data[f.k] = v === true; continue; }
    if (f.t === "number") { const n = v === null || v === "" || v === undefined ? null : Number(v); data[f.k] = Number.isFinite(n) ? n : null; miss(data[f.k] === null); continue; }
    if (f.t === "select") { const x = str(v, 80); if (f.options.some((o) => o[0] === x)) data[f.k] = x; else miss(true); continue; }
    if ("l" in f && f.l) {
      const o = obj(v), x = { en: str(o.en).trim(), tr: str(o.tr).trim() };
      if (f.t === "slug") { x.en = slug(x.en); x.tr = slug(x.tr); }
      if (f.opt && !x.en && !x.tr) continue;
      data[f.k] = x; miss(!x.en || !x.tr); continue;
    }
    const x = str(v).trim(); if (f.opt && !x) continue; data[f.k] = x; miss(!x);
  }
  return { data, problems };
}
