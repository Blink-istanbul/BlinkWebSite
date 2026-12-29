# Tasarım sistemi

**Fikir:** “In the blink of an eye.” Sahneler bir göz kapağı gibi açılır ve kapanır. Bu hareket sitenin imzasıdır, başka süsleme yoktur.

Değerlerin tek kaynağı `src/app/globals.css`. Portal ve panel bunun üstüne `src/app/tools.css` ekler.

## Renk

| Ad | Değer | Kullanım |
| --- | --- | --- |
| Obsidian | `#090909` | Ana zemin |
| Warm White | `#F5F3EF` | Açık zemin, koyu zeminde yazı |
| Electric Orange | `#FF4D00` | Tek vurgu: işaret noktası, odak halkası, tek bir büyük alan |
| Charcoal | `#171717` | İkincil koyu yüzey |
| Soft Grey | `#A3A3A3` | Koyu zeminde ikincil |
| Muted Grey | `#747474` | Yalnızca çizgi ve büyük ögeler |

Her bölüm zeminini `data-tone="dark"`, `"light"` ya da `"orange"` ile söyler. Yazı, çizgi, üst menü ve odak rengi buna uyar. Renkleri elle vermek yerine `var(--fg)`, `var(--bg)`, `var(--dim)`, `var(--line)` kullanın.

İkincil metin rengi (`--dim`) paletteki grilerden biraz farklıdır (`#A8A6A2` koyu, `#5D5B57` açık zeminde), çünkü `#747474` küçük yazıda WCAG AA karşıtlığını tutturmuyor. Açık zeminde küçük turuncu yazı da kullanmayın.

## Yazı

İki aile, ikisi de projeyle gelir (`src/fonts`), Türkçe karakterleri vardır.

- **Archivo**, %62 genişlik, 600, büyük harf: başlıklar (`.display`). Proje ve müşteri adlarında dili `langOf` belirler (`src/lib/say.ts`): Türkçe adda i, İ olur (REKLAM FİLMİ), İngilizce adda I kalır (WINTER EDITION)
- **Instrument Sans**: metin ve arayüz

| Sınıf | Yer |
| --- | --- |
| `.d1` | Ana sayfa açılışı |
| `.d2` | Sayfa başlıkları |
| `.d3` | Bölüm başlıkları |
| `.d4`, `.d5` | Alt başlık, kart |
| `.lead`, `.small` | Giriş paragrafı, küçük metin |
| `.t1`, `.t2` | Portal ve panel başlıkları |

Boyutlar ekrana göre akışkandır. Türkçe başlıklarda satır aralığı biraz daha açıktır, yoksa İ, Ğ ve Ş üst satıra değer. En uzun sözcük 320 piksel ekranda da sığmalı, bunu test denetler.

## Yerleşim

- Kenar boşluğu `.wrap`, bölüm boşluğu `.sec`
- 12 sütun, bilerek asimetrik: metin çoğunlukla 1 ya da 7. sütundan başlar
- Köşeler düz. Gölge, cam efekti, degrade ve hap biçimli etiket yok
- Aynı kartın tekrarlandığı ızgara yok. İş listesinde oranlar değişir

## Hareket

| İşaret | Etki |
| --- | --- |
| `data-ap` | Görsel göz kapağı gibi açılır |
| `data-lines` | Başlık satır satır açılır |
| `data-fade` | Metin hafifçe belirir |
| `…="now"` | İlk ekranda: JavaScript beklemeden CSS ile başlar |

- Zamanlama: açılış 1,25 sn, satır 0,95 sn. Eğri `--ease-lid`, içeriğe yerleşme `--ease-out`
- Sayfa geçişi: kapak kapanır, yeni sayfada açılır
- Giriş paneli (`ClientPanel.tsx`) göz gibi açılır (0,62 sn) ve kapanır (0,34 sn). Yanlış şifrede bir kez kırpar. Telefonda tam ekrandır
- **Hiçbir şey yanıp sönmez.** Kapanış ve açılış yumuşaktır, ard arda tekrarlanmaz
- “Hareketi azalt” ayarı açıksa giriş, sabitlenen sahneler ve otomatik film kapanır, içerik aynen kalır
- Alt bilgideki düğme bütün hareketi durdurur
- GSAP yalnızca sabitlenen sahnelerde, Three.js yalnızca AI Lab’de, ekrana yaklaşınca yüklenir

## Ses

