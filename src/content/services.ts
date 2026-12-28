import type { Service } from "./types";

export const services: Service[] = [
  // ------------------------------------------------------------------ 01
  {
    key: "film-production",
    number: "01",
    slug: { en: "film-production", tr: "film-produksiyon" },
    title: { en: "Film Production", tr: "Film Prodüksiyon" },
    headline: {
      en: "Weather included.",
      tr: "Hava muhalefeti dahildir.",
    },
    promise: {
      en: "Live-action and hybrid films, run from Istanbul, from the first location photo to the last slate.",
      tr: "İlk mekân fotoğrafından son klakete kadar İstanbul’dan yürütülen gerçek çekim ve hibrit filmler.",
    },
    intro: {
      en: "Some things should be filmed. A face changing its mind. Bread being torn. A car on a road that is actually wet. We plan those days carefully, then leave room for whatever the plan didn’t see.\n\nWe are based in Istanbul and build the crew around the job. When a scene needs a place a camera can’t reach, we design the shoot and the generated parts together, so they meet cleanly in the edit.",
      tr: "Bazı şeylerin çekilmesi gerekir. Fikrini değiştiren bir yüz. Elle bölünen ekmek. Gerçekten ıslak bir yolda giden araba. O günleri inceden inceye planlar, planın göremediğine de yer bırakırız.\n\nİstanbul’dayız, ekibi her işe göre kurarız. Sahne kameranın giremeyeceği bir yer istiyorsa çekimi ve üretilecek kısmı baştan birlikte tasarlarız. Kurguda dikiş izi aramak zorunda kalmazsınız.",
    },
    hero: { asset: "car-hero", video: true },
    items: [
      {
        title: { en: "TV Commercials", tr: "TV Reklam Filmleri" },
        body: {
          en: "A broadcast film taken from casting and locations to a final master that meets your station’s specifications.",
          tr: "Oyuncu seçiminden mastera kadar bir televizyon filmi; kanalın teknik şartnamesine göre teslim edilir.",
        },
      },
      {
        title: { en: "Digital Commercials", tr: "Dijital Reklam Filmleri" },
        body: {
          en: "Films framed and paced for the screens they will run on, with the vertical version planned on set.",
          tr: "Hangi ekranda oynayacaksa ona göre kadrajlanan filmler; dikey versiyonu masada değil sette düşünülür.",
        },
      },
      {
        title: { en: "Corporate Films", tr: "Kurumsal Filmler" },
        body: {
          en: "A company film built on real people doing real work, with the stock handshakes left out.",
          tr: "Gerçek çalışanların gerçek işini anlatan bir şirket filmi; stok el sıkışmalar hariç.",
        },
      },
      {
        title: { en: "Documentary Production", tr: "Belgesel Prodüksiyon" },
        body: {
          en: "Research, interviews, shooting and edit for short documentaries, with consent and archive rights logged as we go.",
          tr: "Araştırması, röportajları, çekimi ve kurgusuyla kısa belgeseller; izinler ve arşiv hakları ilk günden kayda geçer.",
        },
      },
      {
        title: { en: "Live Action", tr: "Gerçek Çekim" },
        body: {
          en: "Director, crew, cast, locations, permits and equipment, run as one production with one person to call.",
          tr: "Yönetmen, ekip, oyuncu, mekân, izin ve ekipman tek prodüksiyonda; arayacağınız kişi de tek.",
        },
      },
      {
        title: { en: "Hybrid Production", tr: "Hibrit Prodüksiyon" },
        body: {
          en: "Filmed performances set inside generated or CG worlds, with plates, light and lenses planned to match.",
          tr: "Gerçek oyunculuk, üretilmiş ya da CG bir dünyanın içinde; plate, ışık ve mercek baştan birbirine göre planlanır.",
        },
      },
    ],
    deliverables: {
      en: [
        "Director’s treatment",
        "Storyboard and shot list",
        "Casting and location options",
        "Production schedule and call sheets",
        "Finished film and agreed cutdowns",
        "Vertical and square versions",
        "Clearance folder: releases, permits, licenses",
        "Camera originals, when included in the scope",
      ],
      tr: [
        "Yönetmen treatment’ı",
        "Storyboard ve plan listesi",
        "Oyuncu ve mekân seçenekleri",
        "Prodüksiyon takvimi ve call sheet’ler",
        "Bitmiş film ve anlaşılan kısa versiyonlar",
        "Dikey ve kare versiyonlar",
        "İzin dosyası: muvafakatler, çekim izinleri, lisanslar",
        "Kapsama dahilse ham kamera dosyaları",
      ],
    },
    process: [
      {
        title: { en: "Direct it on paper", tr: "Önce kâğıtta çekeriz" },
        body: {
          en: "The treatment covers the story, the faces, the light and the sound. A scene that fails on paper won’t be saved by a crane.",
          tr: "Treatment hikâyeyi, yüzleri, ışığı ve sesi anlatır. Kâğıtta çalışmayan sahneyi jimmy jib de kurtarmaz.",
        },
      },
      {
        title: { en: "Cast faces and streets", tr: "Yüz ve sokak seçeriz" },
        body: {
          en: "You choose between real options: people, places and wardrobe, photographed in light close to the day we’ll shoot.",
          tr: "Oyuncuyu, mekânı ve kostümü çekim gününe yakın bir ışıkta fotoğraflar, seçenekleri önünüze koyarız.",
        },
      },
      {
        title: { en: "Plan for the worst cloud", tr: "En kötü buluta hazırlanırız" },
        body: {
          en: "Cover sets, spare hours, permits and a shot list in order of importance. If the sky turns, we lose the frame that matters least.",
          tr: "Yedek mekân, yedek saat, izinler ve önem sırasına dizilmiş bir plan listesi. Hava bozarsa en az önemli kareden vazgeçeriz.",
        },
      },
      {
        title: { en: "Roll a little longer", tr: "Kamerayı hemen kapatmayız" },
        body: {
          en: "We shoot the plan first. Then we let the camera run, because actors are often better than storyboards.",
          tr: "Önce planı çekeriz. Sonra kamera biraz daha döner, çünkü oyuncu çoğu zaman storyboard’dan iyidir.",
        },
      },
    ],
    projects: ["folkart", "fuzul", "beyond-gravity", "the-little-things", "somewhere-else"],
    faqs: [
      {
        q: {
          en: "Can we approve the shoot without flying to Istanbul?",
          tr: "Sete gelemezsek çekimi nasıl onaylarız?",
        },
        a: {
          en: "Yes. We share the monitor as a live feed, open a direct line to the producer and agree in advance who can approve a take. You are just as welcome on set. The tea is good.",
          tr: "Monitör görüntüsünü canlı paylaşır, yapımcıyla aranızda doğrudan bir hat açarız. Planı kimin onaylayacağı önceden belli olur. Gelebilirseniz daha iyi; sette çay hiç bitmez.",
        },
      },
      {
        q: {
          en: "When should we film instead of generating?",
          tr: "Ne zaman çekmeli, ne zaman yapay zekâyla üretmeli?",
        },
        a: {
          en: "Film it when the truth of the thing matters: a performance, hands using the product, a testimonial, a demonstration that supports a claim. Generate it when the place or the physics can’t be had. Many films need both.",
          tr: "Gerçek olması önemliyse çekin: oyunculuk, ürünü kullanan eller, müşteri yorumu, bir iddiayı kanıtlayan gösterim. Mekâna gidilemiyorsa ya da fizik izin vermiyorsa üretin. Çoğu filmde ikisine de iş düşer.",
        },
      },
      {
        q: {
          en: "Who handles permits, releases and insurance?",
          tr: "Çekim izinleri, muvafakatler ve sigorta kimde?",
        },
        a: {
          en: "On shoots we run, we do. Location permits, talent releases and licenses are handed over with the film. Insurance requirements vary from client to client, so send us yours before the budget is set.",
          tr: "Bizim yürüttüğümüz çekimlerde bizde. Mekân izinleri, oyuncu muvafakatleri ve lisanslar filmle birlikte teslim edilir. Sigorta şartları şirketten şirkete değişir; sizinkini bütçe kapanmadan önce iletin.",
        },
      },
      {
        q: { en: "Do we get the raw footage?", tr: "Ham görüntüleri alabilir miyiz?" },
        a: {
          en: "If it is in the scope. We can hand over selected takes or all camera originals, with a log. Talent and music terms still apply to material that never made the cut, so we note those as well.",
          tr: "Kapsamda varsa evet. Seçilmiş tekrarları ya da bütün ham dosyaları listesiyle birlikte veririz. Filme girmeyen görüntü için de oyuncu ve müzik koşulları geçerlidir; onları da not düşeriz.",
        },
      },
      {
        q: { en: "Can you shoot outside Istanbul?", tr: "İstanbul dışında çekim yapıyor musunuz?" },
        a: {
          en: "Yes, where the story needs it. Istanbul is our only base, so elsewhere we work with local crews and plan travel, permits and customs as part of the production. If somewhere closer could play the same role, we’ll show you that too.",
          tr: "Hikâye istiyorsa evet. Merkezimiz İstanbul; başka şehir ve ülkelerde yerel ekiplerle çalışır, yolu, izni ve gümrüğü prodüksiyonun parçası olarak planlarız. Daha yakında aynı rolü oynayacak bir yer varsa onu da gösteririz.",
        },
      },
    ],
    seo: {
      title: {
        en: "Film Production in Istanbul, Live Action and Hybrid",
        tr: "Film Prodüksiyon ve Reklam Filmi Çekimi, İstanbul",
      },
      description: {
        en: "TV and digital commercials, corporate films, documentaries and hybrid shoots, produced from Istanbul with remote approval for US teams. BLINK.",
        tr: "TV ve dijital reklam filmi, kurumsal film, belgesel ve hibrit çekim. Treatment’tan son klakete kadar tek prodüksiyon, tek muhatap. BLINK, İstanbul.",
      },
    },
  },
  // ------------------------------------------------------------------ 02
  {
    key: "creative-strategy",
    number: "02",
    slug: { en: "creative-strategy", tr: "yaratici-strateji" },
    title: { en: "Creative Strategy", tr: "Yaratıcı Strateji" },
    headline: {
      en: "The brief is hiding something.",
      tr: "Asıl brief satır aralarında.",
    },
    promise: {
      en: "We find the one thing your brand can say that a competitor can’t, then write the idea that says it.",
      tr: "Rakibinizin söyleyemeyeceği o tek şeyi bulur, onu söyleyen fikri yazarız.",
    },
    intro: {
      en: "Most briefs ask for a campaign. Underneath there is usually a smaller, harder problem: a product people respect and never buy, a price nobody has explained, a category where every ad looks the same. We start there.\n\nThe people who find the problem also write the work. So the strategy arrives with lines, scripts and a first picture of the film, in a document short enough to be read to the end.",
      tr: "Brief çoğu zaman kampanya ister. Altında daha küçük, daha çetin bir mesele yatar: herkesin beğenip kimsenin almadığı bir ürün, nedeni hiç anlatılmamış bir fiyat, bütün reklamların birbirine benzediği bir kategori. Biz oradan başlarız.\n\nMeseleyi bulan ekip işi de yazar. Bu yüzden strateji önünüze sloganıyla, senaryosuyla, filmin ilk karesiyle gelir. Doküman da sonuna kadar okunacak kadar kısadır.",
    },
    hero: { asset: "track-hero", video: true },
    items: [
      {
        title: { en: "Brand Strategy", tr: "Marka Stratejisi" },
        body: {
          en: "A short written strategy that says who the brand is for, what it promises and what it will refuse to do.",
          tr: "Markanın kime seslendiğini, ne vaat ettiğini ve neyi yapmayacağını söyleyen kısa bir strateji metni.",
        },
      },
      {
        title: { en: "Consumer Insights", tr: "Tüketici İçgörüsü" },
        body: {
          en: "An observation about your buyer that is true, a little uncomfortable and usable in a headline, with its source noted.",
          tr: "Müşteriniz hakkında doğru, biraz can sıkıcı ve başlığa girebilecek bir gözlem; kaynağı da yanında.",
        },
      },
      {
        title: { en: "Creative Concepts", tr: "Kreatif Konseptler" },
        body: {
          en: "A few distinct routes, each with a name, a key line and a rough visual, so you compare ideas instead of adjectives.",
          tr: "Her birinin adı, ana cümlesi ve taslak görseli olan birkaç ayrı yol; masada sıfatlar değil fikirler tartışılır.",
        },
      },
      {
        title: { en: "Big Idea Development", tr: "Büyük Fikir Geliştirme" },
        body: {
          en: "One idea written on one page, already tried as a film, a poster and a product page before anyone falls in love with it.",
          tr: "Tek sayfaya sığan tek bir fikir; kimse ona âşık olmadan önce filmde, afişte ve ürün sayfasında denenmiş.",
        },
      },
      {
        title: { en: "Campaign Planning", tr: "Kampanya Planlama" },
        body: {
          en: "A map of what runs where, in which order, and what each piece has to achieve on its own.",
          tr: "Neyin nerede, hangi sırayla çıkacağını ve her işin tek başına neyi başarması gerektiğini gösteren bir plan.",
        },
      },
      {
        title: { en: "Brand Positioning", tr: "Marka Konumlandırma" },
        body: {
          en: "A positioning line your sales team can say out loud, checked against what competitors already claim.",
          tr: "Satış ekibinizin utanmadan yüksek sesle söyleyebileceği, rakiplerin söyledikleriyle karşılaştırılmış bir konumlandırma cümlesi.",
        },
      },
      {
        title: { en: "Naming and Taglines", tr: "İsim ve Slogan" },
        body: {
          en: "A shortlist of names or lines with the reasoning behind each, ready for your counsel to run trademark checks.",
          tr: "Her birinin gerekçesi yazılmış kısa bir isim ya da slogan listesi; tescil araştırması için avukatınıza gitmeye hazır.",
        },
      },
      {
        title: { en: "Copywriting", tr: "Metin Yazarlığı" },
        body: {
          en: "Headlines, scripts and body copy in American English or Turkish, written from scratch in each language.",
          tr: "Başlık, senaryo ve gövde metni; Türkçesi de İngilizcesi de çeviri kokmaz, çünkü ikisi de sıfırdan yazılır.",
        },
      },
    ],
    deliverables: {
      en: [
        "Strategy on a page",
        "Audience and insight summary with sources",
        "Positioning line and message hierarchy",
        "Creative routes with key lines and rough visuals",
        "Big idea document",
        "Campaign architecture by channel",
        "Name or tagline shortlist with rationale",
        "Scripts and headline sets",
      ],
      tr: [
        "Tek sayfalık strateji",
        "Kaynaklarıyla hedef kitle ve içgörü özeti",
        "Konumlandırma cümlesi ve mesaj hiyerarşisi",
        "Ana cümlesi ve taslak görseliyle kreatif yollar",
        "Büyük fikir dokümanı",
        "Mecra bazında kampanya mimarisi",
        "Gerekçeli isim ya da slogan listesi",
        "Senaryolar ve başlık setleri",
      ],
    },
    process: [
      {
        title: { en: "Read what you didn’t send", tr: "Göndermediğinizi okuruz" },
        body: {
          en: "After the brief we go through the reviews, the competitor ads and the questions your customer service team is tired of answering.",
          tr: "Brief’ten sonra müşteri yorumlarına, rakip reklamlara ve müşteri hizmetlerinin cevaplamaktan bıktığı sorulara bakarız.",
        },
      },
      {
        title: { en: "Name the tension", tr: "Gerilimin adını koyarız" },
        body: {
          en: "We write the problem in one sentence and invite you to disagree with it. The useful part of the meeting usually starts there.",
          tr: "Meseleyi tek cümleyle yazar, itiraz etmenizi isteriz. Asıl toplantı genellikle o itirazla başlar.",
        },
      },
      {
        title: { en: "Write past the first idea", tr: "İlk fikri kenara koyarız" },
        body: {
          en: "The first idea tends to belong to the whole category. We write it down, put it aside and keep going.",
          tr: "İlk akla gelen fikir, genellikle bütün kategorinin aklına gelmiştir. Onu yazar, kenara koyar, devam ederiz.",
        },
      },
      {
        title: { en: "Take it out of the deck", tr: "Sunumdan dışarı çıkarırız" },
        body: {
          en: "The chosen idea goes into a film, a poster and a very small banner. If it only works on a slide, it goes back.",
          tr: "Seçilen fikri bir filme, bir afişe, bir de ufacık bir banner’a sokarız. Yalnızca slaytta çalışıyorsa başa döner.",
        },
      },
    ],
    projects: ["born-to-move", "the-little-things", "dark-matter"],
    faqs: [
      {
        q: {
          en: "Can we take the strategy and produce it with someone else?",
          tr: "Stratejiyi sizden alıp prodüksiyonu başkasıyla yapabilir miyiz?",
        },
        a: {
          en: "Yes. The strategy and the idea are written so another team can pick them up. If you want us to produce, we scope that separately. What you may use, and where, is set out in the contract before we begin.",
          tr: "Evet. Strateji de fikir de başka bir ekibin devralabileceği açıklıkta yazılır. Prodüksiyonu bizimle yapmak isterseniz onu ayrıca kapsamlandırırız. Neyi, nerede kullanabileceğiniz işe başlamadan önce sözleşmede yazar.",
        },
      },
      {
        q: {
          en: "What do you need from us to start?",
          tr: "Başlamak için bizden ne istersiniz?",
        },
        a: {
          en: "The brief, any research you trust, past campaigns with an honest note on what worked, and access to one person who can make decisions. If there is no brief yet, we can write it with you.",
          tr: "Brief’i, güvendiğiniz araştırmaları, geçmiş kampanyaları ve neyin tutup neyin tutmadığına dair dürüst bir not. Bir de karar verebilecek bir kişi. Henüz brief yoksa onu da birlikte yazabiliriz.",
        },
      },
      {
        q: {
          en: "Do you run original consumer research?",
          tr: "Tüketici araştırması yapıyor musunuz?",
        },
        a: {
          en: "We begin with what exists: your data, public sources, customer reviews, the category’s advertising. If the question needs fieldwork, we say so and plan it as a separate piece with a research company. A hunch is labeled as a hunch.",
          tr: "Önce var olana bakarız: sizin verileriniz, açık kaynaklar, müşteri yorumları, kategorinin reklamları. Soru saha araştırması gerektiriyorsa bunu söyler, bir araştırma şirketiyle ayrı bir iş olarak planlarız. Sezgiye dayanan şeyin üstüne de “sezgi” yazarız.",
        },
      },
      {
        q: {
          en: "Do you use AI to write strategy or copy?",
          tr: "Stratejiyi ya da metinleri yapay zekâya mı yazdırıyorsunuz?",
        },
        a: {
          en: "We use it to sort material and to argue with. The insight, the idea and the final words are written and approved by people. If a document contains a number, it comes with a source you can open.",
          tr: "Hayır. Malzeme ayıklarken ve kendimizle tartışırken kullanırız. İçgörüyü, fikri ve son hâlini alan her cümleyi insanlar yazar, insanlar onaylar. Dokümanda bir rakam varsa yanında açıp bakabileceğiniz kaynağı da olur.",
        },
      },
    ],
    seo: {
      title: {
        en: "Creative Strategy and Campaign Ideas",
        tr: "Yaratıcı Strateji ve Kampanya Fikri",
      },
      description: {
        en: "Brand strategy, consumer insight, campaign concepts, naming and copy from BLINK, an independent creative agency in Istanbul working with US brands.",
        tr: "Marka stratejisi, içgörü, kampanya fikri, isim, slogan ve metin yazarlığı. Meseleyi bulan ekip işi de yazar. BLINK, İstanbul’da bağımsız bir ajans.",
      },
    },
  },

  // ------------------------------------------------------------------ 03
  {
    key: "advertising-campaigns",
    number: "03",
    slug: { en: "advertising-campaigns", tr: "reklam-kampanyalari" },
    title: { en: "Advertising Campaigns", tr: "Reklam Kampanyaları" },
    headline: {
      en: "Ideas that survive the media plan.",
      tr: "Medya planından sağ çıkan fikirler.",
    },
    promise: {
      en: "One campaign idea, written and produced for every place it has to run.",
      tr: "Tek bir kampanya fikri; çıkacağı her mecra için ayrıca düşünülmüş, yazılmış ve üretilmiş.",
    },
    intro: {
      en: "Every idea looks good in a presentation. Then it meets a bus shelter, a six-second pre-roll and a banner the width of a thumb. We design for that meeting from the start.\n\nOne team holds the idea from the first line to the last resize. The film, the poster and the social cut come from the same thought, each written for the place where it will be seen.",
      tr: "Her fikir sunumda güzel durur. Sonra otobüs durağıyla, altı saniyelik videoyla, başparmak kadar bir banner’la tanışır. Biz işe o tanışmayı düşünerek başlarız.\n\nİlk cümleden son boyutlandırmaya kadar fikir aynı ekibin elindedir. Film, afiş ve sosyal medya işi aynı yerden çıkar; her biri görüleceği yere göre yazılır.",
    },
    hero: { asset: "hunger-hero", video: true },
    items: [
      {
        title: { en: "Integrated Campaigns", tr: "Entegre Kampanyalar" },
        body: {
          en: "A master idea with a film, key visuals and a channel plan, each saying the same thing in its own way.",
          tr: "Tek bir ana fikir; aynı şeyi kendi dilinde söyleyen film, ana görseller ve mecra planıyla.",
        },
      },
      {
        title: { en: "Product Launches", tr: "Ürün Lansmanları" },
        body: {
          en: "A launch built in stages, with something to say before, on and after the day the product goes on sale.",
          tr: "Satış gününden önce, o gün ve sonrasında söyleyecek ayrı sözü olan, aşama aşama kurulmuş bir lansman.",
        },
      },
      {
        title: { en: "Digital Campaigns", tr: "Dijital Kampanyalar" },
        body: {
          en: "Video, display and landing page creative planned together, so the click leads somewhere that looks familiar.",
          tr: "Birlikte tasarlanan video, banner ve açılış sayfası; tıklayan kişi kendini başka bir markada bulmaz.",
        },
      },
      {
        title: { en: "Social Media Campaigns", tr: "Sosyal Medya Kampanyaları" },
        body: {
          en: "Work written for the feed, with its own scripts and framing instead of a trimmed TV film.",
          tr: "Televizyon filminden kırpılmamış, akış için yazılmış işler; senaryosu da kadrajı da kendine ait.",
        },
      },
      {
        title: { en: "Outdoor Advertising", tr: "Açıkhava Reklamları" },
        body: {
          en: "Posters and billboards with few enough words to be read from a moving car, supplied as print-ready artwork.",
          tr: "Hareket hâlindeki arabadan okunacak kadar az kelimeli afiş ve billboard’lar; baskıya hazır dosyalarıyla.",
        },
      },
      {
        title: { en: "Campaign Key Visuals", tr: "Kampanya Ana Görselleri" },
        body: {
          en: "One image that carries the campaign, built in layers so your teams can adapt it without calling us.",
          tr: "Kampanyayı tek başına taşıyan bir görsel; ekipleriniz bizi aramadan uyarlayabilsin diye katmanlı teslim edilir.",
        },
      },
    ],
    deliverables: {
      en: [
        "Campaign idea and lead line",
        "Key visual in layered files",
        "Film scripts and finished films",
        "Social and display adaptations",
        "Print-ready outdoor artwork",
        "Launch calendar and channel matrix",
        "Headline and copy bank",
        "Campaign guide for local teams",
      ],
      tr: [
        "Kampanya fikri ve ana slogan",
        "Katmanlı ana görsel dosyaları",
        "Film senaryoları ve bitmiş filmler",
        "Sosyal medya ve banner uyarlamaları",
        "Baskıya hazır açıkhava dosyaları",
        "Lansman takvimi ve mecra tablosu",
        "Başlık ve metin bankası",
        "Yerel ekipler için kampanya rehberi",
      ],
    },
    process: [
      {
        title: { en: "Worst placement first", tr: "En zor mecradan başlarız" },
        body: {
          en: "We find the smallest, busiest spot in the media plan and ask what the idea looks like there.",
          tr: "Medya planındaki en küçük, en kalabalık alanı bulur, fikrin orada nasıl durduğuna bakarız.",
        },
      },
      {
        title: { en: "Lock one image, one line", tr: "Tek görsel, tek cümle" },
        body: {
          en: "Both are approved before anything is adapted. Later arguments get settled by looking at them.",
          tr: "Uyarlamalar başlamadan önce ikisi de onaylanır. Sonraki tartışmalarda herkes dönüp onlara bakar.",
        },
      },
      {
        title: { en: "Produce it as a family", tr: "Hepsini bir arada üretiriz" },
        body: {
          en: "Film, stills and social sit on one schedule, so the light, the product and the cast match across all of them.",
          tr: "Film, fotoğraf ve sosyal medya aynı takvimde yürür. Işık, ürün ve oyuncu işten işe değişmez.",
        },
      },
      {
        title: { en: "Hand over a working kit", tr: "İşe yarar bir kit bırakırız" },
        body: {
          en: "You receive the finished work, the open files agreed in the scope and a short guide to what can move and what stays put.",
          tr: "Bitmiş işleri, kapsamda anlaştığımız açık dosyaları ve neyin oynatılıp neyin yerinde kalacağını anlatan kısa bir rehberi alırsınız.",
        },
      },
    ],
    projects: ["hepsiburada", "deichmann", "bigger-than-hunger", "wake-the-world", "born-to-move"],
    faqs: [
      {
        q: { en: "Do you buy media?", tr: "Medya satın alması yapıyor musunuz?" },
        a: {
          en: "No. We make the work and design it around the placements. Your media agency does the buying. We like to meet them early, because the plan shapes the idea.",
          tr: "Hayır. İşi biz yaparız, satın almayı medya ajansınız. Onlarla erken tanışmayı severiz, çünkü plan fikri de etkiler.",
        },
      },
      {
        q: {
          en: "Can you work with our in-house team or lead agency?",
          tr: "Mevcut ajansımızla ya da iç ekibimizle birlikte çalışır mısınız?",
        },
        a: {
          en: "Yes. Tell us who owns the brand, who owns the idea and who signs off. We can take the whole campaign or one part of it, such as the key visual or the film. We follow your guidelines and your file naming, including the strange bits.",
          tr: "Evet. Markanın, fikrin ve son onayın kimde olduğunu bilmemiz yeter. Kampanyanın tamamını da alabiliriz, yalnızca filmi ya da ana görseli de. Marka rehberinize uyarız, tuhaf dosya adlandırma kurallarınıza da.",
        },
      },
      {
        q: { en: "How are revisions handled?", tr: "Revizyonlar nasıl ilerliyor?" },
        a: {
          en: "The proposal lists the review points and what gets decided at each: idea, script, key visual, rough cut, final. Changes inside an approved direction belong to the work. A new direction is a new scope, and we tell you before it costs anything.",
          tr: "Onay noktaları ve her birinde neye karar verileceği teklifte yazar: fikir, senaryo, ana görsel, kaba kurgu, son hâl. Onaylanmış yönün içindeki değişiklikler işin parçasıdır. Yön değişirse kapsam da değişir; bunu maliyet doğmadan önce söyleriz.",
        },
      },
      {
        q: {
          en: "Who owns the campaign when it’s finished?",
          tr: "Kampanya bitince haklar kimde olur?",
        },
        a: {
          en: "The contract states what is transferred to you and what is licensed, by territory, term and media. Music, talent, typefaces and stock have terms of their own. We list them in one document so your legal team has one place to look.",
          tr: "Neyin size devredildiği, neyin lisanslandığı ülke, süre ve mecra bazında sözleşmede yazar. Müzik, oyuncu, yazı tipi ve stok malzemenin kendi koşulları vardır. Hukuk ekibiniz tek yere baksın diye hepsini bir listede toplarız.",
        },
      },
      {
        q: {
          en: "We’re in the US. How does the working day look?",
          tr: "Global merkezimiz de sürece dahil olabilir mi?",
        },
        a: {
          en: "Istanbul is seven hours ahead of New York in summer and eight in winter. We keep our late afternoon free for calls, which is your morning. Work in progress goes out with written notes, so a review doesn’t have to wait for a meeting.",
          tr: "Olur. Sunumları ve yazışmaları Türkçe ya da İngilizce yürütürüz. Görüşmeleri iki tarafın da ayakta olduğu saatlere koyar, kararları herkesin okuyabildiği tek bir dokümanda tutarız.",
        },
      },
    ],
    seo: {
      title: {
        en: "Advertising Campaigns, From Idea to Artwork",
        tr: "Reklam Kampanyaları: Fikirden Yayına",
      },
      description: {
        en: "Integrated campaigns, product launches, social, outdoor and key visuals. One team holds the idea from first line to final file. BLINK, Istanbul.",
        tr: "Entegre kampanya, ürün lansmanı, dijital, sosyal medya, açıkhava ve ana görsel. İlk cümleden son dosyaya kadar fikir aynı ekipte. BLINK, İstanbul.",
      },
    },
  },

  // ------------------------------------------------------------------ 04
  {
    key: "ai-filmmaking",
    number: "04",
    slug: { en: "ai-filmmaking", tr: "yapay-zeka-ile-film" },
    title: { en: "AI Filmmaking", tr: "Yapay Zekâ ile Film" },
    headline: {
      en: "Shoot where no truck can park.",
      tr: "Buraya set kamyonu çıkmaz.",
    },
    promise: {
      en: "Generated films with a script, a director and a cut, for scenes that would make a location scout hang up.",
      tr: "Mekân sorumlusunun telefonu yüzünüze kapatacağı sahneler için; senaryosu, yönetmeni ve kurgusu olan yapay zekâ filmleri.",
    },
    intro: {
      en: "A generated shot still needs a reason to exist. Somebody has to choose the lens, the hour of the day and the moment of the cut. On our films that somebody is a director, working from a script you have approved.\n\nWe use generative tools for places that don’t exist, scenes that can’t be filmed safely and worlds that won’t fit on a stage. When a camera would do it better, we say so and go and get one.",
      tr: "Yapay zekâyla üretilen planın da bir sebebi olmalı. Merceği, günün saatini, kesmenin yerini birinin seçmesi gerekir. Bizim filmlerde o kişi, onayladığınız senaryoyla çalışan bir yönetmendir.\n\nÜretken araçları var olmayan mekânlarda, güvenle çekilemeyecek sahnelerde ve platoya sığmayan dünyalarda kullanırız. Kamera daha iyi yapacaksa söyler, gider kamerayı getiririz.",
    },
    hero: { asset: "afterearth-hero", video: true },
    items: [
      {
        title: { en: "AI Commercials", tr: "Yapay Zekâ Reklam Filmleri" },
        body: {
          en: "A finished spot with script, storyboard, generated footage, edit, sound and masters for broadcast or online.",
          tr: "Senaryosu, storyboard’u, üretilmiş görüntüsü, kurgusu ve sesiyle yayına hazır bir reklam filmi.",
        },
      },
      {
        title: { en: "AI Brand Films", tr: "Yapay Zekâ Marka Filmleri" },
        body: {
          en: "A longer story about why the brand exists, set in a world designed for it from the ground up.",
          tr: "Markanın neden var olduğunu anlatan daha uzun bir hikâye; geçtiği dünya da onun için sıfırdan tasarlanır.",
        },
      },
      {
        title: { en: "AI Product Videos", tr: "Yapay Zekâ Ürün Videoları" },
        body: {
          en: "Your real product, modeled or photographed for accuracy, placed in scenes a tabletop set could never hold.",
          tr: "Birebir modellenmiş ya da fotoğraflanmış gerçek ürününüz, hiçbir table-top sete sığmayacak sahnelerin içinde.",
        },
      },
      {
        title: { en: "Virtual Locations", tr: "Sanal Mekânlar" },
        body: {
          en: "Places built for your script and kept consistent from shot to shot, whatever the angle or the hour.",
          tr: "Senaryonuza göre kurulan, açı da saat de değişse aynı yer olarak kalan mekânlar.",
        },
      },
      {
        title: { en: "Synthetic Characters", tr: "Sentetik Karakterler" },
        body: {
          en: "An original character with a fixed face, wardrobe and manner, documented so it can return in the next campaign.",
          tr: "Yüzü, kostümü ve tavrı belli, özgün bir karakter; sonraki kampanyada tanınsın diye bütün özellikleri belgelenir.",
        },
      },
      {
        title: { en: "AI Fashion Films", tr: "Yapay Zekâ Moda Filmleri" },
        body: {
          en: "A film where the fabric behaves like the fabric, built from your real pieces and checked by your design team.",
          tr: "Kumaşın kumaş gibi davrandığı bir film; gerçek parçalarınızdan yola çıkar, tasarım ekibinizin gözünden geçer.",
        },
      },
      {
        title: { en: "AI Food Commercials", tr: "Yapay Zekâ Yemek Reklamları" },
        body: {
          en: "Appetite shots, impossible pours and food in motion, matched to the product people will actually be served.",
          tr: "İştah planları, imkânsız dökülüşler, havada uçuşan malzemeler; hepsi müşterinin önüne gelecek ürüne sadık.",
        },
      },
      {
        title: { en: "Generative Visual Effects", tr: "Üretken Görsel Efektler" },
        body: {
          en: "Set extensions, weather, crowds and transitions added to filmed footage and delivered as composited shots.",
          tr: "Çekilmiş görüntüye eklenen set uzantısı, hava, kalabalık ve geçişler; kompoziti bitmiş plan olarak teslim edilir.",
        },
      },
    ],
    deliverables: {
      en: [
        "Script and shot list",
        "Look frames for approval",
        "Animatic with timing and temp sound",
        "Character and location reference sheets",
        "Finished film with sound mix",
        "Cutdowns and vertical versions",
        "Broadcast and web masters",
        "Shot record: generated, filmed or mixed",
      ],
      tr: [
        "Senaryo ve plan listesi",
        "Onay için stil kareleri",
        "Zamanlaması ve geçici sesiyle animatik",
        "Karakter ve mekân referans sayfaları",
        "Ses miksi yapılmış bitmiş film",
        "Kısa ve dikey versiyonlar",
        "Yayın ve web masterları",
        "Plan dökümü: üretilen, çekilen, karma",
      ],
    },
    process: [
      {
        title: { en: "Write it as a film", tr: "Film gibi yazarız" },
        body: {
          en: "Script and shot list come first, with lenses and camera moves. Which tool makes which shot is decided later.",
          tr: "Önce senaryo ve plan listesi; mercekleri, kamera hareketleriyle. Hangi planı hangi aracın yapacağı sonraki iş.",
        },
      },
      {
        title: { en: "Cast the world", tr: "Dünyanın kadrosunu kurarız" },
        body: {
          en: "Faces, places, palette and product are fixed in still frames. Nothing moves until you approve them.",
          tr: "Yüzler, mekânlar, renkler ve ürün sabit karelerde netleşir. Siz onaylamadan hiçbir şey hareket etmez.",
        },
      },
      {
        title: { en: "Generate, reject, repeat", tr: "Üretir, eler, yine üretiriz" },
        body: {
          en: "We make many takes and throw most of them away. Hands, labels, physics and continuity are checked frame by frame.",
          tr: "Çok tekrar alır, çoğunu atarız. Eller, etiketler, fizik ve devamlılık kare kare kontrol edilir.",
        },
      },
      {
        title: { en: "Finish by hand", tr: "Elle bitiririz" },
        body: {
          en: "People do the edit, compositing, grade and sound. This is where a folder of clips becomes a film.",
          tr: "Kurgu, kompozit, renk ve ses insan işidir. Bir klasör dolusu klip burada film olur.",
        },
      },
    ],
    projects: ["after-earth", "somewhere-else", "beyond-gravity"],
    faqs: [
      {
        q: {
          en: "What exactly is generated and what is real?",
          tr: "Filmin neresi yapay zekâ, neresi gerçek?",
        },
        a: {
          en: "We decide shot by shot and write it down. You receive a record showing which shots are generated, which are filmed and which are mixed. The story, the edit and the final approval are always in human hands.",
          tr: "Plan plan karar verir, yazıya dökeriz. Hangi planın üretildiğini, hangisinin çekildiğini, hangisinin karma olduğunu gösteren bir döküm alırsınız. Hikâye, kurgu ve son onay her zaman insandadır.",
        },
      },
      {
        q: {
          en: "Can you keep our product accurate?",
          tr: "Ürünümüz filmde birebir aynı görünür mü?",
        },
        a: {
          en: "Usually, if we plan for it. Labels, logos and fine mechanical detail are where generated images drift, so we model or photograph the product and composite it in. If a shot can’t be made accurate, we change the shot.",
          tr: "Baştan planlarsak çoğunlukla evet. Üretilen görüntü en çok etikette, logoda ve ince mekanik detayda şaşar. O yüzden ürünü modeller ya da fotoğraflar, sahneye sonradan yerleştiririz. Doğru görünmeyecek planı ise değiştiririz.",
        },
      },
      {
        q: {
          en: "Can the film use a real person’s face or voice?",
          tr: "Gerçek bir kişinin yüzü ya da sesi kullanılabilir mi?",
        },
        a: {
          en: "Only with that person’s written consent for the specific use. We don’t imitate recognizable people without it. An original synthetic character is the other route, and we look out for accidental resemblance before you approve the face.",
          tr: "Yalnızca o kişinin, özellikle bu kullanım için verdiği yazılı izinle. İzin yoksa tanınan birini taklit etmeyiz. Diğer yol özgün bir sentetik karakterdir. Yüz onayınıza gelmeden önce, yanlışlıkla birine benzemediğine de bakarız.",
        },
      },
      {
        q: {
          en: "Who owns a generated film?",
          tr: "Yapay zekâyla yapılan filmin hakları kimde?",
        },
        a: {
          en: "The contract sets out what is assigned to you. Be aware that copyright in purely generated material is limited in some countries, including the US. We document the human authorship in the work and raise the question before production. The legal advice has to come from your counsel.",
          tr: "Size neyin devredildiği sözleşmede yazar. Bilmeniz gereken bir şey var: tamamen yapay zekânın ürettiği içeriğin telif koruması bazı ülkelerde sınırlı. İşteki insan emeğini belgeler, konuyu prodüksiyondan önce açarız. Hukuki görüşü ise avukatınız verir.",
        },
      },
      {
        q: {
          en: "Do we have to disclose that AI was used?",
          tr: "Yapay zekâ kullandığımızı belirtmemiz gerekir mi?",
        },
        a: {
          en: "It depends on the platform, the country and what the film shows, and the rules keep changing. We tell you what was made and how. Once your counsel has decided, we help prepare the label, the wording or the metadata.",
          tr: "Platforma, ülkeye ve filmde ne gösterildiğine göre değişir; kurallar da yerinde durmuyor. Neyi nasıl yaptığımızı size açıkça söyleriz. Kararı hukuk ekibiniz verir, etiketi, ibareyi ya da metaveriyi birlikte hazırlarız.",
        },
      },
    ],
    seo: {
      title: {
        en: "AI Filmmaking: Commercials and Brand Films",
        tr: "Yapay Zekâ ile Film ve Reklam Prodüksiyonu",
      },
      description: {
        en: "AI commercials, brand films, virtual locations and synthetic characters, made with a script, a director and a human edit. BLINK, Istanbul.",
        tr: "Yapay zekâ reklam filmi, marka filmi, sanal mekân ve sentetik karakter. Senaryosu, yönetmeni ve kurgusu olan işler. BLINK, İstanbul.",
      },
    },
  },

  // ------------------------------------------------------------------ 05
  {
    key: "post-production",
    number: "05",
    slug: { en: "post-production", tr: "post-produksiyon" },
    title: { en: "Post-Production", tr: "Post Prodüksiyon" },
    headline: {
      en: "We’ll fix it in post. Properly.",
      tr: "Postta hallederiz. Ciddiyiz.",
    },
    promise: {
      en: "Edit, color, effects, sound and music for footage from any source, finished as one film.",
      tr: "Görüntü nereden gelirse gelsin; kurgu, renk, efekt, ses ve müzikle tek bir film olarak çıkar.",
    },
    intro: {
      en: "“We’ll fix it in post” is usually said on set by someone who won’t be there. We are the people who will. So we like to be called before the shoot, when moving the camera a little can spare everyone a lot of painting out.\n\nFootage arrives from everywhere now: cinema cameras, phones, renders, generative tools. Our job is to make it look as if one person saw all of it on the same day.",
      tr: "“Postta hallederiz” cümlesini genellikle postta olmayacak biri kurar. Biz orada olanlarız. O yüzden çekimden önce aranmayı severiz; kamerayı biraz kaydırmak, sonradan silinecek bir yığın şeyden kurtarır.\n\nGörüntü artık her yerden geliyor: sinema kamerasından, telefondan, render’dan, üretken araçlardan. Bizim iş, hepsini aynı gün aynı göz görmüş gibi göstermek.",
    },
    hero: { asset: "watch-hero", video: true },
    items: [
      {
        title: { en: "Editing", tr: "Kurgu" },
        body: {
          en: "A cut that knows what it is about, plus the alternate lengths your media plan calls for.",
          tr: "Ne anlattığını bilen bir kurgu ve medya planınızın istediği diğer süreler.",
        },
      },
      {
        title: { en: "Color Grading", tr: "Renk Düzenleme" },
        body: {
          en: "A look set with you on key frames, then matched shot by shot, with skin and product color protected.",
          tr: "Renk dünyası sizinle birlikte birkaç karede kurulur, sonra plan plan eşlenir; ten ve ürün rengi korunur.",
        },
      },
      {
        title: { en: "Motion Graphics", tr: "Hareketli Grafik" },
        body: {
          en: "Titles, supers, interface animation and logo endings, supplied with templates your team can edit.",
          tr: "Jenerik, ekran yazısı, arayüz animasyonu ve logo kapanışı; ekibinizin değiştirebileceği şablonlarla.",
        },
      },
      {
        title: { en: "3D Animation", tr: "3D Animasyon" },
        body: {
          en: "Your product or character built in 3D and set in motion, with the scenes archived for the next version.",
          tr: "Ürününüzü ya da karakterinizi modeller, ışığını kurar, hareket veririz; sahneler sonraki versiyon için arşivde kalır.",
        },
      },
      {
        title: { en: "CGI and VFX", tr: "CGI ve VFX" },
        body: {
          en: "Clean-up, compositing, set extensions and simulations that hold up when someone pauses the film.",
          tr: "Temizlik, kompozit, set uzantısı ve simülasyon; biri filmi durdurup baktığında da sırıtmaz.",
        },
      },
      {
        title: { en: "Sound Design", tr: "Ses Tasarımı" },
        body: {
          en: "Foley, atmospheres and effects, mixed for a phone speaker as carefully as for a cinema.",
          tr: "Foley, ambiyans ve efektler; sinema salonuna da telefon hoparlörüne de aynı özenle mikslenir.",
        },
      },
      {
        title: { en: "Original Music", tr: "Özgün Müzik" },
        body: {
          en: "A score written to the cut, with rights and usage terms on paper before the composer starts.",
          tr: "Kurgunun üstüne yazılan müzik; hakları ve kullanım koşulları besteci başlamadan önce kâğıda dökülür.",
        },
      },
    ],
    deliverables: {
      en: [
        "Offline edit for approval",
        "Graded online master",
        "Cutdowns and alternate ratios",
        "Textless versions",
        "Sound mix with separate stems",
        "Subtitle and caption files",
        "Editable motion templates",
        "Project archive, as agreed",
      ],
      tr: [
        "Onay için offline kurgu",
        "Rengi yapılmış online master",
        "Kısa versiyonlar ve farklı oranlar",
        "Yazısız versiyonlar",
        "Ses miksi ve ayrı kanallar (stem)",
        "Altyazı dosyaları",
        "Düzenlenebilir hareketli grafik şablonları",
        "Anlaşılan kapsamda proje arşivi",
      ],
    },
    process: [
      {
        title: { en: "Watch everything", tr: "Hepsini izleriz" },
        body: {
          en: "Including the takes marked as bad. The best look often happens after someone has called cut.",
          tr: "“Olmadı” diye işaretlenen tekrarlar dahil. En iyi bakış çoğu zaman “kestik” dendikten sonra gelir.",
        },
      },
      {
        title: { en: "Cut with the sound off", tr: "Sesi kapatıp kurgularız" },
        body: {
          en: "If the story reads in silence, music will help it. If it doesn’t, music will only cover the problem.",
          tr: "Hikâye sessizken anlaşılıyorsa müzik onu güçlendirir. Anlaşılmıyorsa müzik yalnızca sorunun üstünü örter.",
        },
      },
      {
        title: { en: "Lock, then polish", tr: "Önce kilit, sonra cila" },
        body: {
          en: "Effects and grade begin once the picture is locked. At each lock we ask for one consolidated set of notes.",
          tr: "Efekt ve renk, kurgu kilitlenince başlar. Her kilitte sizden dağınık mesajlar yerine tek bir not listesi isteriz.",
        },
      },
      {
        title: { en: "Try it on a bad screen", tr: "Kötü ekranda da deneriz" },
        body: {
          en: "We check the master on a calibrated monitor, then on a phone in daylight with the volume low. Most people will meet it there.",
          tr: "Masterı önce kalibre monitörde, sonra gün ışığında, sesi kısık bir telefonda izleriz. İzleyici de çoğunlukla öyle görecek.",
        },
      },
    ],
    projects: ["a-second-forever", "tomorrow-in-your-hands", "the-art-of-desire"],
    faqs: [
      {
        q: {
          en: "Can you finish something another company shot?",
          tr: "Başka bir ekibin çektiği işi devralır mısınız?",
        },
        a: {
          en: "Yes. Send a sample of the camera files, the edit if there is one and the delivery spec. We look at them before we quote, then tell you what can be saved and what can’t.",
          tr: "Evet. Kamera dosyalarından bir örnek, varsa kurgu ve teslim şartnamesini gönderin. Teklif vermeden önce bakar, neyin kurtulacağını neyin kurtulmayacağını söyleriz.",
        },
      },
      {
        q: { en: "How should we send footage?", tr: "Görüntüleri nasıl göndermeliyiz?" },
        a: {
          en: "Camera originals, sound, LUTs and any set reports, with the folder structure untouched. A secure transfer link or a drive both work. Keep your own backup until we confirm that every file has arrived and opens.",
          tr: "Ham kamera dosyaları, sesler, LUT’lar ve set raporları; klasör yapısını bozmadan. Güvenli bir transfer bağlantısı da olur, disk de. Bütün dosyaların geldiğini ve açıldığını teyit edene kadar yedeğinizi silmeyin.",
        },
      },
      {
        q: { en: "How do reviews work?", tr: "Onay ve notlar nasıl ilerliyor?" },
        a: {
          en: "You comment directly on the frame through an online review link. One person on your side gathers the notes and settles the contradictions. We answer every note, including the ones we disagree with.",
          tr: "Çevrimiçi izleme bağlantısında, doğrudan karenin üstüne not yazarsınız. Sizin taraftan bir kişi notları toplar, çelişenleri ayıklar. Katılmadıklarımız dahil her nota cevap veririz.",
        },
      },
      {
        q: {
          en: "Can you repair AI-generated footage?",
          tr: "Yapay zekâyla üretilmiş görüntüyü düzeltebilir misiniz?",
        },
        a: {
          en: "Often. We can work on flicker, hands, labels, edges and continuity, or replace the faulty part with CG. Some shots are better remade than repaired. We run a test before recommending either.",
          tr: "Çoğu zaman evet. Titreme, el, etiket, kenar ve devamlılık hatalarıyla uğraşır, gerekirse bozuk kısmı CG ile değiştiririz. Bazı planları onarmaktansa baştan yapmak daha doğrudur. Önce test eder, sonra öneririz.",
        },
      },
      {
        q: {
          en: "What files do we get at the end?",
          tr: "İş bitince elimize hangi dosyalar geçer?",
        },
        a: {
          en: "Masters in your delivery spec, textless versions, audio stems and captions. Project files and 3D scenes can be included if we agree on it at the start, along with a list of the plug-ins and fonts they depend on.",
          tr: "Teslim şartnamenize uygun masterlar, yazısız versiyonlar, ses kanalları ve altyazılar. Baştan anlaşırsak proje dosyaları ve 3D sahneler de pakete girer. Hangi eklentilere ve yazı tiplerine ihtiyaç duyduklarını da listeleriz.",
        },
      },
    ],
    seo: {
      title: {
        en: "Post-Production: Edit, Color, VFX and Sound",
        tr: "Post Prodüksiyon: Kurgu, Renk, VFX ve Ses",
      },
      description: {
        en: "Editing, color grading, motion graphics, 3D, VFX, sound design and original music for filmed, rendered and AI-generated footage. BLINK, Istanbul.",
        tr: "Kurgu, renk, hareketli grafik, 3D animasyon, VFX, ses tasarımı ve özgün müzik. Çekilmiş ya da üretilmiş görüntü, tek film. BLINK, İstanbul.",
      },
    },
  },

  // ------------------------------------------------------------------ 06
  {
    key: "content-studio",
    number: "06",
    slug: { en: "content-studio", tr: "icerik-studyosu" },
    title: { en: "Content Studio", tr: "İçerik Stüdyosu" },
    headline: {
      en: "Good taste, in bulk.",
      tr: "Toptan iş, butik zevk.",
    },
    promise: {
      en: "A monthly supply of films, photographs and ads that still look like they came from one brand.",
      tr: "Her ay düzenli gelen film, fotoğraf ve reklamlar; logoyu kapatsanız da kime ait olduğu anlaşılır.",
    },
    intro: {
      en: "Content goes wrong quietly. The first month is careful. By the fourth, someone is adding a snowflake to last summer’s photo. We work against that slide with a fixed look, a running list of ideas and a producer who is allowed to say no.\n\nShoots, generated images and edits are organized so that each one feeds several others. You get the volume, and somebody with taste looks at every file before it leaves.",
      tr: "İçerik sessiz sedasız bozulur. İlk ay herkes özenlidir. Dördüncü ayda biri geçen yazın fotoğrafına kar tanesi ekler. Önlemimiz sabit bir görsel dil, hiç kapanmayan bir fikir listesi ve “olmaz” deme yetkisi olan bir yapımcı.\n\nÇekimleri, üretilen görselleri ve kurguları birbirini besleyecek biçimde planlarız. Adet artar. Yine de hiçbir dosya, gözüne güvendiğimiz biri bakmadan çıkmaz.",
    },
    hero: { asset: "skin-hero", video: true },
    items: [
      {
        title: { en: "Monthly Content Production", tr: "Aylık İçerik Üretimi" },
        body: {
          en: "A planned batch each month, with topics, scripts and formats approved before production starts.",
          tr: "Her ay planlı bir üretim paketi; konular, senaryolar ve formatlar üretimden önce onayınızdan geçer.",
        },
      },
      {
        title: { en: "Social Media Videos", tr: "Sosyal Medya Videoları" },
        body: {
          en: "Vertical videos that make sense with the sound off, supplied with captions and cover frames.",
          tr: "Sesi kapalıyken de anlaşılan dikey videolar; altyazısı ve kapak görseliyle birlikte.",
        },
      },
      {
        title: { en: "Product Photography", tr: "Ürün Fotoğrafı" },
        body: {
          en: "Studio photographs of the actual product, retouched and named to match your store’s catalog.",
          tr: "Ürünün kendisiyle yapılan stüdyo çekimi; rötuşu bitmiş, dosyaları mağaza kataloğunuza göre adlandırılmış.",
        },
      },
      {
        title: { en: "AI Photography", tr: "Yapay Zekâ Fotoğraf" },
        body: {
          en: "Generated settings and seasons around your real product, with the pack itself left exactly as it is.",
          tr: "Gerçek ürününüzün çevresinde üretilen mekânlar ve mevsimler; ambalajın kendisine dokunulmaz.",
        },
      },
      {
        title: { en: "Performance Ad Creatives", tr: "Performans Reklamları" },
        body: {
          en: "Ad sets that test one thing at a time, so your media team can see which line or image did the work.",
          tr: "Her seferinde tek bir şeyi deneyen reklam setleri; medya ekibiniz hangi cümlenin, hangi görselin iş yaptığını görür.",
        },
      },
      {
        title: { en: "Localization", tr: "Yerelleştirme" },
        body: {
          en: "Copy rewritten for each market by someone who speaks the language, with layouts adjusted to the new line lengths.",
          tr: "Her pazar için o dili yaşayan birinin yeniden yazdığı metinler; tasarım da değişen satır boylarına göre düzenlenir.",
        },
      },
      {
        title: { en: "Creative Variations", tr: "Kreatif Varyasyonlar" },
        body: {
          en: "New openings, crops, backgrounds and endings from one approved master, labeled so nobody loses track.",
          tr: "Onaylı tek bir işten türeyen yeni açılışlar, kadrajlar, fonlar ve kapanışlar; karışmasın diye hepsi etiketli.",
        },
      },
    ],
    deliverables: {
      en: [
        "Monthly content plan",
        "Look guide for recurring content",
        "Edited vertical and square videos",
        "Retouched product photographs",
        "Generated scene images, marked as such",
        "Ad variations with a test matrix",
        "Localized copy and layouts",
        "Organized asset library",
      ],
      tr: [
        "Aylık içerik planı",
        "Sürekli içerikler için görsel dil rehberi",
        "Kurgusu bitmiş dikey ve kare videolar",
        "Rötuşlu ürün fotoğrafları",
        "Üretilmiş olduğu belirtilen sahne görselleri",
        "Test tablosuyla reklam varyasyonları",
        "Yerelleştirilmiş metin ve tasarımlar",
        "Düzenli bir görsel arşivi",
      ],
    },
    process: [
      {
        title: { en: "Settle the house look", tr: "Görsel dili bir kere kurarız" },
        body: {
          en: "Light, framing, type and tone are decided once, in a guide short enough that people use it.",
          tr: "Işık, kadraj, yazı ve üslup bir defa belirlenir. Rehber, insanların gerçekten açıp bakacağı kadar kısadır.",
        },
      },
      {
        title: { en: "Stock the pantry", tr: "Kileri doldururuz" },
        body: {
          en: "A shoot or a modeling session records the product from every useful angle. Later scenes are built from that stock.",
          tr: "Bir çekimle ya da modelleme çalışmasıyla ürünü işe yarayacak her açıdan toplarız. Sonraki sahneler bu malzemeden çıkar.",
        },
      },
      {
        title: { en: "Cook in batches", tr: "Tencereyi büyük tutarız" },
        body: {
          en: "Scripts, shoots, generation and edits run in groups. So do approvals, which keeps your inbox civil.",
          tr: "Senaryo, çekim, üretim ve kurgu gruplar hâlinde ilerler. Onaylar da öyle; gelen kutunuz rahat eder.",
        },
      },
      {
        title: { en: "Throw out what’s stale", tr: "Bayatlayanı atarız" },
        body: {
          en: "Each month we read your numbers together and retire whatever people have stopped noticing.",
          tr: "Her ay rakamlarınıza birlikte bakar, kimsenin artık fark etmediği işi listeden çıkarırız.",
        },
      },
    ],
    projects: ["netflix-kus-ucusu", "easycep", "future-skin", "wake-the-world", "dark-matter"],
    faqs: [
      {
        q: {
          en: "What does a monthly arrangement include?",
          tr: "Aylık çalışmanın içinde neler var?",
        },
        a: {
          en: "An agreed number of pieces in agreed formats, a planning call, production, revisions within the plan and file delivery. The mix can change from month to month. The term and the notice period are in the contract, where you can find them.",
          tr: "Adedi ve formatı belli işler, bir planlama toplantısı, üretim, plan içindeki revizyonlar ve dosya teslimi. İçeriğin dağılımı aydan aya değişebilir. Süre ve fesih koşulları da sözleşmede, kolay bulunan bir yerde yazar.",
        },
      },
      {
        q: {
          en: "Do we have to ship products to Istanbul?",
          tr: "Ürünleri size göndermemiz gerekiyor mu?",
        },
        a: {
          en: "For photography and accurate 3D models, yes, at least once. We need final packaging, spare units and color references. Before you ship anything, we agree on the customs paperwork and on whether items come back.",
          tr: "Fotoğraf çekimi ve doğru bir 3D model için evet, en az bir kere. Son hâlini almış ambalaj, yedek ürün ve renk referansı isteriz. Ürünlerin geri dönüp dönmeyeceğini de kargodan önce konuşuruz.",
        },
      },
      {
        q: {
          en: "How will we know which images are AI-generated?",
          tr: "Hangi görselin yapay zekâ olduğunu nereden bileceğiz?",
        },
        a: {
          en: "The file name and the delivery sheet say so. Photographs and generated scenes are kept in separate folders. That makes it easier to follow your own policy, or a marketplace’s rules, on where each kind may appear.",
          tr: "Dosya adında ve teslim listesinde yazar. Fotoğraflar ayrı, üretilmiş sahneler ayrı klasörde durur. Böylece şirket politikanıza ya da pazaryerinin kurallarına uymanız kolaylaşır.",
        },
      },
      {
        q: {
          en: "Will the ads perform better?",
          tr: "Reklamların performansı artar mı?",
        },
        a: {
          en: "We don’t promise that. Price, targeting and the product itself all have a say. We design clean tests, read the results with you and keep a record of what was tried, so the next batch starts from something learned.",
          tr: "Söz veremeyiz. Fiyatın, hedeflemenin ve ürünün kendisinin de payı var. Testi temiz kurar, sonuca sizinle birlikte bakar, neyin denendiğini kayda geçiririz. Sonraki iş sıfırdan başlamaz.",
        },
      },
      {
        q: { en: "Can our team edit the files?", tr: "Dosyaları kendi ekibimiz düzenleyebilir mi?" },
        a: {
          en: "Yes, if we plan for it. Tell us which software you use and we’ll supply working templates with the agreed files. Fonts, music and talent usage may need licenses on your side.",
          tr: "Baştan planlarsak evet. Hangi programı kullandığınızı söyleyin, anlaştığımız dosyaları çalışan şablonlarla verelim. Yazı tipi, müzik ve oyuncu kullanımı için sizin de lisans almanız gerekebilir.",
        },
      },
    ],
    seo: {
      title: {
        en: "Content Studio for Social, Product and Ads",
        tr: "İçerik Stüdyosu: Sosyal Medya, Ürün, Reklam",
      },
      description: {
        en: "Monthly content, social videos, product and AI photography, performance ads and localization that still look like one brand. BLINK, Istanbul.",
        tr: "Aylık içerik üretimi, sosyal medya videosu, ürün ve yapay zekâ fotoğrafı, performans reklamı ve yerelleştirme. BLINK İçerik Stüdyosu, İstanbul.",
      },
    },
  },
];
