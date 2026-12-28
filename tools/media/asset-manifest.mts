/**
 * Writes ASSET_MANIFEST.md from the media library and the content files, so the list can't drift.
 *   npx tsx tools/media/asset-manifest.mts
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { articles } from "../../src/content/articles.ts";
import { clientAlts } from "../../src/content/client-work-alt.ts";
import { clientWork } from "../../src/content/client-work.ts";
import { lab as experiments } from "../../src/content/lab.ts";
import { landings } from "../../src/content/landings.ts";
import { media } from "../../src/content/media.ts";
import * as pages from "../../src/content/pages.ts";
import { projects } from "../../src/content/projects.ts";
import { defaultSettings } from "../../src/content/settings.ts";
import { services } from "../../src/content/services.ts";

const STYLE = "cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo";
const world: Record<string, { name: string; look: string; still: Record<string, string>; move?: string; board: string[] }> = {
  perfume: { name: "The Art of Desire", look: "a square faceted glass perfume bottle with a black cap and glowing amber-red perfume, dunes of deep red silk, a huge burning orange disc behind, black surroundings, backlight through glass, 85mm, shallow depth of field",
    still: { hero: "wide, bottle right of centre, the silk forms the horizon", tall: "front view, bottle centred, silk rising at both sides, blank label area", detail: "macro of the thick glass edge and shoulder, light refracting through orange perfume" },
    move: "slow 20-degree orbit around the bottle; silk breathes as if a hand passed over it; light travels through the liquid before it reaches the glass; no cuts, ends on the first frame", board: ["wide, the horizon is made of fabric", "slow orbit, liquid catching the light before the glass", "close, cut just before a touch"] },
  car: { name: "Beyond Gravity", look: "a car fully covered by a heavy ivory-white satin sheet, floating a hand’s width above the floor, a deep orange glow underneath, seamless pale grey studio, soft overhead light, 50mm",
    still: { hero: "side view, wide, generous empty studio around the car", detail: "close on the folds of the sheet over the front of the car", top: "straight down from above, no wheels visible, no shadow where one should be" },
    move: "locked camera; the car rises ten centimetres and settles, the hem of the sheet follows half a second later; the orange line under it widens and narrows once", board: ["locked frame, nothing seems to happen", "a line of light under the hem", "from above, no wheels and no shadow"] },
  track: { name: "Born to Move", look: "a red athletics track with crisp white lanes that lifts off the ground and curves into a loop in the open sky, clean daylight, hard sun, long shadows, 35mm",
    still: { hero: "wide, the loop larger than the frame suggests", tall: "portrait, the loop against a clear sky", detail: "low angle at lane number 3 where the track starts to climb" },
    move: "camera glides forward at knee height along lane 3 and begins to climb with the track; constant speed; no runner in frame", board: ["lane level, waiting for the start", "the straight refuses to stay straight", "side on, the loop is bigger than the frame"] },
  darkmatter: { name: "Dark Matter", look: "a sphere of dark chocolate that reads as a planet, cratered and slightly glossy, a belt of broken chocolate shards in orbit, pure black space, one hard rim light like a sunrise, 100mm macro",
    still: { hero: "wide, the planet right of centre, the belt crossing the frame", detail: "the surface with light running along its edge", square: "from above, the planet and its complete ring" },
    move: "very slow rotation of the sphere; shards drift at different speeds; the rim light creeps ten degrees around the edge", board: ["black, something heavy turns", "light finds the edge", "pull back through the belt"] },
  coffee: { name: "Wake the World", look: "a handmade matte black stoneware cup filled with real black coffee, its far rim is the horizon, one huge deep orange sun seen through haze is the only light, slate blue sky before day, thin real steam, fine rings on the coffee, macro lens at table height, 35mm film grain",
    still: { hero: "wide, the sun two thirds above the rim and right of centre, a broad road of broken golden light on the coffee, the black outside of the cup stays free for a title", top: "straight down on the cup, the rings catch the low sun on one side only", tall: "the first bus before dawn: a passenger holds the same cup below her chin and the sunrise in it lights her face" },
    move: "one take, eight seconds, locked camera: everything is dark blue, one drop falls, rings run to the wall of the cup, a line of light appears on the rim, the sun climbs out of the cup and its light breaks on the rings", board: ["dark, one drop, the first ring, a line of light on the rim", "sunrise at table height", "from above, the rings keep moving"] },
  skin: { name: "Future Skin", look: "real unretouched olive skin seen like a desert, pores, fine lines, freckles and the finest peach fuzz, one very low golden sun from behind and from the right, soft brown shadow, smoky mauve-grey sky, 100mm macro, 35mm film grain",
    still: { hero: "wide, the top of a shoulder is the horizon like the crest of a dune, one single drop of water just right of the centre, calm dark skin lower left for a title", tall: "a woman of about sixty, eyes closed, turns her face to the first light, every line kept, plain linen shirt, no drop (under an eye it reads as a tear)", detail: "close on the freckled skin of the shoulder, one drop magnifies the pores and fine lines beneath it" },
    move: "one take, eight seconds, locked camera: a dark dune before sunrise breathes once, golden light comes over the crest and runs down the slope, one drop falls, trembles and rests, the light goes through it", board: ["a horizon: dune or shoulder?", "one drop lands and stays", "through the drop, more detail"] },
  watch: { name: "A Second Forever", look: "a midnight-blue watch dial with steel markers treated as a landscape at dawn, one orange second hand, low raking light, no brand name on the dial, extreme macro",
    still: { hero: "low across the dial, the orange hand crossing the frame", top: "straight down on the dial, the orange hand near six", tall: "from the edge of the dial, almost at eye level with the hands" },
    move: "the second hand sweeps once through the frame, its shadow turning like a sundial", board: ["horizon of steel, first light on the markers", "the hand travels like a sundial", "it arrives, cut to black"] },
  hunger: { name: "Bigger Than Hunger", look: "a perfectly built burger as tall as a six-storey building standing in an empty desert, tiny real people in front of it, late golden light, dust in the air, 28mm",
    still: { hero: "wide, the burger centred, people the size of its sesame seeds", tall: "portrait, three small figures walking toward it", detail: "close on melted cheese and lettuce the size of balconies" },
    move: "slow tilt up from the people to the top bun; dust drifts through the light; one slice of cheese slides a little", board: ["dust, a shape on the horizon", "people arrive, nobody speaks", "look up, keep looking up"] },
  afterearth: { name: "After Earth", look: "a hooded figure in a pleated silk cloak with an eight-metre translucent train on Martian dunes, small blue-white sun, dusty pink-brown sky, couture photography, 65mm",
    still: { hero: "wide, figure on the ridge, train crossing half the frame", tall: "from below, train crossing the sky", wide: "very wide dunes, the figure tiny on the horizon" },
    move: "the train fills with wind and unrolls across the frame; the figure does not move; sand slides down the ridge", board: ["a figure on the ridge, no footprints behind it", "the train finds the wind", "the blue sun touches the hem"] },
  device: { name: "Tomorrow in Your Hands", look: "a black phone in complete darkness, on its screen one softly glowing abstract eye made of light, a thin line of light on the metal edge, no interface, no brand marks",
    still: { hero: "wide, phone lying almost flat, the eye open", tall: "front on, the eye half open", detail: "the corner of the phone catching a thin line of light" },
    move: "the eye opens slowly from a line, looks left, then at the viewer, then closes back into the line", board: ["black, a thin line of light", "the line opens", "it turns toward you"] },
  elsewhere: { name: "Somewhere Else", look: "endless pink plaster arches over a completely still pool, one red sphere at the water’s edge, late sun with long geometric shadows, dreamlike but buildable architecture, 35mm",
    still: { hero: "wide, arches repeating to the vanishing point", tall: "portrait, daylight at the far end of the arches", square: "a white sphere and a small flight of steps standing in still water" },
    move: "slow dolly forward at water level through the arches; one ring spreads on the surface", board: ["enter low, at water level", "arch after arch, no hurry", "the steps go up, we don’t follow"] },
  little: { name: "The Little Things", look: "a small folded paper boat glowing warmly from inside, dark wet street after rain, out-of-focus city lights, handmade paper folds, 85mm at water height",
    still: { hero: "wide, the boat floating to the right, soft lights behind", square: "from above, rings of water spreading around the boat", tall: "close to the water, lights drifting above like fireflies" },
    move: "the boat drifts slowly from left to centre, turning a little; ripples pass through the reflected lights", board: ["the rain has stopped, the gutter is a river", "the boat passes under the city", "someone kept a light on"] },
};
const lab: Record<string, [string, string]> = {
  gravity: ["a quiet, sunlit dining room at four in the afternoon where table, chairs, cups and oranges float in mid-air, everyday objects, calm rather than chaotic, natural window light, 28mm", "objects hang and rotate a few degrees; coffee leaves a cup as one slow sphere; camera locked"],
  city: ["a skyline built from oversized perfume bottles at sunset, glass towers glowing amber, streets and haze between them, aerial telephoto view", "slow aerial push; windows of light come on inside the glass towers"],
  mars: ["a fashion runway on Mars, cloaked models walking toward camera, cold small blue sun, dust haze, front-row view", "models walk in slow motion; fabric reacts to thin wind"],
  burger: ["a giant burger standing among dark city towers on a misty night, seen from street level only, wet asphalt, headlights", "mist passes in front of it; traffic lights change; camera never rises above eye height"],
  planet: ["the horizon of a planet of broken dark chocolate plates with thick caramel between them, thin steam, a ring of cocoa dust and a white chocolate moon, warm low sun, black space", "caramel wells up and stretches, slow bubbles, steam drifts; camera locked"],
  coffee: ["a valley made of giant roasted coffee beans with a dark river running toward the sunrise, aerial landscape photography", "drone flight along the river at constant height"],
  time: ["a crown of liquid frozen above a wet sports court, every droplet sharp, single hard light, black background", "camera orbits 40 degrees while the liquid stays frozen"],
  water: ["one cubic metre of clear water standing on its own on a wet black stone floor, ripples on top, a small folded paper boat inside, the warm light of a sunset glowing only inside the cube, dark blue room at blue hour, 50mm", "ripples fade and begin again, the boat rocks, the light inside swells and softens; camera locked"],
  green: ["a woman in a camel wool coat and a man in a charcoal suit, contemporary unbranded clothes, in a city abandoned for twenty years, dry grass, ivy, haze, very low sun behind them, 35mm film, anamorphic", "six shots in 15 seconds: she walks up the dead avenue, steps over a crack, fixes her collar in the last pane of glass, waits with a stranger at a dead light, it turns green, they cross in step"],
};
const processNote: Record<string, string> = { sketch: "Pencil sketch", wire: "Wireframe", clay: "Grey clay render", raw: "Ungraded render", final: "Finished frame" };

// ── where each asset is used
const PLACE: [string, string][] = [["not-found.tsx", "404"], ["studio/page.tsx", "/studio"], ["[locale]/page.tsx", "/ (ana sayfa)"], ["tools/AuthScreen.tsx", "giriş ekranları"], ["settings/page.tsx", "/ (açılış sahnesi ve oynatıcı)"]];
const used = new Map<string, Set<string>>();
const mark = (x: unknown, where: string) => { const s = JSON.stringify(x); for (const m of media) if (s.includes(`"${m.id}"`)) used.set(m.id, (used.get(m.id) ?? new Set()).add(where)); };
projects.forEach((p) => mark(p, `/work/${p.slug.en}`)); experiments.forEach((x) => mark(x, `/ai-lab/${x.slug.en}`)); services.forEach((x) => mark(x, `/capabilities/${x.slug.en}`)); articles.forEach((x) => mark(x, `/insights/${x.slug.en}`)); landings.forEach((x) => mark(x, `/expertise/${x.slug.en}`));
// The home page picks upright and square pictures by name (SelectedWork).
projects.filter((p) => p.featured).forEach((p) => { const base = p.cover.asset.replace(/-[a-z]+$/, ""); mark(["hero", "tall", "square", "top"].map((c) => `${base}-${c}`), "/ (ana sayfa)"); });
mark(defaultSettings.showreel, "/ (açılış sahnesi ve oynatıcı)");
Object.entries(pages).forEach(([k, v]) => mark(v, `page copy: ${k}`));
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []));
for (const f of [...walk("src/app"), ...walk("src/components")]) { const s = readFileSync(f, "utf8"); for (const m of media) if (s.includes(`"${m.id}"`)) used.set(m.id, (used.get(m.id) ?? new Set()).add(PLACE.find(([p]) => f.endsWith(p))?.[1] ?? f)); }

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const ratio = (w: number, h: number) => { const r = w / h, known: [number, string][] = [[21 / 9, "21:9"], [16 / 9, "16:9"], [4 / 5, "4:5"], [1, "1:1"], [9 / 16, "9:16"]]; return known.find(([n]) => Math.abs(n - r) < 0.03)?.[1] ?? `${w / gcd(w, h)}:${h / gcd(w, h)}`; };
const target: Record<string, string> = { "21:9": "3840 × 1646", "16:9": "3840 × 2160", "4:5": "2400 × 3000", "1:1": "2800 × 2800", "9:16": "2160 × 3840" };

const out: string[] = []; let group = "";
for (const m of [...media].sort((a, b) => a.id.localeCompare(b.id))) {
  const [fam, ...rest] = m.id.split("-"), shot = rest.join("-"), r = ratio(m.width, m.height);
  let section = "", image = "", video = "", desc = m.alt.tr;
  if (fam === "showreel") { section = "Showreel"; image = "Use a frame of the final edit."; video = m.id === "showreel" ? "Edit of approved films, 40–60 s, silent (the music of the site rests while it plays). No generated shot is needed: cut it from the finished films listed below." : "The opening of the site: 15–20 s, silent, cut from real client films only, nothing generated. No strobing, nothing brighter than the headline that sits on top."; }
  else if (fam === "process") { section = "Yapım aşamaları (ana sayfa, “From a thought to a world”)"; image = `${processNote[shot]} of the SAME camera position as process-final. The five pictures only work when they line up exactly, so export them from one scene instead of generating them separately.`; }
  else if (fam === "lab") { const key = rest[0], [i, v] = lab[key], x = experiments.find((e) => e.hero.asset === `lab-${key}`), part = rest[1]; section = "AI Lab";
    if (part === "board") image = `loose storyboard sketch in graphite and charcoal, ${x!.board[Number(rest[2]) - 1].note.en} ${i.split(",").slice(0, 2).join(",")}, warm off-white paper, few lines, no text --ar 16:9`;
    else if (part === "film") { image = "Use a frame of the film."; video = v; }
    else { image = `${part === "look" ? `full-length fashion photograph, ${x!.looks[Number(rest[2]) - 1].note.en} ` : ""}${i}, ${STYLE} --ar ${r} --style raw`; if (!part) video = v; } }
  else if (m.id in clientAlts) { section = `Müşteri işi: ${clientWork.find((p) => p.hero.asset === `${fam}-hero`)!.title}`; }
  else { const w = world[fam]; section = w.name;
    if (rest[0] === "board") { image = `loose storyboard sketch in graphite, ${w.board[Number(rest[1]) - 1]}, ${w.look.split(",").slice(0, 2).join(",")}, white paper, few lines, no text --ar 16:9`;  }
    else { image = `${w.still[shot] ?? m.alt.en}; ${w.look}, ${STYLE} --ar ${r} --style raw`; if (shot === "hero") video = w.move ?? ""; } }
  if (section !== group) { out.push(`\n## ${section}\n`); group = section; }
  out.push(`### \`${m.id}\``, "",
    `- **Sayfa / bölüm:** ${[...(used.get(m.id) ?? ["yalnızca kitaplıkta"])].join(", ")}`,
    `- **Açıklama:** ${desc}`,
    m.id in clientAlts ? `- **Oran:** ${r} · ${m.width} × ${m.height}` : `- **Oran:** ${r} · **Şu an:** ${m.width} × ${m.height} · **Nihai:** ${fam === "showreel" ? "3840 × 2160" : target[r] ?? "şu ankinin 2 katı"}`,
    `- **Video:** ${m.video ? `${Math.round(m.duration ?? 0)} sn${fam === "showreel" ? "" : /-film/.test(m.id) ? `, tam film, sesli${m.captions ? ", Türkçe altyazılı" : ""}` : ", 8–10 sn kesintisiz döngü, sessiz"}` : video ? "şu an yok, istenirse 8 sn döngü" : "yok"}`,
    ...(image ? [`- **Görsel prompt’u (Midjourney):** ${image}`] : []),
    ...(video ? [`- **Video prompt’u (Dreamina Seedance${fam === "showreel" ? ", üretilmez, kurgulanır" : ""}):** ${fam === "showreel" ? video : `Start frame: the approved still. ${video}. Photographic, 24 fps, no text, no flashing.`}`] : []),
    `- **Kaynak:** ${/^Client/.test(m.source) ? "Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)" : /^Generated/.test(m.source) ? "Dreamina" : /^Edited/.test(m.source) ? "Müşteri filmlerinden kurgu (`tools/media/reel.mjs`)" : /^Drawn over/.test(m.source) ? "CGI karesinin üstüne Dreamina" : "CGI (Blender)"}`,
    `- **Dosya:** ${[m.path, ...(m.video ? [m.video.hd, m.video.sd] : [])].map((f) => `\`public${f.split("?")[0]}\``).join(", ")}`,
    `- **Değiştirme:** Yönetim → Medya → \`${m.id}\` → Dosyayı değiştir${m.video ? " (durağan kare ve film birlikte)" : ""}`,
    `- **Onay durumu:** ${m.approval === "pending" ? "yazılı izin bekliyor (marka, oyuncular, müzik)" : "demo, nihai dosya bekleniyor"}`, "");
}
const films = media.filter((m) => m.video).length, made = media.filter((m) => m.source.includes("Generated") || m.source.startsWith("Drawn over")).length;
writeFileSync("ASSET_MANIFEST.md", `# Görsel ve film listesi

Bu dosyayı \`npx tsx tools/media/asset-manifest.mts\` üretir. Elle düzenlemeyin: aracı ya da içeriği değiştirip yeniden çalıştırın.

**${media.length} dosya, ${films} tanesi filmli.** ${made} dosya (parfüm, hamburger, otomobil, After Earth, kahve fincanı, Future Skin ve iki çikolata dünyası; AI Lab’de yerçekimi, su, kahve, Mars, parfüm şehri, hamburger, Yeşil Işık moda filmi ve bütün eskizler) Dreamina’da üretildi: kareler Seedream 5.0 Pro ve Nano Banana 3, filmler Seedance 2.5 ve HappyWan ile. Kullanılan promptlar \`tools/media/dreamina.md\` içinde. Kalanlar bu site için Blender’da (\`tools/cgi\`) yapılmış özgün CGI. Açılış filmi yalnızca dört müşteri filminden kesildi (Deichmann, Folkart, Tat, Netflix); showreel aynı dört filmle başlıyor, Dreamina filmleriyle sürüyor. Stok görsel yok. Bunlar **demo malzemesi**: tasarımı değerlendirmeye yeter, yayından önce nihai işlerle değiştirilmeleri beklenir.

${media.filter((m) => m.id in clientAlts).length} dosya ${clientWork.length} markanın gerçek filmlerinden kesildi. Bunlar demo değil, ama herkese açılmadan önce markanın, filmdeki kişilerin ve müzik hakkı sahibinin **yazılı izni** gerekiyor.

## Bir dosyayı değiştirmek

1. **Panelden (önerilen):** Yönetim → Medya → dosyayı açın → *Dosyayı değiştir*. Kimlik (ID) aynı kalır, dosyanın geçtiği bütün sayfalar hemen güncellenir.
2. Nihai dosya yüklenince *Kaynak ve haklar* alanını doldurun, onay durumunu değiştirin.
3. **Dosyadan:** \`public/media\` altındaki dosyanın üzerine aynı adla yazın. Sonra \`node tools/media/build.mjs . manifest\`, \`npm run db:seed -- --force\` ve \`npm run build\` çalıştırın. İlk komut boyutu, süreyi ve adresteki sürüm numarasını (\`?v=…\`) yeniler; atlanırsa eski ziyaretçiler 30 gün boyunca eski görseli görür.

**Filmler:** MP4 (H.264, yuv420p, fast start). Döngülerde ve showreel’de ses kanalı olmasın, sitenin müziği ayrı bir dosya. Döngüler ilk karesinde bitmeli. 1080p döngü için 2,5 MB, küçük sürüm için 0,8 MB iyi bir üst sınır. Bir dakikadan uzun filmlerde Mux ya da Cloudflare Stream kullanıp oynatma kimliğini girin (INTEGRATIONS.md).

**Görseller:** Aşağıdaki nihai boyutta JPG ya da PNG. AVIF ve WebP sürümlerini site kendisi hazırlar.

## Prompt’ları kullanırken

- Promptlar İngilizce, çünkü araçlar en iyi böyle anlıyor. Kopyalayıp doğrudan kullanabilirsiniz.
- Her dünyada önce \`hero\` karesini üretin, diğerlerinde onu stil ve görsel referansı yapın.
- Midjourney’de aynı dünyada aynı \`--seed\` değerini koruyun; elleri, yansımaları ve yazıları kontrol edin.
- Seedance’te onaylı kareyi başlangıç karesi, döngülerde aynı zamanda bitiş karesi olarak verin.
- Gerçek marka, tanınabilir kişi ya da başkasına ait ambalaj kullanmayın.
- Yeni görsel farklı bir şey gösteriyorsa İngilizce ve Türkçe açıklamasını da değiştirin.
- Üretim kredisi harcamak ayrı bir karardır. Şimdiye kadar yalnızca yukarıda sayılan görseller ve filmler için kredi kullanıldı.

## Sitenin müziği

\`public/audio/blink-loop.mp3\`, 96 saniyelik döngü. \`node tools/media/music.mjs\` hesaplayarak üretir, örnek ses ya da hazır müzik kullanmaz, lisans gerektirmez. Değiştirmek için: [CONTENT_GUIDE.md](CONTENT_GUIDE.md), “Müziği değiştirmek”.
${out.join("\n")}
`);
console.log(`ASSET_MANIFEST.md: ${media.length} assets, unused: ${media.filter((m) => !used.has(m.id)).map((m) => m.id).join(", ") || "none"}`);
