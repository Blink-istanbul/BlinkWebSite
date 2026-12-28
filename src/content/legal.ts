import type { LegalDoc } from "./types";

/**
 * DRAFTS for professional legal review. Not legal advice and not final policy.
 * Every [LEGAL REVIEW: …] / [HUKUKİ İNCELEME: …] marker must be resolved before launch.
 * {email} and {address} are filled in from the contact settings.
 * Body uses the same small Markdown subset as articles: paragraphs, - lists, **bold**.
 */
export const legal: LegalDoc[] = [
  // ================================================================ PRIVACY
  {
    key: "privacy",
    title: { en: "Privacy Policy", tr: "Gizlilik Politikası" },
    updated: "2026-12-27",
    intro: {
      en: `This is a draft prepared for professional legal review. It describes how this website handles personal data today, in plain language. Passages marked [LEGAL REVIEW] need details or a decision from BLINK and its counsel before the text is final.

The short version: we collect what you send us, we use it to answer you and to run client projects, and analytics or marketing tools load only if you say yes.`,
      tr: `Bu metin, hukuk danışmanı tarafından incelenmek üzere hazırlanmış bir taslaktır. Sitenin kişisel verileri bugün nasıl işlediğini sade bir dille anlatır. [HUKUKİ İNCELEME] ile işaretlenen yerler, metin kesinleşmeden önce BLINK’in ve hukuk danışmanının tamamlaması gereken bilgilerdir.

Kısacası: Bize gönderdiğiniz bilgileri alır, size cevap vermek ve müşteri projelerini yürütmek için kullanırız. Analiz ve pazarlama araçları yalnızca siz izin verirseniz çalışır.`,
    },
    sections: [
      {
        heading: { en: "Who is responsible for your data", tr: "Verilerinizden kim sorumlu" },
        body: {
          en: `BLINK is an independent creative agency and AI production studio based in Istanbul, Türkiye. For the personal data described here, BLINK is the data controller.

[LEGAL REVIEW: registered company title, registered address, tax number, MERSİS number, trade registry details.]

Privacy questions and requests: {email}, or by post to BLINK, {address}. [LEGAL REVIEW: confirm that privacy requests go to these addresses.]

[LEGAL REVIEW: confirm whether a representative in the EU and in the UK is required, whether a data protection officer is needed, and whether BLINK must register with VERBİS in Türkiye.]`,
          tr: `BLINK, İstanbul merkezli bağımsız bir kreatif ajans ve yapay zekâ prodüksiyon stüdyosudur. Bu metinde anlatılan kişisel veriler bakımından veri sorumlusu BLINK’tir.

[HUKUKİ İNCELEME: ticaret unvanı, kayıtlı adres, vergi numarası, MERSİS numarası, ticaret sicil bilgileri.]

Kişisel verilerle ilgili soru ve başvurularınız için: {email}. Postayla başvuru için: BLINK, {address}. [HUKUKİ İNCELEME: başvuruların bu adreslere yapılacağı teyit edilmeli, varsa KEP adresi eklenmeli.]

[HUKUKİ İNCELEME: AB ve Birleşik Krallık’ta temsilci atanması, veri koruma görevlisi atanması ve VERBİS kaydı gerekip gerekmediği teyit edilmeli.]`,
        },
      },
      {
        heading: { en: "What we collect", tr: "Hangi verileri işliyoruz" },
        body: {
          en: `**When you send an inquiry.** Your name, business email, company and project description, plus anything optional you choose to add: phone number, website, industry, market, objectives, budget band, timeline, links, notes and uploaded brief files. We also record the form language, the page you arrived on, campaign tags in the link that brought you here (for example UTM parameters), and the time you acknowledged this policy.

**While we handle your inquiry.** Our own notes, the status of the conversation and follow-up dates.

**If you have a client portal account.** Your name, username, email, language, role and access rights, sign-in data, and the projects, files, proposals and invoices linked to your company. We also keep a security log of important actions in the system.

**Technical data.** Our application does not store your IP address in readable form. It converts the address into a salted hash, which we use to limit abusive requests and may keep with entries in the security log. Our hosting provider may process IP addresses in its own server logs in order to deliver and protect the site.

**Your cookie choice.** Which categories you accepted or declined.

**Analytics and marketing data.** Only after you agree. See the Cookie Policy.

Most of this comes directly from you. Portal accounts may be set up with details supplied by your employer or client.`,
          tr: `**Form gönderdiğinizde.** Adınız, iş e-postanız, şirketiniz ve proje açıklamanız. Dilerseniz ekleyebileceğiniz bilgiler: telefon, web sitesi, sektör, pazar, hedefler, bütçe aralığı, takvim, bağlantılar, notlar ve yüklediğiniz brief dosyaları. Bunların yanında formun dilini, siteye hangi sayfadan girdiğinizi, sizi getiren bağlantıdaki kampanya etiketlerini (örneğin UTM parametreleri) ve bu metni okuduğunuzu onayladığınız zamanı kaydederiz.

**Talebinizle ilgilenirken.** Kendi notlarımız, görüşmenin aşaması ve takip tarihleri.

**Müşteri panelinde hesabınız varsa.** Adınız, kullanıcı adınız, e-postanız, dil tercihiniz, rolünüz ve erişim yetkileriniz, oturum açma verileriniz; şirketinize bağlı projeler, dosyalar, teklifler ve faturalar. Sistemdeki önemli işlemler için bir güvenlik kaydı da tutarız.

**Teknik veriler.** Uygulamamız IP adresinizi okunabilir hâlde saklamaz. Adres, tuzlanmış bir özet değere (hash) dönüştürülür. Bu değeri kötüye kullanım amaçlı istekleri sınırlamak için kullanırız, güvenlik kayıtlarında da yer alabilir. Barındırma sağlayıcımız, siteyi sunmak ve korumak için IP adreslerini kendi sunucu kayıtlarında işleyebilir.

**Çerez tercihiniz.** Hangi kategorileri kabul ettiğiniz ya da reddettiğiniz.

**Analiz ve pazarlama verileri.** Yalnızca izin verdiğinizde. Ayrıntılar Çerez Politikası’nda.

Bu verilerin çoğunu doğrudan sizden alırız. Panel hesapları, işvereninizin veya müşterinizin verdiği bilgilerle de açılabilir.`,
        },
      },
      {
        heading: { en: "Why we use it, and on what legal basis", tr: "Verileri neden ve hangi hukuki sebeple işliyoruz" },
        body: {
          en: `- **Answering your inquiry and preparing a proposal.** Steps taken at your request before a contract, and our legitimate interest in replying to business contacts.
- **Running client projects and the portal.** Performance of our contract with you or your company, and our legitimate interest in working with the people involved.
- **Issuing invoices and keeping business records.** Legal obligations and performance of the contract.
- **Protecting the site.** Rate limiting, access control and security logs, based on our legitimate interest in keeping the service safe.
- **Remembering your cookie choice.** Our need to respect that choice and to show that we did.
- **Measuring visits and advertising.** Your consent, which you can withdraw at any time.
- **Handling legal claims.** Our legitimate interest in establishing, exercising or defending our rights.

You are not obliged to send us anything. Without a name, an email address and a description, though, we cannot answer an inquiry.

An inquiry does not put you on a marketing list. [LEGAL REVIEW: confirm that inquiry contacts receive no marketing email without separate permission, including through the CRM.]

[LEGAL REVIEW: confirm the legal basis for each purpose under GDPR, UK GDPR and KVKK.]`,
          tr: `- **Talebinizi yanıtlamak ve teklif hazırlamak.** Sözleşmenin kurulmasıyla doğrudan ilgili olması ve iş iletişimlerine cevap vermekteki meşru menfaatimiz.
- **Müşteri projelerini ve müşteri panelini yürütmek.** Sizinle ya da şirketinizle yaptığımız sözleşmenin ifası ve projede yer alan kişilerle çalışmaktaki meşru menfaatimiz.
- **Fatura düzenlemek ve ticari kayıtları tutmak.** Hukuki yükümlülüklerimiz ve sözleşmenin ifası.
- **Siteyi korumak.** İstek sınırlama, erişim denetimi ve güvenlik kayıtları için hizmeti güvende tutmaktaki meşru menfaatimiz.
- **Çerez tercihinizi hatırlamak.** Bu tercihe uymak ve uyduğumuzu gösterebilmek.
- **Ziyaretleri ve reklamları ölçmek.** Açık rızanız. Rızanızı istediğiniz an geri alabilirsiniz.
- **Hukuki uyuşmazlıklar.** Bir hakkın tesisi, kullanılması veya korunması.

Bize veri vermek zorunda değilsiniz. Ancak ad, e-posta ve açıklama olmadan talebinize cevap veremeyiz.

Form göndermeniz sizi bir pazarlama listesine eklemez. [HUKUKİ İNCELEME: talep gönderen kişilere, CRM üzerinden de dâhil olmak üzere, ayrı izin alınmadan ticari ileti gönderilmediği teyit edilmeli.]

[HUKUKİ İNCELEME: her amaç için GDPR, UK GDPR ve KVKK kapsamındaki hukuki sebepler teyit edilmeli.]`,
        },
      },
      {
        heading: { en: "Brief files and confidential material", tr: "Brief dosyaları ve gizli malzeme" },
        body: {
          en: `Files you upload with an inquiry are stored with that inquiry and can be opened only by authorized members of our team. We use them to understand the project and to answer you.

Please do not send special category data, such as health information, or personal data about other people unless the project requires it and we have agreed how to handle it. If you want an NDA in place first, tell us before you upload anything.

If a project involves processing your material with generative AI tools from other companies, we discuss the tools and their terms with you as part of the project. [LEGAL REVIEW: confirm internal policy on whether inquiry files or client material may be entered into third-party AI tools, and on what terms.]`,
          tr: `Formla birlikte yüklediğiniz dosyalar o taleple birlikte saklanır ve yalnızca ekibimizdeki yetkili kişiler tarafından açılabilir. Bu dosyaları projeyi anlamak ve size cevap vermek için kullanırız.

Proje gerektirmedikçe ve nasıl işleneceğinde anlaşmadıkça, sağlık bilgisi gibi özel nitelikli kişisel verileri veya başka kişilere ait verileri göndermemenizi rica ederiz. Önce gizlilik sözleşmesi imzalamak istiyorsanız dosya yüklemeden bize yazın.

Bir projede malzemenizin başka şirketlere ait üretken yapay zekâ araçlarıyla işlenmesi gerekiyorsa hangi araçların hangi koşullarla kullanılacağını projenin parçası olarak sizinle konuşuruz. [HUKUKİ İNCELEME: talep dosyalarının veya müşteri malzemesinin üçüncü taraf yapay zekâ araçlarına yüklenip yüklenemeyeceğine ve koşullarına dair şirket içi politika teyit edilmeli.]`,
        },
      },
      {
        heading: { en: "Who we share it with", tr: "Verileri kimlerle paylaşıyoruz" },
        body: {
          en: `We do not sell your personal data for money. We use service providers that process data so that we can run the site and our business. Which of them are active depends on how the site is configured at the time, and those we do not use receive nothing.

- **Supabase:** sign-in and database
- **Vercel, or a server we operate ourselves:** hosting
- **Google Drive:** storage of client files shown in the portal
- **Resend:** sending emails such as inquiry confirmations and portal messages
- **HubSpot:** customer relationship management
- **Calendly:** booking meetings
- **Mux or Cloudflare Stream:** video delivery
- **Google Analytics and Google Tag Manager:** visit statistics, only with consent
- **Meta Pixel and LinkedIn Insight Tag:** advertising measurement, only with consent

Some of these companies also act as independent controllers for part of what they do, under their own privacy policies. We may also share data with professional advisers, with authorities where the law requires it, and with a successor if the business is reorganized.

[LEGAL REVIEW: publish the list of providers that are active at launch, with their company names and locations, and confirm that data processing agreements are signed.]`,
          tr: `Kişisel verilerinizi para karşılığında satmayız. Siteyi ve işimizi yürütebilmek için veri işleyen hizmet sağlayıcılarla çalışırız. Hangilerinin etkin olduğu sitenin o günkü yapılandırmasına bağlıdır. Kullanmadığımız hizmete veri gitmez.

- **Supabase:** oturum açma ve veritabanı
- **Vercel ya da kendi işlettiğimiz sunucu:** barındırma
- **Google Drive:** müşteri panelinde görünen dosyaların saklanması
- **Resend:** talep onayı ve panel bildirimi gibi e-postaların gönderilmesi
- **HubSpot:** müşteri ilişkileri yönetimi
- **Calendly:** toplantı planlama
- **Mux veya Cloudflare Stream:** video yayını
- **Google Analytics ve Google Tag Manager:** ziyaret istatistikleri, yalnızca rızanızla
- **Meta Pixel ve LinkedIn Insight Tag:** reklam ölçümü, yalnızca rızanızla

Bu şirketlerin bir kısmı, faaliyetlerinin bazı bölümlerinde kendi gizlilik politikaları uyarınca ayrı veri sorumlusu olarak hareket eder. Ayrıca profesyonel danışmanlarımızla, yasal zorunluluk hâlinde yetkili kurumlarla ve şirketin yeniden yapılanması durumunda devralan tarafla veri paylaşabiliriz.

[HUKUKİ İNCELEME: yayına alınırken etkin olan sağlayıcıların listesi, şirket unvanları ve bulundukları ülkelerle birlikte yayınlanmalı; veri işleyen sözleşmelerinin imzalandığı teyit edilmeli.]`,
        },
      },
      {
        heading: { en: "International transfers", tr: "Yurt dışına aktarım" },
        body: {
          en: `BLINK works from Türkiye with clients in many countries, and several of the providers above process data in the United States, the European Union or elsewhere. Your data may therefore be handled outside the country you live in.

Where the law requires a safeguard for such a transfer, we rely on a recognized mechanism, such as an adequacy decision or standard contractual clauses, together with the equivalent mechanisms under UK and Turkish law.

[LEGAL REVIEW: confirm the transfer mechanism for each active provider, for transfers from the EU and UK to Türkiye, and for transfers abroad under KVKK, including any notification to the Turkish authority.]`,
          tr: `BLINK, Türkiye’den birçok ülkedeki müşteriyle çalışır. Yukarıdaki sağlayıcıların bir kısmı verileri Amerika Birleşik Devletleri’nde, Avrupa Birliği’nde veya başka ülkelerde işler. Bu nedenle verileriniz, yaşadığınız ülkenin dışında işlenebilir.

Mevzuatın güvence aradığı aktarımlarda yeterlilik kararı veya standart sözleşme gibi kabul edilmiş yöntemlere dayanırız.

[HUKUKİ İNCELEME: etkin her sağlayıcı için aktarım yöntemi, AB ve Birleşik Krallık’tan Türkiye’ye yapılan aktarımların dayanağı ve KVKK kapsamında yurt dışına aktarım koşulları, varsa Kurum’a bildirim yükümlülüğüyle birlikte teyit edilmeli.]`,
        },
      },
      {
        heading: { en: "How long we keep it", tr: "Verileri ne kadar saklıyoruz" },
        body: {
          en: `We keep personal data for as long as the purpose requires, then delete or anonymize it. The law may oblige us to keep some records, such as invoices, for longer.

- **Inquiries that do not become projects, including uploaded files:** [LEGAL REVIEW: retention period]
- **Client project records and portal files:** [LEGAL REVIEW: retention period after the project or contract ends]
- **Invoices and accounting records:** [LEGAL REVIEW: statutory period]
- **Portal accounts:** until access is no longer needed, then [LEGAL REVIEW: period]
- **Security logs and hashed IP values:** [LEGAL REVIEW: retention period]
- **Cookie choice:** 6 months`,
          tr: `Kişisel verileri, işleme amacının gerektirdiği süre boyunca saklar, sonra siler veya anonim hâle getiririz. Fatura gibi bazı kayıtları daha uzun süre saklamamız kanunen zorunlu olabilir.

- **Projeye dönüşmeyen talepler ve ekli dosyalar:** [HUKUKİ İNCELEME: saklama süresi]
- **Müşteri proje kayıtları ve panel dosyaları:** [HUKUKİ İNCELEME: proje veya sözleşme bittikten sonraki saklama süresi]
- **Fatura ve muhasebe kayıtları:** [HUKUKİ İNCELEME: yasal süre]
- **Panel hesapları:** erişime ihtiyaç kalmayana kadar, ardından [HUKUKİ İNCELEME: süre]
- **Güvenlik kayıtları ve özetlenmiş IP değerleri:** [HUKUKİ İNCELEME: saklama süresi]
- **Çerez tercihi:** 6 ay`,
        },
      },
      {
        heading: { en: "How we protect it", tr: "Verileri nasıl koruyoruz" },
        body: {
          en: `Access to inquiries and client records is limited by role. Portal users see only the projects and files connected to their company, and financial documents only if they have been given that right. Client files live in Google Drive and reach the portal through access checks rather than public links.

No system is completely secure. If a breach affects your rights, we will inform you and the competent authorities where the law requires it. [LEGAL REVIEW: confirm technical and organizational measures and the breach notification procedure.]`,
          tr: `Taleplere ve müşteri kayıtlarına erişim, role göre sınırlıdır. Müşteri paneli kullanıcıları yalnızca kendi şirketlerine bağlı projeleri ve dosyaları görür. Mali belgeleri ise ancak bu yetki verilmişse görebilirler. Müşteri dosyaları Google Drive’da durur, panelde herkese açık bağlantılarla değil, yetki kontrolünden geçerek açılır.

Hiçbir sistem tamamen güvenli değildir. Haklarınızı etkileyen bir veri ihlali yaşanırsa mevzuatın gerektirdiği hâllerde sizi ve yetkili kurumları bilgilendiririz. [HUKUKİ İNCELEME: teknik ve idari tedbirler ile ihlal bildirim süreci teyit edilmeli.]`,
        },
      },
      {
        heading: { en: "Your rights in the EU and the UK", tr: "AB ve Birleşik Krallık’taki haklarınız" },
        body: {
          en: `If the GDPR or UK GDPR applies to you, you can ask us to:

- confirm whether we process your data and give you a copy
- correct data that is wrong or incomplete
- delete your data
- restrict how we use it
- hand over data you provided in a portable format

You can also object to processing based on legitimate interests, and withdraw consent at any time. Withdrawal does not affect what happened before it. These rights have limits in law, and we will tell you if one applies.

You can complain to the data protection authority where you live or work, or to the UK regulator, the Information Commissioner’s Office [LEGAL REVIEW: confirm the regulator’s current name]. We would be glad to hear from you first.`,
          tr: `GDPR veya UK GDPR sizin için geçerliyse bizden şunları isteyebilirsiniz:

- verilerinizi işleyip işlemediğimizi öğrenmek ve bir kopyasını almak
- yanlış veya eksik verilerin düzeltilmesi
- verilerinizin silinmesi
- kullanımın kısıtlanması
- bize verdiğiniz verilerin taşınabilir bir biçimde teslim edilmesi

Meşru menfaate dayanan işlemeye itiraz edebilir, rızanızı istediğiniz zaman geri alabilirsiniz. Rızanın geri alınması, önceki işlemleri geçersiz kılmaz. Bu hakların yasal sınırları vardır. Talebinizde böyle bir sınır söz konusuysa size bildiririz.

Yaşadığınız veya çalıştığınız yerdeki veri koruma otoritesine, Birleşik Krallık’ta ise Information Commissioner’s Office’e [HUKUKİ İNCELEME: kurumun güncel adı teyit edilmeli] şikâyette bulunabilirsiniz. Önce bize yazarsanız memnun oluruz.`,
        },
      },
      {
        heading: { en: "Your rights in Türkiye", tr: "KVKK kapsamındaki haklarınız" },
        body: {
          en: `Under Law No. 6698 on the Protection of Personal Data (KVKK), you can apply to us to:

- learn whether your data is processed and request information about it
- learn the purpose of processing and whether the data is used for that purpose
- know the third parties in Türkiye or abroad to whom it is transferred
- request correction of incomplete or inaccurate data
- request deletion or destruction under the conditions set by law
- ask that third parties who received the data be told of a correction or deletion
- object to a result against you that arises solely from automated analysis
- claim compensation for damage caused by unlawful processing

If you are not satisfied with our reply, you can complain to the Turkish Personal Data Protection Board.

[LEGAL REVIEW: confirm accepted application methods and response period under KVKK, and whether a separate KVKK information notice must be published next to the forms.]`,
          tr: `6698 sayılı Kişisel Verilerin Korunması Kanunu uyarınca bize başvurarak:

- kişisel verilerinizin işlenip işlenmediğini öğrenebilir, işlenmişse bilgi isteyebilirsiniz
- işlenme amacını ve verilerin amacına uygun kullanılıp kullanılmadığını öğrenebilirsiniz
- verilerin yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri öğrenebilirsiniz
- eksik veya yanlış işlenmiş verilerin düzeltilmesini isteyebilirsiniz
- kanundaki şartlar çerçevesinde verilerin silinmesini veya yok edilmesini isteyebilirsiniz
- düzeltme, silme ve yok etme işlemlerinin, verilerin aktarıldığı üçüncü kişilere bildirilmesini isteyebilirsiniz
- verilerin yalnızca otomatik sistemlerle analiz edilmesi yüzünden aleyhinize çıkan bir sonuca itiraz edebilirsiniz
- kanuna aykırı işleme nedeniyle zarara uğrarsanız zararın giderilmesini talep edebilirsiniz

Cevabımızı yeterli bulmazsanız Kişisel Verileri Koruma Kurulu’na şikâyette bulunabilirsiniz.

[HUKUKİ İNCELEME: KVKK kapsamındaki başvuru yöntemleri ve cevap süresi ile formların yanında ayrı bir aydınlatma metni yayınlanması gerekip gerekmediği teyit edilmeli.]`,
        },
      },
      {
        heading: { en: "Privacy rights in US states", tr: "ABD eyaletlerindeki gizlilik hakları" },
        body: {
          en: `Several US states give residents rights over their personal information. Where such a law applies to us, you may have the right to know what we hold, get a copy, correct it, delete it, and opt out of its sale, of sharing for cross-context advertising and of targeted advertising. We will not treat you differently for using these rights. You may use an authorized agent, and in some states you can appeal our decision.

The categories we may handle are identifiers and contact details, professional information, commercial information about projects, and online activity if you accept analytics or marketing cookies.

We do not sell personal information for money. If marketing tags are active and you accept them, some state laws may treat the data passed to advertising platforms as a sale or as sharing. You can stop this at any time by declining marketing in the cookie settings.

[LEGAL REVIEW: confirm which state laws apply to BLINK, whether a dedicated opt-out link is required, and whether the site honors browser opt-out signals such as Global Privacy Control.]`,
          tr: `ABD’de bazı eyaletler, sakinlerine kişisel bilgileri üzerinde çeşitli haklar tanır. Bu yasalar bizim için geçerli olduğu ölçüde, hangi bilgileri tuttuğumuzu öğrenme, kopyasını alma, düzeltme ve sildirme hakkınız olabilir. Bilgilerinizin satılmasına, siteler arası reklam için paylaşılmasına ve hedefli reklamda kullanılmasına da karşı çıkabilirsiniz. Bu hakları kullandığınız için size farklı davranmayız. Yetkili bir temsilci aracılığıyla başvurabilir, bazı eyaletlerde kararımıza itiraz edebilirsiniz.

İşleyebileceğimiz bilgi kategorileri şunlardır: kimlik ve iletişim bilgileri, mesleki bilgiler, projelere ilişkin ticari bilgiler ve analiz veya pazarlama çerezlerini kabul ederseniz çevrimiçi etkinlik bilgileri.

Kişisel bilgileri para karşılığında satmayız. Pazarlama etiketleri etkinse ve siz kabul ettiyseniz, bazı eyalet yasaları reklam platformlarına aktarılan verileri satış veya paylaşım sayabilir. Çerez ayarlarından pazarlamayı kapatarak bunu istediğiniz an durdurabilirsiniz.

[HUKUKİ İNCELEME: hangi eyalet yasalarının BLINK için geçerli olduğu, ayrı bir “opt-out” bağlantısı gerekip gerekmediği ve sitenin Global Privacy Control gibi tarayıcı sinyallerine uyup uymadığı teyit edilmeli.]`,
        },
      },
      {
        heading: { en: "Automated decisions and children", tr: "Otomatik kararlar ve çocuklar" },
        body: {
          en: `We do not use your data to make decisions about you by automated means alone where those decisions would have legal or similarly significant effects. People read inquiries and people answer them. [LEGAL REVIEW: confirm that no automated lead scoring with such effects is enabled in the CRM.]

This site is meant for businesses and is not directed at children. If you believe a child has sent us personal data, tell us and we will delete it.`,
          tr: `Hakkınızda hukuki sonuç doğuran veya sizi benzer ölçüde etkileyen kararları yalnızca otomatik yollarla vermeyiz. Talepleri insanlar okur, insanlar cevaplar. [HUKUKİ İNCELEME: CRM’de bu tür sonuçlar doğuran otomatik puanlama kullanılmadığı teyit edilmeli.]

Bu site işletmelere yöneliktir, çocuklara hitap etmez. Bir çocuğun bize kişisel veri gönderdiğini düşünüyorsanız haber verin, sileriz.`,
        },
      },
      {
        heading: { en: "How to make a request, and changes to this policy", tr: "Başvuru ve politika değişiklikleri" },
        body: {
          en: `Write to {email}. Tell us what you would like us to do and how we can reach you. We may need to confirm your identity first, and we will ask only for what that requires. We reply within the period set by the law that applies to you.

If this policy changes, we update the date at the top. If a change is significant, we will draw attention to it on the site or, for portal users, by email.`,
          tr: `{email} adresine yazın. Ne yapmamızı istediğinizi ve size nasıl ulaşabileceğimizi belirtin. Önce kimliğinizi doğrulamamız gerekebilir. Bunun için yalnızca gerekli olan bilgiyi isteriz. Size uygulanan mevzuattaki süre içinde cevap veririz.

Bu politika değişirse metnin başındaki tarihi güncelleriz. Önemli değişiklikleri sitede, panel kullanıcılarına ise e-postayla ayrıca duyururuz.`,
        },
      },
    ],
  },

  // ================================================================ COOKIES
  {
    key: "cookies",
    title: { en: "Cookie Policy", tr: "Çerez Politikası" },
    updated: "2026-12-27",
    intro: {
      en: `This is a draft prepared for professional legal review. It lists the cookies this site can set, what each one is for and how to change your mind.

Strictly necessary cookies are always on. Analytics and marketing scripts do not load until you accept them.`,
      tr: `Bu metin, hukuk danışmanı tarafından incelenmek üzere hazırlanmış bir taslaktır. Sitenin hangi çerezleri kullanabileceğini, her birinin ne işe yaradığını ve tercihinizi nasıl değiştireceğinizi anlatır.

Zorunlu çerezler her zaman açıktır. Analiz ve pazarlama kodları, siz kabul edene kadar yüklenmez.`,
    },
    sections: [
      {
        heading: { en: "What cookies are", tr: "Çerez nedir" },
        body: {
          en: `A cookie is a small text file that a website saves in your browser. Some cookies are deleted when you close the browser. Others stay for a set period. Pixels, tags and local storage do similar jobs, and this policy covers them too.`,
          tr: `Çerez, bir web sitesinin tarayıcınıza kaydettiği küçük bir metin dosyasıdır. Bazıları tarayıcıyı kapattığınızda silinir, bazıları belirli bir süre kalır. Piksel, etiket ve yerel depolama gibi teknolojiler de benzer işler görür. Bu politika onları da kapsar.`,
        },
      },
      {
        heading: { en: "Strictly necessary cookies", tr: "Zorunlu çerezler" },
        body: {
          en: `The site needs these to work, so they do not ask for consent.

- **blink_consent:** remembers which cookie categories you accepted or declined. Kept for 6 months.
- **Browser storage on your device, not cookies:** the site keeps your unsent brief, the page where your visit began and whether you have already seen the opening animation until you close the tab. If you pause motion or turn the music off, that choice stays until you change it. Where the music stopped is kept until you close the tab. The visit details are sent to us only together with a form you submit.
- **blink_session**, or cookies whose names begin with **sb-**: keep you signed in to the client portal. Set only when you sign in. [LEGAL REVIEW: confirm lifetime on the live site.]

You can block them in your browser, but the portal will not let you sign in without a session cookie, and the site will keep asking for a cookie choice it cannot remember.`,
          tr: `Sitenin çalışması için gereklidir, bu nedenle rıza istenmez.

- **blink_consent:** Hangi çerez kategorilerini kabul edip hangilerini reddettiğinizi hatırlar. 6 ay saklanır.
- **Tarayıcınızdaki depolama alanı (çerez değildir):** Göndermediğiniz brief, ziyaretinizin başladığı sayfa ve açılış animasyonunu görüp görmediğiniz, sekmeyi kapatana kadar cihazınızda tutulur. Hareketi durdurursanız ya da müziği kapatırsanız bu tercih siz değiştirene kadar kalır. Müziğin kaldığı yer sekmeyi kapatınca silinir. Ziyaret bilgisi bize yalnızca gönderdiğiniz bir formla birlikte ulaşır.
- **blink_session** veya adı **sb-** ile başlayan çerezler: Müşteri panelinde oturumunuzu açık tutar. Yalnızca giriş yaptığınızda oluşur. [HUKUKİ İNCELEME: süresi canlı sitede teyit edilmeli.]

Bunları tarayıcınızdan engelleyebilirsiniz. Ancak oturum çerezi olmadan panele giriş yapamazsınız, site de hatırlayamadığı çerez tercihini tekrar tekrar sorar.`,
        },
      },
      {
        heading: { en: "Analytics cookies", tr: "Analiz çerezleri" },
        body: {
          en: `If you accept analytics, and if the service is active on this site, we use **Google Analytics**, which may be loaded through **Google Tag Manager**. It tells us which pages people visit, how they arrive and where they leave, so we can improve the site. It may set cookies such as **_ga** and others that begin with **_ga_**.

If you decline, these scripts do not load.

[LEGAL REVIEW: confirm which analytics services are active, their settings and the lifetime of each cookie, using a scan of the live site.]`,
          tr: `Analiz çerezlerini kabul ederseniz ve hizmet bu sitede etkinse **Google Analytics** kullanırız. Google Analytics, **Google Tag Manager** üzerinden yüklenebilir. Hangi sayfaların ziyaret edildiğini, ziyaretçilerin nereden gelip nerede ayrıldığını görür, siteyi buna göre iyileştiririz. **_ga** ve adı **_ga_** ile başlayan çerezler oluşabilir.

Reddederseniz bu kodlar yüklenmez.

[HUKUKİ İNCELEME: etkin analiz hizmetleri, ayarları ve her çerezin süresi canlı site taranarak teyit edilmeli.]`,
        },
      },
      {
        heading: { en: "Marketing cookies", tr: "Pazarlama çerezleri" },
        body: {
          en: `If you accept marketing, and if the service is active on this site, we may use:

- **Meta Pixel:** measures the results of ads on Facebook and Instagram and helps show ads to people who visited the site. It may set cookies such as **_fbp**.
- **LinkedIn Insight Tag:** does the same for ads on LinkedIn, and may set several LinkedIn cookies.

These companies may combine the data with information they already hold about you, under their own policies. If you decline, the tags do not load.

[LEGAL REVIEW: confirm which marketing tags are active, list their cookies and lifetimes, and check the roles of BLINK and each platform.]`,
          tr: `Pazarlama çerezlerini kabul ederseniz ve hizmet bu sitede etkinse şunları kullanabiliriz:

- **Meta Pixel:** Facebook ve Instagram reklamlarının sonuçlarını ölçer, siteyi ziyaret edenlere reklam gösterilmesine yardımcı olur. **_fbp** gibi çerezler oluşturabilir.
- **LinkedIn Insight Tag:** LinkedIn reklamları için aynı işi görür ve LinkedIn’e ait birkaç çerez oluşturabilir.

Bu şirketler, topladıkları verileri kendi politikaları kapsamında sizinle ilgili ellerindeki diğer bilgilerle birleştirebilir. Reddederseniz etiketler yüklenmez.

[HUKUKİ İNCELEME: etkin pazarlama etiketleri, çerezleri ve süreleri listelenmeli, BLINK ile platformların veri koruma açısından rolleri değerlendirilmeli.]`,
        },
      },
      {
        heading: { en: "Services you choose to use", tr: "Sizin başlattığınız hizmetler" },
        body: {
          en: `Two features may involve another company’s technology if they are active on this site:

- **Meeting booking with Calendly.** When you open the booking tool, Calendly may set its own cookies and will receive the details you enter.
- **Video through Mux or Cloudflare Stream.** When you play a video, the provider receives the technical data needed to deliver it, including your IP address.

[LEGAL REVIEW: confirm whether these services set cookies on the live site, and whether they should also wait for consent.]`,
          tr: `Bu sitede etkinse iki özellikte başka şirketlerin teknolojisi devreye girebilir:

- **Calendly ile toplantı planlama.** Planlama aracını açtığınızda Calendly kendi çerezlerini oluşturabilir ve girdiğiniz bilgileri alır.
- **Mux veya Cloudflare Stream ile video.** Bir videoyu oynattığınızda sağlayıcı, videoyu iletmek için gereken teknik verileri, bu arada IP adresinizi de alır.

[HUKUKİ İNCELEME: bu hizmetlerin canlı sitede çerez oluşturup oluşturmadığı ve rıza verilene kadar bekletilmelerinin gerekip gerekmediği teyit edilmeli.]`,
        },
      },
      {
        heading: { en: "Changing your mind", tr: "Tercihinizi değiştirmek" },
        body: {
          en: `You can open the cookie settings on this site at any time and accept or decline each optional category. Declining is as easy as accepting, and the site works either way. After 6 months we ask again.

When you withdraw consent, the scripts stop loading. Cookies already saved by another company may stay in your browser until they expire or you delete them.

You can also delete or block cookies in your browser settings. If you use more than one browser or device, set your choice on each.`,
          tr: `Sitedeki çerez ayarlarını istediğiniz zaman açıp isteğe bağlı kategorileri tek tek kabul edebilir veya reddedebilirsiniz. Reddetmek de kabul etmek kadar kolaydır, site iki durumda da çalışır. Tercihinizi 6 ay sonra yeniden sorarız.

Rızanızı geri aldığınızda kodlar artık yüklenmez. Başka şirketlerin daha önce kaydettiği çerezler, süreleri dolana veya siz silene kadar tarayıcınızda kalabilir.

Çerezleri tarayıcı ayarlarından da silebilir veya engelleyebilirsiniz. Birden fazla tarayıcı ya da cihaz kullanıyorsanız her birinde ayrıca tercih yapmanız gerekir.`,
        },
      },
      {
        heading: { en: "Questions and updates", tr: "Sorular ve güncellemeler" },
        body: {
          en: `The Privacy Policy explains how we handle personal data and what rights you have. For anything about cookies, write to {email}.

When the cookies on this site change, we update this page and its date. If we add a new optional purpose, we ask for your choice again.`,
          tr: `Kişisel verileri nasıl işlediğimizi ve haklarınızı Gizlilik Politikası’nda bulabilirsiniz. Çerezlerle ilgili sorularınız için {email} adresine yazın.

Sitedeki çerezler değiştiğinde bu sayfayı ve tarihini güncelleriz. İsteğe bağlı yeni bir amaç eklersek tercihinizi yeniden sorarız.`,
        },
      },
    ],
  },

  // ================================================================ TERMS
  {
    key: "terms",
    title: { en: "Terms of Use", tr: "Kullanım Koşulları" },
    updated: "2026-12-27",
    intro: {
      en: `This is a draft prepared for professional legal review. These terms cover the use of this website and the client portal. Production work is covered by separate agreements. Passages marked [LEGAL REVIEW] must be completed by BLINK and its counsel.`,
      tr: `Bu metin, hukuk danışmanı tarafından incelenmek üzere hazırlanmış bir taslaktır. Koşullar bu web sitesinin ve müşteri panelinin kullanımını kapsar. Prodüksiyon işleri ayrı sözleşmelere tabidir. [HUKUKİ İNCELEME] ile işaretlenen yerler BLINK ve hukuk danışmanı tarafından tamamlanmalıdır.`,
    },
    sections: [
      {
        heading: { en: "Who we are and what these terms cover", tr: "Biz kimiz, bu koşullar neyi kapsıyor" },
        body: {
          en: `This site is operated by BLINK, an independent creative agency and AI production studio in Istanbul, Türkiye. You can reach us at {email} or by post at {address}. [LEGAL REVIEW: registered company title, registered address, tax and MERSİS numbers.]

By using the site you accept these terms. If you use it on behalf of a company, you confirm that you are allowed to do so. If you do not agree with the terms, please do not use the site.`,
          tr: `Bu siteyi, İstanbul’da faaliyet gösteren bağımsız kreatif ajans ve yapay zekâ prodüksiyon stüdyosu BLINK işletir. Bize {email} adresinden ulaşabilirsiniz. Posta adresimiz: {address}. [HUKUKİ İNCELEME: ticaret unvanı, kayıtlı adres, vergi ve MERSİS numaraları.]

Siteyi kullanarak bu koşulları kabul etmiş olursunuz. Siteyi bir şirket adına kullanıyorsanız buna yetkili olduğunuzu beyan edersiniz. Koşulları kabul etmiyorsanız lütfen siteyi kullanmayın.`,
        },
      },
      {
        heading: { en: "Inquiries are not contracts", tr: "Talep göndermek sözleşme kurmaz" },
        body: {
          en: `Sending a form, choosing a budget band or booking a meeting does not create a contract or oblige either of us to work together. Descriptions of services, deliverables and budget bands on this site are general information and do not constitute an offer.

A project begins when both sides have accepted a written proposal or agreement. If that document and these terms say different things, that document applies to the project.`,
          tr: `Form göndermek, bütçe aralığı seçmek veya toplantı planlamak sözleşme kurmaz ve taraflara birlikte çalışma yükümlülüğü getirmez. Sitedeki hizmet, teslimat ve bütçe aralığı açıklamaları genel bilgi niteliğindedir, teklif sayılmaz.

Proje, yazılı bir teklif veya sözleşme iki tarafça kabul edildiğinde başlar. O belge ile bu koşullar arasında fark varsa projede o belge esas alınır.`,
        },
      },
      {
        heading: { en: "Material you send us", tr: "Bize gönderdiğiniz malzeme" },
        body: {
          en: `You keep your rights in the briefs, files and links you send. You allow us to store, copy and review them in order to assess and answer your inquiry.

Please send only material you are entitled to share, and nothing unlawful or harmful, including files that contain malicious code.

We treat inquiry material with care and limit access to the people who need it. If your material requires formal confidentiality, ask us for an NDA before you send it. [LEGAL REVIEW: decide whether to include a baseline confidentiality commitment for inquiries, and how to handle similar ideas developed independently.]`,
          tr: `Gönderdiğiniz brief’ler, dosyalar ve bağlantılar üzerindeki haklarınız sizde kalır. Talebinizi değerlendirmek ve yanıtlamak için bunları saklamamıza, çoğaltmamıza ve incelememize izin vermiş olursunuz.

Lütfen yalnızca paylaşma hakkınız olan malzemeyi gönderin. Hukuka aykırı, zararlı veya kötü amaçlı kod içeren dosyalar göndermeyin.

Taleplerle gelen malzemeye özen gösterir, erişimi işi gereği görmesi gereken kişilerle sınırlarız. Malzemeniz resmî bir gizlilik taahhüdü gerektiriyorsa göndermeden önce bizden gizlilik sözleşmesi isteyin. [HUKUKİ İNCELEME: talepler için asgari bir gizlilik taahhüdü eklenip eklenmeyeceğine ve bağımsız olarak geliştirilmiş benzer fikirlerin nasıl ele alınacağına karar verilmeli.]`,
        },
      },
      {
        heading: { en: "Content on this site", tr: "Sitedeki içerik" },
        body: {
          en: `The films, images, texts, design, code and BLINK brand on this site belong to BLINK or are used with permission. You may view the site, share links to it and quote short passages with credit. Any other use, including copying work, reusing it commercially or using it to train AI models, needs our written permission.

Some projects on this site are independent concepts that we started ourselves. They are identified as such and do not mean that a company commissioned or endorsed them. Third-party names and trademarks belong to their owners. [LEGAL REVIEW: confirm that every concept project is clearly labeled, that rights are cleared for all published media, and the wording on AI training.]

Parts of the work shown here were made with generative AI tools. How far such material is protected can depend on the country and on how it was made.`,
          tr: `Sitedeki filmler, görseller, metinler, tasarım, kod ve BLINK markası BLINK’e aittir veya izinle kullanılmaktadır. Siteyi gezebilir, bağlantılarını paylaşabilir, kaynak göstererek kısa alıntılar yapabilirsiniz. Bunun dışındaki kullanımlar için yazılı iznimiz gerekir. İşleri kopyalamak, ticari olarak yeniden kullanmak ve yapay zekâ modellerinin eğitiminde kullanmak da buna dâhildir.

Sitedeki bazı projeler, kendi inisiyatifimizle ürettiğimiz bağımsız konseptlerdir. Bu projeler ayrıca belirtilir ve herhangi bir şirketin siparişi veya onayı olduğu anlamına gelmez. Üçüncü taraflara ait adlar ve markalar sahiplerinindir. [HUKUKİ İNCELEME: her konsept projenin açıkça etiketlendiği, yayınlanan tüm medyanın haklarının alındığı ve yapay zekâ eğitimiyle ilgili ifade teyit edilmeli.]

Burada gösterilen işlerin bir kısmında üretken yapay zekâ araçları kullanılmıştır. Bu tür malzemenin ne ölçüde korunduğu ülkeye ve üretim biçimine göre değişebilir.`,
        },
      },
      {
        heading: { en: "Client portal", tr: "Müşteri paneli" },
        body: {
          en: `The portal is private. Accounts are for people named by a client and approved by us. If you have one:

- keep your sign-in details to yourself and tell us quickly if you suspect misuse
- open only the projects and files you have been given access to
- do not pass files on beyond what your project agreement allows
- tell us when a colleague no longer needs access

Portal files are stored in Google Drive and shown through the portal. The portal is a convenience for sharing work, so please keep your own copies of final deliverables. We may suspend an account to protect the service or another client, or close it when the working relationship ends. [LEGAL REVIEW: confirm notice periods and how long files remain available after a project ends.]`,
          tr: `Panel herkese açık değildir. Hesaplar, müşterinin bildirdiği ve bizim onayladığımız kişiler içindir. Hesabınız varsa:

- giriş bilgilerinizi kimseyle paylaşmayın, kötüye kullanımdan şüphelenirseniz bize hemen haber verin
- yalnızca size erişim verilen projeleri ve dosyaları açın
- dosyaları, proje sözleşmenizin izin verdiği sınırların dışında paylaşmayın
- artık erişmesi gerekmeyen çalışma arkadaşlarınızı bize bildirin

Paneldeki dosyalar Google Drive’da saklanır ve panel üzerinden gösterilir. Panel, işleri paylaşmayı kolaylaştırmak içindir. Nihai teslimatların bir kopyasını kendiniz de saklayın. Hizmeti veya başka bir müşteriyi korumak için hesabı askıya alabilir, iş ilişkisi sona erdiğinde kapatabiliriz. [HUKUKİ İNCELEME: bildirim süreleri ve proje bittikten sonra dosyaların ne kadar erişilebilir kalacağı teyit edilmeli.]`,
        },
      },
      {
        heading: { en: "Rules for using the site", tr: "Site kullanım kuralları" },
        body: {
          en: `Please do not:

- try to reach accounts, files or systems you have no right to access
- disrupt the site, overload it or work around its limits
- send spam or false inquiries, or pretend to be someone else
- collect other people’s data or copy the site in bulk by automated means
- use the site in a way that breaks the law

Ordinary search engine indexing is welcome. If you find a security problem, tell us privately at {email} and give us a reasonable chance to fix it.`,
          tr: `Lütfen:

- erişim hakkınız olmayan hesaplara, dosyalara veya sistemlere girmeye çalışmayın
- sitenin çalışmasını bozmayın, siteyi aşırı yüklemeyin, sınırlamalarını aşmaya çalışmayın
- spam veya sahte talep göndermeyin, kendinizi başkası gibi tanıtmayın
- otomatik yöntemlerle başkalarının verilerini toplamayın, siteyi topluca kopyalamayın
- siteyi hukuka aykırı biçimde kullanmayın

Arama motorlarının olağan dizinleme işlemleri serbesttir. Bir güvenlik açığı bulursanız {email} adresine özel olarak yazın ve gidermemiz için bize makul bir süre tanıyın.`,
        },
      },
      {
        heading: { en: "Articles and general information", tr: "Yazılar ve genel bilgiler" },
        body: {
          en: `Our articles share opinions and working experience. They are not legal, financial or other professional advice. Rules on advertising, disclosure, likeness and copyright differ by country and platform, and they change. Speak to your own adviser before you rely on them.`,
          tr: `Yazılarımız görüşlerimizi ve çalışma deneyimimizi aktarır. Hukuki, mali veya başka bir alanda profesyonel danışmanlık yerine geçmez. Reklam, bildirim, kişilik hakları ve telif kuralları ülkeye ve platforma göre farklıdır, zamanla da değişir. Bunlara dayanarak hareket etmeden önce kendi danışmanınıza başvurun.`,
        },
      },
      {
        heading: { en: "Links and other services", tr: "Bağlantılar ve diğer hizmetler" },
        body: {
          en: `The site may link to other websites or include services run by other companies, such as meeting booking or video. They have their own terms and privacy policies. We do not control them and are not responsible for their content.`,
          tr: `Site, başka web sitelerine bağlantı verebilir veya toplantı planlama, video gibi başka şirketlerin işlettiği hizmetleri içerebilir. Bunların kendi koşulları ve gizlilik politikaları vardır. Bu hizmetler bizim denetimimizde değildir, içeriklerinden sorumlu değiliz.`,
        },
      },
      {
        heading: { en: "Availability and liability", tr: "Erişilebilirlik ve sorumluluk" },
        body: {
          en: `We work to keep the site accurate and available, but we provide it as it is. It may contain mistakes, change without notice or be unavailable at times.

To the extent the law allows, we are not liable for indirect loss, or for loss that comes from relying on general information on this site. Nothing in these terms limits liability that cannot be limited by law, such as liability for intent or gross negligence.

[LEGAL REVIEW: confirm the disclaimer and limitation of liability under the governing law, and for users in the EU, the UK and the US.]`,
          tr: `Siteyi doğru ve erişilebilir tutmak için çalışırız, ancak site olduğu gibi sunulur. Hata içerebilir, haber verilmeden değişebilir veya zaman zaman erişilemeyebilir.

Mevzuatın izin verdiği ölçüde, dolaylı zararlardan ve sitedeki genel bilgilere güvenilmesinden doğan zararlardan sorumlu değiliz. Bu koşullar, kast veya ağır kusur gibi hukuken sınırlandırılamayan hâllerdeki sorumluluğu sınırlamaz.

[HUKUKİ İNCELEME: sorumluluk reddi ve sınırlaması; uygulanacak hukuk ile AB, Birleşik Krallık ve ABD’deki kullanıcılar açısından teyit edilmeli.]`,
        },
      },
      {
        heading: { en: "Governing law, language and changes", tr: "Uygulanacak hukuk, dil ve değişiklikler" },
        body: {
          en: `These terms are governed by [LEGAL REVIEW: governing law], and disputes are handled by [LEGAL REVIEW: competent courts or dispute resolution method]. Mandatory rights you have under the law of your own country are not affected.

The terms are published in English and Turkish. If the two versions differ, [LEGAL REVIEW: choose which language prevails] applies.

If part of these terms turns out to be invalid, the rest stays in force. We may update the terms, and the date at the top shows the current version. If a change matters to portal users, we will tell them.

Questions: {email}.`,
          tr: `Bu koşullara [HUKUKİ İNCELEME: uygulanacak hukuk] uygulanır. Uyuşmazlıklarda [HUKUKİ İNCELEME: yetkili mahkeme veya çözüm yöntemi] yetkilidir. Kendi ülkenizin hukukundan doğan emredici haklarınız saklıdır.

Koşullar Türkçe ve İngilizce yayınlanır. İki metin arasında fark olursa [HUKUKİ İNCELEME: esas alınacak dil] esas alınır.

Koşulların bir bölümü geçersiz sayılırsa geri kalanı yürürlükte kalır. Koşulları güncelleyebiliriz. Metnin başındaki tarih geçerli sürümü gösterir. Panel kullanıcılarını ilgilendiren önemli değişiklikleri kendilerine bildiririz.

Sorularınız için: {email}.`,
        },
      },
    ],
  },
];
