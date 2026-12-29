# Yayına alma

**Şu anki durum:** Site 29 Aralık 2026’dan beri [blink-istanbul.com](https://blink-istanbul.com) adresinde yayında. Depodan yayınlandı, [Hostinger](#hostinger)’da çalışıyor; içerik, ayarlar ve iki müşteri paneli gerçek Supabase projesinden (“Blink”, İrlanda) geliyor. Gerçek Resend ve `npm run live` ile kurulan bir sunucu henüz görülmedi ([Neler denendi](#neler-denendi)).

İki yol var:

- **Depodan yayınlamak:** Siteyi GitHub’daki koddan başka biri yayınlar. Hemen aşağıda.
- **BLINK’in bilgisayarından kendi sunucunuza:** `npm run live` adım adım yapar. [Ondan sonra](#nerede-kaldığınızı-görmek).

Müşteriler onlarca gigabaytlık klasör indiriyor. Site bunları kendisi böler, ama tek bir parça bile yarım saatten uzun sürebilir: iki yolda da hep açık duran bir sunucu gerekir.

## Depodan yayınlamak

**BLINK’in yapacakları:** depoya davet etmek ve ayar dosyasını vermek. Dosyayı bu komut hazırlar, Supabase’de eksik bir şey varsa önce söyler ve onay ister:

```bash
npm run live -- share
```

Dosya `.data/live/yayin-ayarlari.env` olarak yazılır. İçinde veritabanının, müşteri hesaplarının ve Drive klasörlerinin anahtarları vardır: yalnızca yayınlayacak kişiye, AirDrop gibi doğrudan bir yolla verin.

**Yayınlayan kişinin yapacakları:**

1. Kodu indirin, dosyayı `.env.local` adıyla klasöre koyun, `npm install` ve `npm run check` çalıştırın ([README](README.md#depoyu-devralmak-gerçek-verilerle-açmak-ve-yayına-almak)). `✗` işaretli satır kalmamalı.
2. Aynı değerleri sitenin duracağı yere ortam değişkeni olarak girin. **Derlemede de çalışırken de** gereklidir.
3. Derleme komutu `npm run build`, başlatma komutu `npm start`. Kapıyı `PORT` değişkeni belirler. Ayarlar eksikse ya da veritabanına ulaşılamıyorsa derleme durur ve nedenini yazar.
4. Alan adını bağlamadan önce [Yayından önce](#yayından-önce) listesine BLINK ile birlikte bakın. Barındırma hizmetinin verdiği geçici adres de herkese açıktır. Eski BLINK sitesinden kalanlar için [eski siteden geçiş](#eski-siteden-geçiş) bölümüne bakın.
5. Yayından sonra `/api/health` yanıtı `{"ok":true}` olmalı ve müşteri paneline BLINK’in verdiği hesapla girilebilmeli. Arşiv’de 9 GB’tan büyük bir klasörün işareti indirme penceresini açmalı.

| Nereye | Bilmeniz gerekenler |
| --- | --- |
| **Hostinger** | Site şu anda burada. Bir yanıt 10 GB’ı geçemez, site buna göre ayarlı. [Ayrıntı](#hostinger) |
| **Kendi sunucunuz** | Yanıtın boyutunda sınır yok. [Elle kurulan sunucu](#elle-kurulan-sunucu) bölümündeki ters vekil ayarları şart |
| **Vercel** | Kurulur ama büyük ZIP’ler süre sınırında kesilir. Depoyu yalnızca sahibi olan `Blink-istanbul` hesabı bağlayabilir. [Ayrıntı](#vercel) |

**Yedek:** Ücretsiz Supabase yedek almaz. Gece yedeği yalnızca `npm run live` ile kurulan sunucuda kendiliğinden çalışır. Başka bir yerde yayınlarsanız ayar dosyasının bulunduğu, her gün açık olan bir bilgisayarda bunu zamanlayın:

```bash
npm run backup
```

Veritabanını ve hesapları `.data/yedek` klasörüne yazar, hiçbir şeyi değiştirmez. Başka klasör için: `npm run backup -- klasör`. Bir yedeği denemek için: `node scripts/live/restore.mjs try <dosya>`. Supabase’e yüklenen dosyalar (form ekleri, panelden yüklenen görseller) bu yedekte yoktur.

Müşteri paneli `client.`, yönetim paneli `admin.` alt alan adında açılır; ikisi de aynı uygulamadır. Alt alan adları bağlanana kadar `/client` ve `/admin` yolları çalışır. Şifre ve davet bağlantıları ise ayar dosyasındaki `PANEL_DOMAIN` yüzünden alt alan adlarına gider: önce ikisini bağlayın, yoksa bu bağlantılar açılmaz. 29 Aralık 2026’da ikisi de henüz bağlı değildi.

## Nerede kaldığınızı görmek

```bash
npm run live
```

Bütün adımları listeler, bitenleri işaretler ve sıradakini söyler. Yarıda kalan bir adımı yeniden çalıştırabilirsiniz, kaldığı yerden sürer.

## Sizin açacağınız hesaplar

| Ne | Nerede | Ücret |
| --- | --- | --- |
| Veritabanı ve giriş | [supabase.com](https://supabase.com/dashboard), plan: **Free** | 0 |
| Sunucu | Root yetkisi veren, Ubuntu 24.04 ya da 26.04 kurulu herhangi bir sanal sunucu. En az 1 GB bellek, 20 GB disk. Örnek: [Natro VPS Pro 1](https://www.natro.com/sunucu-kiralama/vps-cloud-server) | Aralık 2026’da ayda 4,99 $ (12 aylık) ya da 6,99 $ (6 aylık); KDV’yi sepette denetleyin |
| E-posta gönderimi | [resend.com](https://resend.com), plan: **Free** | 0 |
| DNS kayıtları | Alan adınızı yönettiğiniz yer | 0 |

**1 GB neden yetiyor:** Ölçüldü. Görseller önceden hazırlanmışken site, 60 sayfa isteği aynı anda gelirken 237 MB, 40 kişi film izlerken 303 MB, üç kişi aynı anda 24 MB dosya yüklerken 398 MB kullanıyor. Görselleri sunucuya küçülttürmek 742 MB istiyordu, bu yüzden bunu yayın aracı bu bilgisayarda yapar. Daha büyük pakete geçmek gerekirse sunucuyu yeniden kurmanız gerekmez.

## Adımlar

Her satır bir adım. Anahtar ve şifreleri yalnızca kendi Terminal pencerenize yazarsınız, ekranda görünmezler.

### 1. Supabase

1. [supabase.com/dashboard](https://supabase.com/dashboard) adresinde boş bir proje açın: plan **Free**, bölge Frankfurt ya da İrlanda. BLINK için açıldı: “Blink”, İrlanda.
2. [Hesap → Access Tokens](https://supabase.com/dashboard/account/tokens) sayfasında **Generate new token** deyin. **Expires in:** 1 day. **Resource access:** Project, altından yalnızca bu proje. **Permissions:** Full access. Sonra **Review access** ve **Create token**. Anahtar `sbp_` ile başlar ve bir kez gösterilir; iş bitince silin.
3. Çalıştırın. Kod, projenin adresinde `project/` sözcüğünden sonra gelen 20 harftir:

```bash
npm run live -- setup --project abcdefghijklmnopqrst
```

Araç önce projenin içine yalnızca bakar, boş değilse **hiçbir şeye dokunmadan durur**. Ne yapacağını yazar ve “evet” demenizi bekler. Sonra dışarıdan üyeliği, şifresiz bağlantıyı ve Supabase’in veri arayüzünü (Data API) kapatır; veritabanına yeni bir şifre verir ve tabloları kurar; bu bilgisayardaki içeriği, ayarları ve iki müşteri panelini (logo, projeler, adımlar, Drive klasörü) taşır ve iki tarafı karşılaştırır; dışarıdan bakıp her şeyin kapalı olduğunu denetler; sizin yönetim hesabınızı açar. Demo müşteriler, demo ekip ve deneme talepleri taşınmaz.

Müşterilerin yeni şifreleri `.data/live/musteri-girisleri.md` dosyasına yazılır. Yereldeki şifreleri yayında geçmez.

Projeyi araç da açabilir. `--project` yazmazsanız hesabınızdaki projeleri sorar; hiçbirini istemezseniz Frankfurt’ta `blink-web` adında yenisini açar. Organizasyonun planı ücretsiz değilse hiçbir şey açmadan durur.

### 2. Sunucu

Ubuntu 24.04 seçin. Sunucu hazır olunca IP adresiyle çalıştırın:

```bash
npm run live -- server 203.0.113.10
```

Araç bu bilgisayar için bir giriş anahtarı oluşturur ve tek bir satır gösterir. O satırı sağlayıcının panelindeki **konsola** bir kez yapıştırırsınız; Natro’da konsol [panel.natro.com](https://panel.natro.com) içindedir ve klavyenin İngilizce olması gerekir. Gerisi kendiliğinden: güncellemeler, Node.js 26, Caddy, güvenlik duvarı, yalnızca anahtarla giriş, gece güvenlik güncellemeleri, 2 GB yedek bellek.

Site dışarıdan açılmıyorsa sağlayıcının kendi güvenlik duvarına bakın: 22, 80 ve 443 açık olmalı.

### 3. Siteyi göndermek

```bash
npm run live -- release
```

Siteyi yayın ayarlarıyla derler, görselleri bütün boyutlarda önceden hazırlar (1.993 dosya), sunucuya yalnızca değişenleri gönderir ve yeni sürümü başlatır. İlk gönderim yarım gigabayttır; bağlantı koparsa aynı komut kaldığı yerden sürer. Yeni sürüm yanıt vermezse **bir önceki kendiliğinden geri gelir.** Sunucudan o sırada dosya indiren biri varsa önce sorar. Yerelde açık olan siteye dokunmaz.

### 4. Alan adı

```bash
npm run live -- domain
```

Hangi DNS kayıtlarını ekleyeceğinizi yazar ve onlar yerleşmeden hiçbir şey yapmaz.

| Kayıt | Nereye | Ne zaman |
| --- | --- | --- |
| `client` (A) | Sunucunun IP adresi | Hemen. Müşteri paneli |
| `admin` (A) | Sunucunun IP adresi | Hemen. Yönetim paneli |
| `www` ve kök `@` (A) | Sunucunun IP adresi | Yeni site hazır olunca. Oradaki eski BLINK sitesi o anda bu siteyle yer değiştirir |

**Önce yalnızca paneller açılabilir**, ana adresteki site o sırada yerinde kalır. `www` ve kök çevrildikten sonra aynı komutu yeniden çalıştırın. Yeni site ilk başta şifrelidir: kullanıcı adı `blink`, şifre `.data/live/on-izleme-sifresi.txt` dosyasında. Paneller bu şifreyi sormaz, kendi girişleri var.

Alan adınızdaki **MX, TXT ve diğer kayıtlara dokunmayın**, `hello@blink-istanbul.com` kutusu onlarla çalışıyor.

**Kayıtlar 29 Aralık 2026’dan beri Hostinger’da** (ad sunucuları `dns-parking.com`), ondan önce Cloudflare’deydi. İki şey önemli:

- Bir şeyi değiştirmeden önce bütün kayıtları bir dosyaya yazın ve `.data/live` klasörüne koyun. Geri dönmek gerekirse adresler o dosyada.
- Alan adı yeniden Cloudflare’e taşınırsa yukarıdaki dört kayıtta **Proxy status** “DNS only” olsun, bulut gri görünsün. Turuncu bulutta adres bu sunucuyu değil Cloudflare’i gösterir, araç da bağlamadan durur. Ücretsiz pakette 100 MB’tan büyük dosya yüklenemez.

#### Eski siteden geçiş

Kök adres ve `www` 29 Aralık 2026’da yeni siteye geçti. E-posta bundan etkilenmedi, MX kaydı Google’ı gösteriyor (`smtp.google.com`). **Eski bağlantıların yönlendirmesi eksik**, listenin son maddesi. Ana adres başka bir sunucuya çevrilecekse önce şunlara bakın:

- **E-posta:** Kutu çoğu zaman eski siteyle aynı yerdedir. MX kaydı ana adresi gösteriyorsa ana adres çevrilince e-posta gelmez olur, çünkü yeni sunucuda posta kutusu yok. `domain` komutu buna her seferinde bakar ve ne yapılacağını `.data/live/dns-eski-site.md` dosyasına yazar.
- **Geri dönüş:** Aynı dosyada eski sitenin kayıtları durur. İkisini geri yazmak eski siteyi geri getirir. Kayıtlar turuncu bulutluysa dosyada eski sitenin gerçek adresi yazmaz; o zaman Cloudflare’den indirdiğiniz dosya gerekir.
- **Eski paket:** Yeni site açıldıktan sonra da hemen iptal etmeyin. Posta kutusu ya da alan adının kayıtları orada olabilir.
- **Eski bağlantılar:** Google’daki ve başka sitelerdeki adresler boşa düşmesin diye eski sayfalar yenilerine yönlendirilir (`next.config.ts` içindeki `redirects`). Eski sitenin adres listesi henüz çıkarılmadı.

### 5. E-posta

Resend’de hesap açın, **API Keys** sayfasında “Full access” bir anahtar oluşturun, sonra:

```bash
npm run live -- mail
```

İlk çalıştırmada eklenecek üç DNS kaydını yazar (`.data/live/dns-eposta.md`). Ekledikten yarım saat sonra yeniden çalıştırın. Araç siteye yalnızca gönderebilen ayrı bir anahtar verir, müşterilere giden davet ve şifre e-postalarını BLINK görünümüyle ayarlar. Ardından:

```bash
npm run live -- settings
```

### 6. Yedeği denemek

Sunucu ilk yedeği o gece 03:20’de alır. Ertesi gün:

```bash
npm run live -- backups
```

Yedekleri bu bilgisayara indirir, sonuncusunu geçici bir veritabanına gerçekten geri yükler ve içinde ne olduğunu yazar.

### 7. Siteyi açmak

Aşağıdaki [Yayından önce](#yayından-önce) listesi bittiğinde:

```bash
npm run live -- open
```

Geri almak için `npm run live -- close`.

## Yayından önce

Yönetim → Genel bakış sayfasındaki liste canlı durumu gösterir. Elle bakılacaklar:

- [ ] Sosyal hesaplar girildi (adres, telefon ve e-posta hazır) ve `hello@blink-istanbul.com` kutusuna gelen e-posta okunabiliyor
- [ ] Gizlilik, çerez ve koşullar metinleri bir hukukçudan geçti, Ayarlar’da onaylandı
- [ ] Marka filmleri için yazılı yayın izni alındı. Önce Deichmann, Folkart, Tat ve Netflix: açılış filmi bu dördünden kesildi
- [ ] Geçici görseller değiştirildi ya da bilerek bırakıldı
- [ ] Search Console ve Google İşletme Profili açıldı, bilgileri Ayarlar → İletişim ile aynı ([GOOGLE_SETUP.md](GOOGLE_SETUP.md))
- [ ] Eski sitenin sayfa adresleri çıkarıldı ve yeni sayfalara yönlendirildi. Google’ın bildiği adresler Search Console’daki **Sayfalar** raporunda
- [ ] `.data/live/dns-eski-site.md` okundu, e-posta ana adresten bağımsız
- [ ] Yazılardaki doğrulanacak bilgiler kontrol edildi
- [ ] Telefonunuzdan bir deneme talebi gönderildi: panelde göründü, iki e-posta da geldi
- [ ] Mandal Ajans ve Kadooglu Holding yeni şifreleriyle yayındaki panele girdi: logo, projeler ve Drive klasörü yerinde
- [ ] Gerçek bir Google Drive klasöründe film Arşiv’de oynadı, belge açıldı, bir dosya ve bütün bir klasör indi
- [ ] Yayındaki panelde bir müşteriye yeni şifre verildi: eski şifreyle girilemiyor (Supabase ile gerçek hesapta henüz denenmedi)
- [ ] İki ayrı müşteri hesabıyla girildi, birbirlerinin dosyalarını görmedikleri doğrulandı
- [ ] `https://www.alanadiniz.com/api/health` yanıtı `{"ok":true}`
- [ ] `https://www.alanadiniz.com/robots.txt` siteye izin veriyor, `/sitemap.xml` açılıyor

## Yayından sonra

| İş | Komut |
| --- | --- |
| Değişen siteyi yayına almak | `npm run live -- release` |
| Dışarıdan bakmak: site, paneller, veritabanı | `npm run live -- check` |
| Yedekleri bu bilgisayara almak ve denemek | `npm run live -- backups` |
| Değişen bir ayarı göndermek (`.data/live/site.env`) | `npm run live -- settings` |

- **İzleme:** `https://client.alanadiniz.com/api/health` adresini bir izleme servisine verin. Veritabanı yanıt vermezse 503 döner.
- **Ücretsiz Supabase** bir hafta hiç kullanılmayan projeyi durdurur. Gece yedeği her gece bağlandığı için bunun olmaması gerekir. Durursa Supabase panelinde “Resume project” ile açılır, kayıtlar silinmez.
- Uygulanmış bir migration dosyasını değiştirmeyin, yenisini ekleyin. `release` yeni olanları kendisi uygular, öncesinde yedek alır.
- `APP_SECRET` değişince yalnızca hatalı giriş ve form sayaçları baştan başlar. Oturumlar ve şifreler etkilenmez.

### Yedekler nerede

| Ne | Nerede | Ne kadar |
| --- | --- | --- |
| Veritabanı ve hesaplar | Sunucuda `/var/lib/blink/backups`, her gece 03:20 | Son 14 gece, ayrıca 12 ayın ilk yedeği |
| Yüklenen dosyalar (talepler, panelden yüklenen görseller) | Sunucuda ve Supabase’de özel `yedek` klasöründe | Silinen dosya 30 gün daha durur |
| İkisi de | Bu bilgisayarda `.data/live/yedekler`, `backups` komutunu çalıştırdıkça | Siz silene kadar |

50 MB’tan büyük yüklemeler ücretsiz Supabase’e sığmaz, yalnızca sunucuda ve bu bilgisayarda durur. Yedek alınamazsa `hello@` kutusuna e-posta gelir ve Yönetim → Genel bakış listesinde “Gece yedeği” satırı açılır.

### Bir şey bozulursa

- **Yeni sürüm açılmıyor:** Önceki sürüm kendiliğinden döner. Sunucuda son üç sürüm durur.
- **Sunucu gitti:** Yeni bir sunucu alın, `server <yeni IP>`, `upload`, DNS kayıtlarını yeni IP’ye çevirip `domain`, en son `files`. Kayıtlar Supabase’de olduğu için etkilenmez.
- **Supabase projesi gitti:** `npm run live -- setup --from-backup`. Yeni bir proje açar, bu bilgisayardaki son yedeği yükler, herkes eski şifresiyle girer. Ardından `release` ve `mail`.
- **Sunucuyu sağlayıcının panelinden yeniden kurdunuz:** `server`, `upload`, `domain`, `files`. Araç sunucunun kimliğinin değiştiğini görür ve bunu sizin yapıp yapmadığınızı sorar.
- **Sunucunun süresi doldu:** Natro sözleşmesine göre erişim iki gün sonra kapanır, veriler yedinci gün silinir. Yenileme gününü takviminize yazın.

### `.data/live` klasörü

Yayındaki sitenin bütün anahtarları, sunucu girişi ve yedekler burada durur. **Bu klasörü kimseye göndermeyin ve kaybetmeyin**, bilgisayar değiştirirken yanınıza alın. Yayın paketine girmez.

## Kodun GitHub kopyası

Kod, özel [Blink-istanbul/BlinkWebSite](https://github.com/Blink-istanbul/BlinkWebSite) deposunda saklanır. Depo tek başına siteyi yayınlamaz: ya bu bilgisayardan `npm run live -- release` ile ya da [depodan](#depodan-yayınlamak) yayına alınır.

- **Depoda olanlar:** sitenin kodu, görselleri, web için hazırlanmış filmleri ve bu belgeler
- **Depoda olmayanlar:** `.data` (müşteri kayıtları, giriş bilgileri, anahtarlar, yedekler), `.env.local` (Google anahtarı) ve `Örnek_İşler` (1,8 GB özgün film). Bunlar yalnızca bu bilgisayarda durur, ayrıca yedekleyin

Değişiklikleri kaydetmek, sonra göndermek için:

```bash
git add -A && git commit -m "Ne değişti"
```

```bash
npm run github
```

İlk seferde bir GitHub anahtarı ister ve nasıl oluşturulacağını yazar; GitHub hesabının şifresi burada çalışmaz. Mac anahtarı Anahtar Zinciri’nde saklar. 30 gün sonra süresi dolunca komut yenisini sorar. Yükleme yarıda kesilirse aynı komut kaldığı yerden sürer.

Depoya başka biri de değişiklik gönderdiyse komut durur ve bunu söyler. Önce onun değişikliklerini alın, sonra `npm run github` komutunu yeniden çalıştırın:

```bash
git pull --rebase origin main
```

## Neler denendi

Bu bilgisayarda, gerçek alan adları bu bilgisayara yönlendirilerek ve HTTPS üzerinden:

- Kurulum, elle açılmış bir projede: anahtar yerine adres ya da proje anahtarı yapıştırmak, geçersiz anahtar, başka hesabın projesi, boş olmayan proje, “hayır” yanıtı, kısa ve tutmayan şifre. Aracın kendi açtığı projede: ücretli plan, yarıda kesilme
- GitHub’a yükleme, GitHub’ın yerine geçen yerel bir sunucuya: hesap şifresi, internet adresi, yarım, tanınmayan, yazma izni olmayan ve başka depoya ait anahtar yapıştırmak, süresi dolmuş kayıtlı anahtar, depoya başka birinin gönderdiği değişiklik, bağlantı yokken duruş. Yapıştırılanlar ekranda görünmüyor
- Bağlantı hızı: İrlanda, Frankfurt’a göre panel sayfalarına en çok 0,1 saniye ekliyor (taklit gecikmeyle ölçüldü). Herkese açık sayfalar etkilenmiyor
- İki panelin taşınması ve iki tarafın satır satır karşılaştırılması. Oturum açmamış birinin hiçbir tabloyu okuyamadığı
- Yayın, ikinci yayın, bozuk sürümün geri alınması, süren indirmeyi bekleme, web sunucusunun reddettiği ayar
- Alan adında başka bir site varken: kayıtların yeri, ana adrese bağlı e-posta, sertifikaya izin vermeyen kayıt, eski kayıtların saklanması
- Yayınlanan paketle: site, film, form ve iki e-posta, iki müşterinin girişi, davet, unutulan şifre, yönetimden görsel yükleme
- Gece yedeği, yedekten tam geri dönüş, yüklenen dosyaların geri gelmesi, dosya deposu yanıt vermediğinde uyarı e-postası

Gerçek Supabase projesiyle, 29 Aralık 2026’da (`share` dışında yalnızca okuyarak):

- Kayıtlar bu bilgisayardakiyle satır satır aynı
- `npm run live -- share`, BLINK’in onayıyla: yalnızca ana sayfanın başlığı değişti, öteki 332 kayıt aynı kaldı. Yeni `briefs` ve `media` alanlarına dışarıdan girilemiyor
- Derleme ve site haritasındaki 112 adresin hepsi
- Veritabanı kuralları: Mandal Ajans yalnızca kendini, Kadooglu Holding yalnızca kendini görüyor, kaydı olmayan biri hiçbir şey görmüyor
- Giriş servisi açık, dışarıdan üyelik kapalı, iki Drive klasörü açılıyor
- Yedek almak (333 kayıt) ve o yedeği bu bilgisayarda geri yüklemek
- Büyük küçük harf ayıran bir diskte, Linux sunucudaki gibi, kilit dosyasından kurulum ve derleme

**Denenemeyenler, çünkü gerçek hesap ve sunucu ister:** gerçek Supabase’de şifreyle giriş, Resend’in kendisi, `deploy/server.sh` (Ubuntu kurulumu), systemd ve Caddy ayarları, sertifikaların alınması, görsel kitaplığının Linux sürümü. İlk gerçek kurulumda bunlara birlikte bakın.

## Başka yollar

| | Hostinger | Vercel | Elle kurulan sunucu ya da Docker |
| --- | --- | --- | --- |
| Panelden dosya yükleme sınırı | Ölçülmedi, site 120 MB’a izin verir | 4 MB | 120 MB |
| Formdaki ek dosya sınırı | Ölçülmedi, site 25 MB’a izin verir | 4 MB | 25 MB |
| Arşiv’den tek indirmede | 10 GB | 5 dakikada inebilen | Sınır yok |
| Bundan büyük klasörler | Chrome ve Edge’de klasör olarak, hepsinde 9 GB’lık ZIP’lerle | Denenmedi | Aynı pencere, istenirse kapatılır |

### Hostinger

Site 29 Aralık 2026’da depodan Hostinger’ın Node.js barındırmasına kuruldu. Önünde LiteSpeed durur.

**Bir yanıt en çok 10 GB olabilir** (tam olarak 10.737.418.240 bayt). Daha büyüğünü LiteSpeed `413` ile geri çevirir ve yerine küçük bir HTML sayfası gönderir; tarayıcı o zaman `Qc6abhs5026p.html` gibi bir ad ve “Siteye ulaşılamadı” gösterir. Sınır 29 Aralık 2026’da yayındaki sitede ölçüldü. Süre sınırına rastlanmadı: 200 saniyeyi geçen bir indirme kesilmedi.

Site bu yüzden 9 GB’tan büyük hiçbir şeyi tek yanıtta vermez, müşteriye [indirme penceresini](CONTENT_GUIDE.md#büyük-klasörler) açar. Bunun için bir ayar gerekmez. Sınır başka bir yerde farklıysa `DOWNLOAD_LIMIT_GB` ortam değişkenine GB olarak yazın; boşken 9’dur. Sınırı olmayan bir sunucuda `100000` gibi bir değer bütün klasörleri yeniden tek ZIP yapar.

50 GB’lık WorldFood klasörü, orada ölçülen hızla (saniyede yaklaşık 12 MB) 70 dakikada iner. Depo Hostinger’a bağlıysa `main` dalına giden her değişiklik kendiliğinden yayına çıkabilir; bağlı değilse yayınlayan kişi yeniden yayınlar.

Başka bir düzen seçerseniz:

### Supabase’i elle kurmak

Veritabanı, giriş ve özel dosya deposu için. Avrupa bölgesi seçin (ör. Frankfurt).

1. Proje oluşturun, **Transaction pooler** bağlantı dizesini alın: `DATABASE_URL`.
2. Project settings → Database → SSL sertifikasını indirin. `base64 -i prod-ca.crt` çıktısı `DATABASE_CA_BASE64` olur, `DATABASE_SSL=verify` kalır.
3. Storage’da iki **özel** (private) klasör açın: `briefs` ve `media`. Herkese açık yapmayın, dosyaları site kendisi sunar.
4. Authentication → Sign In / Providers: yeni kullanıcı kaydını kapatın. Hesapları yalnızca panel oluşturur.
5. Authentication → URL Configuration: Site URL `https://www.alanadiniz.com`, Redirect URLs `https://www.alanadiniz.com/api/auth/callback**`.
6. Authentication → Email Templates. Bağlantıları şöyle değiştirin, yoksa davet e-postası yalnızca gönderildiği tarayıcıda açılır:
   - **Invite user:** `{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=invite`
   - **Reset password:** `{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=recovery`
   - `RedirectTo` adresini site verir: müşteriler için `/client`, ekip için `/admin` şifre ekranı. Yukarıdaki adres izinli değilse Supabase bu değeri sessizce yok sayar.
   - **Invite user** metnine kullanıcı adını da yazın: `Kullanıcı adınız: {{ .Data.username }}`. Şifre belirleme ekranında her durumda görünür. Reset password metnine yazmayın: ad sonradan değişmişse Supabase eskisini gösterir.
7. Authentication → SMTP: Supabase’in kendi e-posta servisi yalnızca deneme içindir. Resend SMTP bilgilerini girin (INTEGRATIONS.md).

### Ortam değişkenleri

`.env.example` hepsini açıklar. Yayın için **zorunlu** olanlar:

| Değişken | Not |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://www.alanadiniz.com`, sonda `/` yok |
| `DATABASE_URL`, `DATABASE_SSL`, `DATABASE_CA_BASE64` | Yukarıda |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Tarayıcıya gider, gizli değildir |
| `SUPABASE_SERVICE_ROLE_KEY` | **Gizli.** Asla `NEXT_PUBLIC_` ile başlatmayın |
| `APP_SECRET` | En az 32 karakter: `openssl rand -base64 48` |

E-posta, Drive, HubSpot ve analitik değişkenleri INTEGRATIONS.md içinde. Eksik olan servis çalışmaz ama siteyi durdurmaz: örneğin Resend yoksa talepler yine veritabanına yazılır ve panelde görünür.

`NEXT_PUBLIC_` ile başlayanlar **derleme sırasında** sayfalara yazılır. Değiştirince yeniden derlemek gerekir.

`DATABASE_URL` da derleme sırasında tanımlı olmalı, çünkü sayfalar o anda üretilir. Zorunlu değişkenlerden biri eksikse ya da veritabanının yapısı koddan gerideyse derleme durur ve nedenini yazar.

### Veritabanını hazırlamak

Yukarıdaki değerleri `.env.local` dosyasına yazın (bu dosya depoya girmez), sonra:

```bash
npm run db:migrate
```

```bash
npm run db:seed
```

```bash
npm run admin:create -- siz@sirket.com "Ad Soyad"
```

Son komut Supabase üzerinden **gerçek bir davet e-postası gönderir**. Şifre hiçbir yerde yazılmaz, kişi kendisi belirler. Komut, hesabın kullanıcı adını ekrana yazar. `.env.local` durdukça `npm run dev` canlı veritabanına bağlanır.

### Vercel

1. Vercel’de projeyi `Blink-istanbul/BlinkWebSite` deposundan içe aktarın. Bunu yalnızca deponun sahibi yapabilir, davet edilen kişi yapamaz: Vercel hesabı `Blink-istanbul` GitHub hesabıyla açılmalı ([Vercel](https://vercel.com/docs/git/vercel-for-github)). Hobby planında gönderilen değişikliğin yazarı da Vercel hesabının sahibi olmalı, yoksa yayınlanmaz ([Vercel](https://vercel.com/docs/git)). BLINK’in bilgisayarından gelenler `Blink-istanbul` adına yazılır; davet edilen kişi de değişiklik gönderecekse Pro gerekir.
2. Settings → Environment Variables → **Import .env** ile ayar dosyasını seçin, Production’a kaydedin ([Vercel](https://vercel.com/docs/environment-variables)). Preview’ı boş bırakın; o sürümler örnek metinlerle derlenir ve panelleri açılmaz. Değişkenler girilmeden başlayan ilk derleme durur, girdikten sonra yeniden yayınlayın (Redeploy).
3. Yayınlayın. Bölge, veritabanının yanındadır: Dublin (`vercel.json`, `dub1`). `main` dalına giden her değişiklik kendiliğinden yayına çıkar.
4. Yapı adımı getiren bir değişiklikten önce `npm run db:migrate` çalıştırın, yoksa derleme durur ve eski sürüm yayında kalır.

Sınırlar (Aralık 2026, [süre](https://vercel.com/docs/functions/configuring-functions/duration), [boyut](https://vercel.com/docs/functions/limitations)): bir indirme 5 dakikada kesilir; Pro planında `maxDuration` ayarıyla en çok 13 dakikaya çıkar. Yüklenen dosya 4 MB’ı geçemez. Depoda 430 MB film ve görsel var; komut satırıyla göndermede sınır Hobby’de 100 MB, Pro’da 1 GB, depodan yayınlama için bir sınır yazmıyor ([Vercel](https://vercel.com/docs/limits)). Vercel’de henüz denenmedi; derleme, aynı ortam değişkenleriyle bu bilgisayarda denendi.

### Elle kurulan sunucu

Yukarıdaki değişkenler ortamda ya da `.env.local` içinde tanımlıyken:

```bash
BUILD_STANDALONE=1 npm run build
```

Sonra `.next/standalone` klasörünü, içine `.next/static` (→ `.next/static`) ve `public` klasörlerini kopyalayıp `HOSTNAME=0.0.0.0 PORT=3000 node server.js` ile çalıştırın. Bu paket yerelde üretim ayarlarıyla denendi.

[Dockerfile](Dockerfile) aynı adımları yapar. Kullanımı dosyanın başında yazar; değişkenler imaja girmez. **Docker bu bilgisayarda kurulu olmadığı için imaj denenmedi**, ilk kurulumda bunu göz önünde bulundurun.

Ters vekilde dört şey şart:

- `Host` başlığı olduğu gibi iletilmeli (alt alan adları buna bakar).
- `X-Real-IP` ziyaretçinin gerçek IP’siyle **üzerine yazılmalı**. Form sınırı (saatte 8 gönderim) bu değere göre çalışır.
- İstek boyutu sınırı en az 125 MB olmalı (Nginx: `client_max_body_size 125m`).
- Klasör ve film indirmeleri beklemeden geçmeli: Nginx’te `proxy_buffering off` ve `proxy_read_timeout 1h`. Caddy’de ayar gerekmez.

`HOSTNAME=127.0.0.1` kullanmayın, sonsuz yönlendirmeye yol açar.

`STORAGE_ADAPTER=local` seçerseniz `UPLOAD_DIR` kalıcı bir diske bakmalı ve yedeklenmeli.

### Alan adı (elle)

| Kayıt | Nereye |
| --- | --- |
| `www` | Ana site |
| kök alan (`alanadiniz.com`) | `www` adresine kalıcı yönlendirme |
| `client` | Aynı uygulama. Portal açılır |
| `admin` | Aynı uygulama. Yönetim paneli açılır |

Vercel’de dördünü de aynı projeye ekleyin. HTTPS şart: oturum çerezleri HTTPS’te güvenli işaretlenir.

Site, tarayıcılara `includeSubDomains` içeren bir HSTS başlığı gönderir. Yani `www.alanadiniz.com` altındaki adresler iki yıl boyunca yalnızca HTTPS ile açılır. Aynı kök alanda HTTPS’siz eski bir servis varsa kök alanı bu uygulamaya bağlamadan önce onu düzeltin.
