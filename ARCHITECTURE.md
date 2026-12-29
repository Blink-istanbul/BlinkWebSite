# Mimari

Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, PostgreSQL. Herkese açık site, müşteri paneli ve yönetim paneli tek uygulamadadır. Kodda ve bu belgede müşteri panelinin adı “portal”, “panel” yönetim panelidir.

```text
src/
  proxy.ts            dil, alt alan adı (client., admin.) ve oturum yenileme
  app/
    [locale]/         herkese açık sayfalar, EN ve TR
    client/           müşteri portalı
    admin/            yönetim paneli
    api/              giriş, form, dosya, yükleme, sağlık kontrolü
  components/         home, work, lab, forms, site, tools (portal ve panel), motion, ui
  content/            başlangıç içeriği ve türleri
  messages/           arayüz sözcükleri, en.json ve tr.json
  cms/schema.ts       paneldeki içerik formlarının tanımı
  server/             yalnızca sunucuda çalışan kod
    env.ts            hangi bağlantının etkin olduğuna karar verir
    db/ auth/ drive/ email/ storage/ crm/
    repos/ actions/   okuma ve yazma işlemleri
db/migrations/        üretimde de çalışan SQL
db/dev/               yalnızca yerel: roller, demo giriş
scripts/              hangi verilerle açılacağı, bağlantı denetimi, yerel veritabanı, tohum veri, yayın araçları
tools/                CGI sahneleri, Dreamina notları, video işleme, görsel listesi
```

`src/server` altındaki dosyalar `server-only` ile işaretlidir. Tarayıcı koduna karışırlarsa derleme durur.

## Sayfalar nasıl üretilir

Herkese açık sayfalar önceden üretilir ve saatte bir tazelenir. Panelde yayınlanan değişiklik hemen yansır. İçerik `cms_entries` tablosundan gelir. Derlemede her süreç aynı soruyu veritabanına bir kez sorar (`published`, `server/db/index.ts`): sayfaların hepsi birden üretilirken uzaktaki bir veritabanında bağlantı sırası süre aşımına uğruyordu. Ayarlar eksikse `npm run build` durur (`scripts/ready.mjs`), böylece bağlı olmayan bir site yayına çıkmaz.

**Veritabanı kesilirse** önceden üretilmiş herkese açık sayfalar açık kalır (denendi). Formlar başarı göstermez, hata verir. Portal ve panel iki dilli bir “birazdan yeniden deneyin” ekranı gösterir, `/api/health` 503 döner.

Portal ve panel her istekte sunucuda üretilir, önbelleğe alınmaz.

## Görsel ve filmler

- `public/media` içindeki her adres dosyanın içeriğinden gelen bir sürüm taşır (`?v=…`). Dosya değişince adres de değişir, kimse eski görseli önbellekten görmez. Sürümü `node tools/media/build.mjs . manifest` yazar, birim testi doğrular.
- `src/content/media.ts` içindeki `focus`, görsel dar ekranda kırpılırken hangi noktanın kalacağını söyler.
- Ana sayfa döngüsünün küçük sürümü (`showreel-loop-sd.mp4`) dikey kurgudur ve dik ekranlarda oynar.
- Marka işleri `src/content/client-work.ts`, açıklamaları `client-work-alt.ts` içindedir. Müşteri alanında “Concept” geçmeyen her proje marka işi sayılır: filtreler, İşler sayfasındaki marka listesi ve demo işareti buna bakar.
- Tam filmler `<marka>-film.mp4` adıyla durur ve yalnızca izlenmek istendiğinde iner. `<kimlik>.tr.vtt` varsa altyazı olarak bağlanır. Toplam 370 MB; canlıda Mux ya da Cloudflare Stream daha uygundur.
- Vaka içeriğindeki `lightHero`, aydınlık görsellerde başlığı üste ve siyaha alır. Panelde de var.

## Yerel ve gerçek bağlantılar

| Görev | Yerel | Gerçek |
| --- | --- | --- |
| Giriş | `auth/demo.ts` | `auth/supabase.ts` |
| Müşteri dosyaları | `drive/demo.ts` | `drive/google.ts` |
| E-posta | `outbox` klasörü | Resend |
| Yüklenen dosyalar | `.data` klasörü | Sunucunun diski, gece kopyası Supabase Storage’da. Vercel’de doğrudan Supabase Storage |

