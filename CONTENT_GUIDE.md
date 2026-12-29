# İçerik ve panel rehberi

Panel adresi `/admin`. Dili hesabınızın diline göre gelir. Metinler, projeler, görseller ve ayarlar buradan değişir, kod bilgisi gerekmez.

## Kim neyi görür

| Rol | Görebildikleri |
| --- | --- |
| Süper Yönetici | Her şey, ekip rolleri dahil |
| Yönetici | Ekip rolleri dışında her şey |
| Editör | İçerik ve medya |
| Satış Yöneticisi | Talepler, müşteriler, projeler, teklifler |
| Müşteri | Yalnızca `/client` ve yalnızca kendi şirketi |

## Nasıl çalışır

- **Taslağı kaydet:** Sitede hiçbir şey değişmez.
- **Önizle:** Taslağı sitede olduğu gibi yalnızca siz görürsünüz.
- **Yayınla:** İki dilde birden yayına girer. Bir alan eksikse panel hangisi olduğunu söyler.
- **Yayından kaldır:** Kayıt silinmez, taslağa döner.

İngilizce ve Türkçe alanlar yan yanadır. Biri boşken yayınlanmaz.

## Sayfa metinlerini değiştirmek

İçerik → **Sayfa metinleri** → sayfayı seçin. Her sayfanın arama sonucunda görünen başlığı ve açıklaması aynı formun sonunda, *Arama motorları* bölümündedir. Ana sayfanınki Ayarlar → *Arama motorları* altında. İletişim sayfasının açıklamasına adres ve telefon kendiliğinden eklenir.

Menü, düğme ve form gibi arayüz sözcükleri panelde değil, `src/messages/en.json` ve `src/messages/tr.json` içindedir. İki dosyada aynı anahtarlar bulunmalı, bunu `npm test` denetler.

## Adres, telefon ve e-postayı değiştirmek

Ayarlar → **İletişim**. Tek yerden değişir ve şuralara yansır: bütün sayfaların alt bilgisi, iletişim ve stüdyo sayfaları, yasal metinler, sitenin gönderdiği e-postalar ve arama motoru verisi. Üst menüdeki ve telefon menüsündeki **Tanışalım** bağlantısı da ziyaretçinin e-posta uygulamasını buradaki adrese yazmak üzere açar; konu satırı hazır gelir: “İşin tuhafı, hâlâ tanışmıyoruz”, İngilizce sitede “Strangely, we’ve never met”. Ziyaretçi konuyu isterse değiştirir. Konunun metni panelde değil, `src/messages/tr.json` ve `en.json` içinde (`nav.talkSubject`), değişince site yeniden derlenir. Böyle gelen iletiler yalnızca o posta kutusuna düşer, paneldeki talep listesine girmez. Konu herkeste aynı olduğu için Outlook’un konuşma görünümü farklı kişilerin iletilerini tek başlıkta toplayabilir; öyle olursa o görünümü kapatın. Boş bırakılan bilgi sitede gizlenir, sosyal hesaplar da öyle. Yasal metinlerin içindeki `{email}` ve `{address}` sözcüklerini silmeyin, yerlerine buradaki bilgiler gelir.

