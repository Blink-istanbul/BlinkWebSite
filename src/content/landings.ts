import type { Landing } from "./types";

export const landings: Landing[] = [
  // ---------------------------------------------------- AI creative agency
  {
    slug: { en: "ai-creative-agency", tr: "yapay-zeka-kreatif-ajans" },
    topic: "AI creative agency",
    title: { en: "AI Creative Agency", tr: "Yapay Zekâ Kreatif Ajans" },
    h1: {
      en: "An AI creative agency that starts with a pencil.",
      tr: "İşe kalemle başlayan bir yapay zekâ kreatif ajansı.",
    },
    lead: {
      en: "BLINK is an independent agency and production studio in Istanbul. We write the idea, direct the work and bring in AI when it gives the idea somewhere new to go.",
      tr: "BLINK, İstanbul’da bağımsız bir kreatif ajans ve prodüksiyon stüdyosu. Fikri yazar, işi yönetir, yapay zekâyı fikre yeni bir yer açtığında devreye sokarız.",
    },
    hero: { asset: "lab-gravity", video: true },
    sections: [
      {
        heading: { en: "What the label should mean", tr: "Bu tabela ne anlama gelmeli" },
        body: {
          en: "“AI advertising agency” can describe anything from a prompt subscription to a full creative department. For a buyer, the thing to find out is who answers for the idea. An agency should be able to explain why a campaign exists, who it is for and what is left when the pretty image is taken away.\n\nAt BLINK, strategy, concept and copy come first. The tools come in once there is something worth making.",
          tr: "“Yapay zekâ ajansı” tabelasının arkasından prompt aboneliği de çıkabilir, tam kadro bir kreatif departman da. Ajans seçerken öğrenmeniz gereken şey, fikrin hesabını kimin vereceği. Ajans, kampanyanın neden var olduğunu, kime seslendiğini ve o güzel görsel kaldırıldığında geriye ne kaldığını anlatabilmeli.\n\nBLINK’te önce strateji, konsept ve metin gelir. Araçlar, ortada yapmaya değer bir şey olduğunda masaya konur.",
        },
      },
      {
        heading: { en: "Where AI earns its place", tr: "Yapay zekâ nerede işe yarar" },
        body: {
          en: "Generative tools are good at places, light, scale and variation. They are weak at judgment, and they have no opinion about your brand. We use them accordingly.",
          tr: "Üretken araçlar mekânda, ışıkta, ölçekte ve çeşitlemede iyidir. Muhakemeleri zayıftır, markanız hakkında da bir fikirleri yoktur. Biz de onları buna göre kullanırız.",
        },
        list: {
          en: [
            "Good use: showing a creative route as near-finished frames before you pay for production",
            "Good use: worlds, weather and camera moves that can’t be filmed",
            "Good use: many versions of an idea that has already been approved",
            "Poor use: deciding what the brand stands for",
            "Poor use: standing in for real customers, reviews or product results",
          ],
          tr: [
            "Doğru yer: prodüksiyona para harcamadan önce fikri bitmişe yakın karelerle görmek",
            "Doğru yer: çekilmesi mümkün olmayan dünyalar, hava koşulları, kamera hareketleri",
            "Doğru yer: onaylanmış bir fikrin çok sayıda versiyonu",
            "Yanlış yer: markanın neyi savunduğuna karar vermek",
            "Yanlış yer: gerçek müşterinin, yorumun ya da ürün sonucunun yerine geçmek",
          ],
        },
      },
      {
        heading: { en: "What to ask any AI agency", tr: "Görüştüğünüz her ajansa sorun" },
        body: {
          en: "Put these to everyone on your list, including us. Vague answers now turn into long email threads later.",
          tr: "Bu soruları listenizdeki herkese sorun, bize de. Bugünkü muğlak cevap, yarının uzun e-posta zinciridir.",
        },
        list: {
          en: [
            "Who writes the idea, and can we meet them?",
            "Which parts will be generated, and will you tell us?",
            "Which tools do you use, and what do their terms say about commercial work?",
            "What happens to the confidential material we send you?",
            "Who checks faces, logos and claims before delivery?",
          ],
          tr: [
            "Fikri kim yazıyor, onunla tanışabilir miyiz?",
            "Hangi kısımlar üretilecek, bunu bize söyleyecek misiniz?",
            "Hangi araçları kullanıyorsunuz, ticari kullanım koşulları ne diyor?",
            "Gönderdiğimiz gizli malzemeye ne oluyor?",
            "Yüzleri, logoları ve iddiaları teslimden önce kim kontrol ediyor?",
          ],
        },
      },
      {
        heading: {
          en: "When to hire somebody else",
          tr: "Ne zaman başkasına gitmelisiniz",
        },
        body: {
          en: "If you want a tool your own team can operate, buy software. If you want AI inside your customer service or your data systems, hire a consultancy. We don’t build automation.\n\nAnd if you need a large pile of images with no idea behind them, we would be an odd way to get it.",
          tr: "Kendi ekibinizin kullanacağı bir araç arıyorsanız yazılım alın. Yapay zekâyı müşteri hizmetlerine ya da veri sistemlerine sokmak istiyorsanız danışmanlık şirketiyle çalışın. Biz otomasyon kurmuyoruz.\n\nArkasında fikir olmayan bir yığın görsel lazımsa da yanlış kapıdasınız.",
        },
      },
    ],
    faqs: [
      {
        q: {
          en: "Is the work made by AI or by people?",
          tr: "İşi yapay zekâ mı yapıyor, insanlar mı?",
        },
        a: {
          en: "People make the decisions: strategy, concept, direction, edit and approval. Generative tools make some of the images, footage or sound. We tell you which parts, project by project.",
          tr: "Kararları insanlar verir: strateji, konsept, yönetmenlik, kurgu, onay. Görüntünün, görselin ya da sesin bir kısmını üretken araçlar yapar. Hangi kısmı olduğunu her projede söyleriz.",
        },
      },
      {
        q: {
          en: "Is our confidential material safe with AI tools?",
          tr: "Gizli bilgilerimiz bu araçlara yükleniyor mu?",
        },
        a: {
          en: "Before the project starts we agree with you which tools may be used and what may be uploaded to them. Some material should never go into a third-party tool, and for that we use other methods. If your company has an AI policy, send it with the brief.",
          tr: "Hangi aracın kullanılacağını ve içine neyin yüklenebileceğini proje başlamadan sizinle kararlaştırırız. Bazı malzemenin üçüncü taraf bir araca hiç girmemesi gerekir; onlarda başka yöntemler kullanırız. Şirketinizin yapay zekâ politikası varsa brief’le birlikte gönderin.",
        },
      },
      {
        q: {
          en: "Can you work alongside our current agency?",
          tr: "Mevcut ajansımız varken sizinle çalışabilir miyiz?",
        },
        a: {
          en: "Yes. We can be the team for one campaign, one film or one difficult key visual. It helps if everyone knows who leads and who signs off before the first meeting.",
          tr: "Evet. Tek bir kampanya, tek bir film ya da zor bir ana görsel için devreye girebiliriz. İlk toplantıdan önce kimin yönettiği ve son sözün kimde olduğu belliyse iş rahat yürür.",
        },
      },
      {
        q: {
          en: "What should the first brief include?",
          tr: "İlk brief’te neler olmalı?",
        },
        a: {
          en: "The problem, the audience, a budget range, the deadline and anything that is off-limits. One page is plenty. If all you have is the problem, start with that.",
          tr: "Mesele, hedef kitle, bütçe aralığı, takvim ve dokunulmaması gerekenler. Bir sayfa yeter. Elinizde yalnızca mesele varsa onunla başlayalım.",
        },
      },
    ],
    services: ["creative-strategy", "advertising-campaigns", "ai-filmmaking"],
    projects: ["beyond-gravity", "future-skin", "the-little-things"],
    seo: {
      title: {
        en: "AI Creative Agency for Brands and Agencies",
        tr: "Yapay Zekâ Kreatif Ajans: Fikir ve Prodüksiyon",
      },
      description: {
        en: "BLINK is an AI creative agency and production studio in Istanbul. Human ideas and direction, AI where it helps, and a clear record of which is which.",
        tr: "BLINK, İstanbul merkezli yapay zekâ kreatif ajans ve prodüksiyon stüdyosu. Fikir ve yönetmenlik insandan, yapay zekâ gerektiği yerde.",
      },
    },
  },

  // ---------------------------------------------- AI commercial production
  {
    slug: { en: "ai-commercial-production", tr: "yapay-zeka-reklam-filmi" },
    topic: "AI commercial production",
    title: { en: "AI Commercial Production", tr: "Yapay Zekâ Reklam Filmi" },
    h1: {
      en: "AI commercial production, directed shot by shot.",
      tr: "Plan plan yönetilen yapay zekâ reklam filmi.",
    },
    lead: {
      en: "A beautiful clip is easy to generate. A commercial needs shots that belong together, a product that stays the same and an ending that earns the logo.",
      tr: "Güzel bir klip üretmek kolay. Reklam filmi ise birbirini tutan planlar, baştan sona aynı kalan bir ürün ve logoyu hak eden bir final ister.",
    },
    hero: { asset: "elsewhere-hero", video: true },
    sections: [
      {
        heading: {
          en: "One good clip is not a commercial",
          tr: "Tek kliple film olmaz",
        },
        body: {
          en: "Generated video looks its best alone. Ask for the next angle and the jacket changes color, the street grows a window and the bottle forgets its own label.\n\nSo most of the craft at an AI video production company is holding things still: the same face, the same light, the same product, from the first frame to the packshot. The rest is what it always was. Someone has to know what the film is about.",
          tr: "Üretilen video en iyi hâlini tek başınayken gösterir. Bir sonraki açıyı istediğinizde ceketin rengi değişir, sokağa yeni bir pencere açılır, şişe kendi etiketini unutur.\n\nBu yüzden yapay zekâ ile video prodüksiyonunda asıl ustalık, hiçbir şeyi yerinden oynatmamaktır: ilk kareden packshot’a kadar aynı yüz, aynı ışık, aynı ürün. Gerisi hep bildiğimiz gibi. Birinin, filmin ne anlattığını bilmesi gerekir.",
        },
      },
      {
        heading: {
          en: "The order we work in",
          tr: "Hangi sırayla ilerleriz",
        },
        body: {
          en: "Changes get harder as a film gets more real. We ask for the big decisions while they are still words and stills.",
          tr: "Film gerçeğe yaklaştıkça değişiklik zorlaşır. Büyük kararları, iş henüz metin ve sabit kareyken isteriz.",
        },
        list: {
          en: [
            "Script and shot list, approved as text",
            "Look frames for each scene, approved as stills",
            "Animatic with timing, voice and a music sketch",
            "Shots made by camera, CG or generative tools, chosen one at a time",
            "Edit, compositing, grade, sound and versions",
          ],
          tr: [
            "Senaryo ve plan listesi: metin olarak onaylanır",
            "Her sahnenin stil kareleri: sabit görsel olarak onaylanır",
            "Zamanlaması, sesi ve müzik taslağıyla animatik",
            "Planlar: her biri için kamera, CG ya da üretken araç ayrıca seçilir",
            "Kurgu, kompozit, renk, ses ve versiyonlar",
          ],
        },
      },
      {
        heading: { en: "What to have ready", tr: "Elinizde neler olmalı" },
        body: {
          en: "None of this has to be tidy. It does have to be current.",
          tr: "Derli toplu olması şart değil. Güncel olması şart.",
        },
        list: {
          en: [
            "The product itself, or its CAD and packaging files",
            "Brand guidelines, with a note on the rules that are really enforced",
            "The claims you want to make and the proof behind them",
            "A media plan with lengths, ratios and delivery specs",
            "The names of the people who approve, and the order they do it in",
          ],
          tr: [
            "Ürünün kendisi ya da CAD ve ambalaj dosyaları",
            "Marka rehberi; hangi kuralın gerçekten uygulandığını belirten bir notla",
            "Filmde söylemek istediğiniz iddialar ve dayanakları",
            "Süreleri, oranları ve teslim şartnamesi belli bir medya planı",
            "Onay verecek kişilerin adları ve onay sırası",
          ],
        },
      },
      {
        heading: {
          en: "When we’d bring a camera instead",
          tr: "Ne zaman kamera kurarız",
        },
        body: {
          en: "Demonstrations, testimonials and anything a viewer will take as evidence should be filmed. So should a close-up where the whole film rests on an actor’s face.\n\nOften the right answer is a mix: real people and a real product inside a world that was generated around them. We recommend the method shot by shot and explain why.",
          tr: "Ürünün iş yaparken gösterildiği sahneler, müşteri yorumları ve izleyicinin kanıt sayacağı her şey çekilmeli. Bütün filmin tek bir oyuncunun yüzüne yaslandığı yakın plan da öyle.\n\nÇoğu zaman doğru cevap karışımdır: gerçek insan ve gerçek ürün, çevrelerinde üretilmiş bir dünya. Yöntemi plan plan önerir, nedenini de anlatırız.",
        },
      },
    ],
    faqs: [
      {
        q: {
          en: "Can an AI commercial run on television?",
          tr: "Yapay zekâyla yapılan film televizyonda yayınlanabilir mi?",
        },
        a: {
          en: "It can be made to broadcast specification. We plan resolution, frame rate and safe areas from the channel’s document and check each shot for flicker and artifacts. Clearance of claims and any disclosure sit with the broadcaster and your counsel, so involve them early.",
          tr: "Yayın standardında hazırlanabilir. Çözünürlüğü, kare hızını ve güvenli alanı kanalın şartnamesine göre planlar, her planı titreme ve bozulma açısından kontrol ederiz. İddiaların ve gerekiyorsa yapay zekâ ibaresinin onayı kanalda ve hukuk ekibinizdedir. Onları işe erken katın.",
        },
      },
      {
        q: {
          en: "Can we change a shot after it’s approved?",
          tr: "Onayladığımız bir planı sonradan değiştirebilir miyiz?",
        },
        a: {
          en: "Yes, with one warning. A generated shot is rarely adjusted. It is usually made again, and the new one will differ in small ways. That is why we settle the stills and the animatic first.",
          tr: "Evet, ama şunu bilin: üretilmiş planın üzerinde nadiren küçük bir düzeltme yapılır. Genellikle baştan üretilir ve yenisi eskisinden ufak farklarla çıkar. Kareleri ve animatiği önce kesinleştirmemizin sebebi bu.",
        },
      },
      {
        q: {
          en: "How do you quote time and cost?",
          tr: "Süreyi ve bütçeyi nasıl belirliyorsunuz?",
        },
        a: {
          en: "After reading the script or the brief. The number of shots, the characters, how exact the product has to be and the versions you need all matter. The schedule comes with the quote. If your deadline isn’t realistic, you hear it before you sign.",
          tr: "Senaryoyu ya da brief’i okuduktan sonra. Plan sayısı, karakterler, ürünün ne kadar birebir olması gerektiği ve istenen versiyonlar sonucu değiştirir. Takvim, teklifle birlikte gelir. Tarihiniz gerçekçi değilse bunu imzadan önce duyarsınız.",
        },
      },
      {
        q: {
          en: "Do you work with real actors and voices?",
          tr: "Gerçek oyuncu ve seslendirme sanatçısı kullanıyor musunuz?",
        },
        a: {
          en: "When the role calls for it, yes. A synthetic performer or voice is a choice we make with you, in the open. We don’t copy anyone’s face or voice without written consent for that use.",
          tr: "Rol gerektiriyorsa evet. Sentetik oyuncu ya da ses, sizinle açıkça konuşup verdiğimiz bir karardır. O kullanım için yazılı izin yoksa kimsenin yüzünü ya da sesini kopyalamayız.",
        },
      },
    ],
    services: ["ai-filmmaking", "film-production", "post-production"],
    projects: ["somewhere-else", "beyond-gravity", "bigger-than-hunger"],
    seo: {
      title: {
        en: "AI Commercial Production and Video Studio",
        tr: "Yapay Zekâ Reklam Filmi Prodüksiyonu",
      },
      description: {
        en: "AI commercial production with a script, a director and a human edit. How we keep faces, light and product consistent, and when we use a camera.",
        tr: "Senaryosu, yönetmeni ve kurgusu olan yapay zekâ reklam filmi. Yüz, ışık ve ürün planlar arasında nasıl aynı kalır, ne zaman kamera kurmak gerekir?",
      },
    },
  },

  // ------------------------------------------------ AI product photography
  {
    slug: { en: "ai-product-photography", tr: "yapay-zeka-urun-fotografi" },
    topic: "AI product photography",
    title: { en: "AI Product Photography", tr: "Yapay Zekâ Ürün Fotoğrafı" },
    h1: {
      en: "AI product photography where the product stays real.",
      tr: "Yapay zekâ ürün fotoğrafı, ama ürün sahici.",
    },
    lead: {
      en: "We photograph or model the thing you actually sell. Then we build the room, the season and the light around it.",
      tr: "Sattığınız ürünün kendisini fotoğraflar ya da modelleriz. Odayı, mevsimi ve ışığı sonra onun çevresine kurarız.",
    },
    hero: { asset: "device-hero" },
    sections: [
      {
        heading: { en: "The label is the hard part", tr: "Zor olan etiket" },
        body: {
          en: "A generated kitchen can be slightly wrong and nobody will write in. A generated label can’t. Type melts, caps change shape, a matte finish turns glossy. A customer who receives something different from the picture sends it back.\n\nSo we keep the two apart. The product comes from a camera or a 3D model. The world comes from generative tools. A retoucher brings them together and fixes what gives composites away: the contact shadow, the reflection, the color of the light on the lid.",
          tr: "Üretilmiş mutfakta ufak bir hata olsa kimse fark etmez. Etikette olsa herkes görür. Yazılar erir, kapağın formu değişir, mat yüzey birden parlar. Fotoğraftakinden farklı bir ürün alan müşteri de onu iade eder.\n\nBu yüzden ikisini ayırırız. Ürün kameradan ya da 3D modelden, çevresi üretken araçlardan gelir. Sonra bir rötuşçu ikisini birleştirir ve montajı ele veren yerleri düzeltir: zemine düşen gölgeyi, yansımayı, kapağa vuran ışığın rengini.",
        },
      },
      {
        heading: { en: "What to shoot, what to build", tr: "Neyi çekmeli, neyi üretmeli" },
        body: {
          en: "A simple rule covers most catalogs. If the customer uses the picture to judge the product, shoot it. If the picture sets a mood, it can be built.",
          tr: "Çoğu katalog için basit bir kural yeter. Müşteri o fotoğrafa bakıp ürünü değerlendiriyorsa çekin. Fotoğraf bir hava yaratıyorsa üretilebilir.",
        },
        list: {
          en: [
            "Shoot: clean packshots, material close-ups, anything showing size or fit",
            "Build: seasonal scenes, interiors, campaign backdrops",
            "Either: ingredient arrangements, group shots, color variants from an approved master",
          ],
          tr: [
            "Çekin: dekupe ürün görselleri, malzeme yakın planları, boyut ve kalıp gösteren kareler",
            "Üretin: mevsim sahneleri, iç mekânlar, kampanya fonları",
            "Duruma göre: içerik düzenlemeleri, grup kareleri, onaylı kareden renk seçenekleri",
          ],
        },
      },
      {
        heading: { en: "What to put in the box", tr: "Kutuya ne koymalısınız" },
        body: {
          en: "The quality of the reference decides the quality of everything after it.",
          tr: "Referans ne kadar iyiyse, sonrasında gelen her şey o kadar iyi olur.",
        },
        list: {
          en: [
            "Final packaging, never the prototype",
            "Spare units, because one of them will arrive scratched",
            "Dielines, CAD files and color references",
            "The image rules of each store or marketplace you sell on",
            "A few images you dislike, with the reason",
          ],
          tr: [
            "Son hâlini almış ambalaj; prototip olmaz",
            "Yedek ürün, çünkü biri mutlaka çizik gelir",
            "Bıçak izi, CAD dosyaları ve renk referansları",
            "Satış yaptığınız her mağazanın ve pazaryerinin görsel kuralları",
            "Beğenmediğiniz birkaç görsel ve nedenleri",
          ],
        },
      },
      {
        heading: {
          en: "When a normal shoot is the better plan",
          tr: "Klasik çekim ne zaman daha doğru",
        },
        body: {
          en: "If you have a short range and only need clean packshots, book a studio. It is the simpler job.\n\nThe same goes for things people buy by touch, such as knitwear, leather or upholstery. The buyer wants proof of a real surface, and a photograph is the closest thing to it. We shoot those as well.",
          tr: "Az sayıda ürününüz varsa ve yalnızca temiz packshot gerekiyorsa stüdyo çekimi yapın. Daha basit iş.\n\nTriko, deri, döşemelik kumaş gibi dokunarak alınan ürünlerde de öyle. Alıcı gerçek bir yüzey görmek ister, buna en yakın şey de fotoğraftır. Onları da çekiyoruz.",
        },
      },
    ],
    faqs: [
      {
        q: {
          en: "Will marketplaces accept AI images?",
          tr: "Pazaryerleri yapay zekâ görsellerini kabul ediyor mu?",
        },
        a: {
          en: "The rules differ by store and they change, especially for the main image. Send us the current policy for each channel. As a rule of thumb, we keep the main image a photograph and use built scenes in the secondary slots.",
          tr: "Kurallar mağazadan mağazaya değişir, sık sık da güncellenir; en çok ana görselde. Her kanalın güncel kurallarını bize iletin. Genel tercihimiz ana görselin fotoğraf olması, üretilmiş sahnelerin ikinci ve sonraki sıralarda durması.",
        },
      },
      {
        q: {
          en: "Can you match the photography we already have?",
          tr: "Elimizdeki fotoğrafların diline uyabilir misiniz?",
        },
        a: {
          en: "Usually. We need high-resolution originals and, if possible, notes on the lighting. We make a few test images first and place them next to yours. If the join shows, we’ll say so.",
          tr: "Genellikle evet. Yüksek çözünürlüklü orijinaller, varsa ışık notları işimizi görür. Önce birkaç deneme yapar, sizinkilerin yanına koyarız. Fark belli oluyorsa söyleriz.",
        },
      },
      {
        q: {
          en: "Can one shoot serve several seasons?",
          tr: "Tek çekimi birkaç sezon kullanabilir miyiz?",
        },
        a: {
          en: "Yes, if it is planned that way. We record the product from more angles and under more kinds of light than the first campaign needs. New scenes can be built until the packaging changes. Then the product has to be photographed again.",
          tr: "Baştan öyle planlanırsa evet. Ürünü ilk kampanyanın ihtiyacından daha çok açıda ve ışıkta kaydederiz. Ambalaj değişene kadar yeni sahneler bu malzemeyle kurulur. Ambalaj değişince ürün yeniden çekilir.",
        },
      },
      {
        q: { en: "Who owns the images?", tr: "Görsellerin hakları kime ait?" },
        a: {
          en: "The contract states what is assigned to you and for which uses. A photograph and a generated background may not enjoy the same copyright protection, and the answer varies by country. If exclusivity matters to you, bring your counsel in before we start.",
          tr: "Neyin, hangi kullanım için size devredildiği sözleşmede yazar. Fotoğraf ile üretilmiş fon aynı telif korumasından yararlanmayabilir; bu ülkeden ülkeye değişir. Münhasırlık sizin için önemliyse avukatınızı baştan işe katın.",
        },
      },
    ],
    services: ["content-studio", "post-production"],
    projects: ["a-second-forever", "tomorrow-in-your-hands", "the-art-of-desire"],
    seo: {
      title: {
        en: "AI Product Photography With Real Products",
        tr: "Yapay Zekâ Ürün Fotoğrafı, Gerçek Ürünle",
      },
      description: {
        en: "AI product photography that starts with your real product. What to shoot, what to build, what to send and when a plain studio day is the better plan.",
        tr: "Gerçek ürününüzle başlayan yapay zekâ ürün fotoğrafı. Neyi çekmeli, neyi üretmeli, bize ne göndermeli ve klasik çekim ne zaman daha doğru?",
      },
    },
  },

  // -------------------------------------------------- AI fashion campaigns
  {
    slug: { en: "ai-fashion-campaigns", tr: "yapay-zeka-moda-kampanyasi" },
    topic: "AI fashion campaigns",
    title: { en: "AI Fashion Campaigns", tr: "Yapay Zekâ Moda Kampanyası" },
    h1: {
      en: "AI fashion campaigns for clothes that exist.",
      tr: "Dikişi gerçek, dünyası kurgu yapay zekâ moda kampanyaları.",
    },
    lead: {
      en: "A generated coat hangs perfectly because nobody had to sew it. We start with your real garments and build the world after.",
      tr: "Üretilmiş palto kusursuz durur, çünkü onu kimse dikmemiştir. Biz sizin gerçek parçalarınızla başlar, dünyayı sonra kurarız.",
    },
    hero: { asset: "lab-mars", video: true },
    sections: [
      {
        heading: { en: "Fabric has opinions", tr: "Kumaşın kendi fikri vardır" },
        body: {
          en: "Satin falls. Denim argues. A pleat remembers where it was pressed. Generative tools average all of this into clothing that looks expensive and can’t be bought.\n\nWe photograph the garment first, on a body, from the front, the back and in motion. That record guides every generated frame. Your design team then checks the pattern, the length, the closures and the color before a picture is called finished.",
          tr: "Saten dökülür. Denim direnir. Pili, nereden ütülendiğini unutmaz. Üretken araçlar bunların ortalamasını alır; ortaya pahalı görünen ama satın alınamayan kıyafetler çıkar.\n\nBiz önce parçayı fotoğraflarız: bedende, önden, arkadan, hareket hâlinde. Üretilen her kare bu kayda bakarak yapılır. Desen, boy, kapama detayı ve renk, tasarım ekibinizin kontrolünden geçmeden hiçbir görsele bitti demeyiz.",
        },
      },
      {
        heading: {
          en: "Casting is the first conversation",
          tr: "Önce kadroyu konuşalım",
        },
        body: {
          en: "Each route below has its own rights, its own cost and its own public reaction. We choose with you before any picture is made. If a campaign wants credit for representation, it should hire the people it represents.",
          tr: "Aşağıdaki yolların her birinin hakları, maliyeti ve kamuoyundaki karşılığı farklı. Seçimi tek bir kare üretmeden önce sizinle yaparız. Kampanya çeşitlilikle övünecekse o insanlara gerçekten iş vermeli.",
        },
        list: {
          en: [
            "A real model, filmed or photographed, placed in a generated setting",
            "A real model whose likeness is used under a written agreement for this campaign",
            "An original synthetic character, disclosed as your counsel and the platform require",
          ],
          tr: [
            "Gerçek model: çekimi yapılır, üretilmiş bir mekâna yerleştirilir",
            "Gerçek modelin dijital benzeri: bu kampanyaya özel yazılı anlaşmayla kullanılır",
            "Özgün sentetik karakter: hukuk ekibinizin ve platformun istediği biçimde belirtilir",
          ],
        },
      },
      {
        heading: { en: "What to pull from the studio", tr: "Atölyeden neler istemeli" },
        body: {
          en: "Send the things your pattern cutter would want in the room.",
          tr: "Modelistiniz odada neyi görmek isterse onu gönderin.",
        },
        list: {
          en: [
            "Samples in the final fabric, or as close as you have",
            "Tech packs, line sheets and fabric swatches",
            "Notes on how each piece should sit and move",
            "Existing model agreements, including any AI terms",
            "The few looks that must sell, in order",
          ],
          tr: [
            "Son kumaşıyla dikilmiş numuneler ya da en yakın hâli",
            "Teknik föyler, koleksiyon listesi ve kumaş kartelası",
            "Her parçanın nasıl oturması, nasıl hareket etmesi gerektiğine dair notlar",
            "Varsa mevcut model sözleşmeleri ve içindeki yapay zekâ maddeleri",
            "Mutlaka satması gereken birkaç look, öncelik sırasıyla",
          ],
        },
      },
      {
        heading: {
          en: "When to call the photographer",
          tr: "Ne zaman fotoğrafçıyı aramalı",
        },
        body: {
          en: "Product pages, fit guides and fabric close-ups need a camera and a body. A customer choosing a size deserves the truth about the waist.\n\nA house that sells craftsmanship should also think twice. If the story is a pair of hands at a workbench, film the hands.",
          tr: "Ürün sayfası, beden rehberi ve kumaş detayı için kamera ve gerçek bir beden gerekir. Beden seçmeye çalışan müşteri, belin nerede durduğunu olduğu gibi görmeli.\n\nZanaat satan bir marka da iki kere düşünmeli. Hikâye tezgâh başındaki ellerse o elleri çekin.",
        },
      },
    ],
    faqs: [
      {
        q: {
          en: "Can you work from samples in the wrong color?",
          tr: "Numunenin rengi son renk değilse sorun olur mu?",
        },
        a: {
          en: "Often, yes. A sample gives us silhouette and movement, and we correct the color to a physical swatch. Details that may still change in production are kept out of the close-ups.",
          tr: "Çoğu zaman olmaz. Numune bize silueti ve hareketi verir, rengi fiziksel kartelaya göre düzeltiriz. Üretimde değişme ihtimali olan detayları yakın plana almayız.",
        },
      },
      {
        q: {
          en: "Will people notice that it’s generated?",
          tr: "İnsanlar yapay zekâ olduğunu anlar mı?",
        },
        a: {
          en: "Assume they will. Fashion audiences look closely and compare notes. Decide early how you want to say it. We can prepare the wording and the labels once your counsel has weighed in.",
          tr: "Anlayacaklarını varsayın. Moda izleyicisi dikkatli bakar, gördüğünü de paylaşır. Bunu nasıl söyleyeceğinize erken karar verin. Hukuk ekibiniz görüşünü bildirince metni ve etiketleri hazırlarız.",
        },
      },
      {
        q: {
          en: "Can you combine a real shoot with a generated world?",
          tr: "Gerçek çekimle üretilmiş dünyayı birleştirebilir miyiz?",
        },
        a: {
          en: "Yes, and it is often what we would suggest. The model and the clothes are filmed with the final setting already designed, so the light on the fabric matches the place it is supposed to be in.",
          tr: "Evet, çoğu zaman önerimiz de bu olur. Mekânı çekimden önce tasarlar, modeli ve kıyafeti ona göre çekeriz. Kumaşa vuran ışık, sahnedeki yerin ışığıyla tutar.",
        },
      },
    ],
    services: ["ai-filmmaking", "film-production", "content-studio"],
    projects: ["after-earth", "born-to-move", "the-art-of-desire"],
    seo: {
      title: {
        en: "AI Fashion Campaigns and Fashion Films",
        tr: "Yapay Zekâ Moda Kampanyası ve Moda Filmi",
      },
      description: {
        en: "AI fashion campaigns built from real garments. How we handle fabric, casting and likeness rights, what to send us and when to book a photographer.",
        tr: "Gerçek parçalardan yola çıkan yapay zekâ moda kampanyası. Kumaş, kadro ve model hakları nasıl ele alınır, ne zaman fotoğrafçı çağırmak gerekir?",
      },
    },
  },

  // --------------------------------------------------- AI food commercials
  {
    slug: { en: "ai-food-commercials", tr: "yapay-zeka-yemek-reklami" },
    topic: "AI food commercials",
    title: { en: "AI Food Commercials", tr: "Yapay Zekâ Yemek Reklamı" },
    h1: {
      en: "AI food commercials that still make you hungry.",
      tr: "Yapay zekâ yemek reklamı da önce acıktırmalı.",
    },
    lead: {
      en: "The spectacle can be as strange as you like. The bite has to look like lunch.",
      tr: "Sahne istediğiniz kadar tuhaf olabilir. Isırık, bildiğiniz öğle yemeği gibi görünmeli.",
    },
    hero: { asset: "coffee-hero", video: true },
    sections: [
      {
        heading: { en: "Appetite is physics", tr: "İştah bir fizik meselesi" },
        body: {
          en: "Cheese stretches at a certain speed. Steam thins as it rises. Coffee is darker in the middle than at the rim. People have watched food all their lives. They feel it when it moves wrong, even if they can’t say why.\n\nGenerated food tends to come out polished and slightly plastic. We correct that with reference. Your product is cooked, poured and broken in front of a lens before we build anything around it.",
          tr: "Peynirin uzamasının bir hızı var. Buhar yükseldikçe incelir. Kahve fincanın ortasında, kenardakinden koyudur. İnsan ömrü boyunca yemeğe bakar. Hareketinde bir terslik varsa adını koyamasa da hisseder.\n\nÜretilen yemek çoğu zaman fazla parlak, biraz da plastik çıkar. Bunu referansla düzeltiriz. Çevresine bir şey kurmadan önce ürününüzü mercek önünde pişirir, döker, böleriz.",
        },
      },
      {
        heading: {
          en: "The lens takes the bite, AI takes the trip",
          tr: "Isırık kameranın, yolculuk yapay zekânın",
        },
        body: {
          en: "The hero product, the pour and the first bite usually start with a camera. From there the film can travel: beans that fall as weather, a chocolate with its own moon, a city that turns toward the smell.\n\nThe two halves share one lighting plan. A glaze lit from the left has to stay lit from the left, even in orbit.",
          tr: "Ürünün başrolde olduğu plan, dökülüş ve ilk ısırık genellikle kamerayla başlar. Film oradan istediği yere gider: yağmur gibi yağan kahve çekirdekleri, kendi uydusu olan bir çikolata, kokuya doğru dönen bir şehir.\n\nİki tarafın ışık planı ortaktır. Sosun parlaması soldan geliyorsa yörüngede de soldan gelmelidir.",
        },
      },
      {
        heading: {
          en: "The plate has to match the film",
          tr: "Tabaktaki, filmdekiyle aynı olmalı",
        },
        body: {
          en: "Portion, ingredients and color should match what a customer is served. We work from your recipe and build sheet, and your team approves the food before it approves the film. An ingredient that isn’t in the product doesn’t get a cameo.",
          tr: "Porsiyon, malzeme ve renk, müşterinin önüne gelenle aynı olmalı. Reçetenize ve hazırlama kılavuzunuza göre çalışırız. Ekibiniz filmden önce yemeği onaylar. Üründe olmayan malzeme, konuk oyuncu olarak bile sahneye çıkmaz.",
        },
        list: {
          en: [
            "The product in its current recipe and packaging",
            "The recipe or build sheet, with the order of the layers",
            "Someone who knows how it is really prepared",
            "Nutrition and origin claims, with the support behind them",
            "The list of countries where the film will run, since food rules differ",
          ],
          tr: [
            "Güncel reçetesi ve ambalajıyla ürün",
            "Katman sırasını da gösteren reçete ya da hazırlama kılavuzu",
            "Ürünün gerçekte nasıl hazırlandığını bilen biri",
            "Besin değeri ve menşe iddiaları, dayanaklarıyla",
            "Filmin yayınlanacağı ülkeler, çünkü gıda reklamı kuralları değişir",
          ],
        },
      },
      {
        heading: { en: "When to keep it simple", tr: "Ne zaman sade kalmalı" },
        body: {
          en: "If the news is a price or a menu item that leaves next month, a clean tabletop shot will probably do the job. Recipes and chef stories belong in real kitchens, with real steam on the lens.\n\nSave the generated world for when the brand needs to be remembered between meals.",
          tr: "Duyurunuz bir fiyatsa ya da menüde kısa süre kalacak bir ürünse temiz bir table-top çekim muhtemelen yeter. Tarifin ve şef hikâyesinin yeri gerçek mutfaktır, merceği buğulandıran gerçek buharla.\n\nÜretilmiş dünyayı, markanın iki öğün arasında da hatırlanması gereken işlere saklayın.",
        },
      },
    ],
    faqs: [
      {
        q: { en: "Do you film real food?", tr: "Gerçek yemek çekiyor musunuz?" },
        a: {
          en: "Where the food is the hero, yes. It gets styled, as food on film always has been, but we don’t add what isn’t there. You will know which shots were filmed and which were built.",
          tr: "Yemeğin başrolde olduğu planlarda evet. Food styling yapılır, hep yapılmıştır. Üründe olmayan bir şeyi eklemeyiz. Hangi planın çekildiğini, hangisinin üretildiğini de bilirsiniz.",
        },
      },
      {
        q: {
          en: "How do you handle pours and splashes?",
          tr: "Dökülme ve sıçrama sahnelerini nasıl yapıyorsunuz?",
        },
        a: {
          en: "By high-speed camera, CG simulation or generative tools, depending on the shot. Each one gives liquid a different character. We test the pour before the storyboard is locked, because syrup and soda never agree.",
          tr: "Plana göre yüksek hızlı kamera, CG simülasyon ya da üretken araçlarla. Her yöntem sıvıya başka bir karakter verir. Storyboard kilitlenmeden önce deneme yaparız, çünkü şerbetle gazoz aynı dökülmez.",
        },
      },
      {
        q: {
          en: "Can the film adapt to different menus or countries?",
          tr: "Film farklı menülere ya da ülkelere uyarlanabilir mi?",
        },
        a: {
          en: "Yes, if we know early. We keep the product shots separate from the world around them, so a regional recipe, a different pack or another language can be swapped in without remaking the film.",
          tr: "Erken bilirsek evet. Ürün planlarını çevresindeki dünyadan ayrı tutarız. Bölgesel reçete, farklı ambalaj ya da başka bir dil geldiğinde filmi baştan yapmadan değiştirebiliriz.",
        },
      },
    ],
    services: ["ai-filmmaking", "film-production", "post-production"],
    projects: ["dark-matter", "wake-the-world", "bigger-than-hunger"],
    seo: {
      title: {
        en: "AI Food Commercials and Beverage Films",
        tr: "Yapay Zekâ Yemek Reklamı ve İçecek Filmleri",
      },
      description: {
        en: "AI food commercials with real appetite. Why the bite starts with a camera, how the plate stays honest and when a simple tabletop shot is enough.",
        tr: "Yapay zekâ yemek reklamı nasıl acıktırır? Isırık neden kamerayla başlar, tabak filme nasıl sadık kalır, sade bir çekim ne zaman yeter?",
      },
    },
  },

  // ------------------------------------------------- AI beauty commercials
  {
    slug: { en: "ai-beauty-commercials", tr: "yapay-zeka-guzellik-reklami" },
    topic: "AI beauty commercials",
    title: { en: "AI Beauty Commercials", tr: "Yapay Zekâ Güzellik Reklamı" },
    h1: {
      en: "AI beauty commercials with the pores left in.",
      tr: "Gözenekleri silinmemiş yapay zekâ güzellik reklamları.",
    },
    lead: {
      en: "Beauty is easy to generate and hard to believe. We keep skin looking like skin and the formula looking like yours.",
      tr: "Güzelliği üretmek kolay, inandırmak zor. Biz cildi cilt gibi, formülü de sizin formülünüz gibi gösteririz.",
    },
    hero: { asset: "perfume-hero", video: true },
    sections: [
      {
        heading: { en: "Perfect skin is a problem", tr: "Kusursuz cilt sorun çıkarır" },
        body: {
          en: "Generative tools learned beauty from retouched pictures, so they retouch everything. Pores vanish. Faces start to look related. A skincare film full of impossible skin tells the viewer to expect nothing from the jar.\n\nWe direct against that habit. We ask for texture, for asymmetry, for people of different ages, and for light that comes from somewhere.",
          tr: "Üretken araçlar güzelliği rötuşlu fotoğraflardan öğrendi, o yüzden her şeyi rötuşlarlar. Gözenekler silinir. Bütün yüzler akraba gibi görünmeye başlar. İmkânsız ciltlerle dolu bir bakım filmi, izleyiciye kavanozdan bir şey beklememesini söyler.\n\nBiz bu alışkanlığın tersine çalışırız. Doku isteriz, asimetri isteriz, farklı yaşlarda insanlar isteriz. Işığın da nereden geldiği belli olsun isteriz.",
        },
      },
      {
        heading: { en: "Texture is the star", tr: "Başrol dokunun" },
        body: {
          en: "A serum, a balm and a cream each catch light in their own way, and your customer knows the difference. We photograph drops and swatches of the real formula and use them as the reference for every macro shot.\n\nShades are checked against physical samples and on more than one skin tone. A lipstick that is right on one face and wrong on another is wrong.",
          tr: "Serum, balm ve krem ışığı farklı tutar, müşteriniz de bu farkı bilir. Gerçek formülün damlasını ve sürülmüş hâlini fotoğraflar, bütün makro planlarda bunları referans alırız.\n\nRenk tonlarını fiziksel numuneyle ve birden fazla ten renginde kontrol ederiz. Bir yüzde doğru, ötekinde yanlış görünen ruj, yanlıştır.",
        },
      },
      {
        heading: {
          en: "A generated face proves nothing",
          tr: "Üretilmiş yüz hiçbir şeyi kanıtlamaz",
        },
        body: {
          en: "Generated footage can carry mood, ingredients, packaging and metaphor. It can’t show what your product does. The line between the two should be drawn in the script, with your regulatory team in the room.",
          tr: "Üretilmiş görüntü bir atmosferi, içeriği, ambalajı, bir metaforu anlatabilir. Ürününüzün ne işe yaradığını gösteremez. İkisinin arasındaki çizgi, mevzuat ekibiniz de masadayken, senaryoda çekilmeli.",
        },
        list: {
          en: [
            "Fine to generate: ingredient worlds, water, petals, light, abstract skin landscapes",
            "Fine to generate: the bottle’s surroundings, with the bottle itself photographed or modeled",
            "Film with real people: before-and-after images, wear tests, visible results",
            "Film with real people: testimonials and anything a customer is said to have experienced",
          ],
          tr: [
            "Üretilebilir: içerik dünyaları, su, taç yaprakları, ışık, soyut cilt manzaraları",
            "Üretilebilir: şişenin çevresi; şişenin kendisi fotoğraflanır ya da modellenir",
            "Gerçek insanla çekilmeli: öncesi-sonrası, kalıcılık testi, gözle görülen sonuç",
            "Gerçek insanla çekilmeli: kullanıcı yorumu, bir müşterinin yaşadığı söylenen her şey",
          ],
        },
      },
      {
        heading: { en: "Before we start", tr: "Başlamadan önce" },
        body: {
          en: "Send the final formula and pack, shade references, the approved claims list and the countries on the media plan. Tell us which competitors your team is tired of looking like.\n\nAnd consider a real face from the start if the campaign is led by an ambassador, a founder or the shade range itself. Those films depend on who is in them. We can still generate the world they stand in.",
          tr: "Son formülü ve ambalajı, ton referanslarını, onaylı iddia listesini ve medya planındaki ülkeleri gönderin. Ekibinizin hangi rakibe benzemekten yorulduğunu da yazın.\n\nKampanyanın merkezinde bir marka yüzü, kurucu ya da ton çeşitliliği varsa baştan gerçek yüzlerle düşünün. O filmler, içindeki insan kadar güçlüdür. Çevrelerindeki dünyayı yine üretebiliriz.",
        },
      },
    ],
    faqs: [
      {
        q: {
          en: "Can you use our ambassador’s likeness?",
          tr: "Marka yüzümüzün dijital benzerini kullanabilir misiniz?",
        },
        a: {
          en: "Only if their contract allows this specific use, in writing. Older agreements may say nothing about synthetic media. Ask your counsel to check before we write scenes that depend on it.",
          tr: "Yalnızca sözleşmesi bu kullanıma açıkça ve yazılı olarak izin veriyorsa. Eski sözleşmelerde sentetik görüntüyle ilgili madde bulunmayabilir. Buna dayanan sahneler yazmadan önce avukatınıza baktırın.",
        },
      },
      {
        q: {
          en: "How do you make sure skin tones look right?",
          tr: "Farklı ten renkleri doğru görünecek mi?",
        },
        a: {
          en: "With good references, and with people in the review who know what to look for. Light and grade are set for each tone separately. We also watch for the lightening and smoothing that generative tools can add without being asked.",
          tr: "İyi referansla ve neye bakacağını bilen gözlerle çalışırız. Işığı ve rengi her ten için ayrı kurarız. Üretken araçların kimse istemeden yaptığı ten açma ve pürüzsüzleştirmeye karşı da tetikte oluruz.",
        },
      },
      {
        q: {
          en: "How do you film a fragrance?",
          tr: "Parfüm nasıl filme alınır?",
        },
        a: {
          en: "You can’t, so the film has to choose something else to show: a temperature, a place, a memory that belongs to somebody. That choice is the concept. We write it before we make a single image.",
          tr: "Alınamaz. O yüzden film gösterecek başka bir şey seçer: bir sıcaklık, bir yer, birine ait bir hatıra. Konsept dediğimiz işte o seçimdir. Tek bir görsel yapmadan önce onu yazarız.",
        },
      },
    ],
    services: ["ai-filmmaking", "post-production", "creative-strategy"],
    projects: ["future-skin", "the-art-of-desire"],
    seo: {
      title: {
        en: "AI Beauty Commercials and Skincare Films",
        tr: "Yapay Zekâ Güzellik Reklamı ve Cilt Bakım Filmi",
      },
      description: {
        en: "AI beauty commercials for skincare, makeup and fragrance. How we keep skin and texture believable, and which scenes should be filmed with real people.",
        tr: "Cilt bakımı, makyaj ve parfüm için yapay zekâ güzellik reklamı. Cilt ve doku nasıl inandırıcı kalır, hangi sahne gerçek insanla çekilmeli?",
      },
    },
  },

  // --------------------------------------------- White label AI production
  {
    slug: { en: "white-label-ai-production", tr: "white-label-yapay-zeka-produksiyon" },
    topic: "White label AI video production",
    title: { en: "White Label AI Production", tr: "White Label Yapay Zekâ Prodüksiyon" },
    h1: {
      en: "White label AI video production. Your name on the door.",
      tr: "White label yapay zekâ prodüksiyon. Kapıda sizin adınız yazar.",
    },
    lead: {
      en: "BLINK is a creative production partner for agencies. You keep the client, the idea and the credit. We make the film.",
      tr: "BLINK, ajansların arkasında çalışan bir kreatif prodüksiyon ortağıdır. Müşteri, fikir ve imza sizde kalır. Filmi biz yaparız.",
    },
    hero: { asset: "little-hero", video: true },
    sections: [
      {
        heading: { en: "How the arrangement works", tr: "Düzen nasıl işliyor" },
        body: {
          en: "Your account team talks to the client. Our producer talks to your team. Files, decks and review links carry your name or no name at all.\n\nWe can sign your NDA before you send the brief. The work doesn’t appear on our site, in our reel or in our conversations unless you have agreed to it in writing.",
          tr: "Müşteriyle sizin müşteri ekibiniz konuşur, sizin ekibinizle bizim yapımcımız. Dosyalarda, sunumlarda ve izleme bağlantılarında ya sizin adınız olur ya da hiç ad olmaz.\n\nBrief’i göndermeden önce gizlilik sözleşmenizi imzalayabiliriz. Yazılı onayınız olmadan iş ne sitemizde ne showreel’imizde görünür, sohbette de adı geçmez.",
        },
      },
      {
        heading: { en: "Where we can step in", tr: "Hangi aşamada girebiliriz" },
        body: {
          en: "You don’t have to hand over the whole job. These are the usual doors.",
          tr: "İşin tamamını bize vermeniz gerekmiyor. Genellikle şu kapılardan gireriz.",
        },
        list: {
          en: [
            "At the pitch: look frames, a mood film or an animatic for an idea you haven’t sold yet",
            "After the script: direction, generated shots, live action and post",
            "In the middle: the few shots your current production can’t reach",
            "At the end: compositing, clean-up, sound and versions",
          ],
          tr: [
            "Konkurda: henüz satmadığınız fikir için stil kareleri, mood film ya da animatik",
            "Senaryodan sonra: yönetmenlik, üretilen planlar, gerçek çekim ve post",
            "Ortasında: mevcut prodüksiyonun yetişemediği birkaç plan",
            "Sonunda: kompozit, temizlik, ses ve versiyonlar",
          ],
        },
      },
      {
        heading: {
          en: "What usually goes wrong",
          tr: "İşler genellikle nerede bozulur",
        },
        body: {
          en: "White label work tends to fail in the handover. A blunt client note gets softened on its way to the studio. Somebody promises a shot the tools can’t hold together. The client hears the word AI for the first time after approval.\n\nSo we ask for the client’s own words, unedited. We mark the risky shots before you present them. And we ask you to tell your client how the film is being made. Our name can stay out of it. The method can’t.",
          tr: "White label iş çoğunlukla aktarımda bozulur. Müşterinin sert notu stüdyoya gelene kadar yumuşar. Biri, araçların tutarlı üretemeyeceği bir plan için söz verir. Müşteri “yapay zekâ” lafını ilk kez onaydan sonra duyar.\n\nO yüzden müşterinin cümlesini süzmeden isteriz. Riskli planları siz sunmadan önce işaretleriz. Filmin nasıl yapıldığını müşterinize söylemenizi de isteriz. Bizim adımız gizli kalabilir. Yöntem kalamaz.",
        },
      },
      {
        heading: { en: "What to send with the brief", tr: "Brief’le birlikte ne göndermeli" },
        body: {
          en: "Forward more than feels necessary. We would rather skip a page than guess.",
          tr: "Gerekli gördüğünüzden fazlasını iletin. Tahmin yürütmektense bir sayfayı atlamayı tercih ederiz.",
        },
        list: {
          en: [
            "The approved idea, and what has been promised to the client so far",
            "The client’s policy on AI, likeness and data",
            "Your file naming, delivery specs and review tool",
            "The fixed dates: presentation, legal review, air date",
            "The rights your own contract has already granted",
          ],
          tr: [
            "Onaylanan fikir ve müşteriye bugüne kadar verilen sözler",
            "Müşterinin yapay zekâ, kişi hakları ve veri politikası",
            "Dosya adlandırma düzeniniz, teslim şartnamesi, kullandığınız onay aracı",
            "Oynamayan tarihler: sunum, hukuk kontrolü, yayın",
            "Kendi sözleşmenizde müşteriye verdiğiniz haklar",
          ],
        },
      },
      {
        heading: { en: "When it’s the wrong setup", tr: "Bu düzen size ne zaman uymaz" },
        body: {
          en: "If you want a partner who will run the client relationship, hire a production company under its own name. If you need someone sitting next to your art director every day, hire a freelancer in your city. We are in Istanbul.\n\nAnd if the client has said no to AI, we can still shoot it. We won’t slip it in.",
          tr: "Müşteri ilişkisini de yürütecek birini arıyorsanız kendi adıyla sahneye çıkan bir prodüksiyon şirketiyle çalışın. Her gün sanat yönetmeninizin yanında oturacak biri lazımsa aynı şehirden bir freelancer daha doğru.\n\nMüşteri yapay zekâ istemediyse filmi yine çekebiliriz. Araya gizlice yapay zekâ sıkıştırmayız.",
        },
      },
    ],
    faqs: [
      {
        q: {
          en: "Will you ever contact our client?",
          tr: "Müşterimizle doğrudan görüşür müsünüz?",
        },
        a: {
          en: "Not without you. If they reach out to us about the project, we send them back to your team. When it helps, we can join a call as your production partner.",
          tr: "Sizsiz görüşmeyiz. Proje için bize ulaşırlarsa sizin ekibinize yönlendiririz. İşe yarayacaksa toplantıya prodüksiyon ortağınız olarak katılabiliriz.",
        },
      },
      {
        q: {
          en: "How do rights pass to our client?",
          tr: "Haklar müşterimize nasıl geçiyor?",
        },
        a: {
          en: "In writing, link by link: from us to you, from you to them. We list the terms for music, talent, stock and generative tools, so your contract doesn’t grant more than ours provides. Your counsel should read both side by side.",
          tr: "Yazılı olarak ve sırayla: bizden size, sizden müşteriye. Müziğin, oyuncunun, stok malzemenin ve üretken araçların koşullarını listeleriz ki sizin sözleşmeniz bizimkinden fazlasını vaat etmesin. Avukatınız ikisini yan yana okusun.",
        },
      },
      {
        q: {
          en: "How does the time difference work?",
          tr: "Yurt dışındaki müşterilerimiz için de çalışır mısınız?",
        },
        a: {
          en: "Istanbul is seven hours ahead of New York in summer and eight in winter. Your morning is our late afternoon, which is when we hold calls. Notes you leave at the end of your day are waiting when ours begins.",
          tr: "Evet. İngilizce yazışır, İngilizce sunum hazırlarız. Görüşme saatlerini müşterinizin saat dilimine göre ayarlarız. Onların karşısına yine siz çıkarsınız.",
        },
      },
      {
        q: { en: "Can you help with a pitch?", tr: "Konkura hazırlanırken destek olur musunuz?" },
        a: {
          en: "Yes. We scope pitch material separately from production. We also tell you which frames we could deliver at that quality in the finished film, so you don’t win on a picture nobody can make.",
          tr: "Evet. Konkur malzemesini prodüksiyondan ayrı kapsamlandırırız. Hangi kareyi bitmiş filmde de aynı kalitede verebileceğimizi baştan söyleriz. Yapılamayacak bir görselle konkur kazanmak kimseye iyi gelmez.",
        },
      },
    ],
    services: ["ai-filmmaking", "post-production", "film-production"],
    projects: ["tomorrow-in-your-hands", "a-second-forever", "somewhere-else"],
    seo: {
      title: {
        en: "White Label AI Video Production for Agencies",
        tr: "Ajanslara White Label Yapay Zekâ Prodüksiyon",
      },
      description: {
        en: "White label AI video production for agencies. You keep the client and the credit, we make the film. How it works, what to send and when not to use it.",
        tr: "Ajanslar için white label yapay zekâ prodüksiyon. Müşteri ve imza sizde, film bizde. Düzen nasıl işler, brief’le ne gönderilir, ne zaman uymaz?",
      },
    },
  },

  // --------------------------------------------- AI advertising, e-commerce
  {
    slug: { en: "ecommerce-ai-advertising", tr: "e-ticaret-yapay-zeka-reklam" },
    topic: "AI advertising for e-commerce brands",
    title: { en: "AI Advertising for E-commerce", tr: "E-ticaret İçin Yapay Zekâ Reklam" },
    h1: {
      en: "AI advertising for e-commerce brands tired of their own ads.",
      tr: "Kendi reklamından sıkılan e-ticaret markaları için yapay zekâ reklam.",
    },
    lead: {
      en: "We are a creative production studio for brands that sell online. Every variation we make has a reason to exist, so your media team learns something from it.",
      tr: "İnternetten satan markalar için çalışan bir kreatif prodüksiyon stüdyosuyuz. Yaptığımız her varyasyonun bir sebebi olur, medya ekibiniz de her birinden bir şey öğrenir.",
    },
    hero: { asset: "darkmatter-hero", video: true },
    sections: [
      {
        heading: {
          en: "More ads, same argument",
          tr: "Reklam çok, söz aynı",
        },
        body: {
          en: "Filling a folder with versions of one ad is easy now. If they all make the same argument in front of a different background, the account learns nothing and the audience gets bored on schedule.\n\nWe begin with reasons to buy. Somebody doubts the size. Somebody needs a gift. Somebody is replacing a thing that broke this morning. Each of those is a separate ad. The variations come after.",
          tr: "Bir reklamın versiyonlarıyla klasör doldurmak artık kolay. Hepsi aynı sözü başka bir fonun önünde söylüyorsa reklam hesabı bir şey öğrenmez, izleyici de her zamanki hızıyla sıkılır.\n\nBiz satın alma sebeplerinden başlarız. Biri bedenden emin değildir. Biri hediye arıyordur. Birinin elindeki bu sabah bozulmuştur. Bunların her biri ayrı bir reklam. Varyasyon sonra gelir.",
        },
      },
      {
        heading: { en: "How a batch is built", tr: "Bir set nasıl kurulur" },
        body: {
          en: "A test only teaches you something if you know what changed. We build ad sets so that you do.",
          tr: "Neyin değiştiğini bilmiyorsanız test size bir şey öğretmez. Setleri bunu bileceğiniz şekilde kurarız.",
        },
        list: {
          en: [
            "One offer and one audience per batch",
            "Several openings, each with a different reason to care",
            "The same product shots underneath, so the comparison is fair",
            "File names your media buyer can filter",
            "A look at the results before the next batch is written",
          ],
          tr: [
            "Her sette tek teklif, tek hedef kitle",
            "Her biri başka bir sebebe dokunan birkaç açılış",
            "Altta hep aynı ürün planları; karşılaştırma adil olsun diye",
            "Medya ekibinin filtreleyebileceği dosya adları",
            "Sonraki seti yazmadan önce sonuçlara bir bakış",
          ],
        },
      },
      {
        heading: {
          en: "The store has to recognize the ad",
          tr: "Reklamla mağaza birbirini tanımalı",
        },
        body: {
          en: "The product in the ad should be the product on the page: same color, same parts, same price. We build from your real product and pass the same images to your store team, so the click doesn’t feel like a wrong turn.\n\nGenerated rooms and seasons are useful. Generated customers are not. We don’t make fake reviews, fake unboxings or invented testimonials.",
          tr: "Reklamdaki ürün, sayfadaki ürün olmalı: aynı renk, aynı parçalar, aynı fiyat. Gerçek ürününüzle çalışır, aynı görselleri mağaza ekibinize de veririz. Tıklayan kişi yanlış yere geldiğini düşünmez.\n\nÜretilmiş odalar, mevsimler işe yarar. Üretilmiş müşteri yaramaz. Sahte yorum, sahte kutu açılışı, uydurma kullanıcı deneyimi yapmayız.",
        },
      },
      {
        heading: { en: "What to bring", tr: "Yanınızda getirin" },
        body: {
          en: "The failures are often the more useful half of this list.",
          tr: "Bu listenin en işe yarayan kısmı çoğu zaman tutmayan işlerdir.",
        },
        list: {
          en: [
            "Your best sellers, and the products you wish were best sellers",
            "Past ads with their results, including the ones that flopped",
            "Return reasons and the questions customers keep asking",
            "Product samples or 3D files",
            "An introduction to whoever runs your media",
          ],
          tr: [
            "En çok satanlarınız ve en çok satmasını istedikleriniz",
            "Eski reklamlar ve sonuçları, tutmayanlar dahil",
            "İade sebepleri ve müşterilerin sorup durduğu sorular",
            "Ürün numuneleri ya da 3D dosyaları",
            "Medyanızı yöneten kişiyle bir tanışma",
          ],
        },
      },
      {
        heading: { en: "When it’s too early", tr: "Ne zaman erken sayılır" },
        body: {
          en: "If the store struggles to convert the visitors it already has, new ads will send more people to the same problem. Look at the product page, the photographs and the shipping terms first.\n\nIf you are still deciding what the brand stands for, start with strategy. It is a shorter document and it makes every later ad easier to write.",
          tr: "Mağaza bugünkü ziyaretçiye bile satmakta zorlanıyorsa yeni reklam, aynı soruna daha çok insan gönderir. Önce ürün sayfasına, fotoğraflara ve kargo koşullarına bakın.\n\nMarkanın neyi savunduğu henüz belli değilse stratejiyle başlayın. Kısa bir dokümandır, sonraki her reklamı yazmayı kolaylaştırır.",
        },
      },
    ],
    faqs: [
      {
        q: { en: "Do you manage ad accounts?", tr: "Reklam hesaplarını da yönetiyor musunuz?" },
        a: {
          en: "No. We make the creative and work with whoever runs your media, in-house or at an agency. To plan the next batch we need read access to the results, or a regular export.",
          tr: "Hayır. Kreatif işi yapar, medyanızı kim yönetiyorsa onunla çalışırız; iç ekibiniz ya da ajansınız. Sonraki seti planlamak için sonuçları görme yetkisi ya da düzenli bir rapor yeter.",
        },
      },
      {
        q: {
          en: "Can you promise better results?",
          tr: "Satışların artacağına söz verebilir misiniz?",
        },
        a: {
          en: "No, and be careful with anyone who does. Price, targeting and the product all matter. We can see to it that each ad tests something clear, so even the losing ones tell you something.",
          tr: "Hayır; söz verenlere de temkinli yaklaşın. Fiyat, hedefleme ve ürünün kendisi de belirleyici. Her reklamın net bir şeyi denemesini sağlarız. Böylece tutmayan reklam bile size bir şey söyler.",
        },
      },
      {
        q: {
          en: "Can AI show people using our product?",
          tr: "Ürünümüzü kullanan insanları yapay zekâyla gösterebilir miyiz?",
        },
        a: {
          en: "As illustration, yes, with whatever label the platform and your counsel call for. As a customer giving an opinion, no. For testimonials and product demonstrations we film real people.",
          tr: "Canlandırma olarak evet; platformun ve hukuk ekibinizin istediği ibareyle. Fikrini söyleyen bir müşteri gibi, hayır. Kullanıcı yorumunu ve ürün denemesini gerçek insanlarla çekeriz.",
        },
      },
      {
        q: {
          en: "Can you adapt the ads for new markets?",
          tr: "Reklamları başka ülkelere uyarlayabilir misiniz?",
        },
        a: {
          en: "Yes. Copy is rewritten by someone who speaks the language, and prices, units and seasons are checked. A winter scene in July will sell to Sydney and confuse Chicago.",
          tr: "Evet. Metni o dili konuşan biri yeniden yazar; fiyat, ölçü birimi ve mevsim kontrol edilir. Temmuzda kış sahnesi Sidney’de anlaşılır, İzmir’de tuhaf kaçar.",
        },
      },
    ],
    services: ["content-studio", "advertising-campaigns", "creative-strategy"],
    projects: ["born-to-move", "future-skin", "dark-matter"],
    seo: {
      title: {
        en: "AI Advertising for E-commerce Brands",
        tr: "E-ticaret İçin Yapay Zekâ Reklam Üretimi",
      },
      description: {
        en: "AI advertising for e-commerce brands. Ad sets built to teach your media team something, made with your real product. What to bring and when to wait.",
        tr: "E-ticaret markaları için yapay zekâ reklam. Gerçek ürününüzle yapılan, her biri ayrı bir şeyi deneyen reklam setleri. Ne getirmeli, ne zaman beklemeli?",
      },
    },
  },
];
