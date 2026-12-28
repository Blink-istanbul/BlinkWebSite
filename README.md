# BLINK web sitesi

İki dilli (İngilizce ve Türkçe) ajans sitesi, müşteri paneli ve yönetim paneli. Tek bir Next.js uygulaması.

GitHub’daki depo özeldir. Müşteri kayıtları, giriş bilgileri, anahtarlar (`.data`, `.env.local`) ve özgün filmler (`Örnek_İşler`) orada yoktur, yalnızca BLINK’in bilgisayarındadır.

| Adres | Ne |
| --- | --- |
| `/` | İngilizce site (varsayılan) |
| `/tr` | Türkçe site |
| `/client` | Müşteri paneli: Genel Bakış, Projeler, Arşiv, Belgeler. Sitenin sağ üstündeki **Müşteri Paneli** düğmesi buraya getirir. Yayında `client.alanadiniz.com` da buraya gelir |
| `/admin` | Yönetim paneli. Yayında `admin.alanadiniz.com` da buraya gelir |

## Siteyi açmak

Bu klasördeki **Siteyi Aç.command** dosyasına çift tıklayın. Bir pencere açılır, birkaç saniye sonra site tarayıcıda görünür: http://localhost:4301/tr

Site, o pencere açık kaldığı sürece çalışır ve yalnızca bu bilgisayardan görülür. Mac ilk açılışta Terminal'in Masaüstü klasörüne erişmesi için izin isterse izin verin.

## Kodla çalışmaya başlamak

Depoya davet edildiyseniz GitHub’dan gelen daveti kabul edin, sonra kodu indirin. Filmler de içinde olduğu için yaklaşık 430 MB sürer:

```bash
git clone https://github.com/Blink-istanbul/BlinkWebSite.git
```