- Sitenin tek bir müziği var: `public/audio/blink-loop.mp3`, 96 saniyelik dikişsiz döngü. Herkese açık her sayfada çalar, sayfa değişince kesilmez, dil değişince kaldığı yerden sürer
- Tarayıcılar ilk tıklamadan ya da dokunuştan önce sese izin vermez. Müzik o anda yavaşça girer
- Showreel sessizdir. Showreel ya da başka bir film açılınca müzik susar, film kapanınca döner. Sekme arka plandayken de susar
- Sağ üstteki dört çubuk müziği kapatıp açar. Çalarken oynar, kapalıyken üstü çizilir. Kapatanın tercihi hatırlanır. Veri tasarrufu açıksa müzik kendiliğinden başlamaz
- Göz kırpma, tıklama ve geçiş sesi yok
- Müşteri portalında ve yönetim panelinde müzik çalmaz

## Müşteri paneli

- Baştan sona koyu ve bir uygulama gibi kurulu: geniş ekranda solda 15,5rem’lik bir sütun, telefonda üstte logo, altta dört sekme. İkisi de sayfa kayarken yerinde kalır. Yönetim paneli açık kalır, içindeki “Müşterinin gördüğü” önizlemesi koyudur
- **Sol üst köşe müşterinindir:** her sekmede kendi logosu durur. Logo yoksa aynı yerde şirketin adı başlık yazısıyla yazar. BLINK logosu Genel Bakış’ın ortasında büyük ve hareketsiz, bir de *Siteye dön* bağlantısının yanında küçük durur
- Müşteri logoları aynı boyda değil, aynı ağırlıktadır: geniş logo alçak, kare logo yüksek olur (`src/lib/logo.ts`: en çok 208 × 48 piksel, levhalı olanda 176 × 36). Üç görünüş var: *kendi renkleri* (çevresindeki kâğıt silinir, koyu zeminde kaybolan siyah parçalar açılır), *tek açık renk* (Warm White), *açık levha* (logo olduğu gibi)
- **Yüzeyler düzdür:** zemin Obsidian, tablolar ve kartlar `#0f0f0f`, açık ya da üzerine gelinen satır `#171717`, aralarında tek piksellik çizgi. Köşeler dik. Gölge, parlaklık ve yuvarlak etiket yok
- **Turuncunun üç işi var:** müşteriyi bekleyen iş, bugün ve logonun noktası (açık sekmenin simgesindeki kare, ilerleme çizgisinin ucu)
- Proje, klasör ve dosya adları aynı boydadır (0,97rem). Onları birbirinden boy değil, kalınlık ve yer ayırır. Başlık yazısı yalnızca sayfa başlığında ve Genel Bakış’taki proje adlarında kullanılır
- Genel Bakış’ta logonun altında yalnızca devam eden projeler var, her biri bir alanda: aşama, yüzde, ad, ilerleme çizgisi, sıradaki ya da sizi bekleyen iş, teslim günü. Aynı sıradaki alanların adları ve çizgileri aynı hizadadır. Tıklayınca proje, Projeler listesinde açık olarak gelir
- **Projeler bir iş takip programı gibidir.** Üstte kaç projenin sürdüğü, kaç işin müşteriyi beklediği ve kaç projenin bittiği yazar. Altında bütün projeler bir arada, üç biçimde okunur:
  - *Liste* bir tablodur: proje, aşama, durum, teslim, ilerleme. Satır okla aşağı açılır, işler aynı sütunlarda altına dizilir. Önce devam edenler gelir, en yakın teslim üstte, sonra bitenler, en yenisi üstte
  - *Pano* dört sütundur: Yapılacak, Devam ediyor, Sizi bekliyor, Tamamlandı. Kartın üstünde projesinin adı yazar
  - *Zaman çizelgesi*’nde her proje bir çubuktur ve yüzdesi kadar doludur, açılınca işleri altına dizilir. Yalnızca ay çizgileri var, haftalar üstte sayıyla yazar, bugün turuncu bir çizgidir, tek günlük iş karedir
  - Pano ve çizelge yalnızca devam eden projeleri gösterir
