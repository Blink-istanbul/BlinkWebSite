# Test raporu

29 Aralık 2026. Testler bu bilgisayarda (macOS), yayın derlemesi üzerinde yapıldı: çoğu demo verisiyle, [bir bölümü gerçek Supabase projesiyle](#gerçek-verilerle-29-aralık-2026). Yayındaki sitede yalnızca Arşiv indirmeleri ölçüldü ([sonuçlar](#büyük-klasörler-29-aralık-2026-akşam)).

## Özet

| Kontrol | Sonuç |
| --- | --- |
| Birim ve veritabanı testleri (`npm test`) | 295 / 295 geçti |
| Uçtan uca testler (`npm run test:e2e`, Chrome) | 145 / 145 geçti, `-- --workers=2` ile 6 dakikada. Bilgisayar başka programlarla doluyken varsayılan beş süreçle bazıları zaman aşımına uğruyor |
| Safari motorunda elle kontrol (WebKit) | Sorun bulunmadı |
| Tip denetimi ve lint | Temiz |
| Yayın derlemesi | Başarılı |
| Sunucu paketi (standalone) | Çalıştı |
| Docker imajı | **Denenmedi**, Docker kurulu değil |
| Google Drive, gerçek hesapla | Bağlantı, izinler, 1.391 dosyalık gerçek arşiv, 947 MB’lık film, fotoğraflar ve klasör indirme çalıştı, 50 GB’lık klasör de iki yoldan inmeye başlıyor. Gerçek PDF **denenmedi** |
| Yayın provası: elle açılmış boş Supabase projesinden açık siteye | 61 / 61 geçti, taklit hesaplar ve sahte bir sunucuyla |
| Supabase | Kurulum gerçek projede çalıştı, sonucu yalnızca okunarak denetlendi: 21 tablo, kayıtlar bu bilgisayardakiyle aynı, dışarıdan hiçbir tablo görünmüyor. Site onunla derlendi ve 112 adresin hepsi açıldı. Müşteri girişi yayındaki sitede çalışıyor, dosya yükleme orada **denenmedi** |
| Yayındaki site (Hostinger) | Arşiv indirmelerinin sınırı ve hızı ölçüldü, yalnızca okuyarak |
| Diğer dış servisler | **Denenmedi**, anahtar yok |

## Uçtan uca testlerin kapsamı

**Sayfalar:** Site haritasındaki her adres açılıyor ve başlık, açıklama, dil bağlantısı ve yapılandırılmış verisi tam. İç bağlantılar çalışıyor. 320 pikselden 2560 piksele 10 genişlikte yana taşma yok. Bilinmeyen adres 404 döner.

**Dil:** Dil düğmesi aynı sayfanın karşılığını açar. Tarayıcı diline ya da ülkeye göre yönlendirme yok.

**Film ve hareket:** Showreel klavyeyle açılıp kapanıyor. AI Lab’deki hazırlık bölümü doğru sırada açılıyor, bütün eskizler yükleniyor, 15 saniyelik film sesli oynatıcıda başlıyor; bölüm liste sayfasında ve Deichmann sayfasında çıkmıyor. Sayfa kayarken ana sayfadan çıkmak hata vermiyor. Film yüklenemezse görsel kalıyor. Otomatik oynatma engellenirse oynat düğmesi çıkıyor. Yalnızca ekrandaki film oynuyor. Hareketi azalt ayarı ve JavaScript’siz kullanım çalışıyor.

**Müzik:** Test, hoparlöre giden sesi ölçüyor. İlk tıklamadan ya da dokunuştan önce ses yok. Sayfa değişince müzik kesilmiyor, dil değişince kaldığı yerden sürüyor. Showreel’in altında müzik yok, showreel ilk tıklamayla açılsa bile. Sesli bir film açılınca müzik susuyor, kapanınca dönüyor. Kapatılan müzik öteki sayfalarda ve sonraki ziyarette de kapalı kalıyor. Veri tasarrufu açık olana müzik dosyası gönderilmiyor.

**Formlar:** Dört form gönderildi, veritabanında kayıt ve klasörde iki e-posta doğrulandı. Kayıt başarısız olunca başarı ekranı çıkmıyor. Bot, hatalı dosya, başka siteden gönderim ve saatte 8’den fazla mesaj reddediliyor. Çift tıklama tek kayıt oluşturuyor.

**Müşteri Paneli girişi:** Düğme beş ekran genişliğinde ve iki dilde sağ üstte. Panel açılınca imleç kullanıcı adında; Esc, çarpı ve boşluğa tıklama kapatıyor, odak düğmeye dönüyor. Kullanıcı adıyla, büyük harfle ve e-postayla giriliyor. Yanlış şifreye ve olmayan hesaba aynı cevap veriliyor. On hatalı denemeden sonra giriş bir süre duruyor, doğru giriş sayacı sıfırlıyor. Stüdyo hesabı yönetim paneline gidiyor. JavaScript kapalıyken düğme giriş sayfasını açıyor. Bağlantı kesikken açık bir mesaj çıkıyor. Başka siteden gelen giriş isteği reddediliyor.

**İki panel, iki giriş:** Bir müşterinin paneli ile yönetim paneli aynı tarayıcıda yan yana açık kalıyor. Birinden çıkmak ötekini kapatmıyor. Yönetim girişine yazılan müşteri hesabı oturum açmıyor, sayfa nedenini söylüyor. O sırada açık olan müşteri paneli de açık kalıyor.

**Müşteri paneli:** Genel Bakış’ta logodan başka görsel yok ve yalnızca devam eden projeler var; bir alanın her yerine tıklanınca proje, Projeler listesinde açık ve görünür olarak geliyor. Projeler sekmesinde devam edenler ve bitenler ayrı duruyor, kapalı satır projenin adını, aşamasını, durumunu, teslim gününü ve yüzdesini yazıyor, yazılar Arşiv’inkiyle aynı boyda çıkıyor. Açılınca günler, güncellemeler ve işler görünüyor, işler projenin sütunlarıyla aynı hizada. Pano ve zaman çizelgesi yalnızca devam edenleri gösteriyor, üç biçim klavyeyle de geziliyor. Sayfa yenilenince ya da başka sekmeden dönünce açık olanlar ve seçilen biçim yerinde kalıyor. Müşteri hiçbir şeyi değiştiremiyor. Telefonda sekmeler ekranın alt kenarında, her biri en az 44 piksel, sayfanın sonu arkalarında kalmıyor. Arşiv’de klasörler, iç içe olanlar da, tıklayınca aşağı açılıyor ve sayfa yenilenince açık kalıyor. Arşiv ve Belgeler’de sayfada fotoğraf ya da film yok, her dosyada yalnızca önizleme ve indirme var: film oynuyor, fotoğraflar oklarla geziliyor, PDF sayfa içinde açılıyor, inen dosyanın adı doğru. Klasör, yanındaki işaretle tek bir ZIP olarak iniyor: bilgisayarın kendi programı onu hatasız açıyor, iç klasörler yerinde, büyüklüğü önceden biliniyor. Belgeler’de yalnızca Sözleşmeler ve Proje belgeleri başlıkları çıkıyor. Bütün sayfaların zemini koyu. Bir klasör cevap vermezse sayfa bunu söylüyor, mesaj dar telefonda da sığıyor. Eski adresler yeni sekmelere yönleniyor.

**Müşteri ayrımı:** İki ayrı müşteri birbirinin proje, dosya ve önizleme görseline doğru kimliği bilse de ulaşamıyor. Teklif ve faturalar hiçbir müşteri sayfasında geçmiyor, veritabanı da müşteriye onlardan satır vermiyor. Sözleşme yetkisi olmayan kişi sözleşmeleri görmüyor ve adresini bilse de açamıyor. Oturumsuz istek 401 alıyor. Kapatılan hesabın erişimi hemen kesiliyor.

**Yeni müşteri paneli:** Yönetim panelinden geçici bir müşteri açılıyor: ad, logo, kullanıcı adı, şifre. Bozuk ya da çok büyük logo, zayıf şifre ve kullanılmış ad nedeni yazılarak reddediliyor ve geride hiçbir şey kalmıyor. Müşteri bu bilgilerle giriyor, logosu dört sekmede de, sayfa kaydırılınca da, 1440, 390 ve 320 pikselde de sol üstte. Logoyu başka müşteri 404, oturumsuz istek 401 alıyor. Yeni şifre eskisini ve açık oturumu bitiriyor. İkinci kişi, sözleşme yetkisi, görünüş değiştirme, logoyu kaldırma ve müşteriyi silme de deneniyor.

**Projeler:** Yönetim panelinde proje ekleniyor, düzenleniyor, bitiriliyor, geri alınıyor ve siliniyor; müşteri her adımı kendi panelinde görüyor.

**Müşterinin Arşiv klasörü:** Yönetim panelinden iki geçici müşteri açılıyor, her birine kendi klasörü bağlanıyor. Klasörler Arşiv’de Drive’daki düzeniyle iç içe duruyor, fareyle ve klavyeyle açılıyor, boş olan “Henüz dosya yok” diyor, PDF’ler de orada kalıyor. Birinin klasörü, onun içindeki bir klasör ya da ikisini birden saran klasör öbür müşteriye bağlanamıyor. Dosyanın ya da klasörün adresini bilen öbür müşteri 404 alıyor. Telefon genişliğinde yana taşma yok.

**Büyük klasör:** Sınır bu testlerde 20 MB’a indiriliyor, böylece 50 MB’lık bir arşiv “büyük” sayılıyor. İndirme işareti pencereyi açıyor. ZIP parçaları aynı yere açılınca klasörün tamamı çıkıyor, her dosya bayt bayt aynı. Klasör olarak indirme başka sekmeye geçince sürüyor, *Durdur* ile duruyor, *Sürdür* ile kaldığı yerden devam ediyor; aynı yer ikinci kez seçilince yalnızca eksik ve yarım dosyalar iniyor. Bağlantı gidince bekliyor ve kendiliğinden sürüyor, oturum kapanınca bunu söylüyor. Tek başına fazla büyük bir dosya kendi yolundan iniyor, bunu yapamayan tarayıcıya Chrome ya da Edge öneriliyor. Başlayamayan bir indirme nedenini klasörün satırında yazıyor. Öbür müşteri 404, oturumsuz istek 401 alıyor. Pencere ve çubuk 1440, 390 ve 320 pikselde, iki dilde erişilebilir ve taşmıyor.

**Proje planı:** Yönetim panelinde tarihleriyle gelen standart adımlar, tek tek ve toplu ekleme, dört durum, fareyle ve klavyeyle başka aşamaya taşıma, Esc ile vazgeçme, düzenleme, silme ve sonraki aşamaya geçme deneniyor. Adetli bir işte 8/15 adının yanında yazıyor ve yüzdeye hazır olanı kadar ekleniyor. Ters tarih, yanlış yazılmış yıl, güvensiz bağlantı ve toplamdan fazla hazır parça nedeni yazılarak reddediliyor, yazılan metin kaybolmuyor. Müşteri yüzdeyi, durumu, kalan süreyi, kendisini bekleyen işi, bağlantısını ve güncellemeleri kendi panelinde görüyor; panoda her kart projesinin adını taşıyor, “gecikti” yalnızca yönetimde yazıyor. Zaman çizelgesinde çubukların sırası ve bugünün yeri ölçülüyor. Yönetimdeki önizleme aynı ekranı gösteriyor.

**Proje klasörü:** Paylaşılmamış ya da başka yere bağlı klasör reddediliyor, bağlanan klasörün dosyaları müşterinin Arşiv’inde çıkıyor ve proje oraya bağlantı veriyor, bağlantı kesilince ikisi de kayboluyor.

**Panel:** Her rol yalnızca kendi alanını açıyor. Taslak, önizleme, yayınlama, yayından kaldırma, ayarların siteye yansıması, görsel yükleme, CSV, davet, şifre sıfırlama, kullanıcı adı verme ve değiştirme, kişisel veri silme denendi.

**Güvenlik ve gizlilik:** Güvenlik başlıkları var. Kimlik girilmemişken hiçbir izleme isteği gitmiyor.

Veritabanı kuralları ayrıca uygulama kodu olmadan, doğrudan SQL ile test ediliyor (`tests/db`).

## Yayın provası

`npm run live` komutunun bütün adımları bu bilgisayarda baştan sona çalıştırıldı. Supabase ve Resend’in yerine onların cevaplarını veren taklitler, sunucunun yerine bir klasör, Caddy’nin yerine küçük bir HTTPS kapısı durdu. Alan adları bu bilgisayara yönlendirildi. İlk denemelerden birinde tek bir istek (`/robots.txt`) yanlışlıkla gerçek `www` adresine gitti, içinde kişisel bilgi yoktu; ondan sonra bütün istekler burada kaldı.

**Kurulum:** Yanlış anahtar ve ücretli plan hiçbir şey açmadan durduruyor. Yarıda kesilen kurulum kaldığı yerden sürüyor. İki müşteri paneli 7 projesi ve 30 adımıyla taşındı, iki taraf satır satır aynı. Oturum açmamış biri hiçbir tabloyu okuyamıyor.

**Yayın:** Önce yalnızca paneller, sonra şifreli ana site, sonra açık site. Bozuk sürüm 12 saniyede kendiliğinden geri alındı. Süren bir indirme varken araç soruyor ve bekliyor. Web sunucusunun reddettiği ayar hiçbir şeyi değiştirmiyor. Kimliği değişmiş bir sunucuya sormadan bağlanmıyor.

**Eski site ve e-posta:** Ana adres başka bir siteyi gösterirken ona dokunulmuyor, kayıtları geri dönüş için yazılıyor. E-posta ana adrese bağlıysa araç çevirmeden önce ve çevrildiyse hemen uyarıyor; kayda bakılamadığında ya da kayıt görünmediğinde kesin konuşmuyor. Sertifikaya izin vermeyen bir kayıt varsa web sunucusuna dokunmadan duruyor. Kayıtlar Cloudflare’de turuncu bulutluysa gri bulut istiyor, Cloudflare’in adresini eski sitenin adresi sanmıyor ve e-postanın nereye bağlı olduğunun dışarıdan görünmediğini söylüyor.

**Tarayıcıyla, HTTPS üzerinden:** Ana sayfa, 21 görsel, film, form ve iki e-posta, iki müşterinin ayrı panelleri, güvenli çerezler, davet, unutulan şifre, yönetimden görsel yükleme.

**Yedek:** Gece yedeği, yedeğin geçici bir veritabanında denenmesi, boş bir projeye hesaplarla birlikte tam geri dönüş, yüklenen dosyaların geri gelmesi. Dosya deposu yanıt vermeyince uyarı e-postası çıkıyor, ertesi gece düzeliyor.

**Bellek** (yayın derlemesi, görseller önceden hazır, JavaScript sınırı 256 MB):

| Durum | Bellek |
| --- | --- |
| Sayfalar | 166 MB |
| Aynı anda 60 sayfa isteği | 237 MB |
| Aynı anda 40 film izleyen | 303 MB |
| Aynı anda üç adet 24 MB yükleme | 398 MB |
| Görselleri sunucunun kendisi küçültseydi | 742 MB |

Bu yüzden 1 GB bellekli bir sunucu yetiyor. Zayıf nokta: panelden yüklenen büyük filmler (120 MB’a kadar) belleğe alınır.

## Safari motoru

macOS’in WebKit’inde, 1440 ve 390 piksel genişlikte açıldı: ana sayfa (altı kaydırma noktası), işler, vaka, AI Lab, form, Türkçe sayfalar, portal girişi. Yazı tipi, geçişler, 3B laboratuvar, film, showreel oynatıcısı, menü, geri tuşu ve form hataları çalıştı, konsolda hata çıkmadı. Bu elle yapılan bir kontroldür, otomatik testler yalnızca Chrome’da çalışır.

## Erişilebilirlik

axe-core, WCAG 2.2 AA kurallarıyla herkese açık sayfalarda (EN/TR, masaüstü ve telefon), portalda ve panelde ihlal bulmadı. Klavye, odak ve menü ayrıca denendi.

Otomatik araçlar sorunların yalnızca bir bölümünü yakalar. **Ekran okuyucuyla (VoiceOver, NVDA) elle test yapılmadı.** Uyum beyanı vermeden önce yaptırın.

## Hız

Lighthouse 13.9, yerel yayın derlemesi. Sıralama: performans / erişilebilirlik / en iyi uygulamalar.

| Sayfa | Cihaz | Puan | LCP | CLS |
| --- | --- | --- | --- | --- |
| `/` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| `/` | Masaüstü | 100 / 100 / 100 | 0,2 sn | 0 |
| `/work` | Mobil | 100 / 100 / 100 | 1,4 sn | 0 |
| `/work/otto` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| `/work/otto` | Masaüstü | 100 / 100 / 100 | 0,2 sn | 0 |
| `/work/deichmann` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| `/work/deichmann` | Masaüstü | 100 / 100 / 100 | 0,3 sn | 0 |
| `/work/the-art-of-desire` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| `/work/the-art-of-desire` | Masaüstü | 100 / 100 / 100 | 0,2 sn | 0 |
| `/tr/isler/wake-the-world` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| `/tr/isler/wake-the-world` | Masaüstü | 100 / 100 / 100 | 0,2 sn | 0 |
| `/tr/isler/future-skin` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| `/tr/isler/future-skin` | Masaüstü | 100 / 100 / 100 | 0,2 sn | 0 |
| `/tr/hizmetler/icerik-studyosu` | Mobil | 99 / 100 / 100 | 2,0 sn | 0 |
| `/expertise/ai-food-commercials` | Mobil | 100 / 100 / 100 | 1,7 sn | 0 |
| `/work/bigger-than-hunger` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| `/ai-lab/burger-was-a-blockbuster` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| `/ai-lab` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| `/tr/ai-lab/stil-dunyadan-uzun-yasasa` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| `/tr/ai-lab/stil-dunyadan-uzun-yasasa` | Masaüstü | 100 / 100 / 100 | 0,2 sn | 0 |
| `/tr/ai-lab/kahve-dunyayi-uyandirsa` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| `/tr/ai-lab/kahve-dunyayi-uyandirsa` | Masaüstü | 100 / 100 / 100 | 0,2 sn | 0 |
| `/tr/ai-lab/marsta-moda` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| `/tr/ai-lab/marsta-moda` | Masaüstü | 100 / 100 / 100 | 0,2 sn | 0 |
| `/ai-lab/gravity-disappeared` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| `/capabilities/ai-filmmaking` | Mobil | 100 / 100 / 100 | 1,6 sn | 0 |
| `/start-a-project` | Mobil | 100 / 100 / 100 | 0,9 sn | 0 |
| Müşteri paneli, Genel Bakış | Mobil | 100 / 100 / 100 | 1,0 sn | 0 |
| Müşteri paneli, Projeler | Mobil | 99 / 100 / 100 | 2,1 sn | 0 |
| Müşteri paneli, Projeler | Masaüstü | 100 / 100 / 100 | 0,4 sn | 0 |
| Müşteri paneli, Arşiv (2.117 gerçek dosya) | Mobil | 90 / 100 / 100 | 2,0 sn | 0 |
| Müşteri paneli, Belgeler | Mobil | 100 / 100 / 100 | 1,6 sn | 0 |
| Yönetim, Yeni müşteri paneli | Mobil | 100 / 100 / 100 | 0,6 sn | 0 |
| Yönetim, müşterinin sayfası | Masaüstü | 100 / 100 / 100 | 0,2 sn | 0 |

- Ana sayfanın mobil performansı önceki bir ölçümde 92 çıkmıştı. Puan bilgisayarın o anki yüküne göre oynar.
- **SEO puanı yerelde 66–69.** Tek neden, sitenin yerel adresi arama motorlarına bilerek kapatması. Gerçek alan adında bu engel kalkıyor. Bunu gerçek adres ayarlarıyla çalıştırılan bir derlemede gördük, puanı ise orada ölçmedik.
- INP yalnızca gerçek ziyaretçilerle ölçülebilir. Hedef 200 ms altı, yayından sonra Search Console’dan izleyin.
- Bu sayılar yerel ağdan. Gerçek sunucuda LCP daha yüksek olacaktır.
- Yavaş bağlantıda (400 kbit/sn, 400 ms gecikme, telefon) başlık 2,3–2,4 saniyede görünüyor ve film indirilmiyor.

## Yazı ölçeği ve yeni görsellerden sonra (26 Aralık 2026)

Bütün testler yeni derlemede baştan çalıştırıldı. Hız ölçümü ana sayfa, `/work`, iki vaka ve bir AI Lab sayfasında yenilendi; tablodaki diğer üç satır önceki derlemeden. Safari motorunda yeni filmler altı sayfada oynatılarak bakıldı.

Bu turda bulunup düzeltilenler:

- Küçülen yazılarla ana sayfadaki süreç düğmeleri telefonda 22 piksele inmişti, 30 piksel oldu. Hareketli sürümdeki dokunma hedefleri için yeni test eklendi.
- Tam ekran görseller dik telefonda bulanıktı, artık büyük sürüm isteniyor.
- Görseller 30 gün önbellekte kaldığı için adreslere sürüm eklendi, birim testi sürümü dosyayla karşılaştırıyor.

## Marka filmleri eklendikten sonra (27 Aralık 2026)

- O günkü 19 filmin HD ve küçük sürümü (38 dosya) baştan sona hatasız çözüldü, hepsinde ses var
- Oynatıcı, altyazı ve klavye Chrome’da otomatik testle; Safari motorunda iki marka filmiyle denendi
- O günkü 16 marka sayfasının açılışına masaüstünde, 6 tanesine telefonda tek tek bakıldı
- Lighthouse yalnızca ana sayfa, `/work` ve iki marka sayfası için yenilendi, tablodaki diğer satırlar önceki derlemelerden

Bulunup düzeltilenler: açık renkli filmlerde menü zor okunuyordu, altyazı dik telefonda düğmelerle çakışıyor ya da kesiliyordu (artık oynatıcı kendisi çiziyor), dar telefonda uzun sektör adları sayfayı 2 piksel taşırıyordu, film düğmelerinin ekran okuyucu adı görünen yazıyla uyuşmuyordu, Netflix filmi telefonda iki kişinin arasını gösteriyordu.

**Denenmedi:** Altyazı metinlerini bir insan dinleyerek kontrol etmedi. Filmler gerçek bir sunucuda ve yavaş bağlantıda oynatılmadı.

## AI Lab hazırlık bölümü ve yeni filmlerden sonra (27 Aralık 2026)

- Bütün testler temiz bir derlemede baştan çalıştırıldı
- Yeni bölüm Türkçe ve İngilizce, masaüstünde ve telefon boyutunda açıldı; yerçekimi, su, çikolata, Deichmann, AI Lab listesi ve Dark Matter sayfalarına baştan sona bakıldı
- Yeşil Işık filminin yüz, ten ve kumaş kareleri %100 büyütmede kontrol edildi, döngü filmleri kare kare incelendi
- Yenilenen sekiz filmin HD ve küçük sürümü (16 dosya) baştan sona hatasız çözüldü
- Safari motorunda Yeşil Işık sayfası 1440 ve 390 pikselde açıldı, film 1080p ve sesli oynadı, konsolda hata çıkmadı
- Lighthouse ana sayfa, Yeşil Işık ve yerçekimi sayfalarında yenilendi, tablodaki diğer satırlar önceki derlemelerden

Bulunup düzeltilen: ana sayfadan başka bir sayfaya geçerken bir kaydırma olayı geç gelirse konsola hata düşüyordu (`Hero`, `Process`). Eski kodda hatayı her seferinde yakalayan bir test eklendi.

**Denenmedi:** Yeşil Işık filminin sesini bir insan dinlemedi. Ses yalnızca ölçüldü: 15 saniyenin hiçbir yerinde kesilmiyor, ışığın yandığı an ile “tık” sesi aynı karede.

## Kahve ve Mars filmleri, müzik ve sayfa sonu logosundan sonra (27 Aralık 2026)

- Bütün testler son derlemede baştan çalıştırıldı
- Kahve ve Mars sayfalarına 1440 ve 390 pikselde baştan sona bakıldı. İki film Safari motorunda 1080p ve 720p, sesli oynadı, konsolda hata çıkmadı
- Müzik döngüsünün dikişi ölçüldü: döngünün başı ile sonundan sonrası arasındaki fark −83 dB, duyulmaz. Seviye 96 saniye boyunca 1 dB içinde
- Showreel’in dört dosyasından ses kanalı çıkarıldı, görüntüsü kare kare aynı kaldı. Birim testi ses kanalı geri gelirse uyarıyor
- Müzik Safari motorunda, Safari’nin varsayılan ses kuralıyla da denendi: tıklamadan önce sessiz, showreel açılınca susuyor, kapanınca dönüyor
- Sayfa sonundaki logo beş pencere biçiminde ölçüldü: tam, hareketsiz ve pencerenin içinde
- Lighthouse ana sayfa, kahve ve Mars sayfalarında yenilendi, tablodaki diğer satırlar önceki derlemelerden

Bulunup düzeltilenler: müzik, ilk tıklamayla açılan bir filmin altından kısa süre duyulabiliyordu. Kapalıyken müzik düğmesi dört minik noktaya dönüşüyordu, artık üstü çiziliyor. Tarayıcının sese izin verip vermediğini yoklayan minik dosya erken silindiği için konsola hata düşüyordu; hatayı yakalayan test eklendi.

**Denenmedi:** Müziği ve iki filmin sesini bir insan dinlemedi, yalnızca ölçüldü. Gerçek bir iPhone’da müzik denenmedi.

## Wake the World yenilendikten sonra (27 Aralık 2026)

- Bütün testler son derlemede baştan çalıştırıldı. Yeni birim testi, her konsept görselinin nasıl üretildiğinin doğru yazıldığını denetliyor. Yeni tarayıcı testi, proje sayfasındaki filmin sessiz döndüğünü, üç günaydın satırını ve üç eskizi arıyor
- Proje sayfasına 1440 ve 390 pikselde baştan sona, işler listesine 1440 pikselde bakıldı. Başlık filmin dört anında, karanlıkta da güneş doğunca da okunuyor
- Filmin ilk ve son karesi karşılaştırıldı: en büyük fark 255 üzerinden 4. Başa dönüş karanlıkta
- Site için sıkıştırılan iki sürümün renkleri Dreamina’dan gelen filmle ölçülerek karşılaştırıldı, fark 255 üzerinden 1’in altında
- Showreel’in iki kurgusu yeni kahve sahnesiyle yeniden yapıldı, dört dosyada da ses kanalı yok
- Film Safari motorunda 1440 ve 390 pikselde 1080p oynadı ve başa döndü. Konsolda hata, sayfada kırık görsel çıkmadı
- Aynı görselleri kullanan yemek reklamı sayfasına (1440 ve 390 piksel) ve maliyet yazısına (1440 piksel) bakıldı
- Lighthouse ana sayfa, proje sayfası ve yemek reklamı sayfasında yenilendi, tablodaki diğer satırlar önceki derlemelerden

Bulunup düzeltilenler: 21:9 panoda güneşin üstü, kare kadrajda kadının saçı kesiliyordu. Tepeden kahve karesindeki küçük üretim izi silindi. Eritmeyle başa dönen döngüde güneş gri bir hayalet bırakıyordu, artık karanlıktan geçiyor. Beş konsept projede yıl 2025 yazıyordu; hepsi Aralık 2026’da üretildiği için 2026 oldu.

## Future Skin yenilendikten sonra (27 Aralık 2026)

- Bütün testler son derlemede baştan çalıştırıldı. Tarayıcı testi artık Future Skin sayfasında da filmin sessiz döndüğünü, metni ve üç eskizi arıyor
- Future Skin ve After Earth sayfalarına 1440 ve 390 pikselde, otomobil sayfasına ve Türkçe ana sayfaya 1440 pikselde baştan sona bakıldı. Başlık filmin dört anında, karanlıkta da gün ışığında da okunuyor
- Aynı görselleri kullanan İçerik Stüdyosu sayfasına, güzellik yazısına, güzellik uzmanlık sayfasına ve işler listesine bakıldı
- Üretilmiş on üç döngünün akışı, başa dönüşü ve rengi ölçüldü. Site için sıkıştırılan sürümlerin rengi asıllarından 255 üzerinden en çok 0,7 ayrılıyor
- Showreel’in iki kurgusu yeni filmlerle yeniden yapıldı, dört dosyada da ses kanalı yok, boyutları neredeyse aynı
- Safari motorunda Future Skin ve ana sayfa 1440 ve 390 pikselde, After Earth 1440 pikselde açıldı: filmler sessiz oynuyor ve başa dönüyor, hata ve bozuk görsel yok
- Lighthouse ana sayfa, Future Skin ve İçerik Stüdyosu için yenilendi, tablodaki diğer satırlar önceki derlemelerden. İçerik Stüdyosu’nun ilk açılışında sunucu yeni görseli o anda hazırladığı için sonuç 95 puan ve 2,9 saniyeydi; hazır olunca iki ölçümde de 99 ve 2,0

Bulunup düzeltilenler:

- Seedance 2.5 her dört karenin birini iki kez gösteriyordu. Future Skin’de düşen damla, After Earth’te eşarp takılıyordu. Kareler gerçek zamanlarına oturtuldu: After Earth’te 36 tekrar vardı, kalmadı; Future Skin’de 42 tekrar 5’e indi, kalanlar neredeyse duran görüntüde
- Future Skin’de gün ışığı düzgün değil, dört karede bir basamak basamak yükseliyordu ve gökyüzü hafifçe titriyordu. En büyük adım diğerlerinin on katıydı, şimdi eşitler
- After Earth ve otomobil filmleri altı saniyede bir başa dönerken belirgin biçimde sıçrıyordu; parfüm, hamburger, yerçekimi, Kakao Prime ve su filmlerinde daha hafifi vardı. Yedisinin döngüsü kapatıldı
- Sıkıştırma ayarı yüzünden döngülerin ve showreel’in karanlık sahnelerinde doku iki saniyede bir hafifçe zıplıyordu
- Future Skin, After Earth ve otomobilin duran görseli filmin ilk karesinden 6–10 piksel kayıktı, film başlarken görüntü zıplıyordu
- Eriyerek başa dönen döngüde omuz nefes aldığı için ufuk çift görünüyordu, film artık duran ilk kareye dönüyor
- Bazı filmlerde renk bilgisi eksikti, tarayıcı küçük sürümlerin rengini yanlış tahmin edebilirdi. Bilgi eklendi, görüntü değişmedi

Bilinen sınır: AI Lab’deki **Yeşil Işık** döngüsü bir kurgu olduğu için başa kesmeyle dönüyor.

## Dört marka kaldırıldıktan ve açılış yenilendikten sonra (27 Aralık 2026, akşam)

- Dört markanın eski sayfaları (EN ve TR) ve medya dosyaları 404 dönüyor. Site haritasında, sayfalarda, derlenmiş kodda ve yerel veritabanında adları geçmiyor. Bunun için kalıcı test eklendi
- Açılış filminin yalnızca müşteri filmlerinden kesildiğini, ana sayfadaki sıranın dört markayla başlayıp yapay zekâ filmleriyle sürdüğünü birer test denetliyor
- Açılıştaki yazıların karşıtlığı filmin 17 anında ölçüldü: 1440 × 900 (EN ve TR), 1920 × 1080 ve 390 × 844. En düşük değerler başlıkta 3,55 (gereken 3), menüde 4,86 (gereken 4,5)
- Yeni açılış ve showreel baştan sona hatasız çözüldü, ikisi de sessiz. Açılış 17,2 sn (4,4 MB, telefonda 1,5 MB), showreel 52,4 sn (14,7 MB, telefonda 3,1 MB)
- Safari motorunda açılış (masaüstü ve telefon boyutu), döngünün başa dönüşü, showreel oynatıcısı ve İşler sayfasındaki marka listesi denendi, hata çıkmadı
- Lighthouse ana sayfa, `/work` ve `/work/deichmann` için yenilendi, tablodaki diğer satırlar önceki derlemelerden

Bulunup düzeltilenler: garajdaki neon tabela başlığın arkasına denk gelip yazıyla karışıyordu, English Home’un dikey karesinde logo yarıda kesiliyordu, sekiz işin sayfasında “Sıradaki proje” benzer işlerde ikinci kez çıkıyordu, geniş kartlarda Deichmann, OTTO, Netflix ve English Home oyuncularının başı üstten kesiliyordu.

**Eskiden kalan bir hata da bulundu:** Bir sayfa yayındayken yenilendikten sonra dil düğmesinin adresi, adı çevrilmiş sayfalarda (hizmet, uzmanlık, AI Lab, yazı) 404’e gidiyordu. Normal tıklama çalışıyordu; yeni sekmede açan ziyaretçi ve arama motoru hata görürdü. Artık öteki dilin adresiyle gelen herkes doğru sayfaya yönleniyor. Uçtan uca testler hem yeni derlemede hem yenilenmiş sayfalarda çalıştırıldı, bunun için kalıcı test eklendi.

## İletişim bilgileri girildikten sonra (27 Aralık 2026, gece)

- Adres, telefon ve e-posta iki dilde de iletişim ve stüdyo sayfalarında, alt bilgide, yasal metinlerde ve arama motoru verisinde görünüyor. Örnek adres hiçbir sayfada kalmadı.
- Sitenin gönderdiği e-postaların sonunda da aynı bilgiler var. Yerelde dosyaya yazılan e-postalarla denendi, gerçek gönderim yapılmadı. `hello@blink-istanbul.com` kutusunun açık olup olmadığı denenmedi.
- Panelde değiştirilen adres siteye hemen yansıyor (kalıcı test).
- Masaüstü, tablet ve telefon genişliğinde sayfalara bakıldı: taşma yok, bağlantılar dokunmak için yeterince aralıklı.

## “Tanışalım” bağlantısı ve hazır konu satırından sonra (28 Aralık 2026)

- 130 sayfanın hepsinde üst menüdeki bağlantı `hello@blink-istanbul.com` adresine ve hazır konuya gidiyor: Türkçede “İşin tuhafı, hâlâ tanışmıyoruz”, İngilizcede “Strangely, we’ve never met”. Telefon menüsünde de öyle, menüde forma giden bağlantı kalmadı (kalıcı test).
- Türkçe harfler ve kesme işareti bağlantıda bozulmuyor: Apple’ın adres çözümleyicisi alıcıyı ve konuyu doğru okuyor. Üst menü ve telefon menüsü Safari motorunda da denendi.
- Telefon menüsünde iki eski kusur bulundu ve giderildi, ikisi için de kalıcı test var. Büyük satırlarda klavye odağı görünmüyordu. Hareketi azaltılmış telefonda hızlı çift dokunuşun ikincisi alttaki sayfaya geçiyor, orada bir düğme varsa formu açabiliyordu.
- Bu turda testler iki parça halinde aynı anda çalıştırıldı. Davet testi önce kaldı, çünkü erken biten parçanın temizliği geçici kullanıcısını sildi; tek başına yeniden çalıştırılınca geçti. Testleri bölmeden, tek seferde çalıştırın.
- Denenmedi: posta uygulamasının gerçekten açılması (testler bu son adımı bilerek durduruyor) ve iletinin posta kutusuna ulaşması.

## Müşteri Paneli düğmesi ve kullanıcı adıyla girişten sonra (28 Aralık 2026, gece)

- Düğme ve panel Türkçe sayfada 1440, 1024, 768, 844 (yatay telefon), 390 ve 320 piksel genişlikte, İngilizce sayfada 1440 piksel genişlikte gözle de kontrol edildi: taşma yok, hata mesajı çıkınca düğme yerinden oynamıyor. Üst menü iki dilde 1024 ile 1440 piksel arasında 53 genişlikte ölçüldü, hiçbir yazı alt satıra inmiyor ya da üst üste binmiyor.
- Safari motorunda da denendi. Orada hata mesajının ikinci satırı düğmeyi 16 piksel aşağı itiyordu, giderildi.
- Tarayıcının kendiliğinden doldurduğu alanlar artık açık maviye boyanmıyor, sitenin renginde kalıyor.
- Üretim ayarlarıyla ayrı bir derleme taklit bir Supabase sunucusuna bağlandı. Davet e-postasına kullanıcı adı gidiyor, davet bağlantısı şifre ekranını açıyor, yeni şifreyle giriliyor, unutulan şifre kullanıcı adıyla istenebiliyor, aynı davet bağlantısı ikinci kez çalışmıyor. **Gerçek Supabase hesabıyla denenmedi.**
- Üst menüye giren küçük form iki eski form testini şaşırttı. Testler artık yalnızca sayfanın kendi formuna bakıyor, formlarda bir hata yoktu.
- Hız düğmeden sonra yeniden ölçüldü: ana sayfa telefonda 99 / 100 / 100 (LCP 0,9 sn), masaüstünde 100 / 100 / 100 (LCP 0,2 sn), CLS ikisinde de 0.

## Yeni müşteri panelinden sonra (28 Aralık 2026, sabaha karşı)

- Dört sekme, giriş sayfası ve yönetimdeki proje sayfası 1440 ile 320 piksel arasında altı genişlikte gözle kontrol edildi: taşma ve konsol hatası yok.
- Safari motorunda 1440 ve 390 piksel genişlikte giriş yapılıp dört sekme kullanıldı: takvimde ay değiştirme, film, fotoğraf görüntüleyici, seçim, PDF. Açılır listenin orada farklı görünmesi giderildi.
- **Google Drive, gerçek hesapla denenmedi.** Bunun yerine Google’ı taklit eden yerel bir sunucuyla uçtan uca denendi: klasörü deneme ve bağlama, paylaşılmamış klasörün reddi, küçük görseller, film akışı, ZIP, Google Dokümanı’nın PDF olarak gelmesi, başka müşterinin hiçbirine ulaşamaması. Google cevap vermezse sayfa açık kalıyor ve durumu söylüyor. Müşterinin gördüğü sayfada Google adı ya da bağlantısı geçmiyor.
- Anahtar aracı (`npm run drive:connect`) uydurma bir anahtarla denendi. Google reddetti, araç bunu söyledi ve hiçbir dosyayı değiştirmedi.
- Hız, girişli sayfalarda (performans / erişilebilirlik / en iyi uygulamalar): Genel Bakış telefonda ve masaüstünde 100 / 100 / 100, Projeler telefonda 100 / 100 / 100, Belgeler telefonda 95 / 100 / 100, Arşiv telefonda 93 / 100 / 100, masaüstünde 98 / 100 / 100. CLS hepsinde 0.

## Panel sadeleştikten sonra (28 Aralık 2026, sabah)

- Genel Bakış, Arşiv, Belgeler ve proje sayfası 1440 ve 390 piksel genişlikte gözle kontrol edildi: taşma ve konsol hatası yok. 63 fotoğraflı bir klasöre ve uzun adlara 1024 ve 320 pikselde de bakıldı. Hiç dosyası ve devam eden projesi olmayan müşteri ile cevap vermeyen klasör ayrıca denendi.
- Safari motorunda 1440 ve 390 pikselde giriş yapılıp aynı sayfalar kullanıldı: film oynuyor, fotoğraf ve PDF açılıyor, dosya iniyor.
- **Google Drive yine gerçek hesapla denenmedi.** Yeni listeler Google’ı taklit eden yerel sunucuyla baştan sona denendi: paylaşılmamış klasörün reddi, bağlama, film, fotoğraf, indirme, Google Dokümanı’nın PDF olarak açılması, başka müşterinin 404 alması, Google’ın cevap vermemesi.
- Hız, girişli sayfalarda (performans / erişilebilirlik / en iyi uygulamalar): Genel Bakış telefonda ve masaüstünde 100 / 100 / 100, Belgeler telefonda 100 / 100 / 100, Arşiv telefonda 92 / 100 / 100, masaüstünde 100 / 100 / 100. CLS hepsinde 0. Arşiv’de başlık hemen, liste klasör okununca geliyor; telefon puanını düşüren 3,4 saniyelik LCP bu ikinci adım.

Bulunup düzeltilenler:

- Dosyalara ulaşılamadığını söyleyen cümle alt satıra inmiyor, sayfayı telefonda 152 piksel yana taşırıyordu. Giriş ekranının iki uyarısı da aynı biçimi kullanıyordu. Kalıcı test eklendi.
- Büyük logonun alt kıvrımından yaklaşık bir piksel eksikti, çünkü tarayıcı kutunun kenarını tam piksele yuvarlıyor. Panel, giriş ekranları ve site menüsündeki logolar artık tam. 15 yerde ölçüldü, kalıcı test eklendi.
- “Reklam Filmi” gibi Türkçe proje adları büyük harfte noktasız çıkıyordu (FILMI). Dil artık Türkçe harflerden ve sık geçen sözcüklerden anlaşılıyor. Hiçbir ipucu taşımayan adlarda, örneğin tek başına “Derin”, yine noktasız kalabilir.
- Film testi bir kez kaldı, çünkü başka bir testin o anda silinen geçici klasörüne bakıyordu. Site doğru davranmıştı, test düzeltildi.

## Gerçek Google hesabına bağlandıktan sonra (28 Aralık 2026, sabah)

- Hizmet hesabının anahtarını Google kabul etti, Drive API cevap veriyor, Yönetim → Ayarlar “Bağlı” diyor. Kuruluşun anahtar yasağı geri açıldıktan sonra da anahtar çalışıyor.
- Anahtar yalnızca `.env.local` dosyasında ve dosyayı yalnızca bilgisayarın sahibi okuyabiliyor. Tarayıcıya giden dosyalarda ve Ayarlar sayfasında yok, dosyanın adresi 404 dönüyor.
- **Gerçek bir klasörle henüz denenmedi**, çünkü hizmet hesabıyla paylaşılmış bir klasör yok.
- Bütün testler gerçek anahtar takılıyken yeniden çalıştırıldı: `npm test` 127 / 127, uçtan uca 118 / 118.
- İlk iki tam çalıştırmada birer test kaldı: Genel Bakış ve Arşiv. İkisinin de nedeni aynıydı: yönetim testinin geçici projesi, o sırada müşterinin gördüğü sayfayı satır satır denetleyen testlere karışıyordu. Gerçek Google’a sorulan sorular o testi uzattığı için artık daha sık denk geliyorlar. Site doğru davranmıştı. Geçici proje öteki demo müşteriye taşındı ve çakışan beş test aynı anda üçer kez geçti.

## İlk iki gerçek müşteri açıldıktan sonra (28 Aralık 2026, sabah)

- Gerçek Drive klasörleriyle denendi: Mandal Ajans yalnızca Ankol, BizBize 2025, BizBize 2026 ve Gourmoji’yi, Kadooglu Holding yalnızca Bizce ve Kadoo’yu görüyor. Öbür müşterinin klasörü, onun içindeki bir klasör ve ikisini saran BLINK CLIENT PANEL klasörü iki hesapla da 404 dönüyor.
- Yönetim panelinde beş yanlış bağlama denendi (öbür müşterinin klasörü, onun içindeki klasörler, sözleşme olarak kendi alt klasörü, paylaşılmamış üst klasör). Beşi de nedeni yazılarak reddedildi, bağlantılar değişmedi.
- Sitenin hesabı klasörleri yalnızca okuyabiliyor, üst klasörü hiç göremiyor.
- **İlk gerçek dosya:** Ankol klasörüne konan 703 KB’lık fotoğraf, konduktan bir dakika sonra Arşiv’deydi. Önizlemesi açıldı, indirilen dosya Drive’dakiyle bire bir aynı çıktı. Aynı adres Kadooglu Holding hesabıyla 404, oturumsuz 401 döndü.
- Dolu arşiv örnek dosyalarla denendi: alt klasörler, ara başlıklar, PDF ve 2.500 dosyalık bir arşiv düzgün göründü, örnekler sonra silindi.
- `npm test` 131 / 131, uçtan uca 119 / 119. Önceki iki çalıştırmada birer test kalmıştı. İlkinde yönetim testi, içindeki bir klasör ayrıca bağlı olan demo klasörünü kullanıyordu ve yeni “dosya iki kez listelenmez” kuralına takıldı. İkincisinde yeni test, klasörünü demo sürücü onu görmeden istemişti. İki test düzeltildi; ikincisi sırasında demo sürücünün o anda silinen bir dosyada takılması da giderildi.
- `npm run db:reset`, gerçek müşteriler varken durduğu doğrulanarak değiştirildi. Silmeyen bir kopyayla denendi.

## Arşiv, Mac’teki gibi aşağı açılan klasörlere dönüştükten sonra (28 Aralık 2026, sabah)

- **Gerçek arşivle:** Kadooglu Holding’in WorldFood klasöründe o sırada 1.391 dosya ve 15 iç klasör vardı, en derini dört kat. Hepsi Drive’daki düzeniyle göründü. 947 MB’lık film (7 dakika 47 saniye) sayfada oynadı ve ileri sarıldı, fotoğraflar açıldı, indirme gerçek dosya adıyla başladı. Üç dosyanın adresi Mandal Ajans hesabıyla 404, oturumsuz 401 döndü.
- **Okuma süresi:** O arşivin sayfası ilk açılışta 6-7 saniye sürüyordu. Şimdi ilk açılış 2,4-3 saniye, sonraki yenilemeler 1,3 saniye, yarım dakika içinde yinelenenler 0,1 saniye. Site artık bildiği bütün klasörleri Google’a aynı anda soruyor.
- **Açılma:** 436 fotoğraflı klasör açılırken en uzun kare 19 milisaniye, takılma yok. “Hareketi azalt” ayarında klasör hemen açılıyor.
- **Çok büyük arşiv:** 3.000, 6.000 ve 10.000 örnek dosyayla sayfa masaüstünde 0,25 / 0,69 / 0,85 saniyede, dört kat yavaşlatılmış işlemcide 0,53 / 0,83 / 1,38 saniyede hazırdı. Sınır bu yüzden 3.000’den 10.000 dosyaya çıktı.
- **Kullanım:** Tıklama, sağ ve sol ok, Enter, Option ile tıklama, yenileme, başka sekmeye gidip dönme ve fotoğraflar arasında gezinme denendi. 1440, 390 ve 320 piksel genişlikte yana taşma ve konsol hatası yok. Klasörlerin Drive’daki kimlikleri sayfada yer almıyor.
- **Safari motorunda** 1440 ve 390 piksel genişlikte demo müşteriyle aynı şeyler denendi: açma, kapatma, oklar, Option ile tıklama, fotoğraf önizleme. Görünüm Chrome’dakiyle aynı, konsolda hata yok.
- **Hız** (performans / erişilebilirlik / en iyi uygulamalar): 1.391 dosyalık arşiv telefonda ve masaüstünde 100 / 100 / 100. Demo müşterinin arşivi telefonda 93 / 100 / 100, masaüstünde 100 / 100 / 100. CLS hepsinde 0.
- `npm test` 136 / 136, uçtan uca 119 / 119. Önceki tam çalıştırmada bir test kalmıştı: açtığı klasör öteki satırları aşağı kaydırınca yanlış satıra tıklıyordu. Site doğru davranmıştı, test düzeltildi.
- Drive’daki klasör adlarından biri (“seçki”) Mac’ten geldiği için harfleri ayrık yazılmıştı. Site adları artık tek biçime çeviriyor.
- Panelin Arşiv ve Belgeler listeleri JavaScript kapalıyken gelmiyor, çünkü klasör okunurken sayfaya sonradan akıyorlar.

## Yönetim panelinden müşteri açma, logo ve klasör indirmeden sonra (28 Aralık 2026)

- **Klasör indirme, gerçek Drive ile:** Kadooglu Holding’in bir klasörü (12 fotoğraf, 14,4 MB) yayın derlemesinde indirildi, açılan 12 dosya tek tek indirilenlerle bire bir aynı çıktı. Aynı adres öbür müşterilere 404, oturumsuz 401, ekibe 404 döndü.
- **Hız:** Son derlemede 1.378 fotoğraflı klasör 39 saniye boyunca saniyede 8,1 MB, 947 MB’lık filmin klasörü 14 saniye boyunca 9,7 MB hızla geldi. Aynı sabah geliştirme sürümünde 2,5-3,4 MB ölçülmüştü; farkın nedeni ayrıca aranmadı. İki klasörün büyüklüğü (946,8 MB ve 49,6 GB) tarayıcıya önceden bildirildi. **50 GB’lık klasör baştan sona indirilmedi**, bu hızlarla 1,5-5 saat sürer.
- **ZIP’in kendisi:** 4,4 GB’lık bir deneme arşivi `unzip`, `ditto`, `bsdtar` ve Mac’in Arşiv İzlencesi ile hatasız açıldı, Türkçe adlar doğru. Bağlantı ortasından kesildi, Chrome indirmeyi kaldığı yerden tamamladı.
- **Logo:** 21 deneme dosyasına tek tek bakıldı: beyaz kâğıtta JPG, saydam PNG, SVG, yalnızca siyah, lacivert, renkli kare, renk geçişli ve gölgeli. Hepsi 0,6 saniyenin altında hazır oldu. Çok geniş, çok dar ve çok küçük logolar birim testinde. Bilinen sınır: beyaz kâğıttaki bir JPG’de renkli karenin içindeki beyaz harf de silinir, harf koyu görünür. Önizleme bunu gösterir, saydam zeminli dosyalarda olmaz.
- **Bulunup düzeltilenler:** Beyaz zeminli SVG’lerin zemini kalıyordu. “Şifre öner”, kullanıcı adı rastlantıyla içinde geçen bir şifreyi önerip sonra kabul etmeyebiliyordu. Yönetim tablolarındaki müşteri bağlantısı düz yazıdan ayırt edilmiyordu (karşıtlık 2,93:1, artık altı çizili). Telefonda müşteri sayfası yana taşıyordu. Safari motorunda formun bölüm çizgileri çıkmıyordu. Panelden silinen demo müşteriler site yeniden açılınca geri geliyordu.
- **Safari motorunda** yeni müşteri sayfası, müşterinin sayfası ve müşteri paneli 1440 ve 390 pikselde açıldı, yana taşma yok, Arşiv klasörleri çalıştı. Formlar orada doldurulmadı.
- Panelden şifreyle hesap açma, yeni şifre ve silme için Supabase’e giden istekler taklit bir sunucuyla denetlendi (`tests/unit/supabase-auth.test.ts`). Gerçek Supabase ile denenmedi.
- `npm test` 192 / 192, uçtan uca 124 / 124. Önceki tam çalıştırmada iki test kalmıştı. Biri yukarıdaki karşıtlık kusurunu buldu; öbüründe testin beklentisi yanlıştı, “Social” klasörü “Films” klasörünün içindeydi ve ZIP’te de oradaydı.

## Panellerin girişleri ayrıldıktan sonra (28 Aralık 2026)

- **Bildirilen durum:** Yönetim paneline girmek isteyen kişi müşteri paneline düşüyordu. Aynı tarayıcıda Kadooglu Holding’in oturumu açık kalmıştı ve site iki panel için tek oturum tutuyordu. Aynı durum yeni sürümde baştan oynatıldı: müşteri oturumu açıkken `/admin` artık yönetim girişini açıyor, girişten sonra iki panel yan yana açık kalıyor, yenilenince de.
- Üç yeni test bunu kalıcı olarak deniyor: iki panelin ayrı oturumu, yönetim girişine yazılan müşteri hesabı ve kendiliğinden açılan giriş sayfasının dili.
- **Yayındaki giriş sistemiyle:** Taklit bir Supabase sunucusu ve gerçek bir alan adı ayarıyla iki panel yan yana açık kaldı, ikisi de oturumunu kendi yeniledi, birinden çıkmak ötekini ve aynı hesabın başka bilgisayardaki oturumunu kapatmadı. Davet, unutulan şifre ve kullanılmış bağlantı yeniden denendi. Gerçek Supabase ile denenmedi.
- **Testler artık ayrı bir kopyada çalışıyor.** İlk tam çalıştırmada üç test kaldı. Nedeni site değildi: testler, o sırada panelde çalışan kişiyle aynı veritabanını kullanıyordu. Silinen bir demo proje ve değişen bir hesap dili testleri şaşırttı. `npm run test:e2e` artık sitenin geçici bir kopyasını kendi veritabanıyla derleyip orada deniyor.
- **Bulunup düzeltilenler:** Türkçe panelde iki sayfa dar ekranda yana taşıyordu: Talepler sayfasının süzgeci 1024 pikselde, içerik düzenleyici 320 pikselde. Genişlik ve erişilebilirlik testi bu yüzden iki panelde de artık Türkçe sayfaları da açıyor.
- **Kod yeniden okunurken bulundu:** Yönetim girişine müşteri hesabı yazılınca sayfa uyarıyor, ama o tarayıcıda açık olan müşteri oturumunu da kapatıyordu. Artık şifre, oturumlara dokunmadan sınanıyor.
- **Paneldeki gerçek kayıtlarda bulundu:** Kayıtlar sayfası sıra numarasını yazı gibi sıralıyordu. 999 kaydı geçince en yeni satırlar en üstte değil, sayfalarca aşağıda kalıyordu. Düzeltildi.
- Bu iki kusurun testleri önce hatalı sürümde çalıştırıldı ve orada kaldı, düzeltilmiş sürümde geçti.
- **Takılan bir istek:** Bir çalıştırmada tek bir dosya isteği 10 saniyede cevap alamadı. Nedeni testlerin deneme sürücüsüydü: her istekte bütün klasör ağacını tek tek okuyor, her okuma o sırada hazırlanan görsellerin arkasında bekliyordu. 480 görsel hazırlanırken bir dosyanın en uzun beklemesi 20,5 saniyeden 1,1 saniyeye indi. Google Drive klasörleri bu yoldan okunmaz.
- **Kopan veritabanı bağlantısı:** Boştaki bağlantı koparsa site bunu artık tek satırla kaydediyor ve yenisini açıyor. Çalışan sitede altı bağlantı bilerek kesildi, sonraki istekler 200 döndü.
- **İki büyük klasör aynı anda:** Kadooglu Holding’in 5,2 GB ve 50,6 GB’lık iki klasörü yayın derlemesinde yan yana 25 saniye indirildi. Akış kesilmedi, en uzun duraklama 1,2 saniye. Sonuna kadar indirilmedi.
- `npm test` 194 / 194. Uçtan uca 132 testin 131’i tek çalıştırmada geçti. Kalan biri, herkese açık sayfaların 1024 piksel testi, 120 saniyelik süreyi aştı: bilgisayar o sırada başka işlerle doluydu. Aynı derlemede tek başına 10 saniyede geçti, sınır 240 saniyeye çıkarıldı.

## Proje takibinden sonra (28 Aralık 2026, öğleden sonra)

- **Yönetim:** Standart adımlar, elle yazılan ve yapıştırılan işler, durum, aşama, sıra (fareyle, klavyeyle ve düğmelerle), günler, sorumlu, açıklama, bağlantı, silme ve vazgeçme tarayıcıda denendi. Bitişten sonra başlayan bir iş, `https` olmayan bir bağlantı ve 0026 gibi bir yıl geri çevriliyor, yazılanlar formda kalıyor.
- **Müşteri:** Yüzde, aşamalar, sizi bekleyen işler, güncellemeler ve planın üç görünümü denendi. **Müşterinin gördüğü** sayfası müşterinin ekranıyla aynı çıktı. Liste, pano ve zaman çizelgesi 1440, 1024, 390 ve 320 pikselde yana taşmıyor, erişilebilirlik taraması iki dilde temiz.
- **Yetkiler:** Müşteri yalnızca kendi projesinin planını ve güncellemelerini okuyor, ekipten olmayan kimse bir şey değiştiremiyor. İçerik editörü ikisini de görmüyor.
- **Eski kayıtlar:** Veritabanı değişikliği önce gerçek kayıtların bir kopyasında ve eski düzende yazılmış dokuz işle çalıştırıldı. İşler doğru aşamaya ve duruma yerleşti.
- **Bulunup düzeltilenler:** Bir işin aşaması kaydedilirken sırası da değiştirilirse yeni aşama geri alınabiliyordu; bu artık yavaş bir bağlantı taklit edilerek deneniyor. Bir iş kaydedilirken açılan başka bir işin formu kapanıyordu. Bir işi sürüklemek, açık formdaki kaydedilmemiş yazıyı siliyordu. Yapıştırılan listede “2. kurgu” gibi bir ad numarasını kaybediyordu. Uzun bir projenin zaman çizelgesinde ilk ayın yılı görünmüyordu. Kayıtlar sayfası, e-postası olmayan hesaplar için yer tutucu bir adres gösteriyordu.
- **Yarıda kesilen istek:** Yayın derlemesine gövdesi bitmeden kesilen üç istek gönderildi, sunucu cevap vermeye devam etti.
- **Safari motorunda** müşterinin proje sayfası ve plan düzenleyici 1440 ve 390 pikselde denendi: üç görünüm değişiyor, bir iş düzenlenip başka aşamaya taşındı, veritabanına doğru yazıldı, yana taşma yok. Bulunan kusur: Safari boş bir tarih alanına bugünü yazıyor ve bu gerçek bir tarih gibi koyu görünüyordu. Artık soluk görünüyor, yönetim panelinin bütün tarih alanlarında.
- **Telefonda parmakla** (Chrome’un dokunmatik taklidinde) bir iş başka aşamaya ve geri taşındı, listenin geri kalanı sayfayı kaydırdı. Gerçek telefonda denenmedi.
- `npm test` 220 / 220, uçtan uca 134 / 134, tek çalıştırmada. Bir önceki tam çalıştırmada tek test kalmıştı ve yukarıdaki ilk kusuru o buldu. Tarih alanlarının rengi bundan sonra düzeltildi, panelin 66 testi son derlemede yeniden geçti.

## Projeler aşağı açılan listeye dönüştükten sonra (28 Aralık 2026, akşamüstü)

- **Müşteri:** Projeler kapalı başlıyor, kapalı satırda yalnızca ad ve yüzde var. Başlığın, proje adının ve satırın boyu Arşiv’dekiyle aynı; bunu bir test ölçüyor. Fareyle ve ok tuşlarıyla açılıp kapanıyor, birden çoğu açık durabiliyor, sayfa yenilenince ve başka sekmeden dönünce yerinde kalıyor.
- **Yüzde:** Adetli iş, planı boş proje ve bitmiş proje ayrı ayrı denendi. Yönetimdeki proje listesi ile müşterinin listesi aynı yüzdeyi yazıyor.
- **Veritabanı:** `010_step_pieces.sql` ve Kadooglu Holding’in altı yeni projesi önce gerçek kayıtların bir kopyasında çalıştırıldı, eldeki on bir iş olduğu gibi kaldı. Toplamdan fazla hazır parçayı veritabanı da reddediyor.
- **Genişlikler:** 1440, 1024, 390 ve 320 pikselde, kapalı ve açık hâlde yana taşma yok. Erişilebilirlik taraması 1440, 390 ve 320 pikselde, üç biçimde ve iki dilde temiz.
- **Safari motorunda** 1440 ve 390 pikselde açma, kapama, ok tuşları, üç biçim ve hatırlama denendi, sorun çıkmadı.
- **Bulunup düzeltilenler:** İlerleme çizgisi bazı satırlarda gri çıkıyordu. “16 Ara – 18 Oca 2027” gibi uzun bir tarih sağdan taşıyordu. Tarihi ve sorumlusu olmayan işlerde durum yazısı ortada kalıyordu.
- `npm test` 221 / 221, uçtan uca 134 / 134, tek çalıştırmada.

## Arama motoru çalışmasından sonra (28 Aralık 2026, gece)

- **Denetim:** 130 sayfa ve bütün iç bağlantılar değişiklikten önce ve sonra gezildi, sayılar [SEO_STRATEGY.md](SEO_STRATEGY.md#denetim) içinde. Yönlenen, kırık ya da sahipsiz adres kalmadı.
- **Site haritası:** Geçerli XML, 112 adres, 422 görsel, 64 film. Her adresin tarihi veritabanındaki kaydından geliyor; taslaklar ve gizli ayarlar tarihe karışmıyor.
- **Dil düğmesi** işlerde, hizmetlerde, uzmanlıkta, deneylerde ve yazılarda JavaScript kapalıyken de doğrudan karşılığına gidiyor. Telefon menüsündeki elle denendi.
- **Ayarlar → İletişim:** Eksik haneli posta kodu, açılıştan önceki kapanış, Google Haritalar dışında bir bağlantı ve yanlış yazılmış konum nedeni yazılarak reddediliyor. Doğru girilenler iletişim sayfasında ve arama motorlarının okuduğu veride birlikte çıkıyor, boş olanlar hiçbir yerde görünmüyor.
- **Veritabanı:** `011_home_title.sql` yalnızca hazır gelen ana sayfa başlığını değiştiriyor, panelden yazılmış bir başlığa dokunmuyor. Yerel kayıtların hepsi yerinde kaldı.
- **Bulunup düzeltilenler:** Yeni tarih sorgusu veritabanında hata veriyordu ve dört sayfayı düşürüyordu; birim testleri yakalamamıştı, artık bir veritabanı testi var. İki ayrı türde aynı adı taşıyan sayfalar dil düğmesinde birbirine karışabilirdi.
- **Google’ın kendi denetimi** (Rich Results Test) canlı bir adres istediği için yapılmadı.
- `npm test` 262 / 262 (GitHub anahtarının testleriyle bugün 267). Uçtan uca 135 testten 133’ü tam çalıştırmada geçti. JavaScript’siz sayfa ve bir altyazı testi, bilgisayar başka programlarla doluyken zaman aşımına uğradı; kayıtta tek bir görselin küçültülmesi 19 saniye sürmüştü. Yalnız çalıştırıldıklarında üçer kez, 4 saniyenin altında geçtiler.

## Depoyu ilk kez indiren biri gibi (29 Aralık 2026)

- Depodaki sürüm boş bir klasöre kopyalandı ve yalnızca README izlendi (Mac, Node 26, npm 11). O sürüm demo verilerle açılıyordu: `npm install`, `npm run dev`, `npm run build` ve `npm run start:local` çalıştı, demo hesaplarla yönetim paneline ve müşteri paneline girildi. Bugün aynı kopya önce ayar dosyasını istiyor (aşağıda).
- Kurulumun sonundaki “install scripts” uyarısı siteyi etkilemiyor, veritabanı onlar olmadan da kuruldu.
- **Denenmeyenler:** GitHub’dan indirmenin kendisi bu ağda yavaş olduğu için yarıda bırakıldı, kopya aynı sürümün bu Mac’teki halinden alındı. Windows ve Linux’ta denenmedi.

## Gerçek verilerle (29 Aralık 2026)

Depodaki sürümün temiz bir kopyası, yayındaki sitenin ayarlarıyla. Gerçek projede yalnızca okundu; tek yazma, sonda BLINK’in onayıyla çalıştırılan `share` komutuydu.

- **Bulunan hata:** İlk derleme durdu. 138 sayfa 11 süreçte birden üretilirken her biri veritabanına yeniden soruyor, sıradaki bağlantı 5 saniyelik süreyi aşıyordu. Bu bilgisayardaki veritabanı çok yakın olduğu için burada hiç görülmemişti. Düzeltmeden sonra aynı derleme 27 saniye, sayfaların üretimi 5 saniye.
- Kayıtlar bu bilgisayardakiyle satır satır karşılaştırıldı: tek fark ana sayfanın başlığıydı (`011_home_title.sql`), o da `share` ile eşitlendi. Önce ve sonra alınan yedeklere göre öteki 332 kayıt değişmedi. Yeni `briefs` ve `media` alanları dışarıya kapalı.
- Ardından aynı kopya, verilecek ayar dosyasıyla eksiksiz geçti: `npm run check`, 21 saniyelik derleme, açılış.
- Site haritasındaki 112 adresin hepsi 200. Sayfaların kullandığı görsel, film ve ses dosyalarının hepsi açılıyor.
- Yetki kuralları, her hesabın yerine geçilerek: Kadooglu Holding 1 müşteri ve 7 proje, Mandal Ajans 1 müşteri, kaydı olmayan biri hiçbir şey görüyor.
- Giriş servisi açık, dışarıdan üyelik kapalı, üç hesap girişe hazır. İki Drive klasörü de açılıyor.
- **Barındırma benzeri ortam:** büyük küçük harf ayıran bir diskte `npm ci`, ayarlar dosyada değil ortamda, `VERCEL=1` ile derleme ve açılış. Kilit dosyası Linux paketlerini de içeriyor. En büyük sunucu işlevi 24 MB.
- **Ayarsız kopya:** `npm run dev` ve `npm run build` duruyor ve eksikleri yazıyor, hiçbir değeri göstermiyor. `npm run demo` uydurma müşterilerle açıyor. Gerçek ayarlar dururken demo açılmıyor, `db:seed -- --force` ve `db:reset` çalışmıyor.
- `npm run backup` gerçek projeden 333 kayıt aldı, yedek bu bilgisayarda eksiksiz geri yüklendi.
- `npm run live -- share` taklit bir projede: “hayır” hiçbir şeyi değiştirmiyor, “evet” yalnızca listelediğini yapıyor, ikinci çalıştırma soru sormuyor.

## Müşteri paneli yeniden tasarlandıktan sonra (29 Aralık 2026, akşamüstü)

- **Projeler:** Devam edenler ve bitenler ayrı duruyor, kapalı satır aşamayı, durumu, teslim gününü ve yüzdeyi yazıyor. Açılan projenin işleri aynı sütunlarda. Yazılar Arşiv’inkiyle aynı boyda; bunu bir test ölçüyor.
- **Pano ve zaman çizelgesi** devam eden bütün projeleri bir arada gösteriyor. Bitmiş projenin işleri ikisinde de yok, tarihi olmayan iş çizelgede “Tarihi yok” yazıyor.
- **Genel Bakış:** Bir alana tıklayınca proje listede açık ve görünür olarak geliyor.
- **Uç durumlar** ayrı bir kopyada denendi: hiç projesi olmayan müşteri, tek proje, bitmişlerin yanında çok sayıda proje, çok uzun proje ve iş adları, bir sütunda onlarca iş, iki şirketi birden gören kişi, logosu olmayan müşteri.
- **Genişlikler:** 1920, 1440, 1024, 768, 390 ve 320 pikselde yana taşma yok. Alçak ekranlarda (844 × 390 ve 1440 × 480) sekmeler sayfanın yerini kaplamıyor.
- **Klavye:** Satırlar ok tuşlarıyla açılıp kapanıyor, biçimler oklarla ve Home / End ile değişiyor. Seçilen biçim sayfa yenilenince yerinde kalıyor.
- **Safari motorunda** 1440 ve 390 pikselde Genel Bakış, liste, pano ve çizelge denendi: taşma yok, sütunlar hizada, ok tuşları çalışıyor.
- **Gerçek müşterilerle:** İki panelin dört sekmesi 1440 ve 390 pikselde açıldı, yalnızca bakıldı: taşma ve tarayıcı hatası yok. Kadooglu Holding’in arşivinde 2.117 dosya var.
- **Hız** (performans / erişilebilirlik / en iyi uygulamalar, Kadooglu Holding ile telefonda): Genel Bakış 100 / 100 / 100, Projeler 99 / 100 / 100, Belgeler 100 / 100 / 100, 2.117 dosyalık Arşiv 90 / 100 / 100. Projeler masaüstünde 100 / 100 / 100. CLS hepsinde 0.
- **Bulunup düzeltilenler:** 320 pikselde 6 piksellik taşma, çok uzun kelimelerle panonun taşması, 1024 pikselde çizelgenin telefon düzeninde kalması, uzun tarihlerin iş adını üç satıra bölmesi, ekran okuyucuya başlıkların sayıyla bitişik gitmesi. Gerçek verilerde ayrıca: “Henüz dosya yok” dar sütunda iki satıra düşüyor, telefonda bir dosyanın tarihi ortasından bölünüyordu.
- `npm test` 275 / 275, uçtan uca 136 / 136, tek çalıştırmada. Gerçek verilerde bulunan küçük düzeltmelerden sonra müşteri ve yönetim panelinin 67 testi yeniden geçti.

## Büyük klasörler (29 Aralık 2026, akşam)

Yayındaki sitede 5 GB’lık klasör iniyor, 50 GB’lık olan “Siteye ulaşılamadı” diyordu.

**Yayındaki sitede ölçülen** (yalnızca okuyarak, bir müşteri girişiyle): 10.712.500.000 baytlık bir yanıt geçti, 10.800.000.000 baytlık olan `413` ile döndü. İkisinin arasında LiteSpeed’in 10 GiB’lık (10.737.418.240 bayt) sınırı var. 200 saniyeyi geçen bir yanıt kesilmedi. 64 MB’lık isteklerle hız: biri tek başına saniyede 6,8 MB, üçü birlikte 14,7, altısı 11,5, onu 11,6.

**Bu bilgisayarda**, sitenin önünde aynı sınırı koyan ve bağlantıları sürekli kesen küçük bir sunucuyla. Eski sürüm orada da aynı hatayı verdi. Yeni sürümle:

| Ne | Sonuç |
| --- | --- |
| Gerçek WorldFood klasörü (1.391 dosya, 50,6 GB), ZIP olarak | 6 parça, en büyüğü 9,0 GB. Altısı da sınırdan geçiyor |
| Aynı klasör, klasör olarak | Dosyalar inmeye başladı, 10 kez kesilen bağlantıya rağmen sürdü. Durdurup vazgeçince geride yarım dosya kalmadı |
| Gerçek Fabrika_Cekim klasörü (423 dosya, 522 GB) | 67 parça. ZIP’e sığmayan 7 dosya pencerede adıyla yazıyor |
| Gerçek küçük bir klasör baştan sona (31 dosya, 37 MB) | Her dosya, doğrudan indirilenle bayt bayt aynı |
| Deneme klasörü (4 film, 844 MB), 38 kez kesilen bağlantıyla | Her dosya aslıyla bayt bayt aynı, 21 saniye |

**Safari motorunda** pencere gerçek arşivle 1440 ve 390 pikselde açıldı: altı ZIP parçası görünüyor, taşma yok, klasör olarak kaydetmek için bilgisayarda Chrome ya da Edge öneriliyor.

**Birim testleri** kaydediciyi taklit bir diskle ve taklit bir sunucuyla deniyor (`tests/unit/saver.test.ts`): kesilen ve susan bağlantı, dolan disk, geri alınan izin, silinen klasör, gelmeyen dosya, kapanan oturum. Kod bilerek bozulduğunda testlerin bunu yakaladığı ayrıca denetlendi.

- `npm test` 295 / 295, uçtan uca 145 / 145, tek çalıştırmada.

## Üretim ayarlarıyla ayrıca denenenler

- Gerçek alan adı ayarıyla: kalıcı adresler, robots, `client.` ve `admin.` alt alan adları doğru
- Demo hesaplar bu ayarda reddediliyor
- Depo bağlı değilken dosyalı talep başarı göstermiyor, 503 dönüyor
- Taklit bir Supabase sunucusuyla e-postayla ve kullanıcı adıyla giriş, yanlış şifre, davet, davet bağlantısıyla şifre belirleme, unutulan şifre, oturum yenileme ve çıkış çalışıyor. Kullanılmış davet bağlantısı reddediliyor. Oturum yenileme ve çıkış ilk sürümde, ötekiler 28 Aralık’ta denendi
- Veritabanı kapalıyken herkese açık sayfalar açık kalıyor, portal ve panel düzgün bir hata ekranı gösteriyor

## Denenmeyenler

- Resend, HubSpot, Calendly, Mux, Cloudflare ve analitik servislerinin kendileri
- Gerçek Supabase’de davet, şifre yenileme ve dosya yükleme. Müşteri girişi yayındaki sitede çalışıyor; sayfalar ve yetki kuralları denetlendi
- Vercel. Derleme, oranın ortamına benzetilerek bu bilgisayarda denendi. Hostinger’da yalnızca Arşiv indirmeleri ölçüldü
- Google Drive’da gerçek bir PDF. Gerçek film ve fotoğraflar denendi
- 50 GB’lık bir klasörün baştan sona indirilmesi
- Chrome’un klasör seçme penceresi. Testler onun yerine tarayıcının kendi deposunu veriyor, çünkü pencereye bir program tıklayamaz
- Firefox
- Gerçek telefon ve tablet (ekran boyutları bilgisayarda taklit edildi)
- Ekran okuyucu
- Yük testi ve bağımsız sızma testi
- Google Rich Results Test (canlı adres ister)

## Yeniden çalıştırmak

```bash
npm test
```

```bash
npm run test:e2e
```

İkinci komut sitenin geçici bir kopyasını kendi veritabanıyla derler ve orada dener. Açık olan siteye, panele ve gerçek müşterilere dokunmaz.
