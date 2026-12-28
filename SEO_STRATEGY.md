# Arama motoru stratejisi

Bu plan ürün bilgisine ve sayfa yapısına dayanır. **Arama hacmi ya da rekabet verisi kullanılmadı**, çünkü bir araca erişim yoktu. Yayından sonra Search Console ve bir anahtar kelime aracıyla doğrulayın.

## Hedef

Öncelik ABD, sonra Birleşik Krallık, Avrupa, Orta Doğu ve Türkiye. Çok aranan genel sözcükler yerine, iş vermeye yakın ve daha dar aramalar hedeflenir: “white label AI video production” gibi.

## Hangi sayfa hangi arama için

| Sayfa | İngilizce konu | Türkçe konu |
| --- | --- | --- |
| `/` | creative agency + AI production studio in Istanbul | kreatif ajans ve yapay zekâ prodüksiyonu, İstanbul |
| `/contact` | creative agency in Maslak, Istanbul | Maslak’ta kreatif ajans |
| `/expertise/ai-creative-agency` | AI creative agency | yapay zekâ kreatif ajans |
| `/expertise/ai-commercial-production` | AI commercial production | yapay zekâ reklam filmi |
| `/expertise/ai-product-photography` | AI product photography | yapay zekâ ürün fotoğrafı |
| `/expertise/ai-fashion-campaigns` | AI fashion campaign | yapay zekâ moda kampanyası |
| `/expertise/ai-food-commercials` | AI food commercial | yapay zekâ yemek reklamı |
| `/expertise/ai-beauty-commercials` | AI beauty commercial | yapay zekâ güzellik reklamı |
| `/expertise/white-label-ai-production` | white label AI video production | white label prodüksiyon |
| `/expertise/ecommerce-ai-advertising` | AI advertising for e-commerce | e-ticaret reklam üretimi |
| `/capabilities/film-production` | film production Istanbul | reklam filmi çekimi İstanbul |
| `/for-agencies` | production partner for agencies | ajanslara prodüksiyon |

Her konu için tek sayfa var. Aynı konuya ikinci sayfa açmayın, birbirlerinin sırasını düşürürler.

## Sitede hazır olanlar

- Her sayfanın iki dilde kendi başlığı, açıklaması ve kalıcı adresi. Hepsi panelden değişir
- İki dil `hreflang` ile birbirine bağlı, `x-default` İngilizce. Ülkeye göre yönlendirme yok. Öteki dilin adıyla yazılan adres (örneğin `/tr/hizmetler/ai-filmmaking`) doğru sayfaya yönlenir, 404 vermez. Dil düğmesi doğrudan karşılığına gider
- `sitemap.xml` yalnızca dizine girmesi gereken 112 adresi içerir. Her birinin son değiştiği tarih gerçek kayıttan gelir, vaka ve deneylerin görselleri ve filmleri de içinde. Bir sayfa panelden değişince kendini yeniler
- Yapılandırılmış veri: LocalBusiness (stüdyo), WebSite, ContactPage, Service, Article, VideoObject, FAQPage, BreadcrumbList. Her filmin yayın tarihi ve süresi yazılı
- Hizmet, uzmanlık ve yazı sayfaları birbirine bağlı
- Paylaşım görselleri
- Yerel ve deneme adresleri, portal ve panel arama motorlarına kapalı

Adres ve telefon her sayfanın alt bilgisinde ve arama motorlarının okuduğu veride aynı yazılır, hepsi Ayarlar → İletişim’den gelir. Posta kodu, çalışma saatleri, harita bağlantısı ve konum için yer hazır, bilgileri bekliyor; boş olan hiçbir yerde görünmez. İletişim sayfasındaki harita düğmesi o zamana kadar adresi haritada aratır. ABD adresi, puan ya da yorum **bilerek eklenmedi**. FAQ verisi sayfayı makinelere anlatır, Google sonuçlarında açılır soru kutusu beklemeyin.

## Denetim

