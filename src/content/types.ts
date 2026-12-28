/** Bilingual value. Every public string exists in both languages. */
export type Locale = "en" | "tr";
export type L<T = string> = { en: T; tr: T };

/** Reference to a row in the media library (see src/content/media.ts). */
export type AssetId = string;

export type ServiceKey =
  | "creative-strategy"
  | "advertising-campaigns"
  | "ai-filmmaking"
  | "film-production"
  | "post-production"
  | "content-studio";

export type WorkCategory =
  | "campaigns"
  | "ai-commercials"
  | "film"
  | "photography"
  | "cgi-vfx"
  | "social"
  | "experimental";

export type Ratio = "16:9" | "4:5" | "1:1" | "21:9" | "9:16";

export type Block =
  | { type: "chapter"; label: L; heading: L; body: L }
  | { type: "text"; body: L; size?: "lg" | "md" }
  | { type: "quote"; text: L }
  | { type: "full"; asset: AssetId; video?: boolean; caption?: L; ratio?: Ratio }
  | { type: "film"; asset: AssetId; title?: L }
  | { type: "pair"; left: AssetId; right: AssetId; caption?: L; flip?: boolean }
  | { type: "sequence"; assets: AssetId[]; caption?: L }
  | { type: "portrait"; assets: AssetId[]; caption?: L }
  | { type: "storyboard"; frames: { asset: AssetId; note: L }[] }
  | { type: "applications"; items: { asset: AssetId; ratio: Ratio; label: L; line?: L }[] }
  | { type: "results"; items: { value: string; label: L; source: L }[] };

export type Seo = { title: L; description: L };

export type Project = {
  slug: L;
  title: string;
  /** Language of the title, for pronunciation and capitals (İ/I). Titles are English unless stated otherwise. */
  titleLang?: Locale;
  kind: L;
  client: L;
  year?: number;
  categories: WorkCategory[];
  industry: L;
  market: L;
  services: ServiceKey[];
  method?: L;
  tagline: L;
  summary: L;
  cover: { asset: AssetId; ratio: Ratio };
  hero: { asset: AssetId; video?: boolean };
  /** Bright picture with an empty sky: the title moves to the top, in black, and nothing darkens the image. */
  lightHero?: boolean;
  tone: "dark" | "light";
  featured: number | null;
  blocks: Block[];
  credits: { role: L; name: L }[];
  related: string[]; // English slugs
  seo: Seo;
};

export type LabExperiment = {
  slug: L;
  name: L;
  question: L; // completes "What if ..."
  thought: L; // one-line hook
  hero: { asset: AssetId; video?: boolean };
  film?: AssetId; // the whole film with sound, opened from the header
  gallery: AssetId[];
  direction: L;
  notes: L;
  brief?: L; // what we asked of ourselves
  script: { time: string; text: L }[]; // the screenplay, scene by scene
  board: { asset: AssetId; note: L }[]; // sketches, in the order of the film. Leave empty for client films without original boards
  looks: { asset: AssetId; note: L }[]; // wardrobe and light, before the film
  tools: string[]; // only verified tools
  related: string[];
  seo: Seo;
};

export type Service = {
  key: ServiceKey;
  number: string;
  slug: L;
  title: L;
  headline: L; // original, bold, short — the H1 of the page
  promise: L; // one-sentence value proposition
  intro: L; // two short paragraphs separated by \n\n
  hero: { asset: AssetId; video?: boolean };
  items: { title: L; body: L }[];
  deliverables: L<string[]>;
  process: { title: L; body: L }[]; // 4 steps, specific to this service
  projects: string[]; // English project slugs
  faqs: { q: L; a: L }[]; // 4–5
  seo: Seo;
};

export type Landing = {
  slug: L;
  topic: string; // primary search topic
  title: L; // short nav/breadcrumb title
  h1: L;
  lead: L;
  hero: { asset: AssetId; video?: boolean };
  sections: { heading: L; body: L; list?: L<string[]> }[]; // 3–5 genuinely useful sections
  faqs: { q: L; a: L }[]; // 3–4
  services: ServiceKey[];
  projects: string[];
  seo: Seo;
};

/** Article body is a small Markdown subset: ##, ###, paragraphs, - lists, **bold**, [links](/path). */
export type Article = {
  slug: L;
  title: L;
  excerpt: L;
  date: string; // ISO
  minutes: number;
  cover: AssetId;
  topic: L;
  body: L;
  /** Internal only: claims an editor must verify before publication. Never rendered publicly. */
  factChecks: string[];
  seo: Seo;
};

export type LegalDoc = {
  key: "privacy" | "cookies" | "terms";
  title: L;
  updated: string;
  intro: L;
  sections: { heading: L; body: L }[];
};

export type TeamMember = { name: string; role: L; bio: L; asset?: AssetId };
export type ClientLogo = { name: string; path: string; url?: string; approved: boolean };

export type MediaAsset = {
  id: AssetId;
  kind: "image" | "video";
  /** Still or poster, public path. */
  path: string;
  width: number;
  height: number;
  /** Video sources when kind = video. */
  provider?: "local" | "mux" | "cloudflare";
  video?: { hd: string; sd: string } | null;
  playbackId?: string | null;
  duration?: number | null;
  captions?: string | null;
  /** Where the subject sits (CSS object-position), so narrow crops keep it in frame. */
  focus?: string | null;
  alt: L;
  source: string;
  license: string;
  approval: "demo" | "pending" | "approved";
};