Posta kodu, hafta içi saatler, Google Haritalar bağlantısı ve konum, Google İşletme Profili’nizdekiyle aynı olmalı. Nereden alınacakları [GOOGLE_SETUP.md](GOOGLE_SETUP.md#3-aynı-bilgiler-siteye) içinde.

## Yeni proje ve vaka çalışması eklemek

1. **Medya → Yeni dosya:** Kapak, açılış görseli ve varsa filmi yükleyin. Kısa ve anlamlı bir kimlik verin (`marka-kapak` gibi).
2. **İçerik → Portfolyo → Yeni kayıt.**
3. *Başlık, Adres, İşin türü, Müşteri, Yıl, Kategoriler, Tek cümle, Özet* alanlarını doldurun.
4. *Kapak* ve *açılış* görselini kütüphaneden seçin.
5. **Vaka anlatımı** alanına bölümler ekleyin: metin, tam ekran görsel, ikili görsel, storyboard, film gibi. Yukarı/Aşağı düğmeleriyle sıralayın.
6. *Ana sayfadaki sırası*: Sayı verirseniz ana sayfada çıkar, boşsa çıkmaz. Şu an 1–4 Deichmann, Folkart, Tat ve Netflix; 5–11 yapay zekâ filmleri.
7. Önizleyin, sonra yayınlayın.

**Müşteri alanı önemli.** İçinde “Concept” geçerse proje “Bağımsız konsept” olarak işaretlenir. Gerçek müşteri işini, yazılı onay almadan yayınlamayın.

Siteyle birlikte gelen 12 konsept proje ve 9 deneyi tek hamlede gizlemek için: Ayarlar → *Açılış içeriğini sitede göster*. Marka işleri ve sizin eklediğiniz işler etkilenmez.

### Marka işleri

12 markanın sayfası hazır. Bir iş için izin çıkmazsa: İçerik → Portfolyo → kayıt → *Yayından kaldır*. Ana sayfadan, İşler sayfasından, oradaki marka listesinden ve site haritasından kendiliğinden düşer. **Açılış filmi ve showreel kendiliğinden değişmez:** ikisi de Deichmann, Folkart, Tat ve Netflix filmlerinden kesildi. Bu dördünden birine izin çıkmazsa o filmin satırını `tools/media/reel.mjs` içinden silip yeniden kestirin. İzin gelince Medya bölümünde o markanın dosyalarını “Onaylı” yapın; yayın listesindeki uyarı böyle kapanır.

BLINK’in ne yaptığını *Künye* alanına yazın. Bilinmediği için boş bırakıldı.

**Yeni bir film eklemek:** Medya → Yeni dosya ile filmi ve bir durağan karesini yükleyin, sonra vaka anlatımına *Sesli film ve oynatıcı* bölümünü ekleyin. Sayfanın açılışındaki “Filmi izleyin” düğmesi ilk film bölümünü açar. Toplu iş için `tools/media/client-films.mjs` ham filmlerden döngü, kare ve web sürümlerini birlikte çıkarır.

## AI Lab deneyi eklemek

1. **Medya → Yeni dosya:** Açılış görselini, varsa filmi ve eskizleri yükleyin.
2. **İçerik → AI Lab → Yeni kayıt.** *Soru* alanına “Ya” sözcüğünden sonrasını yazın.
3. **“Nasıl hazırladık” bölümü** yalnızca deneyin kendi sayfasında görünür. Şu alanlardan kurulur:
   - *Brief:* Kendinize sorduğunuz şey, bir iki cümle
   - *Senaryo:* Saniye ve sahne, film varsa
   - *Eskizler:* Çizim ve kısa not, filmdeki sırayla
   - *Kostüm ve ışık:* Filmden önceki denemeler
4. Sona final kare ya da film kendiliğinden gelir. *Sesli filmin tamamı* doluysa oynat düğmesi de çıkar.

Brief ya da eskiz boşsa bölümün tamamı gizlenir. Müşteri filmlerinde özgün storyboard yoksa boş bırakın, sonradan çizilmiş eskizi hazırlık çizimi gibi göstermeyin.

## Showreel’i değiştirmek

En kolay yol, aynı kimlikle dosyayı değiştirmek:

1. **Medya →** `showreel` **→ Dosyayı değiştir:** tam film ve bir durağan kare. Film sessiz olsun: showreel açılınca sitenin müziği de susar. Sesli bir film yüklerseniz oynatıcıda ses düğmesi kendiliğinden çıkar.
2. **Medya →** `showreel-loop`: Açılışta sessiz oynayan 15–20 saniyelik döngü. Yalnızca gerçek çekimlerden kesildi, içine yapay zekâ görüntüsü koymayın.

Başka kimlikle yüklediyseniz Ayarlar → *Tam film* ve *Sessiz döngü* alanlarına o kimlikleri yazın. Uzun ya da büyük filmler için Mux/Cloudflare kullanın (INTEGRATIONS.md).

Döngüde yanıp sönen kesmeler olmasın: saniyede üçten fazla parlama hem marka kuralına hem erişilebilirlik kuralına aykırı.

## Müziği değiştirmek

Sitenin müziği panelden değil dosyadan değişir:

- **Aynı müziği ayarlamak:** `tools/media/music.mjs` içindeki akorları, hızı ya da seviyeyi (`LUFS`) değiştirip `node tools/media/music.mjs` çalıştırın.
- **Başka bir müzik koymak:** Başı sonuna bağlanan bir döngü hazırlayın, iki ucuna döngünün devamından en az çeyrek saniye pay bırakın ve `public/audio/blink-loop.mp3` üzerine yazın. `src/lib/music.ts` içindeki `LOOP` döngünün saniyesi, `EDGE` uçtaki paydır. Ticari kullanım hakkını yazılı alın.
- **Sitedeki ses düzeyi:** `src/lib/music.ts` içindeki `LEVEL` (0 ile 1 arası).

Dosya değişince `src/lib/music.ts` içindeki `?v=1` sayısını bir artırıp siteyi yeniden derleyin. Yoksa eski ziyaretçiler 30 gün boyunca eski müziği duyar.

## Görsel değiştirmek

Medya → dosya → *Dosyayı değiştir*. Kimlik aynı kalır, geçtiği bütün sayfalar güncellenir. Yeni görselin **açıklamasını** iki dilde yazın: görme engelli ziyaretçiler ve Google bunu okur. Değiştirilen dosya “Onay bekliyor” olur, kontrol edince “Onaylı” yapın.

Tüm geçici görsellerin listesi ve hazır promptlar: [ASSET_MANIFEST.md](ASSET_MANIFEST.md).

## Yazılar

Her yazıda bir *doğrulanacak bilgiler* listesi var. Liste boşalana kadar yazı sitede okunur ama arama motorlarına kapalıdır. Bir bilgiyi kontrol edince listeden silin. Doğrulayamadığınız cümleyi yazıdan çıkarın.

## Müşteri logoları ve ekip

İkisi de boş geldi ve boşken bölüm sitede görünmez. Logo eklerken onay kutusunu yalnızca yazılı izin varsa işaretleyin. Ekipte yalnızca gerçek kişiler olsun.

## Talepler

Formlardan gelen her şey **Talepler** altında toplanır. Aşama, sorumlu, takip tarihi ve not ekleyebilir, CSV indirebilirsiniz. Ziyaretçilerin eklediği dosyaları açarken dikkatli olun: türleri denetlenir ama virüs taraması yapılmaz.

Bir kişi verisinin silinmesini isterse: talep → *Bu kişinin verilerini sil*. Talep, notlar ve dosyalar geri dönüşsüz silinir. HubSpot’a ya da e-posta kutunuza düşen kopyaları ayrıca silmeniz gerekir.

## Müşteri paneli

Müşteriler sitenin sağ üstündeki **Müşteri Paneli** düğmesinden girer: düğmeye basınca ekrana kullanıcı adı ve şifre paneli gelir. Telefonda düğme bir kişi simgesidir; aynı bağlantı menüde ve sayfanın en altında da var.

- Hesapta e-posta yazılıysa kullanıcı adı yerine o da yazılabilir. Kullanıcı adında büyük harf, boşluk ve Türkçe harf fark etmez.
- Girişi açık olan müşteri düğmeye basınca doğrudan paneline geçer, yeniden şifre sorulmaz.
- Türkçe sayfadan girenin paneli Türkçe açılır.
- Ekip de aynı düğmeyi kullanabilir, onlara yönetim paneli açılır.
- **Yönetim paneli ile müşteri paneli aynı tarayıcıda yan yana açık kalabilir.** Girişleri ayrıdır: birine girmek ya da birinden çıkmak ötekini etkilemez. Müşterinin ne gördüğüne bakmak için yönetim panelinden çıkmanız gerekmez.
- Yönetim girişinde (`/admin`) yalnızca BLINK ekibinin hesapları geçer. Oraya müşteri hesabı yazılırsa sayfa bunu söyler.
- Hesabı olmayan kişi kendisi kayıt olamaz. Panelde size yazması için e-posta bağlantısı var.

### Müşteri ne görür

**Sol üst köşede her zaman müşterinin kendi logosu durur**, hangi sekmede olursa olsun ve sayfa kaydırılınca da. Logo yüklenene kadar yerinde şirketin adı yazar.

Panel baştan sona koyudur ve dört sekmesi var. Sekmeler bilgisayarda solda, telefonda ekranın altında durur:

| Sekme | İçinde |
| --- | --- |
| **Genel Bakış** | BLINK logosu ve altında devam eden projeler: aşaması, yüzdesi, sıradaki ya da müşteriyi bekleyen işi ve teslim günü. Birine tıklayınca proje, Projeler sekmesinde açık olarak gelir. Başka bir şey yok |
| **Projeler** | Bütün projeler bir iş takip programındaki gibi, üç biçimde: *Liste*, *Pano* ve *Zaman çizelgesi*. Listede her satırda projenin adı, aşaması, durumu, teslim günü ve yüzdesi yazar; okla açılınca işleri ve ayrıntıları altına dizilir. Müşteri okur, değiştiremez |
| **Arşiv** | Filmler, fotoğraflar ve teslim edilen diğer dosyalar, klasörler hâlinde. Klasörler Mac’teki gibi aşağı açılır, içlerindeki klasörler de öyle. Her klasörün yanında indirme işareti, her dosyada iki seçenek var: *Önizle* ve *İndir* |
| **Belgeler** | Sözleşmeler ve proje belgeleri, aynı iki seçenekle. Sözleşmeleri yalnızca bu yetkiyi verdiğiniz kişiler görür |

Teklif ve faturalar müşteri panelinde hiç görünmez.

### Yeni müşteri paneli açmak

**Müşteriler → Yeni müşteri paneli.** Aynı düğme Genel bakış sayfasında da var. Her şey tek sayfada:

1. **Şirket adı.**
2. **Logo dosyası**, isteğe bağlı. Seçince panelin koyu zemininde nasıl duracağını hemen görürsünüz (aşağıda).
3. **Kullanıcı adı ve şifre.** Kullanıcı adını şirket adından site önerir, değiştirebilirsiniz. Şifre için *Başka öner* deyin ya da kendiniz yazın: en az 12 karakter, içinde kullanıcı adı geçmesin, kolay tahmin edilmesin.
4. **Panelin dili** ve isteğe bağlı bir **e-posta**. E-posta yalnızca “Şifremi unuttum” için gerekir, boş bırakabilirsiniz.
5. **Arşiv:** müşterinin Google Drive klasörünün bağlantısı, isteğe bağlı. Önce klasörü siteyle paylaşın (bir sonraki bölüm). Sonradan da bağlayabilirsiniz.
6. *Paneli oluştur.*

Bir şey eksik ya da yanlışsa site bunu söyler ve hiçbir şey açmaz; yarım kalmış müşteri olmaz.

Sonra **Giriş hazır** kartı çıkar: adres, kullanıcı adı ve şifre. *Bilgileri kopyala* üçünü birden kopyalar, müşteriye siz iletirsiniz. **Site kimseye bir şey göndermez.** Şifre sonradan görüntülenemez, yalnızca yenilenir. Site yayında değilken adres yalnızca bu bilgisayarda açılır.

### Müşterinin logosu

PNG, SVG, JPG ya da WebP, en fazla 4 MB. En iyisi zemini saydam bir PNG ya da SVG. Logonun çevresindeki düz beyaz ya da siyah zemini ve boşluğu site kendisi siler. Beyaz zeminli bir JPG’de renkli bir karenin içindeki beyaz harf de silinip koyu görünebilir; önizlemede böyle çıkarsa saydam dosyayı kullanın.

Panel siyah olduğu için üç görünüş var. Site uygun olanı seçer, siz önizlemeye bakıp değiştirebilirsiniz:

- **Kendi renkleri:** logo koyu zeminde olduğu gibi okunuyorsa.
- **Tek açık renk:** siyah ya da koyu logolar için. Bütün logo açık renge döner.
- **Açık zeminde:** logo küçük bir açık levhanın üstünde, kendi renkleriyle durur. Rengi değişmemesi gereken koyu logolar için.

Sonradan değiştirmek: müşterinin sayfası → **Logo** → yeni dosya ya da başka görünüş → *Logoyu kaydet*. *Kaldır* derseniz köşede yeniden ad yazar.

### Giriş bilgilerini değiştirmek

Hepsi müşterinin sayfasında, **Giriş bilgileri** bölümünde:

- **Yeni şifre:** *Yeni şifre* → öneriyi kullanın ya da yazın → *Kaydet*. Eski şifre ve açık oturumlar o anda geçersiz olur. Yeni bilgiler yine kopyalanacak kartla gelir.
- **Kullanıcı adı:** yeni adı yazıp *Kaydet* deyin. Eski ad o anda geçersiz olur, müşteriye haber gitmez; siz söyleyin.
- **Kişi ekle:** aynı şirketten ikinci bir kişiye kendi girişini verir. Şifreyi boş bırakıp e-posta yazarsanız kişi, davetteki bağlantıdan şifresini kendisi belirler.
- **Sözleşmeleri görebilir:** yalnızca gereken kişiler için açın. Aynı yerden kapatılır.
- **Bu müşteriden kaldır:** o kişi bu panele artık giremez.

**Şifresini unutan** kişi giriş panelindeki *Şifremi unuttum* bağlantısından yenisini kendisi belirler, bağlantı hesabın e-postasına gider. E-postası yazılı olmayan müşteriye *Yeni şifre* ile siz verirsiniz.

**Çok sayıda yanlış deneme:** bir hesap için 15 dakikada 10 denemeden sonra giriş, çeyrek saat dolana kadar durur.

**Bir kişinin erişimini kesmek:** Kişiler → *Devre dışı bırak.* Açık oturumu da hemen geçersiz olur.

**Müşteriyi silmek:** müşterinin sayfası → Diğer → *Müşteriyi sil.* Onay için şirketin adını yazarsınız. Panel hemen kapanır; projeler, yapılacaklar listeleri, teklifler, faturalar, logo ve giriş bilgileri geri dönüşsüz silinir. Google Drive’daki dosyalara dokunulmaz.

**Kim neyi yapar:** müşteriyi, logoyu ve projeleri Satış Yöneticisi de açıp düzenler. Kullanıcı adı, şifre, klasör bağlamak ve müşteriyi silmek Yönetici’nin ve Süper Yönetici’nin işidir. Ekibin şifrelerini **Kişiler** sayfasında Süper Yönetici yeniler, Yönetici orada yalnızca kendininkini değiştirir. Editör ve Satış Yöneticisi *Şifremi unuttum* bağlantısını kullanır.

### Müşterinin Arşiv klasörünü bağlamak

Her müşterinin Drive’da **BLINK CLIENT PANEL** altında kendi klasörü var: `Mandal Ajans`, `Kadooglu Holding`. Yeni müşteri için:

1. Drive’da **BLINK CLIENT PANEL** içinde müşterinin adıyla bir klasör açın.
2. **Yalnızca o klasörü** sitenin adresiyle **Görüntüleyen** olarak paylaşın, bildirim e-postası kutusunu kapatın. Adres Ayarlar → Google Drive bölümünde yazar. Üstteki BLINK CLIENT PANEL klasörünü paylaşmayın.
3. Klasörün bağlantısını yeni müşteri paneli açarken **Arşiv** alanına yapıştırın. Müşteri zaten varsa sayfası → **Arşiv ve klasörler → Klasör bağla**: tür “Arşiv” kalsın, *Denetle ve bağla* deyin.

Bundan sonra yalnızca Drive’la uğraşırsınız:

- Müşterinin klasöründeki **klasörler Arşiv’de Drive’daki düzeniyle durur** ve aşağı açılır. Klasörün içinde klasör, onun içinde de klasör olabilir, sekiz kata kadar. Adları sizin yazdığınız gibi görünür, müşteri onları da okur.
- Klasörler ada göre sıralanır, sayılar doğru sırada: `Gün 1`, `Gün 2`, `Gün 10`. Satırın sonunda içindeki dosya sayısı yazar, iç klasörlerdekiler de sayılır. Boş klasör “Henüz dosya yok” der.
- Bir klasörde 40’tan çok dosya varsa ilk 30’u görünür, kalanı “… dosya daha” satırıyla açılır.
- Bu klasöre konan **her dosya** Arşiv’de durur, PDF’ler de. Teklif, fatura ve taslak koymayın.
- Yeni dosya sayfa yenilenince, en geç yarım dakika sonra görünür.

Müşteri klasörün satırına tıklar, klasör aşağı açılır. Bir tık daha kapatır. Açık bıraktıkları, sayfa yenilense de başka sekmeye geçilse de açık kalır. Klavyede sağ ok açar, sol ok kapatır. Option (Windows’ta Alt) tuşuyla tıklamak klasörü içindekilerin hepsiyle açar ya da kapatır.

**Klasörü indirmek:** satırın sonundaki işarete tıklayınca klasör, içindeki her şey ve iç klasörleriyle birlikte iner. 9 GB’a kadar olanı tarayıcı tek bir ZIP dosyası olarak alır; açılınca aynı klasör aynı düzenle çıkar (Safari ZIP’i kendiliğinden açar).

- Kesilen indirme çoğu zaman kaldığı yerden sürer.
- Google Dokümanlar PDF olarak girer. Google’ın vermediği bir dosya olursa klasöre “Eksik dosyalar” diye bir not konur, adı orada yazar.
- Boş klasörde işaret çıkmaz. İndirmeler **Kayıtlar** sayfasında görünür.

#### Büyük klasörler

Barındırma hizmeti 10 GB’tan büyük bir indirmeye izin vermiyor. Bu yüzden 9 GB’tan büyük bir klasörün işareti önce bir pencere açar. Müşteri iki yoldan birini seçer:

- **Klasör olarak** (bilgisayarda Chrome ya da Edge): bir yer seçilir, klasör dosya dosya doğrudan oraya iner, ZIP açmak gerekmez. İlerleme sayfanın alt kenarındaki çubukta durur ve panelin her sekmesinde görünür. Sekme açık kalmalı. Bağlantı kesilirse kendiliğinden sürer. Sekme kapandıysa aynı klasörü yeniden indirip aynı yeri seçmek yeter, yalnızca eksik dosyalar iner.
- **ZIP olarak** (her tarayıcıda): klasör en çok 9 GB’lık ZIP’lere bölünür, her birinde klasörün bir bölümü vardır. Sırayla indirilir, inmeye başlayan işaretlenir. Drive’a sonradan eklenen dosyalar yalnızca son ZIP’i değiştirir.

Bilmeniz gerekenler:

- Tarayıcı İndirilenler, Masaüstü ve Belgeler’in kendisine yazmaya izin vermez. İçlerinde bir klasör açıp onu seçmek gerekir, pencere bunu söyler.
- Tek başına 9 GB’tan büyük bir dosya ZIP’e sığmaz, Safari ve Firefox’ta inmez. Chrome ve Edge’de klasörle birlikte ya da kendi *İndir* düğmesiyle iner. Müşterinin Safari kullandığını biliyorsanız büyük dosyayı bölerek koyun.
- Yayındaki sitede ölçülen hız saniyede yaklaşık 12 MB: 50 GB için 70 dakika, 500 GB için yarım gün. Müşterinin bağlantısı yavaşsa daha uzun sürer.

Panel bir müşterinin klasörünü ya da onun içindeki bir klasörü ikinci bir müşteriye bağlamaz.

### Projeler ve proje planı

**Proje açmak:** müşterinin sayfası → **Proje ekle** (Projeler sayfasında da var). Projenin adı yeterli; aşama, başlangıç, planlanan teslim ve kısa açıklama isteğe bağlı. Kaydettiğiniz anda müşterinin Genel Bakış’ında görünür ve projenin sayfası açılır.

**Planı yazmak:** projenin sayfasında dört aşama alt alta durur: Ön prodüksiyon, Prodüksiyon, Post prodüksiyon, Teslim. Her iş bir aşamanın altındadır. Yaptığınız her değişiklik müşteriye hemen yansır.

- Boş planda *Standart adımları tarihleriyle ekle*, dokuz adımı iki dilde koyar ve tarihleri başlangıç ile planlanan teslim arasına öneri olarak yayar. Projenin geride bıraktığı aşamaların işleri tamamlanmış gelir. *Tarihsiz ekle* yalnızca adımları koyar.
- Yeni işi, ait olduğu aşamanın altındaki satıra yazıp *Ekle* deyin. Birkaç satırı birden yapıştırırsanız her satır ayrı iş olur.
- Durumu satırın sağındaki kutudan seçin: *Yapılacak*, *Devam ediyor*, *Müşteriyi bekliyor*, *Tamamlandı*. Soldaki kutuyu işaretlemek de işi tamamlar.
- Soldaki noktalardan tutup sürükleyin; iş başka bir aşamaya da taşınır. Esc vazgeçer. Klavyede noktaların üstündeyken yukarı ve aşağı ok taşır.
- *Düzenle*: metin, müşteri için açıklama, sorumlu, aşama, başlangıç, bitiş, adet, bağlantı (izlenecek kurgu, bakılacak dosya) ve silme. Tek dil yeterli, diğer dilde de aynı metin görünür.
- **Adetli iş:** 15 tasarım gibi bir işte *Düzenle* → *Kaç adet* ve *Şu ana kadar hazır olan* alanlarını doldurun. Adının yanında 8/15 yazar, yüzde de buna göre artar. Yeni bir tasarım bitince yalnızca ikinci sayıyı değiştirirsiniz. İşi tamamladığınızda hepsi hazır sayılır.

**Yüzde nasıl hesaplanır:** plandaki bütün işler eşit sayılır, adetli iş hazır olanı kadar. Planı henüz boş olan projede yüzdeyi aşama verir: Prodüksiyon %25, Post prodüksiyon %50, Teslim %75, öncesinde %0. Tamamlanan proje her zaman %100’dür.

**Müşteriden bir şey beklerken** işin durumunu *Müşteriyi bekliyor* yapın. İş, müşterinin listesinde turuncu kare ve “Sizi bekliyor” yazısıyla durur; açıklaması, bağlantısı ve *E-postayla yanıtlayın* düğmesi hemen altındadır. Projenin kapalı satırında ve Genel Bakış’taki alanında da “Sizi bekliyor” yazar.

**Güncelleme paylaşmak:** *Müşteriye güncellemeler* bölümüne birkaç cümle yazıp *Müşteriyle paylaş* deyin. Müşteri projeyi açtığında en yenisini planın üstünde görür, eskileri onun altında açılır. Panel müşteriye e-posta göndermez.

**Müşterinin gördüğü:** sayfanın üstündeki bu düğme, projeyi müşterinin açtığı hâliyle gösterir: aşama, durum, teslim, kısa açıklama, başlangıç, kalan süre, son güncelleme ve bütün işler. *Liste*, *Pano* ve *Zaman çizelgesi* burada yalnızca bu projeyi gösterir; müşterinin panosunda ve çizelgesinde devam eden bütün projeler bir aradadır. Müşteri hiçbirini değiştiremez.

**Projenin durumu** kendiliğinden yazılır, ayrıca seçilmez: bir işi müşteriyi bekliyorsa satırında *Sizi bekliyor*, hiçbir işi başlamamış ve aşaması henüz *Ön prodüksiyon*’a gelmemiş projede *Başlamadı*, süren ötekilerde *Devam ediyor* yazar. Sayfanın üstünde kaç projenin sürdüğü, kaç işin müşteriyi beklediği ve kaç projenin bittiği durur.

**Sıra:** müşterinin listesinde önce devam eden projeler durur, planlanan teslimi en yakın olan üstte, tarihi olmayanlar onların altında; sonra bitenler. On iki proje olunca sekmelerin yanında bir arama kutusu çıkar.

**Gecikme** yalnızca sizde yazar: son günü geçen işin yanında ve proje listesinde “gecikti” görünür. Müşteri yalnızca tarihleri görür.

**Aşama ilerletmek:** bir aşamanın bütün işleri bitince planın üstünde *Sonraki aşamaya geçir* çıkar, hepsi bitince *Projeyi tamamlandı yap*. Aşamayı istediğiniz an listede, müşterinin sayfasında ya da projenin sayfasında kendiniz de değiştirebilirsiniz. Ad, tarihler ve açıklama için *Bilgileri düzenle*.

**Bitince:** aşaması *Tamamlandı* olan proje Genel Bakış’tan kalkar, Projeler listesinde %100 ile bitenlerin arasına geçer. Geri alırsanız yeniden devam edenlere döner.

**Silmek:** projenin sayfası → Bilgiler → *Projeyi sil.* Planı ve güncellemeleri de silinir, Drive’daki dosyalar yerinde kalır.

### Bir projenin film, fotoğraf ve belgeleri

Dosyalar Google Drive’da durur, site onları kendi görünümüyle gösterir. Müşteri Drive’ı, klasör adreslerini ya da bağlantıları görmez. Bağlantı bir kez kurulur: [INTEGRATIONS.md](INTEGRATIONS.md#google-drive).

Arşiv klasörünün yanında, süren bir projenin klasörünü de projenin kendisine bağlayabilirsiniz. O zaman film ve fotoğraflar Arşiv’de projenin adıyla, belgeler Belgeler’de görünür.

1. Drive’da projenin klasörünü sitenin hizmet hesabıyla **Görüntüleyen** olarak paylaşın. Hesabın adresi Ayarlar → Google Drive bölümünde yazar. Klasörü herkese açmayın.
2. Projenin sayfasındaki **Google Drive klasörü** bölümüne klasörün bağlantısını yapıştırın, *Denetle ve bağla* deyin.
3. Bundan sonra klasöre koyduğunuz filmler ve fotoğraflar Arşiv’de, kalan her şey Belgeler’de kendiliğinden görünür.

- Arşiv’de proje bir klasördür, alt klasörleri onun içinde aşağı açılır: `Film`, `Fotoğraf`. Belgeler’de alt klasörün adı ara başlık olur: `Storyboard`.
- Dosya adı başlığa çevrilir. `Golden_Hour_Master.mp4`, Golden Hour projesinde “Master” diye görünür.
- *Önizle* film, fotoğraf, PDF ve Google Dokümanları için var. Word, Excel ya da ZIP gibi dosyalar yalnızca indirilir; önizlensin istediğiniz belgeyi PDF olarak koyun.
- Filmleri MP4 (H.264) olarak koyun, her tarayıcı onu oynatır.
- **Sözleşme, teklif ve faturayı projenin klasörüne koymayın.** O klasördeki her şeyi müşteriye bağlı herkes görür. Sözleşmeleri ayrı bir klasörde tutup müşteri sayfasındaki *Klasör bağla* ile, “Sözleşmeler” türünü seçerek bağlayın. Teklif ve faturaların durduğu klasörü hiç bağlamayın.
- Bir klasör yalnızca bir yere bağlanabilir. Projenin klasörü, aynı müşterinin Arşiv klasörünün içinde durabilir: dosyaları bir kez, projenin altında listelenir. Sözleşmelerin klasörü bağlı başka bir klasörün içinde olamaz, yoksa müşterideki herkes görürdü.

### Teklif ve fatura

Müşteri sayfası → *Yeni teklif* ya da *Yeni fatura*. Bunlar yalnızca ekibin kaydıdır: müşteri hiçbirini görmez ve haber almaz, durumunu “Gönderildi” yapsanız da. Belgenin kendisini müşteriye siz gönderin. Bu bölüm ödeme almaz ve resmî e-fatura kesmez.

## Yazım dili

Kısa cümle, somut isim, abartısız güven. Yapay zekâ araçlardan biridir, manşet değildir.

**Yazmayın:** çığır açan, sınırları zorlayan, fark yaratan çözümler, bir adım öne; elevate, unlock, seamless, cutting-edge, game-changing.

**İddia etmeyin:** kanıtlayamadığınız müşteri adı, ödül, yüzde, ekip sayısı, teslim süresi, İstanbul dışında ofis.

Türkçe metin çeviri gibi durmamalı, baştan Türkçe yazılmalı. Ayrıntılı kural: `src/content/voice.md`.
