import type { L } from "./types";
const t = (en: string, tr: string): L => ({ en, tr });

/** Editable page copy. In the CMS this is the "Pages" collection. Line breaks in headlines are meaningful. */
export const pages = {
  home: {
    heroTitle: t("The future\nhas a creative\ndepartment.", "Geleceğin\nkreatif\ndepartmanı."),
    heroCopy: t("We build brands, campaigns and cinematic experiences through human creativity and artificial intelligence.", "İnsan yaratıcılığı ve yapay zekâyla markalar, kampanyalar ve sinematik deneyimler üretiyoruz."),
    manifestoLead: t("We are", "Biz"),
    manifestoWords: { en: ["strategists.", "storytellers.", "filmmakers.", "experimenters."], tr: ["strateji kurarız.", "hikâye anlatırız.", "film çekeriz.", "deney yaparız."] },
    manifestoClose: t("We are\nthe Blinkers.", "Biz\nBlinkers’ız."),
    manifestoCopy1: t("Blink is an independent creative agency and AI production studio based in Istanbul, working with brands and agencies worldwide.", "Blink, İstanbul merkezli bağımsız bir kreatif ajans ve yapay zekâ prodüksiyon stüdyosu. Dünyanın her yerinden markalar ve ajanslarla çalışıyoruz."),
    manifestoCopy2: t("We combine strategy, storytelling, filmmaking and emerging technology to turn ambitious ideas into unforgettable campaigns.", "Stratejiyi, hikâye anlatımını, film yapımını ve yeni teknolojiyi bir araya getirip iddialı fikirleri akılda kalan kampanyalara dönüştürüyoruz."),
    workTitle: t("Good work.\nStrange ideas.", "İyi işler.\nTuhaf fikirler."),
    workCopy: t("A selection of campaigns, films and experiments.", "Kampanyalar, filmler ve deneylerden bir seçki."),
    capabilitiesTitle: t("What we do.", "Ne yapıyoruz."),
    labTitle: t("What if?", "Ya olsaydı?"),
    labCopy: t("An ongoing experiment in the future of creativity.", "Yaratıcılığın geleceği üzerine süren bir deney."),
    processTitle: t("From a thought\nto a world.", "Bir düşünceden\nbir dünyaya."),
    agenciesTitle: t("Your secret\ncreative department.", "Gizli kreatif\ndepartmanınız."),
    agenciesCopy: t("Extend your creative capabilities with a dedicated production partner. From pitch visuals to full-scale advertising campaigns, we work seamlessly behind your brand.", "Kreatif kapasitenizi size ayrılmış bir prodüksiyon ortağıyla büyütün. Konkur görsellerinden tam ölçekli kampanyalara kadar, markanızın arkasında sessizce çalışırız."),
    ctaTitle: t("Let’s make\nsomething\nimpossible.", "Hadi, imkânsız\nbir şey\nyapalım."),
  },
  process: {
    steps: [
      { title: t("Discover", "Keşif"), body: t("We listen, read, taste and visit. We leave with one sentence about the problem that everybody in the room agrees on.", "Dinleriz, okuruz, tadarız, gideriz. Odadaki herkesin üzerinde anlaştığı tek cümlelik bir problemle döneriz.") },
      { title: t("Strategy", "Strateji"), body: t("Who should care, why they don’t yet, and what would have to be true for them to. One page, argued to the end.", "Kim umursamalı, neden henüz umursamıyor, ne değişirse umursar? Sonuna kadar tartışılmış tek sayfa.") },
      { title: t("Concept", "Konsept"), body: t("People in a room with paper. Ideas are drawn before they are generated, so we can throw most of them away.", "Bir odada insanlar ve kâğıt. Fikirler üretilmeden önce çizilir; çoğunu gönül rahatlığıyla atabilelim diye.") },
      { title: t("Art Direction", "Sanat Yönetimi"), body: t("Form, casting, light, palette, type. AI helps us see fifty doors. A director chooses the one we walk through.", "Form, oyuncu seçimi, ışık, palet, tipografi. Yapay zekâ elli kapı gösterir. Hangisinden geçeceğimizi yönetmen seçer.") },
      { title: t("Production", "Prodüksiyon"), body: t("Camera, CGI, generated footage, or all three in one shot. We pick the tool that serves the frame and tell you which one it was.", "Kamera, CGI, üretilmiş görüntü ya da tek planda üçü birden. Kareye hangisi hizmet ediyorsa onu seçer, hangisi olduğunu da söyleriz.") },
      { title: t("Post Production", "Post Prodüksiyon"), body: t("Edit, grade, sound, finishing. This is where separate images start to believe they were always one film.", "Kurgu, renk, ses, son rötuş. Ayrı görüntüler tek bir film olduklarına burada inanmaya başlar.") },
      { title: t("Delivery", "Teslim"), body: t("Masters, cut-downs, vertical versions, languages. Organized, labeled and archived in your client portal.", "Master’lar, kısa versiyonlar, dikey formatlar, diller. Düzenli, etiketli ve müşteri panelinizde arşivlenmiş.") },
    ],
  },
  work: {
    title: t("Work", "İşler"),
    copy: t("First the films we made for brands, then the worlds we built for ourselves. The concepts are independent, self-initiated projects.", "Önce markalar için yaptığımız filmler, sonra kendimiz için kurduğumuz dünyalar. Konseptler bağımsız, kendi inisiyatifimizle ürettiğimiz projeler."),
    brandsTitle: t("Names you know.\nFilms we made.", "Tanıdık isimler.\nBizim filmlerimiz."),
    brandsCopy: t("Commercials, brand films and a few surprises for brands in Türkiye.", "Türkiye’deki markalar için reklam filmleri, marka filmleri ve birkaç sürpriz."),
    seo: {
      title: t("Commercials, Brand Films and Concept Work", "Reklam Filmleri, Marka Filmleri ve Konseptler"),
      description: t("First the films we made for brands, then the worlds we built for ourselves. The concepts are independent, self-initiated projects.", "Önce markalar için yaptığımız filmler, sonra kendimiz için kurduğumuz dünyalar. Konseptler bağımsız, kendi inisiyatifimizle ürettiğimiz projeler."),
    },
  },
  capabilities: {
    title: t("Ideas first.\nThen everything\nit takes.", "Önce fikir.\nSonra gereken\nher şey."),
    copy: t("Six disciplines under one roof, so the person who had the idea is still in the room when the sound is mixed.", "Tek çatı altında altı disiplin. Fikri bulan kişi, ses miksajı yapılırken hâlâ odada."),
    seo: {
      title: t("Creative, Film and AI Production Services", "Kreatif, Film ve Yapay Zekâ Prodüksiyon Hizmetleri"),
      description: t("Creative strategy, advertising campaigns, AI filmmaking, film production, post-production and a content studio. Six disciplines under one roof in Istanbul.", "Yaratıcı strateji, reklam kampanyaları, yapay zekâ ile film, film prodüksiyonu, post prodüksiyon ve içerik stüdyosu. İstanbul’da tek çatı altında altı disiplin."),
    },
  },
  lab: {
    title: t("What if?", "Ya olsaydı?"),
    subtitle: t("Curiosity is our favorite technology.", "En sevdiğimiz teknoloji: merak."),
    copy: t("Usually no client, no deadline, and we write the brief ourselves. The Lab is where we ask questions that would be thrown out of a meeting, then build the answer to see if it holds.", "Çoğu zaman müşteri yok, teslim tarihi yok, brief’i de kendimiz yazıyoruz. Lab, toplantıdan kovulacak soruları sorduğumuz ve tutup tutmayacağını görmek için cevabını inşa ettiğimiz yer."),
    seo: {
      title: t("AI Lab: What If? Experiments in AI Film", "AI Lab: Yapay Zekâ ile Film Deneyleri"),
      description: t("Usually no client and no deadline. In our AI Lab we ask questions that would be thrown out of a meeting, then build the answer to see if it holds.", "Çoğu zaman müşteri de teslim tarihi de yok. AI Lab’de toplantıdan kovulacak soruları sorar, tutup tutmayacağını görmek için cevabını inşa ederiz."),
    },
  },
  agencies: {
    title: t("Your secret\ncreative\ndepartment.", "Gizli\nkreatif\ndepartmanınız."),
    copy: t("A flexible creative production partner for agencies that want to make more ambitious work.", "Daha iddialı işler yapmak isteyen ajanslar için esnek bir kreatif prodüksiyon ortağı."),
    intro: t("You keep the client, the credit and the room. We bring directors, art directors, CGI artists and AI production to the part nobody has time for: making the ambitious version.", "Müşteri, imza ve toplantı odası sizin. Biz yönetmenleri, sanat yönetmenlerini, CGI sanatçılarını ve yapay zekâ prodüksiyonunu, kimsenin vakti olmayan kısma getiriyoruz: işin iddialı hâlini yapmaya."),
    servicesTitle: t("What we do when nobody’s looking.", "Kimse bakmazken ne yapıyoruz."),
    services: [
      { title: t("White-label AI production", "White-label yapay zekâ prodüksiyonu"), body: t("Finished films and images under your name, with a record of what was generated and how.", "Sizin adınızla teslim edilen film ve görseller; neyin nasıl üretildiğinin kaydıyla birlikte.") },
      { title: t("Pitch visuals", "Konkur görselleri"), body: t("Key frames that look like the campaign already ran, ready before the presentation.", "Kampanya yayınlanmış gibi görünen anahtar kareler; sunumdan önce hazır.") },
      { title: t("Storyboards", "Storyboard"), body: t("Drawn, rendered or both. Clear enough to shoot from, loose enough to change.", "Çizim, render ya da ikisi birden. Çekime girecek kadar net, değişecek kadar esnek.") },
      { title: t("Animatics", "Animatik"), body: t("Timing, camera and sound tested before anyone books a studio.", "Stüdyo tutulmadan önce test edilmiş zamanlama, kamera ve ses.") },
      { title: t("Creative development", "Kreatif geliştirme"), body: t("Extra creative directors for the week the brief gets difficult.", "Brief zorlaştığında ekibe katılan kreatif direktörler.") },
      { title: t("Advertising film production", "Reklam filmi prodüksiyonu"), body: t("Live action, CGI and generated footage, directed as one film.", "Gerçek çekim, CGI ve üretilmiş görüntü; tek film olarak yönetilmiş.") },
      { title: t("AI-assisted post production", "Yapay zekâ destekli post"), body: t("Cleanup, extensions, set changes and grade, with an artist responsible for every frame.", "Temizlik, plan uzatma, mekân değişikliği ve renk; her karenin sorumlusu bir sanatçı.") },
      { title: t("Campaign adaptations", "Kampanya adaptasyonları"), body: t("One master idea, properly recomposed for every format instead of cropped.", "Tek ana fikir; kırpılmadan, her format için yeniden kurgulanmış.") },
      { title: t("Content localization", "İçerik yerelleştirme"), body: t("New language, new casting, new context. Same campaign.", "Yeni dil, yeni oyuncu, yeni bağlam. Aynı kampanya.") },
      { title: t("Monthly production partnerships", "Aylık prodüksiyon ortaklığı"), body: t("Reserved capacity on a rhythm that suits your traffic team.", "Trafik ekibinizin ritmine göre ayrılmış kapasite.") },
    ],
    modelsTitle: t("Four ways to not mention us.", "Bizden bahsetmemenin dört yolu."),
    models: [
      { title: t("Project-based", "Proje bazlı"), body: t("One scope, one price, one point of contact. The usual way to find out whether we get along.", "Tek kapsam, tek fiyat, tek muhatap. Anlaşıp anlaşmadığımızı görmenin en kolay yolu."), best: t("Best for a first job or a single film", "İlk iş ya da tek film için") },
      { title: t("Dedicated production support", "Size ayrılmış prodüksiyon desteği"), body: t("Named people from our side join your channels and your stand-ups for the length of a campaign.", "Bizim taraftan belirli kişiler, kampanya boyunca kanallarınıza ve günlük toplantılarınıza katılır."), best: t("Best for launches and peak season", "Lansmanlar ve yoğun dönemler için") },
      { title: t("Monthly partnership", "Aylık ortaklık"), body: t("An agreed volume each month. You decide what it’s spent on, we keep the look consistent.", "Her ay için anlaşılmış bir hacim. Nereye harcanacağına siz karar verirsiniz, görsel tutarlılık bizde."), best: t("Best for always-on brands", "Sürekli içerik üreten markalar için") },
      { title: t("White-label collaboration", "White-label iş birliği"), body: t("We work in your templates and your file structure, under your name. Your client meets your team.", "Sizin şablonlarınızda, sizin dosya düzeninizde, sizin adınızla çalışırız. Müşteriniz sizin ekibinizle tanışır."), best: t("Best for agencies without in-house production", "Kendi prodüksiyonu olmayan ajanslar için") },
    ],
    trustTitle: t("The quiet part.", "İşin sessiz kısmı."),
    trust: [
      { title: t("Confidentiality", "Gizlilik"), body: t("We’re comfortable signing your NDA before the first call. We publish nothing without written permission, including the fact that we worked together.", "İlk görüşmeden önce gizlilik sözleşmenizi imzalarız. Yazılı izniniz olmadan hiçbir şey yayınlamayız; birlikte çalıştığımız bilgisi de buna dâhil.") },
      { title: t("Transparent workflow", "Şeffaf iş akışı"), body: t("You see work in progress, not reveals. Each deliverable notes what was shot, built or generated.", "Sürprizli sunum yok, ilerleyen işi görürsünüz. Her teslimde neyin çekildiği, modellendiği ya da üretildiği yazılıdır.") },
      { title: t("Brand consistency", "Marka tutarlılığı"), body: t("We build a visual rulebook at the start and check every frame against it, whoever or whatever made the frame.", "Başta görsel bir kural kitabı hazırlar, kareyi kim ya da ne üretmiş olursa olsun ona göre kontrol ederiz.") },
      { title: t("Flexible collaboration", "Esnek iş birliği"), body: t("Istanbul’s afternoon overlaps with the US East Coast’s morning. We send work before you log in and take notes while you’re still at your desk.", "İstanbul’un öğleden sonrası, ABD Doğu Yakası’nın sabahına denk gelir. Siz bilgisayarı açmadan iş gelir, siz masadayken notlar alınır.") },
    ],
    formTitle: t("Let’s work\nbehind the scenes.", "Sahne arkasında\nçalışalım."),
    formCopy: t("Tell us what you’re missing. We’ll answer like colleagues, not like vendors.", "Neyin eksik olduğunu anlatın. Tedarikçi gibi değil, iş arkadaşı gibi cevap verelim."),
    seo: {
      title: t("Creative Production Partner for Agencies", "Ajanslar İçin Kreatif Prodüksiyon Ortağı"),
      description: t("Your secret creative department: pitch visuals, storyboards, commercials and AI production under your agency’s name, with an NDA before the first call.", "Gizli kreatif departmanınız: konkur görselleri, storyboard, reklam filmi ve yapay zekâ prodüksiyonu. Sizin adınızla, ilk görüşmeden önce gizlilik sözleşmesiyle."),
    },
  },
  studio: {
    title: t("We are\nthe Blinkers.", "Biz\nBlinkers’ız."),
    manifesto: {
      en: ["We believe in the power of a strange thought.", "An unexpected question.", "A conversation that goes somewhere nobody planned.", "We believe the best technology begins with a human idea.", "We are strategists, storytellers, filmmakers and experimenters."],
      tr: ["Tuhaf bir düşüncenin gücüne inanıyoruz.", "Beklenmedik bir soruya.", "Kimsenin planlamadığı bir yere varan sohbetlere.", "En iyi teknolojinin bir insan fikriyle başladığına inanıyoruz.", "Strateji kurar, hikâye anlatır, film çeker, deney yaparız."],
    },
    philosophyTitle: t("A blink is an edit.", "Göz kırpmak bir kurgudur."),
    philosophy: t("Every time you blink, your mind cuts from one shot to the next and never tells you about it. Good advertising works the same way. Something is there, then your picture of it has changed, and you can’t quite say when.\n\nThat moment is our whole job. We look for the frame after which a brand doesn’t look the same.", "Her göz kırptığınızda zihniniz bir plandan diğerine keser ve bundan size hiç bahsetmez. İyi reklam da böyle çalışır. Bir şey oradadır, sonra ona bakışınız değişmiştir ve bunun ne zaman olduğunu tam söyleyemezsiniz.\n\nBizim işimiz o an. Sonrasında markanın eskisi gibi görünmediği kareyi arıyoruz."),
    storyTitle: t("Why Istanbul.", "Neden İstanbul."),
    story: t("We work from a city that has been a set, a crossroads and an argument for a very long time. It teaches you to hold two ideas at once and to find the shot between them.\n\nBlink is independent. Nobody upstream decides what we take on. We work in English and Turkish, with brands and agencies wherever they are.", "Çok uzun zamandır hem set hem kavşak hem de tartışma konusu olan bir şehirden çalışıyoruz. İnsana aynı anda iki fikri elinde tutmayı ve aralarındaki planı bulmayı öğretiyor.\n\nBlink bağımsız. Hangi işi alacağımıza yukarıdan kimse karar vermiyor. Nerede olurlarsa olsunlar markalar ve ajanslarla Türkçe ve İngilizce çalışıyoruz."),
    aiTitle: t("The human\nhas final cut.", "Son kurgu\ninsanın."),
    ai: t("A model can give us a thousand images before lunch. It can’t tell us which one is brave. So people start the work and people finish it. In between we use every tool that helps, and we’re open about which ones.\n\nWe don’t imitate living artists, we don’t put words in real people’s mouths, and we settle rights and disclosure questions before production, not after.", "Bir model öğlene kadar bin görsel verebilir. Hangisinin cesur olduğunu söyleyemez. Bu yüzden işi insanlar başlatır, insanlar bitirir. Arada işe yarayan her aracı kullanır, hangisini kullandığımızı da açıkça söyleriz.\n\nYaşayan sanatçıları taklit etmeyiz, gerçek kişilerin ağzına söz koymayız. Hak ve şeffaflık konularını prodüksiyondan sonra değil, önce çözeriz."),
    principlesTitle: t("House rules.", "Ev kuralları."),
    principles: [
      { title: t("Start with the sentence.", "Cümleyle başla."), body: t("If the idea can’t be said in one line, a bigger render won’t save it.", "Fikir tek cümlede söylenemiyorsa daha büyük bir render onu kurtarmaz.") },
      { title: t("Keep the strange one.", "Tuhaf olanı sakla."), body: t("There’s always one idea on the wall that makes the room quiet. We present that one too.", "Duvarda her zaman odayı susturan bir fikir olur. Onu da sunarız.") },
      { title: t("Say how it was made.", "Nasıl yapıldığını söyle."), body: t("Shot, built, generated. Clients should never have to guess.", "Çekildi, modellendi, üretildi. Müşteri tahmin etmek zorunda kalmamalı.") },
      { title: t("Finish like it’s analog.", "Analogmuş gibi bitir."), body: t("Grain, sound, kerning, silence. The last five percent is where people decide to trust you.", "Gren, ses, harf aralığı, sessizlik. İnsanlar size son rötuşta güvenmeye karar verir.") },
    ],
    btsTitle: t("Behind one frame.", "Tek karenin arkası."),
    btsCopy: t("An early frame from The Art of Desire at five moments of its life: a drawing, three stages of 3D and the final picture, finished with AI.", "The Art of Desire’ın ilk karelerinden birinin beş hâli: bir çizim, üç aşama 3D ve yapay zekâyla bitirilmiş son kare."),
    teamTitle: t("The people.", "Ekip."),
    seo: {
      title: t("The Studio: Independent and Based in Istanbul", "Stüdyo: Bağımsız ve İstanbul Merkezli"),
      description: t("Blink is an independent creative agency and AI production studio based in Istanbul, working with brands and agencies worldwide.", "Blink, İstanbul merkezli bağımsız bir kreatif ajans ve yapay zekâ prodüksiyon stüdyosu. Dünyanın her yerinden markalar ve ajanslarla çalışıyoruz."),
    },
  },
  insights: {
    title: t("Insights", "Yazılar"),
    copy: t("Notes on making advertising with new tools and old standards.", "Yeni araçlar ve eski standartlarla reklam yapmak üzerine notlar."),
    seo: {
      title: t("Insights: Notes on Advertising and AI Film", "Yazılar: Reklam ve Yapay Zekâ Üzerine Notlar"),
      description: t("Notes on making advertising with new tools and old standards: what an AI commercial costs, how it is made and when to pick up a camera instead.", "Yeni araçlar ve eski standartlarla reklam yapmak üzerine notlar: Yapay zekâ ile reklam filmi neye mal olur, nasıl yapılır, ne zaman kamera gerekir?"),
    },
  },
  start: {
    title: t("Start a project", "Projeyi başlatın"),
    copy: t("Five short questions. No sales deck at the end.", "Beş kısa soru. Sonunda satış sunumu yok."),
    seo: {
      title: t("Start a Project: Five Short Questions", "Projeyi Başlatın: Beş Kısa Soru"),
      description: t("Tell us about your film, campaign or AI production in five short questions. No sales deck at the end, just a reply from our studio in Istanbul.", "Filminizi, kampanyanızı ya da yapay zekâ prodüksiyonunuzu beş kısa soruyla anlatın. Sonunda satış sunumu yok, İstanbul’daki stüdyomuzdan bir cevap var."),
    },
  },
  contact: {
    title: t("Say something\nstrange.", "Bize tuhaf\nbir şey söyleyin."),
    copy: t("A half-formed idea is a perfectly good reason to write.", "Yarım kalmış bir fikir, yazmak için gayet iyi bir sebep."),
    seo: {
      title: t("Contact: Creative Agency in Maslak, Istanbul", "İletişim: Maslak, İstanbul’da Kreatif Ajans"),
      /** The address and the phone number from the settings are added behind it. */
      description: t("Write to us, call us or ask for a meeting.", "Bize yazın, arayın ya da toplantı isteyin."),
    },
  },
  notFound: {
    title: t("You blinked.", "Gözünüzü kırptınız."),
    copy: t("The page was here a second ago. Or it never was. Either way, the rest of the site is still open.", "Sayfa az önce buradaydı. Ya da hiç olmadı. Neyse ki sitenin geri kalanı hâlâ açık."),
  },
} as const;

export type PagesContent = typeof pages;
