import type { Block, L, Project, WorkCategory } from "./types";

const t = (en: string, tr: string): L => ({ en, tr });

/**
 * Real films for real brands. Rules for this file:
 * – say only what can be seen or heard in the film; no results, no invented briefs, no invented roles
 * – what BLINK did on each film (creative, production, post) goes into `credits` once it is confirmed
 * – pictures and films come from tools/media/client-films.mjs and are marked "pending" until the brand agrees to the publication
 */
type Spec = {
  id: string; slug: string; name: string; tr?: boolean; kind: L; year?: number; cats: WorkCategory[]; industry: L; line: L; summary: L; story: L;
  /** One entry per film. The title is shown under the player when there is more than one. */
  films?: (L | null)[]; body: (film: (n: number) => Block) => Block[]; with?: string; campaign?: L; related: string[]; desc: L; featured?: number; light?: boolean;
};
const text = (body: L): Block => ({ type: "text", body, size: "lg" });
const make = (s: Spec): Project => {
  const films = s.films ?? [null], film = (n: number): Block => ({ type: "film", asset: `${s.id}-film${n ? `-${n + 1}` : ""}`, ...(films[n] ? { title: films[n] } : {}) });
  return {
    slug: t(s.slug, s.slug), title: s.name, titleLang: s.tr ? "tr" : "en", kind: s.kind, client: t(s.name, s.name), ...(s.year ? { year: s.year } : {}),
    categories: s.cats, industry: s.industry, market: t("Türkiye", "Türkiye"), services: [], tagline: s.line, summary: s.summary,
    cover: { asset: `${s.id}-hero`, ratio: "16:9" }, hero: { asset: `${s.id}-hero`, video: true }, ...(s.light ? { lightHero: true } : {}), tone: "dark", featured: s.featured ?? null,
    blocks: [film(0), text(s.story), ...s.body(film)],
    credits: [{ role: t("Client", "Müşteri"), name: t(s.name, s.name) }, ...(s.campaign ? [{ role: t("Campaign", "Kampanya"), name: s.campaign }] : []), ...(s.with ? [{ role: t("Featuring", "Filmde"), name: t(s.with, s.with) }] : [])],
    related: s.related, seo: { title: { en: `${s.name}: ${s.kind.en}`, tr: `${s.name}: ${s.kind.tr}` }, description: s.desc },
  };
};
const AD = t("Commercial", "Reklam Filmi"), BRAND = t("Brand Film", "Marka Filmi");