- **İşin işareti** logonun noktasıyla aynı karedir: boş yapılacak, içi noktalı sıradaki, alttan dolan sürüyor (adetli işte hazır olanı kadar), dolu turuncu müşteriyi bekliyor, işaretli ve soluk tamam. Renk tek başına konuşmaz, durumun adı her zaman yanında yazar
- **Dar yerde sütunlar sırayla bırakılır:** önce aşama adın altına iner, sonra yalnızca ad ve yüzde yan yana kalır, ilerleme satırın alt kenarına geçer. Panoda sütunlar ikişer, telefonda alt alta gelir ve boş olanlar görünmez. Çizelgede ad çubuğun üstüne geçer. Ölçü ekran değil, tablonun durduğu yerdir
- Yüzde işlerin ortalamasıdır: her iş eşit sayılır, parçalardan oluşan bir iş hazır olanı kadar (8/15). Açık iş kaldıkça %100 yazmaz
- Arşiv, Mac’teki Finder listesi gibi aşağı açılan klasörlerdir, sütunları ad, tür, boyut ve tarihtir. Her kat bir adım içeri girer, sağdaki sütunlar yerinde kalır. Klasör, film, fotoğraf ve belge simgeleri ince ve renksiz çizgidir. Satırın sonunda dosya sayısı, boyut ve indirme işareti durur; işaret üzerine gelince turuncu olur, dokunma alanı 44 piksel, boş klasörde yoktur. Klasör 0,32 saniyede açılır, “hareketi azalt” ayarında hemen
- Tek seferde inemeyecek kadar büyük bir klasörün işareti bir pencere açar. Başlıkta adı, dosya sayısı ve boyutu, altında ince çizgilerle ayrılmış iki yol: *Klasör olarak* (penceredeki tek dolu düğme burada) ve *ZIP olarak* (numaralı hücreler, inmeye başlayan bir çentik alır). Köşeler düz, gölge yok, arkası kararır
- İnen klasör her sekmede sayfanın alt kenarında bir çubukta durur: ad ve ne olduğu, inen boyut, dosya sayısı, kalan süre, büyük bir yüzde ve *Durdur*. Çubuğun üst kenarı projelerdeki ilerleme çizgisidir, ucunda turuncu kare. Telefonda sekmelerin hemen üstündedir. *Vazgeç*, ana düğmenin önünde durur; *Durdur*’a yanlışlıkla iki kez basan *Sürdür*’e basmış olur
- Belgeler aynı tabloyu iki başlık altında gösterir: Sözleşmeler ve Proje belgeleri
- İkisinde de dosyanın yalnızca iki seçeneği var, *Önizle* ve *İndir*; satırın üzerine gelene kadar soluk dururlar. Sayfada fotoğraf, film, dosya uzantılı ad, renkli klasör ve Drive görünümü yok
- Önizleme siyah zeminde tam ekran açılır. Fotoğraf kırpılmaz, oklarla sonrakine geçilir
- Giriş sayfaları geniş ekranda iki yarıdır: solda müşteride logo, stüdyoda bir görsel, sağda form. Düğme formun eni kadardır, telefonda yalnızca form kalır

## Yönetim paneli

- Açık zemin, solda koyu sütun. Her sayfanın tek bir ana düğmesi siyah doludur (`.btn-p`), ötekiler çerçevelidir
- Tablolar yana kaymaz: dar yerde her satır kendi başına bir kayda döner ve her değer başlığını yanında taşır (`components/admin/Rows.tsx`, `.fold`). Ölçü ekran değil, tablonun durduğu yerdir
- Uzun formlar ince bir çizgi ve başlıkla bölümlere ayrılır
- Yazı içindeki bağlantının altı her zaman çizilidir, yalnızca renk ya da üzerine gelme yetmez

## Logo

Kaynak: `Blink-Siyah.png`. Dosyaya dokunulmadı, bir kopyası `brand/` içinde. Sitedeki sürüm aynı biçimin vektörüdür. Logoyu eğmeyin, renklendirmeyin, efekt vermeyin. Sayfa sonundaki büyük logo da buna dahil: hep tam ve hareketsiz durur, içine görsel girmez, pencereden taşmaz. Turuncu kare nokta (`.dot`) logodaki i noktasından gelir ve madde işareti olarak kullanılır.

## Erişilebilirlik kuralları

- Hedef WCAG 2.2 AA. Metin karşıtlığı en az 4,5:1
- Dokunma alanı en az 24 piksel, ana düğmelerde 44 ve üstü
- Odak halkası her zaman görünür, asla kaldırılmaz
- Her filmde duraklatma var, sesli film kendiliğinden başlamaz. Müziği kapatan düğme her sayfada ve klavyeyle erişilir
- Hata mesajı alanın altında, yazıyla. Yalnızca renkle anlatılmaz

## Kaçınılacaklar

Mor degrade, neon mavi “yapay zekâ” görünümü, parlak küreler, gösterge paneli görselleri, ikon ızgarası, emoji, stok fotoğraf, cam efekti.