Demo giriş yayında **kazayla açılamaz**. Şu koşulların hepsi birden gerekir: barındırma platformunda değil, site adresi yerel, veritabanı bu bilgisayarda, yayın derlemesinde ayrıca `start-local` komutu kullanılmış, isteğin `Host` başlığı yerel. Yanlış ayarlanmış bir yayın sürümü demo hesaplarla denendi, reddetti.

## Giriş

Sağ üstteki düğme (`site/PanelButton.tsx`) gerçek bir formdur: JavaScript çalışmıyorsa `/client/login` sayfasını açar. Çalışıyorsa `blink:panel` olayını yollar, `site/ClientPanel.tsx` giriş panelini ekrana getirir. Panel ve giriş sayfaları aynı `server/auth/login.ts` kodunu kullanır.

- Panel `POST /api/auth/session` adresine yazar. Sunucu işlemi (server action) değil, çünkü herkese açık sayfalar önbellekten gelir ve günlerce açık kalabilir; eski sürümün işlemi artık bulunmaz. Yalnızca sitenin kendisinden gelen isteği kabul eder. `GET` yalnızca “girişli bir müşteri mi” sorusuna evet ya da hayır der.
- **Her panelin kendi oturumu vardır.** Çerezler yerelde `blink_session` (müşteri) ve `blink_studio` (yönetim), Supabase’de `sb-client` ve `sb-studio` adıyla durur. Stüdyo kendi panelini ve bir müşterininkini aynı tarayıcıda yan yana açık tutabilir, birinden çıkmak ötekini kapatmaz. Hangi panelin açılacağına hesabın rolü karar verir: `getSession("client" | "admin")` rolü uymayan oturumu yok sayar. Yönetim girişine müşteri hesabı yazılırsa sayfa bunu söyler, oturum açılmaz. Şifreyi o zaman `auth.check()` sınar: hiçbir çereze dokunmaz, tarayıcıda açık olan müşteri paneli açık kalır.
- Oturumu olmayan kişi, istediği panelin giriş sayfasına gider. O sayfanın dilini tarayıcı belirler, çünkü kişi henüz seçim yapmamıştır. Herkese açık sitede dil hiçbir zaman tahmin edilmez.
- **Kullanıcı adı** `profiles.username` sütunudur: 3–40 küçük harf, rakam, nokta, tire ya da alt çizgi, tekil. İçinde `@` olamaz, bu yüzden e-postayla karışmaz. Kural iki yerde yazar: `lib/username.ts` ve `004_usernames.sql`. Adsız eklenen kişiye veritabanı ad verir.
- **Hesabı stüdyo açar** (`server/actions/clients.ts`): ya kullanıcı adı ve şifreyle, hemen kullanılır, ya da e-postaya giden davetle. Müşteri, logo, giriş ve klasör tek veritabanı işleminde yazılır, bir şey ters giderse hiçbiri kalmaz. Şifre yalnızca özet olarak saklanır; kart onu bir kez, onu yazan kişinin tarayıcısından gösterir, sunucu geri göndermez. Yeni şifre açık oturumları kapatır. Kurallar `lib/password.ts` içinde, tarayıcıda ve sunucuda aynıdır.
- **E-postası olmayan hesap** bir yer tutucu taşır (`…@panel.invalid`). `noMail()` onu tanır: panelde gösterilmez, oraya hiçbir şey gönderilmez.
- Supabase kullanıcı adı tanımaz. Ad sunucuda e-postaya çevrilir, e-posta tarayıcıya dönmez.
- Bilinmeyen ad ile yanlış şifre aynı cevabı verir ve aynı işi yapar. Sınır 15 dakikada hesap başına 10, IP adresi başına 30 deneme. Başarılı giriş hesabın sayacını sıfırlar. Denemeler `audit_log` tablosuna yazılır, yazılan ad yazılmaz.

## Yetki: üç ayrı kapı

1. **Sayfa ve işlem:** Her panel sayfası ve sunucu işlemi rolü kendisi kontrol eder.
2. **Veritabanı:** Portal ve panel sorguları kullanıcının kimliğiyle, `authenticated` rolüyle çalışır. Satır düzeyi güvenlik (RLS) başka müşterinin satırını hiç döndürmez. Uygulama kodunda hata olsa da bu kural geçerlidir.
3. **Dosya:** Bir dosyanın kimliğini bilmek yetmez. Kullanıcının o klasör eşlemesini görmesi **ve** dosyanın gerçekten o klasörün altında olması gerekir (`drive/access.ts`).

