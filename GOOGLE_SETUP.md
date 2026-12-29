# Google kurulumu

Search Console ve Google İşletme Profili. Giriş, DNS kaydı ve doğrulama sizde, yazılacak her şey burada. Kurallar 28 Aralık 2026’da Google’ın yardım sayfalarından kontrol edildi, bağlantılar en altta.

**Sıra önemli:** önce Search Console, sonra işletme profili, ikisi de aynı Google hesabıyla. Site Search Console’da doğrulanmışsa Google bazı profilleri anında doğruluyor.

## 1. Search Console

**Açıldı, doğrulama bekliyor.** `blink-istanbul.com` 28 Aralık 2026’da şirketin Google hesabına (`hello@blink-istanbul.com`) alan mülkü olarak eklendi; bütün alt alan adlarını birlikte kapsar. Tek eksik, alan adının size ait olduğunu gösteren bir DNS kaydı. Kayıtlar 29 Aralık 2026’dan beri **Hostinger**’da duruyor (ad sunucuları `dns-parking.com`), ondan önce Cloudflare’deydi.

Yeni site artık yayında. Google’ın eski BLINK sitesinden hangi sayfaları bildiği burada görünür; eski adresleri yeni sayfalara yönlendirmek için bu liste işe yarar.

1. Hostinger hesabında (hPanel) `blink-istanbul.com` alan adının DNS kayıtlarını açın ve yeni bir kayıt ekleyin. Hesap sizde değilse siteyi yayınlayan kişi ekleyebilir:

   | Alan | Değer |
   | --- | --- |
   | Type | TXT |
   | Name | `@` |
   | Value | `google-site-verification=nXrYzgXX2OjUfp0D9EF4MzibnR-h94g2_lbVi8EZf20` |
   | TTL | Olduğu gibi kalsın |

   Yalnızca ekleyin, orada duran kayıtlara dokunmayın, e-postanız onlarla çalışıyor.
