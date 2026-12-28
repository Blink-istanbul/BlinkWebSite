import type { Article } from "./types";

/**
 * Editorial. Body uses the Markdown subset described in types.ts.
 * Internal links are tokens (service:, landing:, page:) resolved per locale at render time.
 * `factChecks` is internal: clear every line before publication.
 */
export const articles: Article[] = [
  // ---------------------------------------------------------------- 1. Cost
  {
    slug: {
      en: "how-much-does-an-ai-commercial-cost",
      tr: "yapay-zeka-reklam-filmi-ne-kadar",
    },
    title: {
      en: "How Much Does an AI Commercial Cost?",
      tr: "Yapay zekâ ile reklam filmi ne kadara çıkar?",
    },
    excerpt: {
      en: "What you are actually paying for, where to save, and nine things to put in the brief before you ask for a quote.",
      tr: "Paranın nereye gittiği, nereden kısılabileceği ve teklif istemeden önce brief’e yazılacak dokuz şey.",
    },
    date: "2026-10-06",
    minutes: 4,
    cover: "coffee-top",
    topic: { en: "Budgets", tr: "Bütçe" },
    body: {
      en: `Length is a poor way to price a film. Two thirty-second spots can be completely different jobs. One is a perfume bottle in a room that never existed. The other has four actors, dialogue and a label that must read correctly in six languages. The second costs more, whoever makes it and whatever tools they use.

So there is no rate card on this page. You will find what moves the number, how to write a brief that can be priced, and how to read the quote when it lands.

## What you are paying for

Generating footage is the visible part of the work. It is rarely the hard part. Somebody has to find the idea, write it, decide how it looks, pick a handful of usable takes from a large pile of nearly right ones, repair them, cut them, grade them and give them sound.

The tools have made a frame cheap. A frame that is right still needs a person who knows what right looks like. Most of a sensible budget goes to that person.

## What moves the price

**Where the idea stands.** An approved script is a production job. “We have a product and a date” is a [creative strategy](service:creative-strategy) job first.

**Product accuracy.** Generative tools still tend to approximate small type, logos and fine geometry. If the pack has to be exact, the reliable route is to photograph it or build it in 3D, then composite it in. That is real work and it belongs in the quote.

**People.** A face in one shot is manageable. The same face across nine shots, in the same jacket, delivering a line, takes far longer. A real performer adds a fee and a contract that says plainly what may be generated from their likeness.

**Shots and places.** Every new location, costume or time of day is another look to design and hold steady.

**Dialogue.** A voiceover is easy to change. Lip sync is not. Decide early who speaks on camera.

**Sound.** Music, voice, sound design and a proper mix. Budgets forget this line. Audiences notice.

**Versions.** Lengths, ratios, languages, market-specific claims. A vertical cut of a wide film often means recomposing the shot, and sometimes remaking it.

**Usage.** Where the film runs, for how long and in which countries can change talent, music and voice fees. Broadcast adds its own technical delivery.

**Rounds.** A script change costs a conversation. The same change after picture lock costs part of the film.

## Where to save, and where to leave it alone

- Cut locations before you cut craft.
- Let the product carry the film if nobody has a reason to speak.
- List every format before the storyboard is drawn.
- Put one person in charge of feedback.
- Protect the script, the sound and the final clean-up pass. Savings there show up on screen.

Sometimes the camera is the economical choice. If you need a person pouring coffee in a kitchen, kitchens exist and so does coffee.

## Tell us the budget band

Our inquiry form asks for a budget band, from under $2,500 to $50,000 and above. People hesitate over it because it feels like showing your cards. Treat it as a creative instruction instead.

At the lower end we would steer you toward one idea, very few shots and a single format. Toward the upper end there is room to discuss casting, a hybrid shoot, original sound and a full set of versions. With no figure at all, you get a guess, and guesses are written to be safe.

## A brief that can be priced

- The one thing a viewer should remember
- The product, with photographs or 3D files, and what must be exact
- Where it will run, in which markets, for how long
- Lengths, ratios and languages
- Whether people appear, and whether they speak
- What already exists: script, footage, guidelines
- Who approves, in what order
- The date that cannot move, and why
- The budget band

You will not have every answer. Mark the gaps. A visible gap can be priced as an option; a hidden one comes back later as an extra.

## Reading the quote

Compare quotes on what they leave out. Then ask every vendor the same questions:

- What is included, and what is billed later?
- How many rounds, and at which stages?
- Which shots are generated, which are filmed, and why?
- Who repairs hands, labels and continuity errors, and is that in the number?
- Do the terms of your tools allow this commercial use?
- What do we own at the end, and in what form?

Ownership deserves its own conversation. How far generated material can be protected depends on the country and on how the work was made, so put it to your counsel early.

A clear quote beats a low one that goes quiet on half of this list. To see what this kind of work involves, read [AI commercial production](landing:ai-commercial-production). For a figure on a specific film, [send us the brief](page:start-a-project).`,
      tr: `Bir filmin fiyatı süresine bakılarak söylenmez. Otuz saniyelik iki film düşünün. Birinde, hiç var olmamış bir odada duran parfüm şişesi var. Diğerinde dört oyuncu, diyalog ve altı dilde doğru okunması gereken bir etiket. Kim yaparsa yapsın, hangi aracı kullanırsa kullansın, ikincisi daha pahalıdır.

Bu yüzden burada fiyat listesi yok. Rakamı neyin oynattığını, fiyatlanabilir bir brief’in nasıl yazıldığını ve gelen teklifin nasıl okunacağını bulacaksınız.

## Para nereye gidiyor

Görüntü üretmek işin göze çarpan kısmı, ama çoğu zaman en zor kısmı değil. Birinin fikri bulması, yazması, filmin neye benzeyeceğine karar vermesi, “neredeyse olmuş” onlarca denemeden işe yarayan birkaç planı ayıklaması, bunları temizlemesi, kurgulaması, rengini ve sesini yapması gerekiyor.

Araçlar tek kareyi ucuzlattı. Doğru kare için hâlâ doğrunun neye benzediğini bilen biri lazım. Aklı başında bir bütçenin büyük kısmı da o kişinin emeğine gider.

## Rakamı ne oynatır

**Fikir ne durumda?** Onaylı senaryonuz varsa konu prodüksiyondur. Elinizde yalnızca ürün ve tarih varsa önce [kreatif strateji](service:creative-strategy) konuşuruz.

**Ürün ne kadar birebir olmalı?** Üretken araçlar küçük yazıları, logoları ve ince detayları hâlâ yaklaşık çizme eğiliminde. Ambalaj birebir görünecekse en sağlam yol, ürünü fotoğraflamak ya da 3D modellemek ve sahneye sonradan yerleştirmek. Bu da emek ister, teklifte yeri olmalı.

**Kaç kişi görünüyor?** Tek planda bir yüz kolay. Aynı yüzü aynı ceketle dokuz plan boyunca tutmak, üstüne bir de konuşturmak bambaşka bir iş. Gerçek bir oyuncuyla çalışıyorsanız kaşeyi ve yüzünden, sesinden neyin üretilebileceğini açıkça yazan bir sözleşmeyi de hesaba katın.

**Kaç mekân var?** Her yeni mekân, kostüm ve ışık, yeniden tasarlanıp film boyunca korunacak yeni bir dünya demek.

**Kim konuşuyor?** Dış sesi değiştirmek kolay, dudak senkronunu değiştirmek zahmetli. Kamera karşısında kimin konuşacağını baştan belirleyin.

**Ses.** Müzik, seslendirme, ses tasarımı, miks. Bütçede unutulur, izlerken fark edilir.

**Versiyonlar.** Süreler, oranlar, diller, ülkeye göre değişen iddialar. Yatay bir filmi dikeye çevirmek çoğu zaman planı yeniden kadrajlamak, bazen de baştan yapmak anlamına gelir.

**Kullanım.** Filmin hangi mecrada, hangi ülkede, ne kadar süre yayınlanacağı oyuncu, müzik ve seslendirme bedellerini değiştirebilir. Televizyonun ayrıca kendi teknik teslim şartları var.

**Revizyon.** Senaryodaki değişiklik bir konuşmayla hallolur. Aynı değişiklik görüntü kilitlendikten sonra gelirse filmin bir parçasını yeniden yaparız.

## Nereden kısmalı, nereye dokunmamalı

- Mekân sayısını azaltın, işçiliği değil.
- Kimsenin konuşması gerekmiyorsa filmi ürün taşısın.
- Bütün formatları storyboard çizilmeden önce sıralayın.
- Geri bildirimi tek kişi toplasın.
- Senaryoya, sese ve son temizliğe dokunmayın. Oradan kısılan para ekranda belli olur.

Bazen hesaplı olan kameradır. Mutfakta kahve koyan bir insan lazımsa, mutfak da var kahve de.

## Bütçe aralığını söyleyin

Başvuru formumuzda 2.500 doların altından başlayıp 50.000 dolar ve üzerine uzanan bütçe aralıkları var. Birçok kişi bu soruda duraksıyor, elini açık etmek istemiyor. Siz onu kreatif bir yönlendirme gibi düşünün.

Alt sınıra yakın bir bütçede tek fikir, az sayıda plan ve tek format öneririz. Üst sınıra yaklaştıkça oyuncu seçimini, hibrit çekimi, özgün müziği ve geniş bir versiyon setini konuşmaya yer açılır. Hiç rakam yoksa gelen teklif tahmindir. Tahminler de hep temkinli yazılır.

## Fiyatlanabilir bir brief’te ne olmalı

- İzleyicinin aklında kalması gereken tek şey
- Ürün, fotoğrafları ya da 3D dosyaları ve birebir görünmesi gereken yerleri
- Yayınlanacağı mecralar, ülkeler ve süre
- Süreler, oranlar, diller
- Filmde insan olup olmadığı, varsa konuşup konuşmadığı
- Elinizde hazır olanlar: senaryo, görüntü, marka kılavuzu
- Kimin, hangi sırayla onay vereceği
- Ertelenemeyecek tarih ve nedeni
- Bütçe aralığı

Hepsinin cevabı elinizde olmayabilir. Boşlukları işaretleyin. Görünen boşluk opsiyon olarak fiyatlanır, gizli kalan ise sonradan ek kalem olarak döner.

## Teklifi nasıl okumalı

Teklifleri içermedikleri üzerinden karşılaştırın. Sonra hepsine aynı soruları sorun:

- Fiyata ne dâhil, ne sonradan faturalanıyor?
- Hangi aşamada kaç tur revizyon var?
- Hangi planlar üretiliyor, hangileri çekiliyor, neden?
- Elleri, etiketleri, devamlılık hatalarını kim düzeltiyor? Bu rakamın içinde mi?
- Kullandığınız araçların koşulları bu ticari kullanıma izin veriyor mu?
- İşin sonunda neyin sahibi oluyoruz, elimize hangi dosyalar geçiyor?

Mülkiyet konusunu ayrıca konuşun. Üretilmiş görüntülerin ne ölçüde korunabildiği ülkeye ve işin nasıl yapıldığına göre değişir. Hukuk danışmanınıza erken sorun.

Bu soruların yarısını geçiştiren ucuz teklif, sonunda pahalıya gelebilir. Bu tür bir işin neleri kapsadığını [yapay zekâ ile reklam filmi](landing:ai-commercial-production) sayfasında anlattık. Belirli bir film için rakam istiyorsanız [brief’inizi gönderin](page:start-a-project).`,
    },
    factChecks: [
      "Budget bands quoted (under $2,500 to $50,000 and above) must match the options on the live inquiry form.",
      "Claim that generative tools still approximate small type, logos and fine geometry: tools change quickly, re-test before publication.",
      "Claim that media, territory and term can change talent, music and voice fees: standard practice, but depends on union rules and individual contracts in each market.",
      "Statement that protection and ownership of generated material varies by country and by the degree of human authorship: have counsel confirm the wording for the US, UK, EU and Türkiye.",
      "Commercial-use permissions differ between generative tools and between plans of the same tool: confirm for the tools BLINK actually uses.",
      "The descriptions of what suits lower and upper budget bands are guidance, not an offer: confirm BLINK is comfortable with them.",
    ],
    seo: {
      title: {
        en: "How Much Does an AI Commercial Cost?",
        tr: "Yapay Zekâ ile Reklam Filmi Ne Kadar?",
      },
      description: {
        en: "What moves the price of an AI commercial, where to save, how to scope a brief that can be priced, and the questions to ask before you accept a quote.",
        tr: "Yapay zekâ ile reklam filmi fiyatını neler belirler, nereden tasarruf edilir, brief nasıl hazırlanır, teklif nasıl okunur? Pratik bir rehber.",
      },
    },
  },

  // ---------------------------------------------------------------- 2. AI vs traditional
  {
    slug: {
      en: "ai-commercials-vs-traditional-production",
      tr: "yapay-zeka-mi-geleneksel-cekim-mi",
    },
    title: {
      en: "AI Commercials vs Traditional Production",
      tr: "Yapay zekâ mı, geleneksel çekim mi?",
    },
    excerpt: {
      en: "Decide shot by shot, write one of three words under every frame, and settle six questions before you talk about budget.",
      tr: "Kararı plan plan verin, her karenin altına üç kelimeden birini yazın, bütçeyi konuşmadan önce altı soruyu cevaplayın.",
    },
    date: "2026-10-20",
    minutes: 4,
    cover: "car-top",
    topic: { en: "Production", tr: "Prodüksiyon" },
    body: {
      en: `This argument is usually made by people who sell only one of the two. We [shoot film](service:film-production) and we [generate it](service:ai-filmmaking), so we can be relaxed about the answer. It also helps to shrink the question. Forget the whole film for a moment. For this shot, which method gives the better result?

## Shoot it when

- **A performance carries the film.** Comic timing, a look held slightly too long, a voice that cracks on the right word. Directors find these things with actors, often by accident, and accidents cannot be ordered.
- **The frame is evidence.** If the ad shows how a cream spreads or how a fabric falls, the viewer takes it as proof. Film the real thing.
- **The subject matters because it is real.** Your founder, your factory, your customers.
- **Hands do something precise.** Opening a clasp, plating a dish, threading a needle.
- **You will reuse the material.** A well-planned product shoot feeds many later jobs, including the generated ones.

## Generate it when

- **The place does not exist, or would never let you in.**
- **The camera has to do something no camera can.** Travel through a watch movement and come out over a city, for example.
- **You need to see the film before you pay for it.** Style frames and a moving storyboard settle arguments that a written treatment starts.
- **One scene has to live in several worlds.** Different seasons, cities or hours of the day, with the product held constant.
- **The style is openly unreal.** Nobody is being asked to believe that the whale fits in the elevator.

## How each one goes wrong

A shoot makes you commit early. Cast, location, light and wardrobe are settled before the day, and what you did not capture you do not have. What you get in return is surprise: weather, a gesture, a line nobody wrote.

Generation lets you commit late, which sounds better than it is. Every shot stays open. Everybody has one more idea. Faces and products drift between shots, and the film never quite closes. Somebody has to say stop, and it should be the director rather than the deadline. What you get in return is reach. You can change the weather without calling the crew back.

Be careful with anyone who says one of them is always cheaper before reading the script. They spend money in different places. A shoot spends it on the day. Generation spends it on selection and repair.

## Let the storyboard decide

Take the storyboard and write one of three words under each frame: shoot, generate, combine. Plenty of films end up using all three.

Picture a car film. The car has to be exact, so it is filmed, or rendered from the manufacturer’s own 3D data. The mountain road at dawn is generated. The driver’s face is shot on a small stage, lit to match the road. The viewer sees one drive.

Combining only works if a few things are fixed before anyone films or generates:

- Lens, camera height and direction of light for every combined shot
- One color pipeline, and one grade across the whole film
- Clean plates and reference photographs from the set
- One director responsible for both halves

## Six questions that settle most arguments

- Which frames make a promise about the product?
- Does anyone need to act, or only to appear?
- What has to be identical in every shot?
- What might a platform, a broadcaster or a regulator ask us to disclose?
- What will change after launch: price, language, season, pack?
- If a difficult shot fails, what replaces it?

The fourth question is for your counsel as much as for us. Disclosure, likeness and ownership rules differ by market and by platform, and they are still moving. Ask before production, while the answer can still change the storyboard.

## Habits worth dropping

**Choosing AI to avoid casting.** If the script is about two people in a kitchen, you need two people and a kitchen.

**Shooting everything because you always have.** Some of those shots exist only to connect other shots. They may not need a truck.

**Splitting the film between two companies.** One handles the shoot, the other handles the generated scenes, and the halves meet for the first time in the edit. They rarely get along.

**Hiding the method from the client.** Say which parts are generated while the storyboard is still on the table. The conversation is short at that point. It gets longer with every week it waits.

Write the script first. Mark up the storyboard second. Talk about method third. Teams that reverse the order end up with a technique looking for a story.

Our [AI commercial production](landing:ai-commercial-production) page goes further into the generated side. If you have a script and cannot tell which word belongs under which frame, [bring it to us](page:start-a-project) and we will talk it through.`,
      tr: `Bu tartışmayı genellikle ikisinden yalnızca birini satanlar açıyor. Biz hem [kamerayla çekiyoruz](service:film-production) hem [yapay zekâyla üretiyoruz](service:ai-filmmaking), o yüzden cevap ne çıkarsa çıksın rahatız. Soruyu küçültmekte de fayda var. Filmin tamamını bir kenara bırakın. Şu tek plan için hangisi daha iyi sonuç verir?

## Şu durumlarda çekin

- **Filmi oyunculuk taşıyorsa.** Komedide zamanlama, bir tık fazla uzayan bakış, doğru kelimede çatlayan ses. Yönetmen bunları oyuncuyla birlikte, çoğu kez tesadüfen bulur. Tesadüf sipariş edilmiyor.
- **Görüntü kanıt yerine geçiyorsa.** Kremin tende nasıl yayıldığını, kumaşın nasıl döküldüğünü gösteriyorsanız izleyici buna inanır. Gerçeğini çekin.
- **Konu, gerçek olduğu için değerliyse.** Kurucunuz, fabrikanız, müşterileriniz.
- **Eller ince iş yapıyorsa.** Toka açmak, tabak hazırlamak, iğneye iplik geçirmek.
- **Malzemeyi yeniden kullanacaksanız.** İyi planlanmış bir ürün çekimi sonraki birçok işe malzeme verir. Yapay zekâyla üretilecekler de buna dâhil.

## Şu durumlarda üretin

- **Mekân yoksa ya da sizi içeri almayacaklarsa.**
- **Kameradan, kameranın yapamayacağı bir şey istiyorsanız.** Bir saatin mekanizmasından girip şehrin üzerinden çıkmak gibi.
- **Filmi parasını harcamadan önce görmek istiyorsanız.** Stil kareleri ve hareketli storyboard, yazılı bir treatment’ın başlattığı tartışmayı bitirir.
- **Aynı sahne birkaç farklı dünyada geçecekse.** Mevsim, şehir, saat değişir, ürün aynı kalır.
- **Üslup zaten gerçekdışıysa.** Asansöre balina sığdıysa kimse sizden fizik açıklaması beklemez.

## İkisi nerede aksar

Çekim, erken karar verdirir. Oyuncu, mekân, ışık, kostüm set gününden önce bellidir. O gün almadığınız görüntü de elinizde yoktur. Karşılığında sürpriz gelir: hava, bir el hareketi, kimsenin yazmadığı bir replik.

Üretim ise kararı erteletir. Kulağa hoş gelir, pek de hoş değildir. Her plan açık kalır, herkesin aklına bir fikir daha gelir, yüzler ve ürünler plandan plana değişir, film bir türlü bitmez. Birinin “tamam” demesi gerekir. Bunu takvim değil, yönetmen demeli. Karşılığında özgürlük kazanırsınız: Ekibi geri çağırmadan havayı değiştirebilirsiniz.

Senaryoyu okumadan “şu her zaman daha ucuz” diyenlere temkinli yaklaşın. İkisi parayı farklı yerde harcar. Çekim set gününe, üretim ise seçmeye ve düzeltmeye.

## Kararı storyboard versin

Storyboard’u önünüze alın, her karenin altına üç kelimeden birini yazın: çek, üret, birleştir. Üçünü birden kullanan film az değil.

Bir otomobil filmi düşünün. Otomobil birebir görünmek zorunda, o yüzden ya çekilir ya da üreticinin 3D verisinden render alınır. Şafakta dağ yolu üretilir. Sürücünün yüzü küçük bir platoda, yola uyan ışıkla çekilir. İzleyici tek bir yolculuk görür.

Birleştirmenin tutması için kimse kamerayı açmadan, kimse görüntü üretmeden önce şunlar netleşmeli:

- Birleşecek her planda lens, kamera yüksekliği ve ışığın yönü
- Tek bir renk iş akışı ve filmin tamamında tek renk düzenlemesi
- Setten alınacak temiz arka planlar ve referans fotoğraflar
- İki taraftan da sorumlu tek yönetmen

## Tartışmayı kısaltan altı soru

- Hangi kareler ürün hakkında bir söz veriyor?
- Birinin oynaması mı gerekiyor, görünmesi mi?
- Bütün planlarda birebir aynı kalması gereken ne?
- Platform, yayıncı ya da düzenleyici kurum hangi bilgiyi açıklamamızı isteyebilir?
- Lansmandan sonra ne değişecek: fiyat, dil, mevsim, ambalaj?
- Zor plan olmazsa yerine ne koyacağız?

Dördüncü soru bizim kadar hukuk danışmanınızın da konusu. Yapay zekâ kullanımının belirtilmesi, kişilik hakları ve mülkiyetle ilgili kurallar ülkeye ve platforma göre farklı, üstelik hâlâ değişiyor. Prodüksiyondan önce sorun. O aşamada cevap storyboard’u değiştirebilir, sonrasında yalnızca can sıkar.

## Bırakılacak alışkanlıklar

**Oyuncu aramamak için yapay zekâ seçmek.** Senaryo mutfakta iki kişiyi anlatıyorsa iki kişi ve bir mutfak lazım.

**Hep böyle yaptık diye her şeyi çekmek.** O planların bir kısmı yalnızca diğerlerini birbirine bağlıyor. Hepsi için kamyon kaldırmaya gerek olmayabilir.

**Filmi iki şirkete bölmek.** Biri çeker, diğeri üretir, iki yarı ilk kez kurguda tanışır. Pek anlaşamazlar.

**Yöntemi müşteriden saklamak.** Neyin üretileceğini storyboard masadayken söyleyin. O gün kısa bir konuşmadır. Her geçen hafta uzar.

Önce senaryo, sonra storyboard, en son yöntem. Sırayı tersine çevirenlerin elinde hikâye arayan bir teknik kalıyor.

İşin üretim tarafını [yapay zekâ ile reklam filmi](landing:ai-commercial-production) sayfasında daha ayrıntılı anlattık. Senaryonuz hazırsa ve hangi karenin altına ne yazacağınızı kestiremiyorsanız [bize getirin](page:start-a-project), birlikte konuşalım.`,
    },
    factChecks: [
      "Statement that AI disclosure, likeness and ownership rules differ by market and platform and are still changing: confirm the current position for the US, UK, EU and Türkiye, and for the main ad platforms.",
      "Suggestion that precise hand action is better filmed than generated: depends on current tool quality, re-test before publication.",
      "Suggestion that faces and products drift between generated shots: still a common limitation at the time of writing, re-check against current tools.",
      "The article says BLINK both films and generates: confirm that live-action production is offered as described on the service page.",
      "The car film is a hypothetical example, not a client project. Keep it worded that way.",
    ],
    seo: {
      title: {
        en: "AI Commercials vs Traditional Production",
        tr: "Yapay Zekâ mı, Geleneksel Çekim mi?",
      },
      description: {
        en: "When to shoot, when to generate and when to combine. A shot-by-shot way to choose between AI and traditional commercial production, with six questions.",
        tr: "Ne zaman çekmeli, ne zaman yapay zekâyla üretmeli, ne zaman ikisini birleştirmeli? Reklam filmi için plan plan karar vermenin pratik yolu.",
      },
    },
  },

  // ---------------------------------------------------------------- 3. Product launch
  {
    slug: {
      en: "product-launch-campaign-with-ai",
      tr: "yapay-zeka-ile-urun-lansmani",
    },
    title: {
      en: "How to Produce a Product Launch Campaign with AI",
      tr: "Yapay zekâ ile ürün lansmanı nasıl yapılır?",
    },
    excerpt: {
      en: "How to keep a launch moving while the label, the color and the sample are still changing. With a checklist to start from.",
      tr: "Etiket, renk ve numune hâlâ değişirken lansmanı nasıl yürütürsünüz? Yanında, işe başlarken kullanacağınız bir kontrol listesiyle.",
    },
    date: "2026-11-03",
    minutes: 4,
    cover: "device-detail",
    topic: { en: "Campaigns", tr: "Kampanya" },
    body: {
      en: `Product launches share one awkward fact. The campaign has to be made while the product is still being finished. The label changes, the sample arrives late, and the color in the render is not the color in the box.

Generative tools suit this stretch of the calendar, because you can start building the world before the product turns up. They also make it easy to produce a great deal of handsome material about a product that does not exist. Preparation decides which of the two you get.

## Write the sentence first

Finish this sentence: on launch day, the buyer can finally… Use no adjectives. If the team cannot agree on the ending, footage will not help, and the job is [campaign thinking](service:advertising-campaigns) before it is production.

## Build a product master

Every image in the launch should trace back to one approved set of references. Collect it before the first frame:

- Final 3D or CAD files, or a physical sample with a date on it
- Color and material references under neutral light
- Final label artwork, in every market version
- Clean photographs from each angle the campaign will use
- A short list of what may never change: proportions, logo position, cap, ports, stitching

Give the set a version number and one owner. The label will change. When it does, the owner says which frames are affected, and nobody has to guess.

## Split the storyboard in two

The first group is every frame that shows the product. These wait for the master, and are filmed, rendered or composited from it.

The second group is everything else: the place, the people, the mood, the titles. This group can move now, with [AI filmmaking](service:ai-filmmaking) or a camera, whichever suits the shot.

For a nervous launch calendar, this split is worth more than any tool. When the sample slips, half the campaign keeps moving.

## Make a system, then make the film

A launch needs a film, a key visual, short cuts, retailer images, social posts and something for the sales team. Made separately, they look like cousins at a wedding: clearly related, dressed by different people. Fix the constants first:

- One light: where it comes from and how hard it is
- One way of framing the product
- One palette, with a color that belongs to the product alone
- One treatment for the name and the line
- One sound, even if it is two notes

Then test the system on three frames: the product alone, a person, and a wide shot. Show those three frames to everyone who has the power to say no. A launch that stalls here has stalled cheaply.

## Read the pictures as claims

An image can make a claim without a single word. Water running over a phone suggests it survives water. A crowd suggests demand. With a camera, the product at least had to be there. A generated frame has no such limit.

Take the storyboard to whoever signs off claims and mark every frame in which the product does something. If the product cannot do it, the frame goes. In many markets, advertising rules treat misleading images as seriously as misleading words.

## What goes wrong

**The teaser shows a feature that was cut.** Keep teasers on mood and silhouette until the specification is final.

**Confidential images travel.** Before an unreleased product goes into any online tool, read how that tool stores uploads and whether it can use them for training. Terms can differ between plans of the same product.

**Every market makes its own version.** Soon there are several slightly different products in the world. Give local teams a kit: locked frames, plus clearly marked places they can fill.

**Everything is spent on launch day.** Hold back some budget and at least one idea for the second wave, when you know which image people reacted to.

## The checklist

- One sentence about the product, agreed
- Product master, versioned, with one owner
- Storyboard split into product and non-product frames
- Three test frames, seen by everyone with a veto
- Claims reviewed frame by frame
- AI disclosure checked for each market and platform
- Delivery list with ratios, lengths, languages and retailer specs
- A plan for the week after

Print it if you like. The items people skip tend to be the second and the last.

If the launch lives mostly in online stores, [e-commerce advertising](landing:ecommerce-ai-advertising) covers product pages and variants. If all you have is a date and a half-finished sample, that is a perfectly normal moment to [start the conversation](page:start-a-project).`,
      tr: `Ürün lansmanlarının ortak bir derdi var: Kampanya, ürün daha tamamlanmadan hazırlanır. Etiket değişir, numune gecikir, render’daki renk kutudan çıkan renge benzemez.

Üretken araçlar takvimin bu dönemine iyi oturuyor, çünkü ürün gelmeden önce onun dünyasını kurmaya başlayabiliyorsunuz. Aynı araçlarla, aslında var olmayan bir ürün hakkında bir yığın güzel görüntü üretmek de çok kolay. Hangisinin başınıza geleceğini hazırlık belirler.

## Önce cümleyi yazın

Şu cümleyi tamamlayın: Lansman günü müşteri artık şunu yapabilecek… Sıfat kullanmayın. Ekip cümlenin sonunda anlaşamıyorsa görüntü üretmek sorunu çözmez. O zaman önce [kampanya fikrini](service:advertising-campaigns) konuşmak gerekir.

## Ürünün ana referansını oluşturun

Lansmandaki her görüntünün kaynağı aynı onaylı referans seti olmalı. İlk kareden önce şunları toplayın:

- Son hâliyle 3D veya CAD dosyaları ya da üzerinde tarih yazan fiziksel bir numune
- Nötr ışıkta alınmış renk ve malzeme referansları
- Her ülke için son etiket tasarımı
- Kampanyada kullanılacak açılardan temiz ürün fotoğrafları
- Asla değişmeyecekler listesi: oranlar, logonun yeri, kapak, girişler, dikişler

Sete bir versiyon numarası ve tek bir sorumlu verin. Etiket mutlaka değişecek. Değiştiğinde hangi karelerin etkilendiğini o kişi söyler, kimse tahmin yürütmez.

## Storyboard’u ikiye ayırın

İlk grupta ürünün göründüğü kareler var. Bunlar ana referansı bekler, ona bakılarak çekilir, render alınır ya da birleştirilir.

İkinci grupta geri kalan her şey var: mekân, insanlar, atmosfer, ekran yazıları. Bu grup hemen yola çıkabilir. Plana göre [yapay zekâ ile film üretimi](service:ai-filmmaking) de olur, kamera da.

Takvim sıkıştığında bu ayrım herhangi bir araçtan daha çok işe yarar. Numune gecikse bile kampanyanın yarısı yürümeye devam eder.

## Önce sistem, sonra film

Bir lansmana film, ana görsel, kısa kurgular, satış noktası görselleri, sosyal medya içerikleri ve satış ekibi için malzeme lazım. Hepsi ayrı ayrı yapılırsa düğündeki kuzenlere benzer. Akraba oldukları belli, ama her birini başkası giydirmiş. Önce değişmeyecekleri belirleyin:

- Tek ışık: nereden geliyor, ne kadar sert
- Ürünü kadraja almanın tek bir yolu
- Tek palet ve içinde yalnızca ürüne ait bir renk
- Ürün adı ve slogan için tek tipografik çözüm
- Tek ses, iki notadan ibaret olsa bile

Sonra sistemi üç karede deneyin: tek başına ürün, bir insan, bir genel plan. Bu üç kareyi “hayır” deme yetkisi olan herkese gösterin. İş burada tıkanırsa ucuza tıkanmış olur.

## Görüntüyü iddia gibi okuyun

Bir görüntü tek kelime etmeden iddiada bulunabilir. Telefonun üzerinden akan su, suya dayanıklılık vaat eder. Kalabalık, talep vaat eder. Kamerayla çalışırken ürünün en azından orada olması gerekiyordu. Üretilen karede böyle bir sınır yok.

Storyboard’u iddiaları onaylayan kişiye götürün, ürünün bir şey yaptığı her kareyi işaretleyin. Ürün onu yapamıyorsa o kareyi storyboard’dan atın. Birçok ülkede reklam kuralları yanıltıcı görüntüyü yanıltıcı sözden daha hafif görmüyor.

## Nerede ters gider

**Teaser’da gösterilen özellik üründen çıkarılır.** Teknik özellikler kesinleşene kadar teaser’da atmosfer ve silüetle yetinin.

**Gizli görüntüler dolaşıma girer.** Piyasaya çıkmamış bir ürünü herhangi bir çevrimiçi araca yüklemeden önce yüklenen dosyaların nasıl saklandığını, eğitimde kullanılıp kullanılmadığını okuyun. Aynı aracın farklı paketlerinde koşullar değişebiliyor.

**Her ülke kendi versiyonunu yapar.** Kısa sürede birbirinden hafifçe farklı ürünler ortalıkta gezmeye başlar. Yerel ekiplere bir kit verin: kilitli kareler ve nereyi doldurabileceklerini gösteren açık alanlar.

**Bütçenin tamamı ilk güne gider.** İkinci dalga için biraz para ve en az bir fikir saklayın. O zamana kadar insanların hangi görüntüye tepki verdiğini de görmüş olursunuz.

## Kontrol listesi

- Üzerinde anlaşılmış tek cümle
- Versiyon numarası ve sorumlusu olan ana referans seti
- Ürünlü ve ürünsüz karelere ayrılmış storyboard
- Veto hakkı olan herkesin gördüğü üç deneme karesi
- Kare kare incelenmiş iddialar
- Her ülke ve platform için kontrol edilmiş yapay zekâ bildirimi
- Oran, süre, dil ve satış noktası ölçülerini içeren teslim listesi
- Lansmandan sonraki hafta için plan

İsterseniz çıktısını alıp duvara asın. En çok atlananlar ikinci ve sonuncu madde.

Lansmanınız ağırlıklı olarak internet mağazalarında yürüyecekse [e-ticaret reklamları](landing:ecommerce-ai-advertising) sayfasında ürün sayfalarını ve varyantları anlattık. Elinizde yalnızca bir tarih ve yarım kalmış bir numune varsa da sorun değil. [Konuşmaya başlamak](page:start-a-project) için gayet normal bir an.`,
    },
    factChecks: [
      "Statement that in many markets advertising rules cover misleading images as well as words: have counsel confirm for the US, UK, EU and Türkiye, and consider naming the relevant rules only if verified.",
      "Statement that upload storage and training terms can differ between plans of the same generative tool: confirm against the current terms of the tools BLINK uses.",
      "AI disclosure requirements by market and ad platform (referred to in the checklist): verify current rules before publication.",
      "The remark that teams most often skip the product master and the post-launch plan is editorial opinion, not data. Keep or soften.",
    ],
    seo: {
      title: {
        en: "Product Launch Campaigns with AI: A Working Method",
        tr: "Yapay Zekâ ile Ürün Lansmanı Rehberi",
      },
      description: {
        en: "How to produce a product launch campaign with AI while the product is still changing: references, storyboard, claims, common failures and a checklist.",
        tr: "Ürün henüz bitmemişken yapay zekâ ile lansman kampanyası nasıl hazırlanır? Referans seti, storyboard, iddialar, sık hatalar ve kontrol listesi.",
      },
    },
  },

  // ---------------------------------------------------------------- 4. Beauty
  {
    slug: {
      en: "ai-beauty-advertising",
      tr: "guzellik-reklamciliginda-yapay-zeka",
    },
    title: {
      en: "How AI Is Changing Beauty Advertising",
      tr: "Güzellik reklamcılığında yapay zekâ: Neyi değiştirdi, neyi değiştirmedi?",
    },
    excerpt: {
      en: "Generate the world, film the skin. Why a face in a beauty ad counts as evidence, and what to check before you sign off.",
      tr: "Dünyayı üretin, cildi çekin. Güzellik reklamında yüz neden kanıt sayılır, onay vermeden önce nelere bakılır?",
    },
    date: "2026-11-17",
    minutes: 4,
    cover: "skin-detail",
    topic: { en: "Beauty", tr: "Güzellik" },
    body: {
      en: `Beauty advertising deals in surfaces, and generative tools are very good at surfaces. Liquid, glass, petals, light passing through a serum: all of it can now be directed frame by frame, without a macro rig or a flooded studio. That is good news for the imagination of the category. It is more complicated news for skin.

## Where it helps

- **Texture and ingredients.** A drop of oil the size of a room. A flower that opens in one breath. Specialists have long made shots like these with models and CGI. Now they can be explored early, while the idea is still soft.
- **Worlds.** A fragrance has no obvious picture, so it needs a place. The place no longer has to be somewhere a crew can reach.
- **Decisions.** You can look at near-finished frames before casting, before building a set, before anyone falls in love with a mood board.
- **Versions.** Gift season, regional launches, new ratios, all with the product held constant.

## Where to keep the camera

Skin in a beauty ad is evidence. When a face appears beside a cream, the viewer reads the face as the result. If the face was generated, there is no result. There is an illustration of one.

Our position is simple. If a frame says something about what the product does, shoot it: real product, real skin, controlled light. If a frame builds a mood, generate freely.

Exaggerated and heavily retouched results already draw attention from advertising regulators in several markets. A generated “after” is an obvious next question. Have counsel look at every demonstration, comparison and after-use frame before it is made.

## The default face

Ask a generative model for a beautiful woman and you tend to get the same one: symmetrical, poreless, lit from nowhere, somewhere in her twenties. You have seen her before. So has your customer.

Good direction starts by refusing her. When we review skin in a generated frame, we look for:

- Pores, fine hair and small marks that survive at full size
- Uneven tone where real skin has it, around the nose, the eyelids and the knuckles
- A light source you can point to, with shadows that agree
- Asymmetry, and a hairline that looks grown
- Texture that stays in place when the face moves
- Hands and ears. Always hands and ears.

If a frame fails two of these, making it again is usually quicker than fixing it.

## Shade is a fact

A generative model does not know what your shade 30 looks like. Foundation, lipstick and hair color should come from photographed swatches, shot under controlled light beside a color chart, on a range of real skin tones.

Approve color on a calibrated screen. Then open the same file on an ordinary phone, because that is where most people will meet it.

## Casting still counts

A synthetic model does not let a brand skip the casting discussion. Somebody still decides on age, skin tone, body and hair, and those choices say as much about the brand as they ever did. Make them on purpose and write them down. If you leave them to the tool, you get the default face, and the default face has opinions about who counts as beautiful.

Two further checks. First, look for resemblance: a generated face can land uncomfortably close to a real person. Second, read the contracts. If real models are involved, the agreement should say whether their image may be altered, extended or reused with AI. Settle that with them before the shoot, in plain language.

## A sign-off list for beauty teams

- Which frames show product performance, and were those frames shot?
- Which faces are generated, and who approved them?
- Does any face resemble a real person?
- Do the pack, label and shade match the approved references?
- Which markets or platforms ask for an AI or retouching label?
- Can we show how each frame was made, if someone asks?

The last one matters more each season. Keep the source files, the approvals and a note on the method. An answer you can find in a folder is better than one you have to reconstruct.

## Where to start

Start with a hybrid. Film the product and the skin, then generate the world around them. Each side does what it does well, and the claims stay where you can defend them.

[AI beauty commercials](landing:ai-beauty-commercials) describes how we approach these films, and [film production](service:film-production) covers the camera side. The [AI Lab](page:ai-lab) is where we try things nobody has asked for yet, some of which should probably stay there.`,
      tr: `Güzellik reklamı yüzeylerle çalışır, üretken araçlar da yüzeylerde çok iyidir. Sıvı, cam, taç yaprağı, serumun içinden geçen ışık. Artık bunların hepsini makro ekipmanı kurmadan, stüdyoyu suyla doldurmadan kare kare yönetmek mümkün. Hayal gücü açısından iyi haber. Cilt söz konusu olduğunda ise iş karışıyor.

## Nerede işe yarıyor

- **Doku ve içerik.** Oda büyüklüğünde bir yağ damlası. Tek nefeste açan bir çiçek. Uzmanlar bu planları yıllardır maketle ve CGI’la yapıyor. Şimdi daha fikir hamken denenebiliyorlar.
- **Dünyalar.** Kokunun hazır bir görüntüsü yoktur, ona bir yer bulmak gerekir. O yerin artık ekibin gidebileceği bir yer olması şart değil.
- **Kararlar.** Oyuncu seçmeden, dekor kurmadan, kimse moodboard’a âşık olmadan önce bitmişe yakın karelere bakabiliyorsunuz.
- **Versiyonlar.** Yılbaşı dönemi, bölgesel lansmanlar, yeni oranlar. Ürün hepsinde aynı kalıyor.

## Kamera nerede kalmalı

Güzellik reklamında cilt kanıttır. Kremin yanında bir yüz görünüyorsa izleyici o yüzü sonuç olarak okur. Yüz yapay zekâyla üretildiyse ortada sonuç yoktur, sonucun resmi vardır.

Bizim tutumumuz net. Kare, ürünün ne yaptığı hakkında bir şey söylüyorsa çekin: gerçek ürün, gerçek cilt, kontrollü ışık. Kare atmosfer kuruyorsa istediğiniz gibi üretin.

Abartılmış ya da ağır rötuşlanmış sonuçlar, bazı ülkelerde reklam denetleyicilerinin zaten baktığı bir konu. Üretilmiş bir “kullanım sonrası” karesinin de aynı masaya gelmesi şaşırtıcı olmaz. Uygulama, karşılaştırma ve kullanım sonrası karelerini yapmadan önce hukuk danışmanınıza gösterin.

## Varsayılan yüz

Üretken bir modelden güzel bir kadın isteyin, büyük ihtimalle hep aynı kadın gelir: simetrik, gözeneksiz, ışığının nereden geldiği belirsiz, yirmili yaşlarında. Onu daha önce gördünüz. Müşteriniz de gördü.

İyi yönetmenlik o yüzü geri çevirmekle başlar. Üretilmiş bir karede cilde bakarken şunları arıyoruz:

- Tam boyutta da kaybolmayan gözenekler, ince tüyler, küçük izler
- Burun kenarında, göz kapağında, parmak boğumlarında gerçek ciltteki ton farkları
- Yerini parmakla gösterebileceğiniz bir ışık ve onunla tutarlı gölgeler
- Asimetri ve sahiden uzamış gibi duran bir saç çizgisi
- Yüz hareket ettiğinde yerinde kalan doku
- Eller ve kulaklar. Her seferinde eller ve kulaklar.

Kare bunların ikisinden kalıyorsa düzeltmek yerine yeniden yapmak genellikle daha kısa sürer.

## Renk tonu yoruma açık değil

Sizin 30 numaralı tonunuzun neye benzediğini model bilmez. Fondöten, ruj ve saç rengi, kontrollü ışıkta, renk kartının yanında, farklı ten renklerinde gerçek cilt üzerinde çekilmiş örneklerden gelmeli.

Rengi kalibre edilmiş ekranda onaylayın. Ardından aynı dosyayı sıradan bir telefonda açın. Çoğu insan o görüntüyle orada karşılaşacak.

## Oyuncu seçimi hâlâ sizin kararınız

Sentetik bir model kullanmak markayı cast konuşmasından kurtarmıyor. Yaşa, ten rengine, bedene, saça yine birileri karar veriyor. Bu kararlar marka hakkında eskiden ne söylüyorsa bugün de onu söylüyor. Bilerek seçin ve yazın. Seçimi araca bırakırsanız varsayılan yüz gelir. O yüzün de kimin güzel sayılacağı konusunda kendi fikirleri var.

İki kontrol daha yapın. İlki benzerlik: Üretilmiş bir yüz, gerçek bir insana rahatsız edecek kadar yaklaşabilir. İkincisi sözleşmeler: Gerçek modellerle çalışıyorsanız görüntülerinin yapay zekâyla değiştirilip değiştirilemeyeceği, çoğaltılıp yeniden kullanılıp kullanılamayacağı yazılı olmalı. Bunu çekimden önce, anlaşılır bir dille konuşun.

## Güzellik ekipleri için onay listesi

- Ürünün etkisini gösteren kareler hangileri, bunlar gerçekten çekildi mi?
- Hangi yüzler üretildi, kim onayladı?
- Gerçek bir insana benzeyen yüz var mı?
- Ambalaj, etiket ve ton onaylı referanslarla aynı mı?
- Hangi ülke ya da platform yapay zekâ veya rötuş ibaresi istiyor?
- Biri sorarsa her karenin nasıl yapıldığını gösterebilir miyiz?

Son madde her sezon biraz daha önem kazanıyor. Kaynak dosyaları, onayları ve yöntemle ilgili kısa bir notu saklayın. Klasörden çıkan cevap, sonradan hatırlanmaya çalışılan cevaptan iyidir.

## Nereden başlamalı

Hibritle başlayın. Ürünü ve cildi çekin, etraflarındaki dünyayı üretin. Her yöntem iyi bildiği işi yapar, iddialar da savunabileceğiniz yerde kalır.

Bu filmlere nasıl yaklaştığımızı [yapay zekâ ile güzellik reklamları](landing:ai-beauty-commercials) sayfasında, kamera tarafını [film prodüksiyonu](service:film-production) sayfasında bulabilirsiniz. [AI Lab](page:ai-lab) ise henüz kimsenin istemediği şeyleri denediğimiz yer. Bazılarının orada kalması muhtemelen daha hayırlı.`,
    },
    factChecks: [
      "Statement that advertising regulators in several markets already look at exaggerated or heavily retouched beauty results: verify with current guidance (for example UK, US, EU member states, Türkiye) before publication.",
      "Reference to markets or platforms that ask for an AI or retouching label: verify which ones apply and whether the wording is still accurate.",
      "Observation that generative models default to a similar young, symmetrical face: widely observed, but confirm with BLINK's own tests on current tools.",
      "Likeness risk of generated faces and model-contract clauses on AI use: general guidance only, have counsel review.",
      "Confirm that the skin review checklist reflects how BLINK reviews frames in practice.",
    ],
    seo: {
      title: {
        en: "How AI Is Changing Beauty Advertising",
        tr: "Güzellik Reklamcılığında Yapay Zekâ",
      },
      description: {
        en: "Where AI helps beauty advertising, where the camera should stay, and how to review skin, shade, casting and claims before a campaign goes out.",
        tr: "Yapay zekâ güzellik reklamlarında nerede işe yarar, kamera nerede kalmalı? Cilt, renk tonu, oyuncu seçimi ve iddialar için pratik bir onay listesi.",
      },
    },
  },

  // ---------------------------------------------------------------- 5. Workflow
  {
    slug: {
      en: "brief-to-broadcast-ai-workflow",
      tr: "briften-yayina-yapay-zeka-is-akisi",
    },
    title: {
      en: "From Brief to Broadcast — Our AI Production Workflow",
      tr: "Brief’ten yayına: Yapay zekâ ile nasıl çalışıyoruz?",
    },
    excerpt: {
      en: "What we do before anything is generated, what we do afterward, and the four points where you sign off.",
      tr: "Tek bir görüntü üretmeden önce ne yapıyoruz, sonrasında ne yapıyoruz ve siz hangi dört noktada onay veriyorsunuz?",
    },
    date: "2026-12-01",
    minutes: 4,
    cover: "process-clay",
    topic: { en: "Process", tr: "Süreç" },
    body: {
      en: `Generation is step six of nine in our process. The five steps before it decide whether it will work. The three after it decide whether the result looks like a film.

Elsewhere on this site we draw the process in seven stages. This is the working version, with the steps a producer has to schedule: what happens, what you see and what gets locked. Use it to work with us, or to question anyone else who is pitching you.

## The nine steps

### 1. Brief

One page is enough if it is the right page. What is being sold, to whom, where it will run, what has to be true and what cannot move. We ask the awkward questions here. What was rejected last time? Who can stop this project, and have they read the brief?

### 2. Idea

A script, a line and the reasoning behind both. We present words before pictures, because a beautiful frame can make a weak idea look finished. **Locked:** the script.

### 3. Look

A small set of style frames covering light, lens, palette, casting and texture. They are the standard every later shot has to meet, so this is the moment to be difficult. **Locked:** the look.

### 4. Method

Each storyboard frame is marked shoot, generate or combine. This is also the meeting about rights, likeness and disclosure: whose face, whose music, which tools, on which terms, and what a market or platform may want labeled. Bring your counsel where it matters. **Locked:** the shot list.

### 5. Animatic

The film in rough form, at its real length, with temporary sound. It looks terrible and tells you almost everything. A shot that drags here will drag in the final, only sharper.

### 6. Production

Filming and generation work from the same look frames, under one director. On the generated side, the craft is selection. Many takes are nearly right, which is a polite word for wrong. For each approved shot we keep a record: source material, tool, version, and who said yes.

### 7. Edit and repair

The picture is cut and the problems come out. A hand. A label. A jacket that gained a button between two shots. Some shots are composited, some are made again, and some are dropped because the film is better without them. This is [post-production](service:post-production) in the old sense, and no tool has retired it. **Locked:** the picture.

### 8. Sound and grade

Voice, music, sound design and mix. Then one grade across everything, so that filmed and generated shots seem to belong to the same afternoon. Do not leave sound to the last evening. Ears are quicker than eyes at noticing that something is fake.

### 9. Delivery

Master files, cutdowns, ratios, subtitles and language versions, each checked against the place it is going. Broadcasters, cinemas and platforms differ on audio levels, safe areas, file formats and clearance. We ask for the current specification in writing before the edit starts.

## Four locks

Script, look, shot list, picture. You can reopen any of them. Everything downstream moves with it, so we tell you what that does to the budget and the date before you decide. Most trouble starts when a lock is reopened by accident, in a comment that begins with “just one small thing.”

## What we need from you

- One person who collects feedback and settles contradictions
- Comments that describe the problem. “The bottle feels small” leaves room for a better fix than “scale the bottle up.”
- Product references that are final, or clearly marked as unfinished
- Early word on anything your legal team always flags
- A real deadline, and the reason behind it

## Where it breaks

Teams skip the animatic because the style frames look so good. Someone with a veto arrives after picture lock. The look is adjusted shot by shot until there is no look left. The label is updated and nobody tells the editor.

None of these is an AI problem. They are old production problems, and generation lets you reach them faster.

## Questions to ask any studio

- At which step do you start generating, and why there?
- What will I approve before then?
- Who directs, and will that person still be here in the edit?
- What record do you keep of how each shot was made?
- What happens when a shot cannot be made to work?

A good answer to the last one names a fallback. Be wary of a studio that says it never happens.

The craft behind step six is described under [AI filmmaking](service:ai-filmmaking). If you run an agency and want to join the process halfway, with your own script and look, see [how we work with agencies](page:for-agencies). If you already have step one, [send it over](page:start-a-project).`,
      tr: `Bizim sürecimizde görüntü üretmek dokuz adımın altıncısı. Önceki beş adım işin tutup tutmayacağını, sonraki üç adım da ortaya çıkanın filme benzeyip benzemeyeceğini belirliyor.

Sitenin başka yerlerinde süreci yedi aşamada anlatıyoruz. Bu, prodüktörün takvime işlediği ayrıntılı hâli: ne yapılıyor, siz ne görüyorsunuz, ne kilitleniyor. Bizimle çalışırken kullanın. Başka bir stüdyoyla görüşüyorsanız onları sorgularken de işinize yarar.

## Dokuz adım

### 1. Brief

Doğru sayfaysa tek sayfa yeter. Ne satılıyor, kime, nerede yayınlanacak, neyin doğru olması şart, ne asla değişmez. Tatsız soruları burada sorarız. Geçen sefer ne reddedildi? Bu işi kim durdurabilir, brief’i okudu mu?

### 2. Fikir

Senaryo, slogan ve ikisinin gerekçesi. Önce kelimeleri sunarız, çünkü güzel bir kare zayıf bir fikri bitmiş gibi gösterebilir. **Kilitlenen:** senaryo.

### 3. Görsel dünya

Işığı, lensi, paleti, oyuncuyu ve dokuyu anlatan az sayıda stil karesi. Sonraki her plan bu karelerle ölçülecek, yani zorluk çıkaracaksanız tam zamanı. **Kilitlenen:** görsel dünya.

### 4. Yöntem

Storyboard’daki her kare çek, üret ya da birleştir diye işaretlenir. Telif, kişilik hakları ve yapay zekâ bildirimi de bu toplantıda konuşulur: kimin yüzü, kimin müziği, hangi araç, hangi koşullarla, hangi ülke ya da platform nasıl bir ibare isteyebilir. Gereken yerde hukuk danışmanınız da masada olsun. **Kilitlenen:** plan listesi.

### 5. Animatik

Filmin kaba hâli. Süresi gerçek, sesi geçici. Çirkin görünür ama neredeyse her şeyi söyler. Burada sarkan plan final filmde de sarkar, yalnızca daha net sarkar.

### 6. Prodüksiyon

Çekim de üretim de aynı stil karelerine bakarak, aynı yönetmenle ilerler. Üretim tarafında asıl ustalık seçmektir. Denemelerin çoğu “neredeyse olmuş” cinsindendir, bu da olmamış demenin kibarcası. Onaylanan her plan için kayıt tutarız: kaynak malzeme, araç, versiyon ve onaylayan kişi.

### 7. Kurgu ve onarım

Film kurgulanır, sorunlar ortaya çıkar. Bir el. Bir etiket. İki plan arasında fazladan düğme edinen bir ceket. Bazı planlar kompozitle düzelir, bazıları yeniden yapılır, bazıları da film onlarsız daha iyi olduğu için atılır. Bildiğiniz [post prodüksiyon](service:post-production) bu. Henüz hiçbir araç onu emekli edemedi. **Kilitlenen:** görüntü.

### 8. Ses ve renk

Seslendirme, müzik, ses tasarımı, miks. Sonra filmin tamamına tek renk düzenlemesi. Çekilen ve üretilen planlar aynı öğleden sonraya aitmiş gibi durmalı. Sesi son geceye bırakmayın. Kulak, sahteyi gözden önce yakalar.

### 9. Teslim

Master dosyalar, kısa versiyonlar, oranlar, altyazılar, dil versiyonları. Her biri gideceği yere göre kontrol edilir. Kanalların, sinemaların ve platformların ses seviyesi, güvenli alan, dosya formatı ve yayın onayı beklentileri farklıdır. Güncel şartnameyi kurgu başlamadan yazılı olarak isteriz.

## Dört kilit

Senaryo, görsel dünya, plan listesi, görüntü. Her birini yeniden açabilirsiniz. Ama ardından gelen her şey onunla birlikte kayar. O yüzden siz karar vermeden önce bunun bütçeye ve takvime ne yapacağını söyleriz. Sıkıntı genellikle bir kilit fark edilmeden açıldığında çıkar. O yorum da hep “ufak bir şey var” diye başlar.

## Sizden beklediklerimiz

- Geri bildirimi toplayan ve çelişkileri çözen tek bir kişi
- Sorunu tarif eden yorumlar. “Şişe küçük duruyor” demek, “şişeyi büyütün” demekten daha iyi çözümlere yol açar.
- Son hâlini almış ya da henüz bitmediği açıkça yazılmış ürün referansları
- Hukuk ekibinizin her seferinde takıldığı konular, en baştan
- Gerçek bir son tarih ve nedeni

## Nerede bozulur

Stil kareleri çok güzel olduğu için animatik atlanır. Veto hakkı olan biri, görüntü kilitlendikten sonra ortaya çıkar. Görsel dünya plan plan değiştirilir, sonunda ortada görsel dünya kalmaz. Etiket güncellenir, kurgucunun haberi olmaz.

Bunların hiçbiri yapay zekâ sorunu değil. Hepsi eski prodüksiyon sorunu. Yapay zekâ onlara daha çabuk varmanızı sağlıyor, o kadar.

## Her stüdyoya sorulacak sorular

- Görüntü üretmeye hangi adımda başlıyorsunuz, neden orada?
- Ondan önce neleri onaylayacağım?
- İşi kim yönetiyor, kurguda da aynı kişi olacak mı?
- Her planın nasıl yapıldığına dair ne kaydı tutuyorsunuz?
- Bir plan bir türlü olmazsa ne yapıyorsunuz?

Son sorunun iyi cevabında bir yedek plan vardır. “Bizde öyle şey olmaz” diyen stüdyoya dikkat edin.

Altıncı adımın işçiliğini [yapay zekâ ile film üretimi](service:ai-filmmaking) sayfasında anlattık. Ajanssanız ve sürece kendi senaryonuzla, kendi görsel dünyanızla ortasından katılmak istiyorsanız [ajanslarla nasıl çalıştığımıza](page:for-agencies) bakın. Birinci adım elinizdeyse [bize gönderin](page:start-a-project).`,
    },
    factChecks: [
      "Confirm that the nine steps, the four locks and the per-shot record describe how BLINK really works. The article presents them as BLINK's own process, and says it is a more detailed version of the seven stages shown elsewhere on the site.",
      "Statement that broadcasters, cinemas and platforms differ on audio levels, safe areas, file formats and clearance: correct in general, but check any specification quoted to a client against the current document.",
      "Reference to AI labeling expectations by market or platform: verify the current rules before publication.",
      "The remark that ears notice fakes faster than eyes is an editorial flourish, not a research claim. Keep or soften.",
    ],
    seo: {
      title: {
        en: "Our AI Production Workflow, from Brief to Broadcast",
        tr: "Brief’ten Yayına Yapay Zekâ İş Akışı",
      },
      description: {
        en: "Nine steps from brief to broadcast, with four approval locks. See where generation fits, what clients sign off and where AI productions usually go wrong.",
        tr: "Brief’ten yayına dokuz adım ve dört onay noktası. Yapay zekâ sürecin neresinde, siz neyi onaylıyorsunuz, işler genellikle nerede aksıyor?",
      },
    },
  },

  // ---------------------------------------------------------------- 6. Agencies
  {
    slug: {
      en: "scale-agency-production-with-ai",
      tr: "ajanslar-icin-yapay-zeka-produksiyon",
    },
    title: {
      en: "How Agencies Can Scale Production with AI",
      tr: "Ajanslar yapay zekâ ile prodüksiyonu nasıl büyütür?",
    },
    excerpt: {
      en: "What to keep, what to hand out, how to run a pilot, and why your creative director becomes the bottleneck.",
      tr: "Neyi elinizde tutmalı, neyi dışarı vermeli, pilot iş nasıl yapılır ve darboğaz neden kreatif direktörünüz olur?",
    },
    date: "2026-12-15",
    minutes: 4,
    cover: "watch-top",
    topic: { en: "For agencies", tr: "Ajanslar için" },
    body: {
      en: `Agencies rarely run out of ideas. They run out of hands, usually in the week when three clients approve everything at once. AI production can take some of that pressure, provided you set it up like a production department. The more common plan is to buy a few subscriptions and hope. That scales the mess.

## Decide what stays in the house

Keep the parts clients come to you for: the relationship, the strategy, the idea and the final yes. Hand out the parts that need specialist craft or arrive in waves: look development, generated and hybrid shots, clean-up, versions, localization.

Write that line down. A lot of friction between agencies and production partners comes from two people believing they own the same decision.

## Hire, partner or both

An in-house team makes sense when the volume is steady, the format repeats and someone senior has time to direct it. A partner makes sense when work comes in peaks, when every brief looks different, or when the result has to hold up on a large screen.

Look through your last year of jobs and ask which of them were really the same job. Bring those inside. Keep a partner for the rest.

## Run a pilot that is allowed to fail

Pick a real brief with some slack in the calendar. Leave your biggest client out of it. Before you start, agree on what you are testing:

- Did the work match the approved look without being explained twice?
- How did the partner handle the first bad round?
- Were problems reported early, or did you discover them?
- Did the files arrive complete, named and to spec?
- Would your creative director put their name on it?

The last question outranks the others.

## Build a kit for each client

Scale comes from repetition, and repetition needs a memory. For each client, keep one folder:

- Brand guidelines, plus a few frames that show what right looks like
- Approved product references, with version numbers
- Words, claims, people and places that are off limits
- Delivery specs by channel
- The people who approve, in order
- The client’s written position on AI: what is fine, what needs asking, which tools are allowed

The last item is the easy one to skip. Some client contracts and policies now address generative AI directly. Check before you generate anything, and tell the client what you are doing. A client who learns it from a press article is no longer having a production conversation.

## Ground rules for white-label work

If a partner works under your name, settle these in writing:

- Whether the partner ever speaks to the client, and as whom
- Who holds rights in the final work, the source files and the unused material
- Where files are stored and who can open them
- Whether the partner may show the work, and when
- Who tells the client which parts were generated

Our own approach is on the [white-label production](landing:white-label-ai-production) page.

## Questions for any vendor, including us

- Who will work on this, and who directs them?
- Which tools do you use, and on what commercial terms?
- Which of these shots would you rather film?
- What happens to our uploads when the job ends?
- What do you record about each approved shot?
- What does it cost when we change our minds?

Pay attention to the third answer. A vendor who would never rather film anything is selling you a tool.

## Where scaling breaks

**Review becomes the bottleneck.** Production got faster. Your creative director did not. Ask for fewer options, better chosen, and make the partner do the first edit.

**Versions drift.** Each adaptation is compared with the one before it, and small errors travel. Compare every batch with the master, never with the previous batch.

**Volume replaces the idea.** Fifty versions of a dull ad are fifty dull ads. Always-on work needs a creative lead as much as a campaign does, which is how we set up our [content studio](service:content-studio).

**Pricing encourages the wrong thing.** Pay per asset and you will receive assets. Pay for a defined result, with a sensible number of rounds, and the partner has a reason to make fewer and better ones.

**Nobody owns the setup.** Kits go out of date, and the tool list grows a new entry every month. Give one producer the job of keeping both in order. It is a dull task and it holds up the rest.

## Where to begin

One client, one kit, one pilot. When that runs without a phone call every morning, add the second client. You will be tempted to roll it out to everyone at once. Resist it for a few jobs, because the kit you write after the pilot will be better than the one you wrote before it.

If you want a partner for the first round, [our page for agencies](page:for-agencies) explains how we fit in, and what we leave to you.`,
      tr: `Ajanslarda fikir kolay bitmez. Kadro yetmez, genellikle de üç müşterinin her şeyi aynı anda onayladığı hafta yetmez. Yapay zekâ ile prodüksiyon bu yükün bir kısmını alabilir. Yeter ki onu bir prodüksiyon departmanı gibi kurun. Daha yaygın yöntem birkaç abonelik satın alıp gerisini umuda bırakmak. O da yalnızca dağınıklığı büyütüyor.

## Neyin sizde kalacağına karar verin

Müşterinin size geliş nedeni sizde kalsın: ilişki, strateji, fikir ve son söz. Uzmanlık isteyen ya da dalga dalga gelen işleri dışarı verin: görsel dünya çalışması, üretilmiş ve hibrit planlar, temizlik, versiyonlar, yerelleştirme.

Bu sınırı yazıya dökün. Ajansla prodüksiyon ortağı arasındaki sürtüşmelerin birçoğunda, aynı kararın kendisine ait olduğunu sanan iki kişi vardır.

## Ekip mi, iş ortağı mı?

İş hacmi düzenliyse, format tekrar ediyorsa ve ekibi yönetecek kıdemli birinin vakti varsa içeride ekip kurmak mantıklı. İş dönem dönem yığılıyorsa, her brief birbirinden farklıysa ya da sonuç büyük ekranda da ayakta durmak zorundaysa iş ortağı daha doğru.

Geçen yılın işlerine bakın, hangilerinin aslında aynı iş olduğunu bulun. Onları içeri alın. Gerisi için bir iş ortağınız olsun.

## Yanılma payı olan bir pilot yapın

Takvimi biraz esnek, gerçek bir brief seçin. En büyük müşterinizi bu işe karıştırmayın. Başlamadan önce neyi test ettiğinizde anlaşın:

- İş, ikinci kez anlatmaya gerek kalmadan onaylı görsel dünyaya uydu mu?
- İlk kötü turda karşı taraf nasıl davrandı?
- Sorunları onlar mı haber verdi, siz mi fark ettiniz?
- Dosyalar eksiksiz, doğru adlandırılmış ve şartnameye uygun geldi mi?
- Kreatif direktörünüz bu işin altına imzasını atar mı?

Son soru diğerlerinden önce gelir.

## Her müşteri için bir kit hazırlayın

Ölçek tekrardan doğar, tekrar da hafıza ister. Her müşteri için tek bir klasör tutun:

- Marka kılavuzu ve doğrunun neye benzediğini gösteren birkaç kare
- Versiyon numaralı, onaylı ürün referansları
- Kullanılmayacak kelimeler, iddialar, kişiler ve yerler
- Mecralara göre teslim ölçüleri
- Sırasıyla onay verecek kişiler
- Müşterinin yapay zekâ konusundaki yazılı tutumu: ne serbest, ne sorulacak, hangi araçlara izin var

En kolay unutulan sonuncusu. Bazı müşteri sözleşmeleri ve şirket politikaları artık üretken yapay zekâdan açıkça söz ediyor. Tek kare üretmeden kontrol edin ve ne yaptığınızı müşteriye söyleyin. Bunu basından öğrenen müşteriyle artık prodüksiyon konuşmuyorsunuzdur.

## White-label çalışmanın kuralları

İş ortağınız sizin adınız altında çalışacaksa şunları yazılı hâle getirin:

- Müşteriyle konuşacak mı, konuşacaksa hangi sıfatla?
- Bitmiş işin, kaynak dosyaların ve kullanılmayan malzemenin hakları kimde?
- Dosyalar nerede duruyor, kimler açabiliyor?
- İşi portfolyosunda gösterebilir mi, ne zaman?
- Hangi bölümlerin üretildiğini müşteriye kim söyleyecek?

Bizim yaklaşımımızı [white-label prodüksiyon](landing:white-label-ai-production) sayfasında bulabilirsiniz.

## Biz dâhil, herkese sorun

- Bu işte kimler çalışacak, onları kim yönetecek?
- Hangi araçları, hangi ticari koşullarla kullanıyorsunuz?
- Bu planlardan hangilerini kamerayla çekmeyi tercih ederdiniz?
- İş bitince yüklediğimiz dosyalara ne oluyor?
- Onaylanan her plan için neyi kayda geçiriyorsunuz?
- Fikrimizi değiştirirsek ne ödüyoruz?

Üçüncü cevaba dikkat edin. Hiçbir planı çekmek istemeyen firma size araç satıyordur.

## Büyürken nerede tıkanır

**Onay darboğaz olur.** Prodüksiyon hızlandı, kreatif direktörünüz hızlanmadı. Daha az ve daha iyi seçilmiş alternatif isteyin. İlk elemeyi iş ortağınız yapsın.

**Versiyonlar kayar.** Her uyarlama bir öncekiyle karşılaştırılır, ufak hatalar elden ele geçer. Her partiyi master’la karşılaştırın, bir önceki partiyle değil.

**Adet, fikrin yerini alır.** Sıkıcı bir reklamın elli versiyonu, elli sıkıcı reklamdır. Sürekli içerik üretiminin de kampanya kadar kreatif lidere ihtiyacı var. [İçerik stüdyomuzu](service:content-studio) bu anlayışla kurduk.

**Fiyatlama yanlış şeyi ödüllendirir.** Parça başı öderseniz bol bol parça alırsınız. Tanımı belli bir sonuç ve makul sayıda revizyon için öderseniz karşı tarafın daha az ama daha iyi iş yapmak için bir nedeni olur.

**Düzenin sahibi yoktur.** Kitler eskir, araç listesine her ay yeni bir isim eklenir. İkisini de güncel tutma işini tek bir prodüktöre verin. Sıkıcı bir görevdir ama gerisi onun üstünde durur.

## Nereden başlamalı

Tek müşteri, tek kit, tek pilot. İş her sabah telefonlaşmadan yürümeye başladığında ikinci müşteriyi ekleyin. Herkese birden yaymak isteyeceksiniz. Birkaç iş boyunca kendinizi tutun, çünkü pilottan sonra yazacağınız kit öncekinden iyi olacak.

İlk tur için bir iş ortağı arıyorsanız [ajanslar sayfamızda](page:for-agencies) işin neresinde durduğumuzu ve neyi size bıraktığımızı anlattık.`,
    },
    factChecks: [
      "Statement that some client contracts and policies now address generative AI directly: general industry observation, confirm it is still fair wording and consult counsel before naming any example.",
      "Remarks about where agency and partner friction comes from are editorial opinion, not research.",
      "Rights in source files, unused material and generated work depend on contract and jurisdiction: have counsel review the white-label list.",
      "Confirm that BLINK's white-label terms and content studio setup (creative lead on ongoing work) match what the linked pages say.",
    ],
    seo: {
      title: {
        en: "How Agencies Can Scale Production with AI",
        tr: "Ajanslar İçin Yapay Zekâ ile Prodüksiyon",
      },
      description: {
        en: "A practical guide for agencies: what to keep in-house, how to pilot an AI production partner, what to ask vendors and where scaling tends to break.",
        tr: "Ajanslar için pratik rehber: neyi içeride tutmalı, pilot iş nasıl kurulur, iş ortağına ne sorulur, yapay zekâ ile büyürken süreç nerede tıkanır?",
      },
    },
  },
];