`system()` ve `systemTx()` RLS’i aşar. Yalnızca form kaydı, herkese açık içerik, denetim kaydı ve oturum gibi kullanıcı kimliği olmayan işler kullanır. Yeni portal sorgusu yazarken `asUser()` kullanın.

`clients` tablosundaki satırı müşterinin kendisi de okuyabilir. Bu yüzden iç notlar ayrı `client_notes` tablosundadır. `clients` tablosuna iç bilgi sütunu eklemeyin; bir test bunu denetler.

## Müşteri panelinin verisi

- **Proje planı** `project_tasks` tablosundadır (`005_project_tasks.sql`, `009_project_plan.sql`, `010_step_pieces.sql`). Her iş bir aşamaya (`phase`, projenin kendi aşamalarıyla aynı dört ad) ve bir duruma (`status`: `todo`, `doing`, `waiting`, `done`) bağlıdır; açıklama, sorumlu, başlangıç, bitiş ve yalnızca `https` bir bağlantı taşıyabilir. Parçalardan oluşan bir işte `total` kaç parça olduğunu, `ready` kaçının hazır olduğunu tutar; hazır olan toplamı geçemez. `done_at` yalnızca tamamlanmış işte doludur, başlangıç bitişten sonra olamaz: ikisini de veritabanı denetler. Metin tek dilde de olabilir, `lib/tasks.ts` ötekine düşer ve ekran okuyucuya dilini söyler.
- **Güncellemeler** `project_updates` tablosundadır, her satır yazıldığı dili taşır.
- Planı ve güncellemeleri stüdyo `server/actions/tasks.ts` ile yazar, müşteri aynı satırları okur. Müşterinin yazmasını veritabanı engeller. Planda yalnızca ekibin göreceği bir iş türü yoktur: yazılan her şey müşteriye görünür, iç notlar `client_notes` içindir.
- Yüzde, aşama, gecikme ve zaman çizelgesi saklanmaz, `lib/tasks.ts` her seferinde hesaplar. Yönetimdeki proje listesi yüzdeyi SQL’de, aynı kuralla hesaplar (`repos/admin.ts`). `components/tools/Projects.tsx` müşterinin Projeler sayfasıdır; yönetimdeki “Müşterinin gördüğü” sayfası aynı bileşeni tek projeyle ve açık olarak gösterir, Genel Bakış’ın alanları da (`Tiles`) oradadır. İşlerin satırları, pano ve zaman çizelgesi `Plan.tsx` içindedir: pano ve çizelge projeleri tek tek değil, hepsini birden alır. Bir projenin durumu da saklanmaz, işlerinden çıkar (`standOf`). Projelerin kendi sayfası yoktur, eski adresleri listeye götürür (`next.config.ts`). `components/admin/PlanEditor.tsx` değişikliği ekranda hemen gösterir, arkada kaydeder, reddedilirse geri alır. Bir taşıma aşamayı yalnızca iş başka bir aşamaya geçtiyse gönderir, böylece o sırada kaydedilmekte olan bir aşama değişikliğini geri almaz.
- **Günler** metindir (`2026-12-28`), saat dilimi onları kaydıramaz. “Bugün” İstanbul’a göredir (`lib/today.ts`).
- **Teklif ve faturalar** yalnızca ekibindir. `006_client_panel.sql` müşterinin okuma kuralını kaldırdı ve klasör türlerinden ikisini de çıkardı; panel onları istese bile veritabanı satır vermez.
- **Klasörler** `folder_mappings` tablosunda türüyle durur. `archive` türü bir müşterinin arşividir: içindeki bütün klasörler Arşiv’de aynı düzende durur ve bütün dosyalar orada kalır. `project` türü bir projenin tamamıdır: `repos/portal.ts` film ve fotoğrafları Arşiv’e, kalanları Belgeler’e ayırır, `server/files.ts` Arşiv’i iç içe klasörlere, Belgeler’i düz bir listeye çevirir. `contract` türündeki satırı yalnızca sözleşme yetkisi (`can_view_finance`) olan okuyabilir. Her satır kendi kaynağını taşır (`demo` ya da `google`). Aynı klasör iki yere bağlanamaz.
- `drive/google.ts` bir klasörü bütün alt klasörleriyle okur (en çok 10.000 dosya, 400 klasör, 8 düzey). Bildiği klasörlerin hepsini aynı anda sorar, yalnızca yeni çıkanlar için bir tur daha atar. Liste yarım dakika, klasör bilgisi bir dakika bellekte kalır. Google yoğunsa bekleyip yeniden dener. Yetki yine her dosya isteğinde denetlenir.
- Arşiv’in klasörleri ve projeler tarayıcının kendi `<details>` öğesidir (`components/tools/Fold.tsx`). Arşiv’de başlık hemen, liste klasör okununca gelir ve bunun için JavaScript gerekir. Hangilerinin açık olduğu ve planın hangi biçimde okunduğu yalnızca o sekmede tutulur (`sessionStorage`); Genel Bakış’taki bir alan, projeyi önce orada açık diye işaretler, sonra listeye götürür (`JobLink.tsx`). Klasörün oradaki anahtarı Drive kimliği değil, onun özetidir.
- **Klasör indirme** `GET /api/client/folders/{anahtar}`: anahtar, soran kişinin kendi arşivinde aranır, bu yüzden sayfasında olmayan bir klasör indirilemez. `server/pack.ts` klasörün içeriğini, `server/zip.ts` ZIP’i hazırlar. ZIP hiçbir yerde saklanmaz: dosyalar Drive’dan okundukça sıkıştırılmadan akar, büyüklüğü önceden bilinir. Aynı anda en çok 5 parça, 8’er MB okunur. Kesilen indirme `Range` ve `ETag` ile sürer; sunucu bu arada yeniden başladıysa baştan alınır. Next.js akan cevaplardan `Content-Length` başlığını siler, `server/answer.ts` geri koyar.
- **Büyük klasörler:** Hostinger 10 GiB’tan büyük yanıtı reddeder, bu yüzden hiçbir yanıt `DOWNLOAD_LIMIT_GB` gigabaytı (boşsa 9) geçmez. Daha büyük klasörün tamamı istenirse sunucu `413` verir. `divide()` klasörü bütün dosyalardan oluşan parçalara böler: dosyalar Drive’a geliş sırasıyla dizilir, sonradan eklenen yalnızca son parçayı değiştirir. `?pieces` parçaları listeler, `?piece=2&mark=…` birini verir. `mark` o parçaya kadarki bütün dosyaların özetidir; liste alındıktan sonra bir dosya değiştiyse sunucu `409` der ve pencere (`components/tools/Large.tsx`) yeniden böler. Bir dosyanın da aynı sınırı vardır: ön izlemede ucu açık bir `Range` isteği sınıra kadar kısaltılır, film yine baştan sona izlenir.
- **Klasörü tarayıcı yazar:** `lib/saver.ts` klasörü File System Access API ile (Chrome, Edge) dosya dosya bilgisayara kaydeder. Dosya adlarını `POST` ile alır, kayıtlara da o anda tek satır yazılır. Aynı anda 5 istek gider, büyük dosya 128 MiB’lık dilimlere ayrılır. Kesilen dilim yazdığı bayttan sürer, bir dakika ses çıkmayan bağlantı ölü sayılır. Site yanıt verdiği halde tek bir dosya üç dakika boyunca gelmezse ötekiler onsuz sürer, adı sonda yazar. Üst üste dört `401` oturumun kapandığı anlamına gelir: iş durur, yeniden girilince sürer. Bitince listeye bir daha bakılır, o arada eklenen dosyalar da iner. Boyutu tutan dosya yeniden indirilmez. Kaydedici sayfaya değil pencereye bağlıdır, sekme değişince durmaz; ilerlemesini `SaveBar.tsx` panelin düzeninde gösterir. Aynı pencerede başka biri giriş yaparsa bırakılır.
- **Müşteri logosu** `client_logos` tablosundadır (`008_client_logos.sql`): üç görünüşün de hazır WebP’si, en ve boy. `server/logo.ts` dosyayı bir kez işler, özgün dosya saklanmaz. `/api/client/logo/{müşteri}` yalnızca o müşterinin kişilerine ve ekibe verir; adres sürüm taşır, tarayıcı resmi saklayabilir.
- Sayfalar yalnızca metindir. Fotoğraf, film ve PDF önizleme açılınca istenir. Önizleme görselleri yalnızca üç boyda üretilir (uzun kenar 640, 1600, 2400), film parça parça akar.