2. [Search Console](https://search.google.com/search-console/welcome?hl=tr)’u aynı Google hesabıyla açın, **Doğrulama işlemini tamamlayın** → `blink-istanbul.com` → **Doğrula**. Kaydın görünmesi iki üç gün sürebilir, olmazsa ertesi gün yeniden deneyin.
3. Kaydı sonra da silmeyin, silinirse doğrulama düşer.

Search Console’daki **Doğrulamayı başlat** düğmesi aynı işi Google’a DNS hesabınıza erişim izni vererek yapar. Kaydı elle eklemek yeterli.

**Doğrulama tamamlanınca:**

1. **Site Haritaları** bölümüne `https://www.blink-istanbul.com/sitemap.xml` yazıp **Gönder**’e basın.
2. En üstteki arama kutusuna sırayla şu adresleri yazın, her birinde **Canlı URL’yi test et**, sonra **Dizine ekleme iste**: `https://www.blink-istanbul.com/`, `https://www.blink-istanbul.com/tr`, `https://www.blink-istanbul.com/tr/hizmetler`, `https://www.blink-istanbul.com/tr/iletisim`. Günlük bir sınır var, kalanını site haritası halleder.

## 2. Google İşletme Profili

### Açmadan önce

- **Belki zaten var.** Şirketin Google hesabında 28 Aralık 2026’da kayıtlı işletme yoktu, ama profili Google ya da bir ziyaretçi eklemiş olabilir. Google Haritalar’da adınızı ve telefonunuzu aratın. Çıkarsa yenisini açmayın, o profilde sahiplik isteyip **Şimdi yönet**’e basın. Bir işletmenin tek profili olabilir.
- **Google adresi şu şartlarla gösteriyor:** orada gerçekten çalışıyorsunuz, adınız kalıcı bir tabelada yazıyor, çalışma saatlerinde ekibinizden biri orada ve müşteri gelebiliyor. Sanal ofis kabul edilmiyor. Ortak ofis ancak bu şartların hepsiyle oluyor.

### Yazılacaklar

[business.google.com/add](https://business.google.com/add) → **İşletmenizi Google’a ekleyin**

| Alan | Yazılacak |
| --- | --- |
| Ad | `Blink`. Google, tamamı büyük harfli adı kabul etmiyor. Şehir, slogan ya da “AI ajansı” gibi sözler eklemeyin. Tabelanızda “Blink Istanbul” yazıyorsa onu yazın |
| Ana kategori | Reklam ajansı (*Advertising agency*) |
| Ek kategoriler | En çok iki tane: film yapım şirketi (*Film production company*), video prodüksiyon hizmeti (*Video production service*). Google Türkçede başka bir ad gösterirse en yakınını seçin |
| Adres | Maslak Mah. Ahi Evran Cad. No: 5/263, Sarıyer, İstanbul |
| Posta kodu | **Sizden.** Kaynaklar Maslak için farklı kodlar veriyor, faturanızdakini yazın |
| Telefon | +90 539 885 18 50 |
| Web sitesi | `https://www.blink-istanbul.com` |
| Çalışma saatleri | **Sizden.** Yalnızca randevuyla çalışıyorsanız boş bırakın |

**Açıklama** (670 karakter, sınır 750):

> Blink, İstanbul Maslak’ta bağımsız bir kreatif ajans ve yapay zekâ prodüksiyon stüdyosu. Reklam kampanyaları, reklam filmleri ve dijital içerik için fikri buluyor, senaryoyu ve storyboard’u hazırlıyor, filmi teslime kadar götürüyoruz.
>
> Bazı sahneleri kamerayla çekiyor, bazılarını yapay zekâyla üretiyoruz. Hangisinin doğru olduğuna fikir karar veriyor.
>
> Hizmetlerimiz: film prodüksiyonu, yaratıcı strateji, reklam kampanyaları, yapay zekâ ile film, post prodüksiyon ve içerik stüdyosu.
>
> Markalarla doğrudan çalışıyoruz. Ajanslar için de konkur görseli, storyboard ve reklam filmi hazırlıyoruz; onların adıyla ve gizlilik sözleşmesiyle.
>
> Türkçe ve İngilizce çalışıyoruz.

**Hizmetler**, sitedeki adları ve cümleleriyle:

| Hizmet | Açıklama |
| --- | --- |
| Film Prodüksiyon | İlk mekân fotoğrafından son klakete kadar İstanbul’dan yürütülen gerçek çekim ve hibrit filmler. |
| Yaratıcı Strateji | Rakibinizin söyleyemeyeceği o tek şeyi bulur, onu söyleyen fikri yazarız. |
| Reklam Kampanyaları | Tek bir kampanya fikri; çıkacağı her mecra için ayrıca düşünülmüş, yazılmış ve üretilmiş. |
| Yapay Zekâ ile Film | Senaryosu, yönetmeni ve kurgusu olan yapay zekâ filmleri. |
| Post Prodüksiyon | Görüntü nereden gelirse gelsin; kurgu, renk, efekt, ses ve müzikle tek bir film olarak çıkar. |
| İçerik Stüdyosu | Her ay düzenli gelen film, fotoğraf ve reklamlar. |

**Görseller.** Logo hazır: [blink-logo-720.png](public/brand/blink-logo-720.png). Kapak, giriş ve tabela, içerisi ve çalışırken ekip için **gerçek fotoğraf sizden**: JPG ya da PNG, 720 × 720 veya daha büyük, en çok 5 MB. Google yerin kendisini gösteren, filtresiz fotoğraf istiyor. Bu yüzden oraya yapay zekâ karesi koymayın. Fotoğraflar profil doğrulandıktan sonra görünür.

### Doğrulama

Yöntemi Google seçer, değiştirilemez: telefon ya da SMS, e-posta, kartpostal, video veya görüntülü görüşme. Kartpostal genelde 14 gün içinde gelir, kodu 30 gün geçerlidir.

Video isterse telefonla, kesmeden, en az 30 saniyelik tek bir çekim yapın ve sırayla şunları gösterin:

1. Sokak tabelası ve bina numarası
2. Üzerinde adınız yazan tabela, profildeki adla aynı olmalı
3. İçerisi ve ekipman
4. İşletmeyi sizin yönettiğinizi gösteren bir şey: kapıyı anahtarla açmak ya da şirket adına bir fatura

Yüz, kimlik, vergi ve banka numarası görünmesin. İnceleme beş iş gününü bulabilir. Doğrulama bitmeden adı, adresi ve kategoriyi değiştirmeyin.

## 3. Aynı bilgiler siteye

Google ad, adres ve telefonu siteyle karşılaştırır. Profil açılınca yönetim panelinde **Ayarlar → İletişim** bölümünü tamamlayın:

| Alan | Nereden |
| --- | --- |
| Posta kodu | Profildekinin aynısı |
| Hafta içi açılış ve kapanış | Profildekinin aynısı |
| Profilin Google Haritalar bağlantısı | Haritalar’da profili açın → **Paylaş** → **Bağlantıyı kopyala** |
| Konum | Bilgisayarda Haritalar’ı açıp binaya sağ tıklayın. Çıkan listenin başındaki iki sayıya tıklayınca kopyalanır |

Kaydedince iletişim sayfası ve arama motorlarının okuduğu veri birlikte değişir. Boş bıraktığınız hiçbir şey sitede görünmez. Genel bakış’taki yayın listesinde “Google İşletme Profili” satırı, harita bağlantısı girilince tamamlanır.

Adres, telefon ya da saat değişirse iki yeri aynı gün değiştirin.

## Yapmayın

- Satın alınan, hediye karşılığı istenen ya da ekibin yazdığı yorum
- Aynı yer için ikinci profil, İngilizce ya da başka bir şehir adına profil
- Açıklamaya bağlantı, fiyat ya da indirim

## Kaynaklar

[Cloudflare’de kayıt eklemek](https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-dns-records/) · [Mülk ekleme](https://support.google.com/webmasters/answer/34592?hl=tr) · [Site sahipliğini doğrulama](https://support.google.com/webmasters/answer/9008080?hl=tr) · [Site haritaları](https://support.google.com/webmasters/answer/7451001?hl=tr) · [URL denetimi](https://support.google.com/webmasters/answer/9012289?hl=tr) · [İşletme ekleme ve sahiplenme](https://support.google.com/business/answer/2911778?hl=tr) · [İşletme kuralları](https://support.google.com/business/answer/3038177?hl=tr) · [Kimler profil açabilir](https://support.google.com/business/answer/13763036?hl=tr) · [Profili düzenleme](https://support.google.com/business/answer/3039617?hl=tr) · [Doğrulama](https://support.google.com/business/answer/7107242?hl=tr) · [Videoyla doğrulama](https://support.google.com/business/answer/14271705?hl=tr) · [Fotoğraflar](https://support.google.com/business/answer/6103862?hl=tr)
