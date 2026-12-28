# Proje durumu

Son güncelleme: 29 Aralık 2026

**Site, müşteri paneli ve yönetim paneli bu bilgisayarda eksiksiz çalışıyor. Yayına alınmadı.** Yayın için dış hesaplar, nihai görseller ve birkaç onay gerekiyor.

## Aşamalar

| # | Aşama | Durum |
| --- | --- | --- |
| 1 | Plan, marka ve teknik temel | Bitti |
| 2 | Tasarım sistemi ve hareket dili | Bitti |
| 3 | Özgün geçici görseller ve filmler (127 dosya) | Bitti |
| 4 | Herkese açık site, İngilizce ve Türkçe | Bitti |
| 5 | Formlar, e-posta ve talep kaydı | Bitti, gerçek e-posta denenmedi |
| 6 | Müşteri paneli ve yönetim paneli | Bitti. İki gerçek müşterinin Drive klasörü bağlı ve 1.391 gerçek dosyayla denendi. Gerçek Supabase’de her müşterinin yalnızca kendini gördüğü doğrulandı; şifreyle giriş orada henüz denenmedi |
| 7 | Test, hız ve erişilebilirlik | Bitti ([TEST_REPORT.md](TEST_REPORT.md)) |
| 8 | Belgeler | Bitti |
| 9 | Yayın | **Hazırlandı, site henüz yayında değil.** Araçlar bu bilgisayarda taklit hesaplarla denendi ([DEPLOYMENT.md](DEPLOYMENT.md)). Supabase kuruldu, içerik ve iki müşteri paneli orada. Site gerçek verilerle derleniyor ve açılıyor. Kod özel GitHub deposunda; oradan başka biri de yayınlayabilir ([adımlar](DEPLOYMENT.md#depodan-yayınlamak)). Bu bilgisayardan yayınlamak için sırada sunucu var, nerede kaldığınızı `npm run live` söyler |

## Ne var

- 14 tür herkese açık sayfa: ana sayfa, işler, 12 vaka, 6 hizmet, 8 uzmanlık sayfası, AI Lab ve 9 deney, ajanslar, stüdyo, 6 yazı, proje başlat, iletişim, üç yasal sayfa, 404. Hepsi iki dilde
- Müşteri paneli, koyu tema: sağ üstteki düğmeden kullanıcı adı ve şifreyle giriş. Genel Bakış (logo ve devam eden projeler), Projeler (Arşiv gibi aşağı açılan liste; kapalıyken ad ve yüzde, açılınca günler, güncellemeler ve planın listesi, panosu, zaman çizelgesi), Arşiv (Mac’teki gibi aşağı açılan, iç içe klasörler; klasörün tamamı tek tıkla iner, her dosyada önizle ve indir), Belgeler (sözleşmeler ve proje belgeleri). Sol üst köşede her sekmede müşterinin kendi logosu durur
- Müşteri panellerini yönetim panelinden siz açarsınız: şirket adı, logo, kullanıcı adı, şifre ve Drive klasörü tek sayfada. Projeleri ekler, düzenler, bitirir ve silersiniz ([adımlar](CONTENT_GUIDE.md#yeni-müşteri-paneli-açmak))
- İki gerçek müşteri: **Mandal Ajans** ve **Kadooglu Holding.** Her biri Arşiv’inde yalnızca kendi Drive klasörünü görüyor. Kullanıcı adları ve ilk şifreler, yönetim panelinin girişiyle birlikte `.data/musteri-girisleri.md` dosyasında; girişler yayına kadar yalnızca bu bilgisayarda çalışır
- Yönetim paneli: talepler, müşteriler, projeler, teklif ve faturalar (yalnızca ekibin kaydı), içerik, medya, ayarlar, kişiler, kayıtlar
- Beş rol: Süper Yönetici, Yönetici, Editör, Satış Yöneticisi, Müşteri

## Yayını durduranlar

| Ne | Kimden |
| --- | --- |
| Bir sunucu almak. Kalan her şeyi `npm run live` yapar, adımlar [DEPLOYMENT.md](DEPLOYMENT.md) içinde | Siz |
| Cloudflare’e giriş, `blink-istanbul.com` alan adının kayıtları orada. `www` adresinde eski BLINK sitesi var, yeni site açılana kadar yerinde kalır. Paneller ondan bağımsız açılabilir | Siz |
| Resend hesabı ve `blink-istanbul.com` alan adının orada doğrulanması. Bu yapılmadan site e-posta gönderemez | Siz |
| Gizlilik, çerez ve koşullar metinlerinin incelenmesi. E-posta ve posta adresi yazıldı; ticaret unvanı, kayıtlı adres, vergi ve MERSİS numarası eksik | Siz ve hukukçu |
| 12 markanın filmleri için yazılı yayın izni: marka, filmdeki kişiler (oyuncular, sporcu, çocuklar, sahibinden.com müşterileri) ve müzik. Önce Deichmann, Folkart, Tat ve Netflix: açılış filmi, showreel ve paylaşım görseli bu dört filmden kesildi | Siz ve markalar |

## Yayını durdurmayan ama bekleyenler

- **Search Console** açıldı, Cloudflare’e tek bir TXT kaydı girilince doğrulanır. **Google İşletme Profili** henüz yok; bilgileri ve metinleri hazır, posta kodu, çalışma saatleri, gerçek fotoğraflar ve doğrulama sizden ([GOOGLE_SETUP.md](GOOGLE_SETUP.md))
- Sosyal hesap adresleri (Instagram, LinkedIn, Vimeo, Behance). Boşken sitede görünmüyor
- **Mandal Ajans’ın dosyaları.** Dört klasörü (Ankol, BizBize 2025, BizBize 2026, Gourmoji) 28 Aralık’ta boştu. Kadooglu Holding’in arşivi dolu: WorldFood klasöründe 1.391 dosya. Drive’a konan dosya Arşiv’de kendiliğinden görünür
- **Mandal Ajans’ın logosu.** Yüklenene kadar panelinde adı yazıyor: Müşteriler → müşteri → Logo. Kadooglu Holding’in logosu 28 Aralık’ta yüklendi
- İki müşterinin e-posta adresi, isteğe bağlı. Yazılı olmadıkça “Şifremi unuttum” onlara çalışmaz, yeni şifreyi siz verirsiniz
- Yayına alırken iki müşteri paneli projeleri, logoları ve klasörleriyle taşınır ama **yeni şifre alır**: yerel şifreler yayında geçmez. Yenileri `.data/live/musteri-girisleri.md` dosyasına yazılır, onlara siz iletirsiniz
- Yeni bir müşterinin Drive klasörü önce siteyle paylaşılır, sonra panelde bağlanır, adımlar [CONTENT_GUIDE.md](CONTENT_GUIDE.md#müşterinin-arşiv-klasörünü-bağlamak) içinde
- Nihai görseller. Marka filmleri dışındaki 129 dosyanın hepsi demo malzemesi: parfüm, hamburger, otomobil, After Earth, Wake the World, Future Skin, iki çikolata dünyası ve AI Lab’deki bütün deneyler Dreamina’da yapay zekâyla üretildi ([notlar](tools/media/dreamina.md)), kalanlar geçici CGI ([ASSET_MANIFEST.md](ASSET_MANIFEST.md))
- Altı yazıda doğrulanacak toplam 28 bilgi. O zamana kadar arama motorlarına kapalılar
- Onaylı müşteri logosu ve ekip bilgisi. Uydurulmadı, bölümler boşken gizli
- `Örnek_İşler/15.mp4` filmi. İçinde marka adı görünmüyor, bu yüzden siteye konmadı. Karesi ve ayarı `tools/media/client-films.mjs` içinde hazır (`kitchen`)
- Calendly, HubSpot ve analitik kimlikleri. İsteğe bağlı

## Sizin doğrulamanız gereken cümleler

Site bunları BLINK’in çalışma biçimi olarak söylüyor. Doğru değilse panelden değiştirin.

1. Her projede hangi karenin üretildiği, hangisinin çekildiği kayıt altına alınıyor, üretilen görseller dosya adında belirtiliyor
2. Ajanslarla gizlilik sözleşmesi yapılıyor, white label işler izinsiz yayınlanmıyor
3. Medya satın alma ve reklam hesabı yönetimi yapılmıyor
4. Uzaktan onay için çekim sırasında canlı görüntü paylaşılıyor
5. İstanbul dışındaki çekimlerde yerel ekiplerle çalışılıyor
6. Dokuz adımlı üretim akışı (yazılardan biri bunu anlatıyor)
7. ABD’de yapay zekâ ve telif hakkıyla ilgili soru-cevap. Hukukçu görmeli

### Marka işlerinde doğrulanacaklar

Sayfalarda yalnızca filmde görülen ve duyulan şeyler yazıyor. Şunlar bilinmediği için yazılmadı ya da varsayıldı:

- **BLINK’in rolü** (fikir, yapım, post) hiçbir sayfada yazmıyor. English Home filmi dışarıda [STANDBY ajansına](https://www.adsoftheworld.com/campaigns/men-s-trousseau) ait görünüyor; künyeyi yayından önce netleştirin
- **Yapay zekâ kullanımı** belirtilmedi. Site başka bir yerde “hangi kısmın yapay zekâyla yapıldığını her projede söyleriz” diyor. Kullanıldıysa sayfaya yazın
- **Yıllar:** Fuzul, OTTO, Sevil ve Hepsiburada’da dosya tarihinden alındı. Diğerlerinde yıl yok, English Home’unki yukarıdaki kaynaktan
- **AI Lab’deki Deichmann filmi** gerçek bir reklam olarak anlatılıyor, deney ya da yapay zekâ işi olarak değil. Lab tanıtımındaki “Müşteri yok” cümlesi bu yüzden “Çoğu zaman müşteri yok” oldu. Sayfasında eskiz bölümü yok, çünkü özgün storyboard elimizde değil; varsa gönderin, eklenir
- **Altyazılar** (Deichmann, Folkart, English Home, sahibinden.com ×3) filmin sesinden hazırlandı, bir kez dinleyerek kontrol edin. En belirsiz satır Deichmann 0:23, “her adımım ter”. Netflix filminde altyazı yok, konuşma otomatik çözümle güvenilir çıkmadı

### AI Lab’deki “Nasıl hazırladık” bölümünde bilinmesi gerekenler

- Yeşil Işık filminde sıra gerçekten sayfadaki gibi: brief, senaryo, karakalem storyboard, kostüm, film. Bir markanın işi değil, sayfada “müşteri yok” yazıyor
- Diğer yedi deneyin eskizleri, bitmiş kareler hazırlandıktan sonra çizildi. Gerçek bir ön çalışmanız varsa onunla değiştirin
- Bütün eskizler yapay zekâ çizimi. Elle çizilmiş gibi sunulmuyor, sayfada kullanılan araçlar yazıyor

Müşteri dosyalarının üçüncü taraf yapay zekâ araçlarına yüklenip yüklenmediği konusunda sitede bir söz verilmiyor, çünkü politikanızı bilmiyoruz. Müşteriler soracaktır, bir karar yazın.

## Bilinen sınırlar

- Yayın araçları gerçek bir sunucuda ve gerçek Resend’le çalışmadı, bunlar taklitlerle denendi. Supabase kurulumu 28 Aralık 2026’da gerçek projede çalıştı ve sonucu denetlendi: 21 tablo, kayıtlar bu bilgisayardakiyle aynı, dışarıdan hiçbir tablo görünmüyor. 29 Aralık’ta site o veritabanıyla derlendi ve açıldı, yalnızca okuyarak
- Dış servislerden yalnızca Google Drive gerçek hesapla denendi: 1.391 dosyalık gerçek bir arşiv, film, fotoğraf ve klasör indirme. Gerçek bir PDF henüz denenmedi. 50 GB’lık bir klasör baştan sona indirilmedi; bu bilgisayarda ölçülen hızlarla (saniyede 3-10 MB) 1,5-5 saat sürer. Docker imajı denenmedi
- Vercel’de panelden ve formdan yükleme sınırı 4 MB. Büyük klasörlerin indirilmesi de orada yarıda kesilir; bunun için kendi sunucunuz gerekir ([DEPLOYMENT.md](DEPLOYMENT.md))
- Panelden şifreyle hesap açmak ve şifre yenilemek yerel girişle ve taklit bir Supabase’le denendi, gerçek Supabase’le denenmedi
- Form eklerinde virüs taraması yok
- Panelde sürüm geçmişi ve iki adımlı doğrulama ekranı yok
- Müşteri proje planını yalnızca okur. Onayı ve cevabı panelden değil, e-postayla gelir; yeni bir güncelleme paylaşıldığında da kendisine e-posta gitmez
- Teklif ve faturalar yalnızca ekibin kaydıdır, müşteri panelinde görünmez. Panel ödeme almaz, e-fatura kesmez
- Ekran okuyucuyla ve gerçek telefonla elle test yapılmadı

## Değişiklik kaydı

- **29 Aralık 2026, gece:** Depo yayına hazırlandı. Site ilk kez gerçek Supabase projesiyle çalıştırıldı ve bir hata çıktı: bütün sayfalar aynı anda üretilirken bağlantı sırası süre aşımına uğruyor, derleme duruyordu. Artık her süreç aynı soruyu bir kez soruyor, derleme 27 saniye sürüyor. İndirilen kopya kendiliğinden demo verilerle açılmıyor: ayar dosyasını istiyor, `npm run check` neyin bağlı olduğunu yazıyor, eksik ayarla yayın derlemesi duruyor. Demo için `npm run demo`. Ayar dosyasını ve Supabase’i `npm run live -- share` hazırlıyor. Site başka bir yerde yayınlanırsa yedeği `npm run backup` alıyor.
- **29 Aralık 2026:** Kod özel GitHub deposuna yüklendi. Yükleme komutu artık anahtarı adım adım anlatıyor, yanlış bir şey yapıştırılırsa ne olduğunu söylüyor ve depoya başka biri değişiklik gönderdiyse duruyor. README’ye kodla çalışacak kişi için bir başlangıç bölümü eklendi, adımları temiz bir kopyayla denendi.
- **28 Aralık 2026, gece geç:** Site arama motorları için elden geçirildi. Ana sayfa ve sekiz bölüm sayfası kendi başlığını ve açıklamasını aldı, hepsi panelden değişir. Stüdyo arama motorlarına adresi ve telefonuyla yerel bir işletme olarak tanıtılıyor; posta kodu, çalışma saatleri, harita bağlantısı ve konum için Ayarlar → İletişim’de yer açıldı. Site haritası 112 adresin gerçek tarihini, 422 görseli ve 64 filmi içeriyor. Dil düğmesi doğrudan karşılığına gidiyor, hizmet ve uzmanlık sayfaları birbirine bağlandı. Search Console açıldı ([GOOGLE_SETUP.md](GOOGLE_SETUP.md)), önce ve sonra sayıları [SEO_STRATEGY.md](SEO_STRATEGY.md#denetim) içinde. Yayın aracı artık Cloudflare’i de tanıyor. Bu sürüm bu bilgisayarda; canlı veritabanındaki ana sayfa başlığı ilk yayında değişecek.
- **28 Aralık 2026, gece:** Kurulum aracı artık elle açılmış bir Supabase projesini de kullanıyor (“Blink”, İrlanda). Önce içine yalnızca bakıyor, boş değilse dokunmadan duruyor, boşsa ne yapacağını yazıp onay bekliyor. Supabase’in veri arayüzünü kapatıyor ve sonunda dışarıdan bakıp hiçbir tablonun görünmediğini denetliyor. Kod için özel bir GitHub deposu hazırlandı; müşteri kayıtları, giriş bilgileri, anahtarlar ve özgün filmler depoya girmiyor.
- **28 Aralık 2026, gece:** `www` adresindekinin eski BLINK sitesi olduğu netleşti. Alan adını bağlayan adım artık oradaki kayıtlara bakıyor: e-posta ana adrese bağlıysa çevirmeden önce ne yapılacağını söylüyor, eski sitenin kayıtlarını geri dönüş için saklıyor, sertifikaya izin vermeyen bir kayıt varsa baştan duruyor.
- **28 Aralık 2026, akşam:** Yayının araçları hazırlandı: `npm run live`. Supabase projesini kurar, içeriği ve iki müşteri panelini taşır, sunucuyu hazırlar, siteyi gönderir, alan adını ve e-postayı bağlar. Önce yalnızca paneller açılabilir; ana site o sırada şifreli ya da eski yerinde kalır. Her gece yedek alınır, yedek geri yüklenerek denenir ve sonucu Yönetim → Genel bakış’ta yazar. Yeni sürüm yanıt vermezse önceki kendiliğinden döner. Kendi adresleri olan panellerin e-postaları oraya bağlantı verir. Yönetimdeki üç tarih, sunucunun saatine değil İstanbul’a göre hesaplanıyor. Hiçbir hesap açılmadı, hiçbir şey satın alınmadı ve yayınlanmadı.
- **28 Aralık 2026, akşamüstü:** Müşterinin **Projeler** sekmesi, Arşiv gibi aşağı açılan bir liste oldu ve onun yazı boyuna indi. Kapalı satırda yalnızca projenin adı ve yüzdesi var; ok açınca açıklama, günler, son güncelleme ve işler görünüyor. Genel Bakış’taki devam eden projeler de aynı satırlarla duruyor. Projelerin ayrı sayfası, dört aşamalı çubuk ve “Sizi bekliyor” kutusu kalktı; bekleyen iş kendi satırında turuncu kareyle ve *E-postayla yanıtlayın* bağlantısıyla duruyor. Bir iş artık adetli olabiliyor (8/15) ve yüzdeye hazır olanı kadar ekleniyor (`010_step_pieces.sql`). Kadooglu Holding’in altı projesi, verilen bilgilerle panele eklendi.
- **28 Aralık 2026, öğleden sonra:** **Projeler** sekmesi bir proje takip ekranı oldu. Müşteri projesinin yüzdesini, dört aşamasını (Ön prodüksiyon, Prodüksiyon, Post prodüksiyon, Teslim), kalan süreyi, kendisini bekleyen işleri ve stüdyonun güncellemelerini görüyor; planı liste, pano ve zaman çizelgesi olarak okuyor. Yönetim panelinde her işe aşama, durum, sorumlu, başlangıç, bitiş, açıklama ve bağlantı yazılıyor, işler aşamalar arasında sürükleniyor, standart adımlar tarihleriyle geliyor. **Müşterinin gördüğü** düğmesi aynı ekranı müşteri olarak girmeden açıyor. Projelere “Teslim aşamasında” diye bir aşama eklendi (`009_project_plan.sql`); eski listelerdeki işler kendi aşamalarına yerleşti. Kayıtlar sayfası, e-postası olmayan hesapları artık kullanıcı adıyla yazıyor. Tarih alanları yanlış yazılmış bir yılı (0026 gibi) kabul etmiyor.
- **28 Aralık 2026, öğle:** Yönetim paneli ile müşteri panelinin girişleri ayrıldı. Önceden tek oturum vardı: tarayıcıda bir müşterinin oturumu açıkken `/admin` adresi müşteri paneline götürüyordu. Artık iki panel yan yana açık kalıyor, birinden çıkmak ötekini kapatmıyor, yönetim girişine müşteri hesabı yazılırsa sayfa bunu söylüyor. Kayıtlar sayfası bin kaydı geçince en yeni satırları üste almıyordu, düzeltildi. Türkçe panelde dar ekranda yana taşan iki sayfa düzeltildi. Uçtan uca testler artık sitenin ayrı bir kopyasında, kendi veritabanıyla çalışıyor; siz panelde çalışırken hiçbir şeye dokunmuyor.
- **28 Aralık 2026:** Müşteri panelleri artık yönetim panelinden kuruluyor. **Yeni müşteri paneli** sayfasında şirket adı, logo, kullanıcı adı, şifre ve Arşiv klasörü birlikte giriliyor; site hazır girişi kopyalanacak bir kartla veriyor ve kimseye bir şey göndermiyor. Müşterinin sayfası yeniden düzenlendi: devam eden projeler, klasörler, logo ve giriş bilgileri aynı yerde. Yeni şifre vermek, ikinci bir kişi eklemek, projeyi ve müşteriyi silmek de geldi. **Müşterinin logosu** panelinin sol üst köşesinde her sekmede duruyor; site logonun çevresindeki beyaz zemini siliyor ve koyu zemine uyan görünüşü öneriyor (`008_client_logos.sql`). **Arşiv**’de her klasörün yanında indirme işareti var: klasör, iç klasörleriyle birlikte tek bir ZIP olarak iniyor, kesilen indirme sürüyor. Yönetim panelinin tabloları telefonda da yana kaymadan okunuyor, sekme başlıkları Türkçe. Panelden silinen demo müşteriler site yeniden açılınca geri gelmiyor.
- **28 Aralık 2026, sabah:** **Arşiv** artık Mac’teki Finder gibi aşağı açılan klasörlerden oluşuyor. Klasörün içindeki klasörler de aynı şekilde açılıyor, kaç kat olursa olsun Drive’daki düzen korunuyor (sekiz kata kadar). Satırın sonunda dosya sayısı yazıyor, açık bırakılan klasör sayfa yenilense de açık kalıyor, sağ ve sol ok ile Option tuşu Mac’teki gibi çalışıyor. Dosyalarda yine yalnızca *Önizle* ve *İndir* var, Belgeler değişmedi. Site büyük arşivleri de artık daha hızlı okuyor: Kadooglu Holding’in 1.391 dosyalık arşivi ilk açılışta 6-7 saniye yerine 3 saniyede geliyor. Bir klasörden okunan en çok dosya sayısı 3.000’den 10.000’e çıktı.
- **28 Aralık 2026, sabah:** İlk iki gerçek müşteri açıldı: **Mandal Ajans** ve **Kadooglu Holding.** Drive’daki klasörleri siteyle yalnızca okuma izniyle paylaşıldı ve müşterilerine bağlandı. Bunun için “Arşiv” diye yeni bir klasör türü geldi: müşterinin klasöründeki her alt klasör Arşiv’de bir başlık oluyor, adı Drive’daki gibi yazılıyor, boş olan “Henüz dosya yok” diyor ve PDF’ler de orada kalıyor. Yönetim paneli artık iç içe duran klasörleri iki müşteriye bağlamayı ve sözleşmeleri herkesin gördüğü bir klasörün içinden bağlamayı reddediyor. `npm run db:reset`, gerçek müşteriler varken artık duruyor.
- **28 Aralık 2026, sabah:** Müşteri paneli sadeleşti. **Genel Bakış**’ta logonun altında yalnızca devam eden projeler var, takvim kalktı. **Arşiv** artık bir dosya listesi: sayfada fotoğraf ve film görünmüyor, her dosyada yalnızca *Önizle* ve *İndir* var. Arama, süzme, seçim ve topluca ZIP indirme de kalktı. **Belgeler**’de yalnızca sözleşmeler ve proje belgeleri duruyor. Teklif ve faturalar müşteriye veritabanında da kapandı (`006_client_panel.sql`); yönetim panelinde ekibin kaydı olarak sürüyor, oradaki PDF alanı kaldırıldı. Finans yetkisinin adı “Sözleşmeleri görebilir” oldu. Büyük logonun alt kenarından eksilen bir piksel tamamlandı, Türkçe proje adları büyük harfte doğru yazılıyor (REKLAM FİLMİ).
- **28 Aralık 2026, sabaha karşı:** Müşteri paneli yeniden tasarlandı ve bütünüyle koyu temaya geçti. Dört sekmesi var: **Genel Bakış** (tek görsel olarak BLINK logosu, altında devam eden ve tamamlanan projelerin takvimi), **Projeler** (her proje için yapılacaklar listesi), **Arşiv** ve **Belgeler**. Listeyi stüdyo yönetim panelinden yönetiyor: Projeler → proje sayfasında ekleme, toplu yapıştırma, işaretleme, sürükleyerek sıralama, tarih, iki dilde metin; yanında müşterinin gördüğü hâli duruyor. Projelere planlanan teslim tarihi eklendi. Arşiv ve Belgeler Google Drive klasörlerinden besleniyor ama Drive’a benzemiyor; projeye tek klasör bağlamak yetiyor. Bağlantı için **Google Drive Bağla.command** aracı ve Ayarlar’da adımlar var. Eski Dosyalar ve Teklif/Fatura sayfaları kalktı, adresleri yenilerine yönleniyor. Giriş ekranı ve sitedeki giriş paneli de koyu ve logolu.
- **28 Aralık 2026, gece:** Her sayfanın sağ üst köşesine **Müşteri Paneli** düğmesi geldi (İngilizcesi “Client Portal”). Basınca ekrana kullanıcı adı ve şifre paneli açılıyor, doğru girişte müşteri kendi paneline geçiyor. Telefonda düğme bir kişi simgesi; menüde ve alt bilgide de var. Bunun için hesaplara gerçek kullanıcı adları eklendi: stüdyo hesabı açarken belirliyor, boş bırakılırsa kişinin adından oluşuyor, sonra değiştirilebiliyor. E-postayla giriş de sürüyor. Davet ve şifre e-postaları kullanıcı adını yazıyor. Müşteri paneline siteye dönüş bağlantısı eklendi. Her yerde “parola” yerine “şifre” yazıyor.
- **28 Aralık 2026:** Üst menüdeki “Konuşalım” artık “Tanışalım” (İngilizcesi “Let’s Meet”) ve form açmıyor: ziyaretçinin e-posta uygulamasını `hello@blink-istanbul.com` adresine yazmak üzere, konu satırı hazır olarak açıyor (“İşin tuhafı, hâlâ tanışmıyoruz” / “Strangely, we’ve never met”). Telefon menüsünde aynı yerde duran “Projeyi Başlatın” da bu bağlantı oldu. Sayfa içindeki “Projeyi Başlatın” düğmeleri forma gitmeyi sürdürüyor. Telefon menüsünde iki eski kusur da giderildi: büyük satırlarda klavye odağı artık görünüyor, hareketi azaltılmış telefonlarda çift dokunuşun ikincisi alttaki sayfaya geçmiyor.
- **27 Aralık 2026, gece:** Stüdyonun adresi, telefonu ve e-postası girildi: iletişim ve stüdyo sayfaları, bütün sayfaların alt bilgisi, yasal metinler, sitenin gönderdiği e-postalar ve arama motoru verisi. Hepsi panelde tek yerden değişiyor (Ayarlar → İletişim), adres için iki yeni alan eklendi.
- **27 Aralık 2026, akşam:** Dört markanın işi siteden, veritabanından ve web dosyalarından tamamen kaldırıldı; kalan 12 marka, 15 film. Özgün filmler `Örnek_İşler` klasöründe duruyor. Açılış filmi yeniden kuruldu: yalnızca Deichmann, Folkart, Tat ve Netflix’in gerçek çekimleri, yapay zekâ görüntüsü yok, telefon için ayrı dikey kurgu var. Showreel aynı dört filmle başlıyor, yapay zekâ filmleriyle sürüyor (52 sn). Ana sayfada artık yalnızca bu dört iş ve yapay zekâ filmleri var; öteki markalar İşler sayfasında, marka adları listesi de oraya taşındı. Paylaşım görseli de gerçek çekimden. Ayrıca dil düğmesinin yenilenmiş sayfalarda 404’e gidebildiği eski bir hata giderildi.
- **27 Aralık 2026:** 16 markanın 19 gerçek filmi eklendi: kendi sayfaları, sesli oynatıcı, ana sayfada marka listesi, işlerde “Marka İşleri” ve “Bağımsız Konseptler” ayrımı. Otomobil ve After Earth dünyaları Dreamina’da yenilendi, showreel yeniden kurgulandı. Film Prodüksiyon hizmetlerde ilk sıraya alındı. Çikolata gezegenleri (Dark Matter ve AI Lab’deki Kakao Prime), yerçekimi ve suyun hafızası Dreamina’da yenilendi, dördünün de filmi HappyWan ile üretildi. AI Lab’deki “Ya ayakkabılar zamanı durdursaydı?” sorusunu artık Deichmann reklamı cevaplıyor. AI Lab deneylerinin sayfalarına “Nasıl hazırladık” bölümü geldi: brief, eskizler, final. Lab’in ilk deneyi yeni: 15 saniyelik moda filmi **Yeşil Işık** (Seedance 2.5), senaryosu ve karakalem storyboard’uyla. Kahve (“Sabah Trafiği”) ve Mars (“Sonbahar / Kış / Mars”) deneyleri de Dreamina’da yenilendi: ikisi de Seedance 2.5 ile üretilmiş, tek planlık, sekiz saniyelik sesli film. Sayfa sonundaki büyük BLINK logosu artık hep tam ve hareketsiz: harfler kapanıp açılmıyor, içlerine görsel girmiyor. Showreel’in müziği dikişsiz bir döngüye çevrildi ve herkese açık bütün sayfalara taşındı, göz kırpma sesi kaldırıldı, showreel sessiz. Müzik ilk tıklamayla başlıyor, sağ üstteki düğmeyle kapanıyor. **Wake the World** projesi de Dreamina’da baştan üretildi: Seedance 2.5 ile tek planlık sekiz saniyelik gün doğumu, tepeden kahve, ilk otobüsteki yolcu ve üç yeni eskiz. Showreel’deki kahve sahnesi de yenilendi. Sayfada “Ambalaj” yazan kare artık gece çalışan öğrenciye günaydın diyor, çünkü yeni görsel bir ambalaj değil. Beş konsept projedeki 2025 yılı 2026 olarak düzeltildi, hepsi bu ay üretildi. **Future Skin** de Dreamina’da baştan üretildi: gerçek tende gün doğumu ve düşen tek damla, Seedance 2.5 ile tek planlık sekiz saniyelik film, portre, damla detayı ve üç yeni eskiz. Showreel’in açılış sahnesi ve İçerik Stüdyosu’nun görselleri de değişti. Dreamina filmlerindeki takılmalar, döngü sıçramaları ve ışık titremeleri kredi harcamadan düzeltildi (`tools/media/smooth.py`).
- **26 Aralık 2026:** İlk sürüm tamamlandı. Son turda: iç müşteri notları ayrı tabloya alındı, veritabanı kesintisi için hata ekranları eklendi, derleme paneldeki güncel içeriği kullanacak biçimde düzeltildi.