## Yayın araçları

`npm run live` yayındaki sitenin bütün işlerini adım adım yapar (`scripts/live.mjs`, adımlar `scripts/live/` içinde). Anahtarlar, sunucu girişi ve yedekler `.data/live` klasöründedir; sitenin kodu oraya bakmaz ve klasör pakete girmez.

- **`setup.mjs`** Supabase’i yönetim API’siyle kurar: elle açılmış boş bir projede (`--project`) ya da ücretsiz planda kendi açtığı projede. Boş olmayan projeye dokunmaz. Site veritabanına doğrudan bağlandığı için Supabase’in veri arayüzüne (Data API) yalnızca boş bir şema gösterilir (`api_closed`). `move.mjs` iki müşteri panelini tek işlemde taşır ve iki tarafın satır sayısını ve özetini karşılaştırır; bir fark varsa hiçbir şey kalmaz.
- **`release.mjs`** ayrı bir klasörde derler, bütün görselleri AVIF olarak önceden küçültür (1.993 adres) ve yalnızca değişenleri gönderir. Böylece 1 GB belleğe sığar. Sunucuda `deploy/switch.sh` yeni sürüme geçer; `/api/health` yanıt vermezse önceki sürüme ve önceki ayarlara döner.
- **`deploy/`** sunucu tarafıdır: `server.sh` Ubuntu’yu hazırlar, `domain.sh` Caddy’yi yazar (Caddy yeni ayarı reddederse eskisi kalır), `blink.service` siteyi yetkisiz bir kullanıcıyla ve bellek sınırıyla çalıştırır, `blink-backup.timer` gece 03:20’de yedek alır.
- **`backup.mjs`** her tabloyu ve hesapları tek bir okuma işleminde satır satır yazar, `pg_dump` gerekmez. `restore.mjs` dosyayı geçici bir veritabanında dener ya da boş bir projeye geri yükler. Veritabanı testlerinden biri yedeğin satır satır aynı döndüğünü denetler.
- **`zone.mjs`** alan adında zaten ne olduğuna, alan adının kendi ad sunucularından bakar: eski site, e-posta, sertifika kısıtı. Cloudflare’in adreslerini tanır, çünkü turuncu bulutlu bir kayıt gerçek sunucuyu gizler. `server.mjs` ana adresi bağlamadan önce onu kullanır.
- **`PANEL_DOMAIN`** verilince e-postalardaki bağlantılar `client.` ve `admin.` adreslerine gider (`panelUrl()`), böylece paneller ana siteden önce yayına girebilir.