export const clientWork: Project[] = [
  make({
    id: "otto", slug: "otto", name: "OTTO", kind: t("Brand Films", "Marka Filmleri"), year: 2026, cats: ["film", "campaigns"], industry: t("Antiques & Curated Goods", "Antika ve Seçki"),
    line: t("Two films that open the door only halfway.", "Kapıyı yalnızca aralayan iki film."),
    summary: t("Two short films for OTTO, House of Curated Fancy Goods. In one, a man opens his coat and dozens of pocket watches are hanging inside. In the other, two men drive a covered painting across the city.", "OTTO House of Curated Fancy Goods için iki kısa film. Birinde bir adam ceketini açıyor, içinde onlarca köstekli saat asılı. Diğerinde iki adam, üstü örtülü bir tabloyu şehrin içinden geçiriyor."),
    story: t("Both films keep the same secret: what exactly is for sale? You get a room, a gesture and a glimpse. The door does the rest.", "İki film de aynı sırrı saklıyor: Satılık olan tam olarak ne? Size bir oda, bir hareket ve kısa bir bakış kalıyor. Gerisini kapı hallediyor."),
    films: [t("The coat", "Ceket"), t("The painting", "Tablo")],
    body: (film) => [{ type: "pair", left: "otto-tall", right: "otto-c" }, film(1), { type: "full", asset: "otto-b", ratio: "21:9" }, { type: "sequence", assets: ["otto-a", "otto-hero", "otto-d"] }],
    related: ["sevil-parfumeri", "folkart", "deichmann"],
    desc: t("Two brand films for OTTO, House of Curated Fancy Goods: a coat full of pocket watches and a covered painting on its way across the city.", "OTTO House of Curated Fancy Goods için iki marka filmi: içi köstekli saat dolu bir ceket ve şehrin içinden geçen örtülü bir tablo."),
  }),
  make({
    id: "fuzul", slug: "fuzul", name: "Fuzul", tr: true, kind: t("Sponsorship Film", "Sponsorluk Filmi"), year: 2025, cats: ["campaigns", "film"], industry: t("Home & Car Financing", "Ev ve Araç Finansmanı"),
    line: t("Different dreams. Side by side, they come true.", "Hayaller başka başka. Yan yana durunca hepsi gerçek olur."),
    summary: t("Some people dream of a home, some of a car, some of leaving a mark on the court. A film for Fuzul, sponsor of the Galatasaray wheelchair basketball team.", "Kimi bir yuva hayal eder, kimi bir araba, kimi sahada iz bırakmayı. Galatasaray tekerlekli sandalye basketbol takımının sponsoru Fuzul için bir film."),
    story: t("The game looks like a game: low, close and loud. A player goes down, a teammate’s hand is there, and play goes on.", "Maç, maç gibi görünüyor: alçaktan, yakından, gürültülü. Bir oyuncu düşüyor, bir takım arkadaşının eli orada ve oyun sürüyor."),
    body: () => [{ type: "pair", left: "fuzul-tall", right: "fuzul-a" }, { type: "full", asset: "fuzul-b", ratio: "21:9" }, { type: "full", asset: "fuzul-c", ratio: "21:9" }],
    related: ["deichmann", "folkart", "sahibinden"],
    desc: t("A sponsorship film for Fuzul and the Galatasaray wheelchair basketball team: different dreams, one court.", "Fuzul ve Galatasaray tekerlekli sandalye basketbol takımı için bir sponsorluk filmi: başka başka hayaller, tek bir saha."),
  }),
  make({
    id: "hepsiburada", slug: "hepsiburada", name: "Hepsiburada", tr: true, kind: t("March 8 Film", "8 Mart Filmi"), year: 2026, cats: ["campaigns", "film"], industry: t("E-commerce", "E-ticaret"),
    line: t("Mission: surprise Mom.", "Görev: anneye sürpriz."),
    summary: t("Binoculars, a blanket fort and total silence. A father and his daughter find out what Mom would like for March 8, and get it to the door in time.", "Bir dürbün, battaniyeden bir çadır ve tam sessizlik. Bir baba ile kızı, annenin 8 Mart için ne istediğini öğreniyor ve paketi gününde kapıya getirtiyor."),
    story: t("It plays like a spy film shot at knee height. The secret file is a dress on a tablet. The getaway car is a delivery van.", "Diz hizasından çekilmiş bir casus filmi gibi. Gizli dosya, tabletteki bir elbise. Kaçış aracı, bir kargo minibüsü."),
    body: () => [{ type: "pair", left: "hepsiburada-tall", right: "hepsiburada-a" }, { type: "full", asset: "hepsiburada-c", ratio: "21:9" }, { type: "full", asset: "hepsiburada-b", ratio: "21:9" }],
    related: ["sahibinden", "luppo", "fuzul"],
    desc: t("A March 8 film for Hepsiburada: a father and daughter on a secret mission to surprise Mom.", "Hepsiburada için bir 8 Mart filmi: anneye sürpriz yapmak için gizli görevde bir baba ve kızı."),
  }),
  make({
    id: "folkart", slug: "folkart", name: "Folkart", featured: 2, tr: true, kind: BRAND, cats: ["film", "campaigns"], industry: t("Real Estate", "Gayrimenkul"), campaign: t("Folkart Nefes İstanbul", "Folkart Nefes İstanbul"),
    line: t("Worth every breath you take.", "Aldığınız her nefese değer."),
    summary: t("A name that grew up in İzmir arrives in Istanbul. The film sets out on the open sea, walks past the buildings that made that name, and crosses the bridge for Folkart Nefes İstanbul.", "İzmir’de büyüyen bir isim İstanbul’a geliyor. Film açık denizde başlıyor, o ismi yapan binaların önünden geçiyor ve Folkart Nefes İstanbul için köprüyü aşıyor."),
    story: t("Buildings are easy to film and hard to feel. So the camera keeps leaving the façades for a wedding, a cup of coffee, a child laughing under a fountain.", "Binaları filme almak kolay, hissettirmek zordur. Kamera bu yüzden sık sık cephelerden ayrılıyor; bir düğüne, bir fincan kahveye, fıskiyenin altında gülen bir çocuğa gidiyor."),
    body: () => [{ type: "full", asset: "folkart-a", ratio: "21:9" }, { type: "pair", left: "folkart-tall", right: "folkart-b" }, { type: "full", asset: "folkart-c", ratio: "21:9" }],
    related: ["sevil-parfumeri", "otto", "english-home"],
    desc: t("A brand film for Folkart, from the open sea off İzmir to the bridge in Istanbul, for Folkart Nefes İstanbul.", "Folkart için, İzmir açıklarından İstanbul’daki köprüye uzanan bir marka filmi: Folkart Nefes İstanbul."),
  }),
  make({
    id: "deichmann", slug: "deichmann", name: "Deichmann", featured: 1, kind: AD, cats: ["campaigns", "film"], industry: t("Footwear Retail", "Ayakkabı Perakendesi"), campaign: t("#heradımımolay", "#heradımımolay"), with: "Zehra Güneş",
    line: t("Every step I take is an event.", "Benim her adımım olay."),
    summary: t("New shoes, new mood. Volleyball player Zehra Güneş walks from the store into a training hall, a motorcycle garage and a night by the campfire, and her step changes every time.", "Yeni ayakkabı, yeni ruh hâli. Voleybolcu Zehra Güneş mağazadan çıkıp bir antrenman salonuna, bir motosiklet garajına ve kamp ateşinin başına yürüyor; adımı her seferinde değişiyor."),
    story: t("The voice-over counts steps instead of features: elegant, certain, lively, strong. Each word gets a room, a light and a pair of its own.", "Dış ses özellik saymıyor, adım sayıyor: şık, emin, canlı, güçlü. Her kelimenin kendi mekânı, kendi ışığı ve kendi ayakkabısı var."),
    body: () => [{ type: "pair", left: "deichmann-tall", right: "deichmann-a" }, { type: "full", asset: "deichmann-b", ratio: "21:9" }, { type: "full", asset: "deichmann-c", ratio: "21:9" }],
    related: ["fuzul", "english-home", "easycep"],
    desc: t("A commercial for Deichmann with volleyball player Zehra Güneş: a different pair, a different step, every time an event.", "Deichmann için voleybolcu Zehra Güneş ile bir reklam filmi: her seferinde başka bir ayakkabı, başka bir adım."),
  }),
  make({
    id: "sevil", slug: "sevil-parfumeri", name: "Sevil Parfümeri", tr: true, kind: BRAND, year: 2026, cats: ["film", "campaigns"], industry: t("Perfume Retail", "Parfümeri"),
    line: t("A street, a door, a scent.", "Bir sokak, bir kapı, bir koku."),
    summary: t("A street that looks like the seventies. A man in a dark suit opens the door of his perfume shop, and the first customer walks in.", "Yetmişlerden kalmış gibi bir sokak. Koyu takım elbiseli bir adam parfümerisinin kapısını açıyor ve içeri ilk müşteri giriyor."),
    story: t("Faded signs, square cars, colors that have yellowed a little. The period sits in the details, so nobody has to announce it. The family photographs stand between the bottles.", "Solmuş tabelalar, köşeli arabalar, hafifçe sararmış renkler. Dönem ayrıntılarda duruyor, kimsenin söylemesi gerekmiyor. Aile fotoğrafları da şişelerin arasında."),
    body: () => [{ type: "full", asset: "sevil-a", ratio: "21:9" }, { type: "pair", left: "sevil-tall", right: "sevil-b" }, { type: "full", asset: "sevil-c", ratio: "21:9" }],
    related: ["otto", "folkart", "deichmann"],
    desc: t("A brand film for Sevil Parfümeri: a street that looks like the seventies, a shop door and the first customer of the day.", "Sevil Parfümeri için bir marka filmi: yetmişlerden kalmış gibi bir sokak, bir dükkân kapısı ve günün ilk müşterisi."),
  }),
  make({
    id: "netflix", slug: "netflix-kus-ucusu", name: "Netflix", featured: 4, kind: t("Digital Content", "Dijital İçerik"), cats: ["social"], industry: t("Entertainment", "Eğlence"), campaign: t("Kuş Uçuşu, season 2", "Kuş Uçuşu, 2. sezon"), with: "Birce Akalay, Miray Daner",
    line: t("Gen Y versus Gen Z.", "Y kuşağı, Z kuşağına karşı."),
    summary: t("Birce Akalay and Miray Daner of the series Kuş Uçuşu put each other through a generation test. The scoreboard shows no mercy.", "Kuş Uçuşu dizisinden Birce Akalay ve Miray Daner birbirini kuşak testinden geçiriyor. Skor tabelası hiç acımıyor."),
    story: t("Two chairs, a grey wall and a list of words that one generation has never heard. The set stays out of the way and leaves the laughing to them.", "İki sandalye, gri bir duvar ve kuşaklardan birinin hiç duymadığı kelimeler. Set aradan çekiliyor, gülmek onlara kalıyor."),
    body: () => [{ type: "pair", left: "netflix-tall", right: "netflix-b" }, { type: "full", asset: "netflix-a", ratio: "21:9" }],
    related: ["easycep", "deichmann", "luppo"],
    desc: t("Digital content for Netflix: Birce Akalay and Miray Daner of Kuş Uçuşu take a generation test.", "Netflix için dijital içerik: Kuş Uçuşu’ndan Birce Akalay ve Miray Daner kuşak testinde."),
  }),
  make({
    id: "englishhome", slug: "english-home", name: "English Home", kind: AD, year: 2023, cats: ["campaigns", "film"], industry: t("Home Textiles & Decoration", "Ev Tekstili ve Dekorasyon"), campaign: t("Erkek Çeyizi (“Men’s Trousseau”)", "Erkek Çeyizi"),
    line: t("Who says a man can’t have a trousseau?", "Kim demiş erkeğin çeyizi olmaz diye?"),
    summary: t("Towels, bed linen, coffee cups. Everything a bride traditionally brings into a new home is handed over, with full ceremony, to a man in a bathrobe and dark glasses.", "Havlu, nevresim, kahve fincanı… Bir gelinin yeni evine götürdüğü ne varsa, bütün töreniyle, bornozlu ve güneş gözlüklü bir adama teslim ediliyor."),
    story: t("The red veil, the gold bracelets, the coffee tray: every part of the ritual is in place. Only the person sitting on the chest has changed.", "Kırmızı tül, altın bilezikler, kahve tepsisi: Törenin her parçası yerinde. Yalnızca sandığın üstünde oturan kişi değişmiş."),
    body: () => [{ type: "pair", left: "englishhome-tall", right: "englishhome-b" }, { type: "full", asset: "englishhome-a", ratio: "21:9" }, { type: "full", asset: "englishhome-c", ratio: "21:9" }],
    related: ["deichmann", "folkart", "tat-mayonez"],
    desc: t("A commercial for English Home that hands a traditional trousseau, with full ceremony, to a man in a bathrobe.", "English Home için bir reklam filmi: Çeyiz, bütün töreniyle, bornozlu bir adama teslim ediliyor."),
  }),
  make({
    id: "luppo", slug: "luppo", name: "Luppo", tr: true, kind: t("Ramadan Commercial", "Ramazan Reklamı"), cats: ["campaigns", "film"], industry: t("Snacks", "Atıştırmalık"),
    line: t("Being together tastes the same in Ramadan.", "Bir arada olmanın tadı Ramazan’da da aynı!"),
    summary: t("After iftar the tea is poured and everybody squeezes onto one sofa. Sixteen seconds of family for Luppo.", "İftardan sonra çaylar doluyor, herkes aynı koltuğa sığışıyor. Luppo için on altı saniyelik bir aile."),
    story: t("Warm light, purple and orange, one table. The product sits where it would sit at home: in the middle, within everyone’s reach.", "Sıcak bir ışık, mor ve turuncu, tek bir masa. Ürün, evde nerede duruyorsa orada: ortada, herkesin uzanabileceği yerde."),
    body: () => [{ type: "pair", left: "luppo-tall", right: "luppo-b" }, { type: "full", asset: "luppo-a", ratio: "21:9" }],
    related: ["hepsiburada", "english-home", "easycep"],
    desc: t("A Ramadan commercial for Luppo: tea after iftar, one sofa and the whole family on it.", "Luppo için bir Ramazan reklamı: iftardan sonra çay, tek bir koltuk ve üstünde bütün aile."),
  }),
  make({
    id: "tat", slug: "tat-mayonez", name: "Tat Mayonez", featured: 3, tr: true, kind: AD, cats: ["campaigns", "film"], industry: t("Food", "Gıda"), campaign: t("Yoğun Lezzet (“Intense Flavor”)", "Yoğun Lezzet"),
    line: t("Our hearts beat tat, tat.", "Kalbimiz tat tat atıyor!"),
    summary: t("Twenty-four seconds of appetite: corn on the grill, a tortilla in four colors and one long, slow ribbon of mayonnaise.", "Yirmi dört saniyelik iştah: ızgarada mısır, dört renkli bir dürüm ve uzun, ağır ağır akan bir mayonez."),
    story: t("The edit follows the food: sizzle, fold, pour, bite. At the end somebody draws a heart, in mayonnaise of course.", "Kurgu yemeğin peşinden gidiyor: cızırdat, katla, dök, ısır. Sonunda biri bir kalp çiziyor, elbette mayonezle."),
    body: () => [{ type: "pair", left: "tat-tall", right: "tat-b" }, { type: "full", asset: "tat-a", ratio: "21:9" }, { type: "full", asset: "tat-c", ratio: "21:9" }],
    related: ["luppo", "english-home", "netflix-kus-ucusu"],
    desc: t("A commercial for Tat Mayonez: twenty-four seconds of grill, tortilla and one long ribbon of mayonnaise.", "Tat Mayonez için bir reklam filmi: ızgara, dürüm ve ağır ağır akan mayonezle yirmi dört saniye."),
  }),
  make({
    id: "easycep", slug: "easycep", name: "EasyCep", kind: AD, cats: ["campaigns", "social"], industry: t("Phone Retail & Repair", "Telefon Satışı ve Tamiri"), campaign: t("EasyFix", "EasyFix"),
    line: t("Every screen breaks one day.", "Her ekran bir gün kırılabilir."),
    summary: t("A dance video ends with a cracked phone. EasyFix, the repair service from EasyCep, gets everybody dancing again.", "Bir dans videosu kırık ekranla bitiyor. EasyCep’in tamir hizmeti EasyFix herkesi yeniden dans ettiriyor."),
    story: t("The first seconds look like something you would film yourself, record button included. Then the screen breaks, and the commercial begins.", "İlk saniyeler, kayıt düğmesine kadar, kendi çekeceğiniz bir videoya benziyor. Sonra ekran kırılıyor ve reklam başlıyor."),
    body: () => [{ type: "pair", left: "easycep-tall", right: "easycep-b" }, { type: "full", asset: "easycep-a", ratio: "21:9" }],
    related: ["netflix-kus-ucusu", "tat-mayonez", "luppo"],
    desc: t("A commercial for EasyFix by EasyCep: a dance video, a cracked screen and a way back to dancing.", "EasyCep’in EasyFix hizmeti için bir reklam filmi: bir dans videosu, kırık bir ekran ve yeniden dans."),
  }),
  make({
    id: "sahibinden", slug: "sahibinden", name: "sahibinden.com", tr: true, kind: t("Customer Stories", "Müşteri Hikâyeleri"), cats: ["film", "campaigns"], industry: t("Online Marketplace", "İlan ve Alışveriş Platformu"),
    line: t("The sahibinden effect.", "İşte sahibinden etkisi."),
    summary: t("Three films in which customers talk for themselves: a real estate agent and two car dealers explain what sahibinden.com changed in their working day.", "Müşterilerin kendi ağzından üç film: bir emlakçı ve iki oto galerici, sahibinden.com’un iş günlerinde neyi değiştirdiğini anlatıyor."),
    story: t("People speak best at their own desk, so that is where the camera went. Yellow did the branding on its own: a mug, a pencil, a house full of keys.", "İnsan en iyi kendi masasında konuşur, kamera da oraya gitti. Marka rengini küçük şeyler taşıdı: bir kupa, bir kalem, anahtar dolu bir ev."),
    films: [t("The sahibinden effect", "İşte sahibinden etkisi"), t("Araç Tedarik Sistemi, part one", "Araç Tedarik Sistemi, birinci film"), t("Araç Tedarik Sistemi, part two", "Araç Tedarik Sistemi, ikinci film")],
    body: (film) => [{ type: "pair", left: "sahibinden-tall", right: "sahibinden-b" }, film(1), film(2), { type: "sequence", assets: ["sahibinden-hero", "sahibinden-a", "sahibinden-c"] }],
    related: ["easycep", "hepsiburada", "folkart"],
    desc: t("Three customer stories for sahibinden.com, told by a real estate agent and two car dealers at their own desks.", "sahibinden.com için üç müşteri hikâyesi: bir emlakçı ve iki oto galerici kendi masasında anlatıyor."),
  }),
];