28 Aralık 2026’da bütün site, açık kaynaklı [claude-seo](https://github.com/AgriciDaniel/claude-seo) araç setinin yazılı kurallarına göre denetlendi. Araç setinin kendisi çalıştırılmadı; kuralları uygulayan küçük bir tarayıcı bütün sayfaları gezdi.

| | Önce | Sonra |
| --- | --- | --- |
| Dil düğmesinin gittiği, başka adrese yönlenen bağlantı | 58 | 0 |
| 60 karakterden uzun sayfa başlığı | 1 | 0 |
| 30 karakterden kısa sayfa başlığı | 21 | 7 |
| 120 karakterden kısa açıklama | 31 | 22 |
| Başlığında İstanbul geçen sayfa | 2 | 8 |
| Yapılandırılmış verideki stüdyo | Kurum | Kurum ve yerel işletme (LocalBusiness), 112 sayfada |
| Film verisi olan sayfa | 50, 14’ünde yayın tarihi yok | 64, hepsinde tarih ve süre var |
| Site haritasında son değişiklik tarihi | 0 / 112 | 112 / 112 |
| Site haritasında görsel ve film | Yok | 422 görsel, 64 film |
| Bir uzmanlık sayfasına içerikten gelen bağlantı | 1 | 3 ya da 4 |
| Hizmetler sayfasına içerikten gelen bağlantı | 0 | 14 |
| Adresi haritada açan bağlantı | Yok | İletişim sayfasında, iki dilde |

Eskiden de temiz olanlar: kalıcı adresler, dil eşleşmeleri, tek ana başlık, görsel yazıları, hiçbir sayfanın üç tıktan uzakta olmaması, adres ve telefonun 112 sayfanın hepsinde aynı yazılması.

Bilerek olduğu gibi kalanlar: 200 sözcükten kısa vaka ve deney sayfaları, 7 kısa film başlığı ve 22 kısa film açıklaması. Hepsi filmde gerçekten görüleni anlatıyor, uzatmak için bir şey uydurulmadı.

## Şu an bilerek kapalı

| Ne | Neden | Nasıl açılır |
| --- | --- | --- |
| 6 yazı | Doğrulanmamış bilgi içeriyor | Panelde listeyi boşaltın |
| Gizlilik, çerez, koşullar | Hukukçu onayı yok | Ayarlar → Yasal metinler |

## Yayın günü

1. Search Console ve Google İşletme Profili önceden açılmış olsun: [GOOGLE_SETUP.md](GOOGLE_SETUP.md).
2. `sitemap.xml` gönderin.
3. Ana sayfa, üç uzmanlık sayfası, iletişim ve en güçlü vaka için URL denetimi yapın.
4. Rich Results Test ile bir vaka ve bir uzmanlık sayfasını kontrol edin. Yapılandırılmış veri yerelde denetlendi, Google’ın aracıyla denenmedi.

## İlk 90 gün

1. **1. ay:** Altı yazıyı doğrulayın ve açın. En çok işe yarayacaklar: maliyet yazısı ve ajanslara yönelik yazı.
2. **2. ay:** İki ya da üç gerçek müşteri işini onaylı olarak ekleyin. Konsept işler yeteneği gösterir, güveni gerçek iş kurar.
3. **3. ay:** Search Console’da gösterim alıp tıklanmayan sayfaların başlıklarını yeniden yazın.

Bağlantı kazanmanın dürüst yolları: yapım süreci anlatımları, AI Lab deneylerini yaratıcı topluluklarda paylaşmak, iş ortaklarının künyesinde yer almak. Bağlantı satın almayın.

## Ölçülecekler

Nitelikli talep sayısı (panelde kaynak ve ülkeyle), marka dışı aramalardan gelen tıklama, uzmanlık sayfalarından form başlatma. Trafik tek başına hedef değildir.

## Yazarken

- Başlık 30–60 karakter (sondaki “| BLINK” dahil), açıklama 120–160
- Sayfa başına bir `h1`
- Türkçe sayfayı çevirmeyin, Türkçe aramaya göre yazın
- Yapay zekâyla ilgili her iddiaya kaynak ya da örnek ekleyin