## Form gönderimi

`POST /api/inquiry`: köken kontrolü → boyut → bot kontrolleri → saatte 8 sınırı → Zod doğrulaması → dosya türü ve imza kontrolü → **tek işlemde kayıt** → e-posta ve HubSpot. Başarı ekranı yalnızca kayıt gerçekleştiyse görünür. Aynı gönderim iki kez gelirse tek kayıt oluşur. E-posta ya da HubSpot hatası talebi kaybettirmez.

## Güvenlik ayarları

- İçerik güvenlik politikası (CSP), HSTS, `nosniff`, çerçeve ve izin kısıtları `next.config.ts` içinde
- Oturum çerezleri `HttpOnly`, `SameSite=Lax`, HTTPS’te `Secure`
- IP adresi düz saklanmaz, tuzlanıp özetlenir
- Portal indirmeleri (klasörler dahil) ve panel değişiklikleri `audit_log` tablosuna yazılır, uygulama rolleri bunu değiştiremez ya da silemez
- CSV çıktısı, tablolama programında formül çalıştıramaz
- `.data` ve `.env*` yayın paketine girmez

## Bilinen sınırlar

- Form eklerinde virüs taraması yok.
- Safari ve Firefox bilgisayardaki bir klasöre yazamaz. Orada büyük klasör ZIP parçalarıyla iner, 9 GB’tan büyük tek bir dosya ise inmez.
- Form sınırı IP başına. Dağıtık saldırıya karşı barındırıcının güvenlik duvarı gerekir.
- İki adımlı doğrulama arayüzü yok. Supabase destekliyor, sonradan eklenebilir.
- Aynı kaydı iki editör birlikte düzenlerse son kaydeden geçerli olur.
- Panelde eski sürüme dönme yok.

## Değişiklik yaparken

- Next.js 16’da `middleware.ts` yerine `proxy.ts` var. Kurulu sürümün belgeleri `node_modules/next/dist/docs` içinde.
- Yeni adres eklerken tek yer: `src/lib/routes.ts`.
- Yeni içerik alanı: `src/content/types.ts`, `src/cms/schema.ts`, sonra bileşen.
- Uygulanmış migration dosyasını değiştirmeyin, sıradaki numarayla yenisini açın.