İndirdiğiniz klasörde [aşağıdaki iki komut](#bilgisayarınızda-çalıştırmak) yeterli. Site demo müşteriler ve demo hesaplarla açılır, BLINK’ten anahtar ya da şifre istemeniz gerekmez. `npm install` sonundaki “install scripts” uyarısını geçebilirsiniz, site onlar olmadan da çalışır.

- **Önce okuyun:** [ARCHITECTURE.md](ARCHITECTURE.md) ve [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Next.js’in bu sürümü öncekilerden farklıdır, kılavuzu `node_modules/next/dist/docs` içindedir
- **Değişiklik göndermek:** Kendi dalınızda çalışın ve `main` için pull request açın. Göndermeden önce `npm test`, `npm run typecheck` ve `npm run lint`
- **Depoda olmayanlar:** gerçek müşteri kayıtları, canlı veritabanının ve Google Drive’ın anahtarları. `npm run live` ve `npm run github` yalnızca BLINK’in bilgisayarında işe yarar
- **BLINK’e sormadan değişmeyenler:** logo, müşteri filmleri, canlı veritabanı ve yayın. Doğrulanmamış marka, ödül ya da rakam eklenmez
- Bu adımlar temiz bir kopyayla Mac’te denendi. Windows ve Linux’ta denenmedi

## Google Drive’ı bağlamak

Müşteri panelindeki Arşiv ve Belgeler, Google Drive klasörlerinden beslenir. Bağlanana kadar yerel demo klasörleri görünür. Google’dan bir anahtar dosyası alıp **Google Drive Bağla.command** dosyasına çift tıklamanız yeterli. Adımlar: [INTEGRATIONS.md](INTEGRATIONS.md#google-drive).

## Bilgisayarınızda çalıştırmak

Gereken tek şey Node.js 22 ya da üstü. Hesap, API anahtarı ya da ayrı bir veritabanı kurulumu gerekmez.

```bash
npm install
```

```bash
npm run dev
```

Site http://localhost:4300 adresinde açılır. İlk çalıştırmada proje kendi PostgreSQL veritabanını `.data/postgres` içinde kurar, demo içeriği yükler ve demo hesapları oluşturur.

**Demo kullanıcı adları ve şifreler** `.data/demo-accounts.json` dosyasındadır (`username`, `password`). Şifreler her kurulumda rastgele üretilir ve yalnızca bu bilgisayarda çalışır. `maison`, `maison.crew` ve `halo` müşteri hesabıdır. `super`, `admin`, `editor` ve `sales` ekip hesabıdır, yönetim panelini açar. Hepsi sitedeki Müşteri Paneli düğmesinden de girebilir. Demo müşterileri yönetim panelinden silebilirsiniz, site yeniden açılınca geri gelmezler. Bu bilgisayarda 28 Aralık 2026’da silindiler, bu üç hesap artık burada çalışmaz.

Yerel çalışmada **hiçbir e-posta gönderilmez**. Gidecek e-postalar `.data/outbox` klasörüne HTML olarak yazılır.

## Yayın sürümünü denemek

Hız ölçümü ve son kontrol için geliştirme modunu değil, bunu kullanın:

```bash
npm run build
```

```bash
npm run start:local
```

Adres: http://localhost:4301. Aynı yerel veritabanını ve panelde yaptığınız değişiklikleri kullanır.

## Testler

```bash
npm test
```

```bash
npm run typecheck
```

```bash
npm run lint
```

Uçtan uca testler bilgisayardaki Google Chrome’u kullanır:

```bash
npm run test:e2e
```

Bu komut sitenin geçici bir kopyasını çıkarır, onu kendi veritabanı, demo hesapları ve adresiyle (4303) derleyip orada dener. Açık olan siteye, panele ve gerçek müşterilere dokunmaz; testler sürerken panelde çalışabilirsiniz. İlk seferde paketlerin kopyalanması yaklaşık bir dakika alır. Yalnızca bir bölümü denemek için: `npm run test:e2e -- panel-clients`.

Neyin nasıl test edildiği [TEST_REPORT.md](TEST_REPORT.md) dosyasında.

## Yönetim komutları

| Komut | Ne yapar |
| --- | --- |
| `npm run db:migrate` | `db/migrations` içindeki yeni dosyaları uygular |
| `npm run db:seed` | Eksik başlangıç içeriğini ekler, var olana dokunmaz |
| `npm run db:seed -- --force` | Başlangıç içeriğini dosyalardaki haline döndürür. Panelde bu kayıtlarda yapılan değişiklikler kaybolur |
| `npm run db:reset` | Yalnızca yerel veritabanını siler ve yeniden kurar. Bu bilgisayarda gerçek müşteri açıldıysa durur ve adlarını söyler. Yine de silmek için: `npm run db:reset -- --force` |
| `npm run admin:create -- siz@sirket.com "Ad Soyad"` | Yayında ilk Süper Yönetici’yi davet eder |
| `npm run drive:connect` | Google Drive anahtarını denetler ve yerel ayarlara yazar |
| `npm run github` | Kaydedilmiş değişiklikleri özel GitHub deposuna gönderir ([ayrıntı](DEPLOYMENT.md#kodun-github-kopyası)) |
| `npm run live` | Yayına alma: adımları, nerede kaldığınızı ve sıradakini gösterir ([DEPLOYMENT.md](DEPLOYMENT.md)) |

`DATABASE_URL` tanımlıysa `migrate` ve `seed` o veritabanında çalışır ve oraya demo müşteri ya da demo hesap yazmaz.

## Sık yapılan işler

| İş | Nerede anlatılıyor |
| --- | --- |
| Metin değiştirmek (EN/TR), proje ve vaka çalışması eklemek, showreel değiştirmek | [CONTENT_GUIDE.md](CONTENT_GUIDE.md) |
| Müşteri paneli açmak, logo ve şifre, proje eklemek, dosya paylaşmak | [CONTENT_GUIDE.md](CONTENT_GUIDE.md#müşteri-paneli) |
| Geçici görselleri nihai işlerle değiştirmek, hazır promptlar | [ASSET_MANIFEST.md](ASSET_MANIFEST.md) |
| Yayına almak, alan adı bağlamak | [DEPLOYMENT.md](DEPLOYMENT.md) |
| Google Drive, e-posta, toplantı takvimi, analitik | [INTEGRATIONS.md](INTEGRATIONS.md) |
| Arama motorları | [SEO_STRATEGY.md](SEO_STRATEGY.md) |
| Search Console ve Google İşletme Profili açmak | [GOOGLE_SETUP.md](GOOGLE_SETUP.md) |
| Ne bitti, ne eksik | [PROJECT_STATUS.md](PROJECT_STATUS.md) |
| Kodun yapısı ve güvenlik | [ARCHITECTURE.md](ARCHITECTURE.md) |
| Renk, yazı, hareket kuralları | [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) |

## Sorun giderme

- **“Port kullanımda”**: `npm run dev -- -p 4310` ile başka port verin. Yerel veritabanının portunu `BLINK_PG_PORT` değiştirir (varsayılan 54611).
- **Sayfa sürekli kendine yönleniyor**: Sunucuyu `127.0.0.1` ile başlatmayın. `localhost` ya da `0.0.0.0` kullanın.
- **Demo hesap girmiyor**: Demo giriş yalnızca `localhost` adresinde çalışır. Telefondan ya da ağdaki başka cihazdan bilerek kapalıdır.
- **Her şeyi baştan kurmak**: `npm run db:reset`. Panelde açtığınız gerçek müşteriler de silinir, bu yüzden komut önce onları sayar ve durur.
