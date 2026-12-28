# Görsel ve film listesi

Bu dosyayı `npx tsx tools/media/asset-manifest.mts` üretir. Elle düzenlemeyin: aracı ya da içeriği değiştirip yeniden çalıştırın.

**205 dosya, 50 tanesi filmli.** 94 dosya (parfüm, hamburger, otomobil, After Earth, kahve fincanı, Future Skin ve iki çikolata dünyası; AI Lab’de yerçekimi, su, kahve, Mars, parfüm şehri, hamburger, Yeşil Işık moda filmi ve bütün eskizler) Dreamina’da üretildi: kareler Seedream 5.0 Pro ve Nano Banana 3, filmler Seedance 2.5 ve HappyWan ile. Kullanılan promptlar `tools/media/dreamina.md` içinde. Kalanlar bu site için Blender’da (`tools/cgi`) yapılmış özgün CGI. Açılış filmi yalnızca dört müşteri filminden kesildi (Deichmann, Folkart, Tat, Netflix); showreel aynı dört filmle başlıyor, Dreamina filmleriyle sürüyor. Stok görsel yok. Bunlar **demo malzemesi**: tasarımı değerlendirmeye yeter, yayından önce nihai işlerle değiştirilmeleri beklenir.

74 dosya 12 markanın gerçek filmlerinden kesildi. Bunlar demo değil, ama herkese açılmadan önce markanın, filmdeki kişilerin ve müzik hakkı sahibinin **yazılı izni** gerekiyor.

## Bir dosyayı değiştirmek

1. **Panelden (önerilen):** Yönetim → Medya → dosyayı açın → *Dosyayı değiştir*. Kimlik (ID) aynı kalır, dosyanın geçtiği bütün sayfalar hemen güncellenir.
2. Nihai dosya yüklenince *Kaynak ve haklar* alanını doldurun, onay durumunu değiştirin.
3. **Dosyadan:** `public/media` altındaki dosyanın üzerine aynı adla yazın. Sonra `node tools/media/build.mjs . manifest`, `npm run db:seed -- --force` ve `npm run build` çalıştırın. İlk komut boyutu, süreyi ve adresteki sürüm numarasını (`?v=…`) yeniler; atlanırsa eski ziyaretçiler 30 gün boyunca eski görseli görür. Bu yol yalnızca yerel veritabanı içindir, yayındaki sitede dosyayı panelden değiştirin.

**Filmler:** MP4 (H.264, yuv420p, fast start). Döngülerde ve showreel’de ses kanalı olmasın, sitenin müziği ayrı bir dosya. Döngüler ilk karesinde bitmeli. 1080p döngü için 2,5 MB, küçük sürüm için 0,8 MB iyi bir üst sınır. Bir dakikadan uzun filmlerde Mux ya da Cloudflare Stream kullanıp oynatma kimliğini girin (INTEGRATIONS.md).

**Görseller:** Aşağıdaki nihai boyutta JPG ya da PNG. AVIF ve WebP sürümlerini site kendisi hazırlar.

## Prompt’ları kullanırken

- Promptlar İngilizce, çünkü araçlar en iyi böyle anlıyor. Kopyalayıp doğrudan kullanabilirsiniz.
- Her dünyada önce `hero` karesini üretin, diğerlerinde onu stil ve görsel referansı yapın.
- Midjourney’de aynı dünyada aynı `--seed` değerini koruyun; elleri, yansımaları ve yazıları kontrol edin.
- Seedance’te onaylı kareyi başlangıç karesi, döngülerde aynı zamanda bitiş karesi olarak verin.
- Gerçek marka, tanınabilir kişi ya da başkasına ait ambalaj kullanmayın.
- Yeni görsel farklı bir şey gösteriyorsa İngilizce ve Türkçe açıklamasını da değiştirin.
- Üretim kredisi harcamak ayrı bir karardır. Şimdiye kadar yalnızca yukarıda sayılan görseller ve filmler için kredi kullanıldı.

## Sitenin müziği

`public/audio/blink-loop.mp3`, 96 saniyelik döngü. `node tools/media/music.mjs` hesaplayarak üretir, örnek ses ya da hazır müzik kullanmaz, lisans gerektirmez. Değiştirmek için: [CONTENT_GUIDE.md](CONTENT_GUIDE.md), “Müziği değiştirmek”.

## After Earth

### `afterearth-board-1`

- **Sayfa / bölüm:** /work/after-earth
- **Açıklama:** After Earth için storyboard karesi 1
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, a figure on the ridge, no footprints behind it, a hooded figure in a pleated silk cloak with an eight-metre translucent train on Martian dunes, small blue-white sun, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/afterearth-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `afterearth-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `afterearth-board-2`

- **Sayfa / bölüm:** /work/after-earth
- **Açıklama:** After Earth için storyboard karesi 2
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, the train finds the wind, a hooded figure in a pleated silk cloak with an eight-metre translucent train on Martian dunes, small blue-white sun, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/afterearth-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `afterearth-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `afterearth-board-3`

- **Sayfa / bölüm:** /work/after-earth
- **Açıklama:** After Earth için storyboard karesi 3
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, the blue sun touches the hem, a hooded figure in a pleated silk cloak with an eight-metre translucent train on Martian dunes, small blue-white sun, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/afterearth-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `afterearth-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `afterearth-hero`

- **Sayfa / bölüm:** /work/after-earth, /capabilities/ai-filmmaking, / (ana sayfa), 404
- **Açıklama:** Mars’ta kukuletalı, pileli pelerinli bir figür; uzun ipek kuyruğu küçük mavi beyaz güneşin önünde savruluyor
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** 6 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** wide, figure on the ridge, train crossing half the frame; a hooded figure in a pleated silk cloak with an eight-metre translucent train on Martian dunes, small blue-white sun, dusty pink-brown sky, couture photography, 65mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. the train fills with wind and unrolls across the frame; the figure does not move; sand slides down the ridge. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/afterearth-hero.jpg`, `public/media/afterearth-hero.mp4`, `public/media/afterearth-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `afterearth-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `afterearth-tall`

- **Sayfa / bölüm:** /work/after-earth, / (ana sayfa), /studio
- **Açıklama:** Pelerinli figür alttan; ipek kuyruk gökyüzünü kesiyor
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** from below, train crossing the sky; a hooded figure in a pleated silk cloak with an eight-metre translucent train on Martian dunes, small blue-white sun, dusty pink-brown sky, couture photography, 65mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/afterearth-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `afterearth-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `afterearth-wide`

- **Sayfa / bölüm:** /work/after-earth
- **Açıklama:** Geniş Mars kumulları, ufukta küçücük bir figür
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** very wide dunes, the figure tiny on the horizon; a hooded figure in a pleated silk cloak with an eight-metre translucent train on Martian dunes, small blue-white sun, dusty pink-brown sky, couture photography, 65mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/afterearth-wide.jpg`
- **Değiştirme:** Yönetim → Medya → `afterearth-wide` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor


## Beyond Gravity

### `car-board-1`

- **Sayfa / bölüm:** /work/beyond-gravity
- **Açıklama:** Beyond Gravity için storyboard karesi 1
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, locked frame, nothing seems to happen, a car fully covered by a heavy ivory-white satin sheet, floating a hand’s width above the floor, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/car-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `car-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `car-board-2`

- **Sayfa / bölüm:** /work/beyond-gravity
- **Açıklama:** Beyond Gravity için storyboard karesi 2
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, a line of light under the hem, a car fully covered by a heavy ivory-white satin sheet, floating a hand’s width above the floor, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/car-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `car-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `car-board-3`

- **Sayfa / bölüm:** /work/beyond-gravity
- **Açıklama:** Beyond Gravity için storyboard karesi 3
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, from above, no wheels and no shadow, a car fully covered by a heavy ivory-white satin sheet, floating a hand’s width above the floor, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/car-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `car-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `car-detail`

- **Sayfa / bölüm:** /work/beyond-gravity, giriş ekranları
- **Açıklama:** Süzülen otomobilin önünde beyaz örtünün kıvrımları
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** close on the folds of the sheet over the front of the car; a car fully covered by a heavy ivory-white satin sheet, floating a hand’s width above the floor, a deep orange glow underneath, seamless pale grey studio, soft overhead light, 50mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/car-detail.jpg`
- **Değiştirme:** Yönetim → Medya → `car-detail` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `car-hero`

- **Sayfa / bölüm:** /work/beyond-gravity, /capabilities/film-production, / (ana sayfa)
- **Açıklama:** Açık gri bir stüdyoda, beyaz saten örtünün altında turuncu bir ışığın üzerinde süzülen otomobil
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** 6 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** side view, wide, generous empty studio around the car; a car fully covered by a heavy ivory-white satin sheet, floating a hand’s width above the floor, a deep orange glow underneath, seamless pale grey studio, soft overhead light, 50mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. locked camera; the car rises ten centimetres and settles, the hem of the sheet follows half a second later; the orange line under it widens and narrows once. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/car-hero.jpg`, `public/media/car-hero.mp4`, `public/media/car-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `car-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `car-top`

- **Sayfa / bölüm:** /work/beyond-gravity, /insights/ai-commercials-vs-traditional-production, / (ana sayfa)
- **Açıklama:** Örtülü otomobil tam tepeden
- **Oran:** 1:1 · **Şu an:** 1600 × 1600 · **Nihai:** 2800 × 2800
- **Video:** yok
- **Görsel prompt’u (Midjourney):** straight down from above, no wheels visible, no shadow where one should be; a car fully covered by a heavy ivory-white satin sheet, floating a hand’s width above the floor, a deep orange glow underneath, seamless pale grey studio, soft overhead light, 50mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 1:1 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/car-top.jpg`
- **Değiştirme:** Yönetim → Medya → `car-top` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor


## Wake the World

### `coffee-board-1`

- **Sayfa / bölüm:** /work/wake-the-world
- **Açıklama:** Wake the World için storyboard karesi 1
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, dark, one drop, the first ring, a line of light on the rim, a handmade matte black stoneware cup filled with real black coffee, its far rim is the horizon, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/coffee-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `coffee-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `coffee-board-2`

- **Sayfa / bölüm:** /work/wake-the-world
- **Açıklama:** Wake the World için storyboard karesi 2
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, sunrise at table height, a handmade matte black stoneware cup filled with real black coffee, its far rim is the horizon, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/coffee-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `coffee-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `coffee-board-3`

- **Sayfa / bölüm:** /work/wake-the-world
- **Açıklama:** Wake the World için storyboard karesi 3
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, from above, the rings keep moving, a handmade matte black stoneware cup filled with real black coffee, its far rim is the horizon, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/coffee-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `coffee-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `coffee-hero`

- **Sayfa / bölüm:** /work/wake-the-world, /expertise/ai-food-commercials, / (ana sayfa)
- **Açıklama:** Siyah bir kahve fincanının kenarından doğan büyük, turuncu güneş. Işığı kahvedeki halkalarda altın şeritlere bölünüyor
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** 9 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** wide, the sun two thirds above the rim and right of centre, a broad road of broken golden light on the coffee, the black outside of the cup stays free for a title; a handmade matte black stoneware cup filled with real black coffee, its far rim is the horizon, one huge deep orange sun seen through haze is the only light, slate blue sky before day, thin real steam, fine rings on the coffee, macro lens at table height, 35mm film grain, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. one take, eight seconds, locked camera: everything is dark blue, one drop falls, rings run to the wall of the cup, a line of light appears on the rim, the sun climbs out of the cup and its light breaks on the rings. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/coffee-hero.jpg`, `public/media/coffee-hero.mp4`, `public/media/coffee-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `coffee-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `coffee-tall`

- **Sayfa / bölüm:** /work/wake-the-world, / (ana sayfa)
- **Açıklama:** Gün doğmadan karanlık bir otobüste, fincanını iki eliyle tutan bir kadın. Yüzündeki sıcak ışık fincandan geliyor
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** the first bus before dawn: a passenger holds the same cup below her chin and the sunrise in it lights her face; a handmade matte black stoneware cup filled with real black coffee, its far rim is the horizon, one huge deep orange sun seen through haze is the only light, slate blue sky before day, thin real steam, fine rings on the coffee, macro lens at table height, 35mm film grain, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/coffee-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `coffee-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `coffee-top`

- **Sayfa / bölüm:** /work/wake-the-world, /insights/how-much-does-an-ai-commercial-cost, / (ana sayfa)
- **Açıklama:** Tam tepeden siyah bir kahve fincanı. Yüzeydeki halkalar turuncu sabah ışığını yakalıyor, kenardan buhar süzülüyor
- **Oran:** 1:1 · **Şu an:** 1600 × 1600 · **Nihai:** 2800 × 2800
- **Video:** yok
- **Görsel prompt’u (Midjourney):** straight down on the cup, the rings catch the low sun on one side only; a handmade matte black stoneware cup filled with real black coffee, its far rim is the horizon, one huge deep orange sun seen through haze is the only light, slate blue sky before day, thin real steam, fine rings on the coffee, macro lens at table height, 35mm film grain, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 1:1 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/coffee-top.jpg`
- **Değiştirme:** Yönetim → Medya → `coffee-top` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor


## Dark Matter

### `darkmatter-board-1`

- **Sayfa / bölüm:** /work/dark-matter
- **Açıklama:** Dark Matter için storyboard karesi 1
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, black, something heavy turns, a sphere of dark chocolate that reads as a planet, cratered and slightly glossy, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/darkmatter-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `darkmatter-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `darkmatter-board-2`

- **Sayfa / bölüm:** /work/dark-matter
- **Açıklama:** Dark Matter için storyboard karesi 2
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, light finds the edge, a sphere of dark chocolate that reads as a planet, cratered and slightly glossy, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/darkmatter-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `darkmatter-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `darkmatter-board-3`

- **Sayfa / bölüm:** /work/dark-matter
- **Açıklama:** Dark Matter için storyboard karesi 3
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, pull back through the belt, a sphere of dark chocolate that reads as a planet, cratered and slightly glossy, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/darkmatter-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `darkmatter-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `darkmatter-detail`

- **Sayfa / bölüm:** /work/dark-matter
- **Açıklama:** Çikolata gezegene yakından bakış: kırık kenarlı kraterler, kakao tozu ve kenarda bir ışık çizgisi
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** the surface with light running along its edge; a sphere of dark chocolate that reads as a planet, cratered and slightly glossy, a belt of broken chocolate shards in orbit, pure black space, one hard rim light like a sunrise, 100mm macro, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/darkmatter-detail.jpg`
- **Değiştirme:** Yönetim → Medya → `darkmatter-detail` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `darkmatter-hero`

- **Sayfa / bölüm:** /work/dark-matter, /expertise/ecommerce-ai-advertising, / (ana sayfa)
- **Açıklama:** Kenarında turuncu bir gün doğumu olan, kraterli bitter çikolata gezegen ve yörüngesinde kırık çikolata parçaları
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** 5 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** wide, the planet right of centre, the belt crossing the frame; a sphere of dark chocolate that reads as a planet, cratered and slightly glossy, a belt of broken chocolate shards in orbit, pure black space, one hard rim light like a sunrise, 100mm macro, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. very slow rotation of the sphere; shards drift at different speeds; the rim light creeps ten degrees around the edge. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/darkmatter-hero.jpg`, `public/media/darkmatter-hero.mp4`, `public/media/darkmatter-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `darkmatter-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `darkmatter-square`

- **Sayfa / bölüm:** /work/dark-matter, /ai-lab/chocolate-planet, / (ana sayfa)
- **Açıklama:** Çikolata gezegen uzaktan, kırık parçalardan oluşan halkasının içinde
- **Oran:** 1:1 · **Şu an:** 1600 × 1600 · **Nihai:** 2800 × 2800
- **Video:** yok
- **Görsel prompt’u (Midjourney):** from above, the planet and its complete ring; a sphere of dark chocolate that reads as a planet, cratered and slightly glossy, a belt of broken chocolate shards in orbit, pure black space, one hard rim light like a sunrise, 100mm macro, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 1:1 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/darkmatter-square.jpg`
- **Değiştirme:** Yönetim → Medya → `darkmatter-square` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor


## Müşteri işi: Deichmann

### `deichmann-a`

- **Sayfa / bölüm:** /work/deichmann, /ai-lab/sneakers-stopped-time
- **Açıklama:** Kamp ateşinin yanında, içi tüylü iki çift bot
- **Oran:** 16:9 · 1632 × 918
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/deichmann-a.jpg`
- **Değiştirme:** Yönetim → Medya → `deichmann-a` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `deichmann-b`

- **Sayfa / bölüm:** /work/deichmann
- **Açıklama:** Kadın eski bir salonda kalın bir halatla antrenman yapıyor
- **Oran:** 16:9 · 1632 × 918
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/deichmann-b.jpg`
- **Değiştirme:** Yönetim → Medya → `deichmann-b` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `deichmann-c`

- **Sayfa / bölüm:** /work/deichmann
- **Açıklama:** Gece, ışık zincirlerinin altında kamp ateşi başında gülen arkadaşlar
- **Oran:** 16:9 · 1632 × 918
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/deichmann-c.jpg`
- **Değiştirme:** Yönetim → Medya → `deichmann-c` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `deichmann-film`

- **Sayfa / bölüm:** /work/deichmann, /ai-lab/sneakers-stopped-time
- **Açıklama:** Pembe bir çantanın içinden bakış; voleybolcu Zehra Güneş çantaya bakıyor
- **Oran:** 16:9 · 1600 × 900
- **Video:** 44 sn, tam film, sesli, Türkçe altyazılı
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/deichmann-film.jpg`, `public/media/deichmann-film.mp4`, `public/media/deichmann-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `deichmann-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `deichmann-hero`

- **Sayfa / bölüm:** /work/deichmann, /ai-lab/sneakers-stopped-time, / (ana sayfa)
- **Açıklama:** Garajda, siyah bir motosikletin yanında deri ceketli, elinde kask tutan bir kadın
- **Oran:** 16:9 · 1632 × 918
- **Video:** 9 sn, 8–10 sn kesintisiz döngü, sessiz
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/deichmann-hero.jpg`, `public/media/deichmann-hero.mp4`, `public/media/deichmann-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `deichmann-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `deichmann-tall`

- **Sayfa / bölüm:** /work/deichmann, /ai-lab/sneakers-stopped-time, / (ana sayfa)
- **Açıklama:** Deri ceketli kadın tozlu, sıcak ışıkta omzunun üzerinden bakıyor
- **Oran:** 4:5 · 734 × 918
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/deichmann-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `deichmann-tall` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)


## Tomorrow in Your Hands

### `device-board-1`

- **Sayfa / bölüm:** /work/tomorrow-in-your-hands
- **Açıklama:** Tomorrow in Your Hands için storyboard karesi 1
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, black, a thin line of light, a black phone in complete darkness, on its screen one softly glowing abstract eye made of light, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/device-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `device-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `device-board-2`

- **Sayfa / bölüm:** /work/tomorrow-in-your-hands
- **Açıklama:** Tomorrow in Your Hands için storyboard karesi 2
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, the line opens, a black phone in complete darkness, on its screen one softly glowing abstract eye made of light, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/device-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `device-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `device-board-3`

- **Sayfa / bölüm:** /work/tomorrow-in-your-hands
- **Açıklama:** Tomorrow in Your Hands için storyboard karesi 3
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, it turns toward you, a black phone in complete darkness, on its screen one softly glowing abstract eye made of light, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/device-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `device-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `device-detail`

- **Sayfa / bölüm:** /work/tomorrow-in-your-hands, /insights/product-launch-campaign-with-ai
- **Açıklama:** İnce bir ışık çizgisi yakalayan telefon köşesi, altta parlayan göz
- **Oran:** 1:1 · **Şu an:** 1400 × 1400 · **Nihai:** 2800 × 2800
- **Video:** yok
- **Görsel prompt’u (Midjourney):** the corner of the phone catching a thin line of light; a black phone in complete darkness, on its screen one softly glowing abstract eye made of light, a thin line of light on the metal edge, no interface, no brand marks, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 1:1 --style raw
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/device-detail.jpg`
- **Değiştirme:** Yönetim → Medya → `device-detail` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `device-hero`

- **Sayfa / bölüm:** /work/tomorrow-in-your-hands, /expertise/ai-product-photography
- **Açıklama:** Karanlıkta bir telefon, ekranında parlayan bir göz
- **Oran:** 21:9 · **Şu an:** 2520 × 1080 · **Nihai:** 3840 × 1646
- **Video:** 9 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** wide, phone lying almost flat, the eye open; a black phone in complete darkness, on its screen one softly glowing abstract eye made of light, a thin line of light on the metal edge, no interface, no brand marks, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 21:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. the eye opens slowly from a line, looks left, then at the viewer, then closes back into the line. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/device-hero.jpg`, `public/media/device-hero.mp4`, `public/media/device-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `device-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `device-tall`

- **Sayfa / bölüm:** /work/tomorrow-in-your-hands
- **Açıklama:** Telefon önden; ekrandaki göz yarı açık
- **Oran:** 4:5 · **Şu an:** 1200 × 1500 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** front on, the eye half open; a black phone in complete darkness, on its screen one softly glowing abstract eye made of light, a thin line of light on the metal edge, no interface, no brand marks, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/device-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `device-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor


## Müşteri işi: EasyCep

### `easycep-a`

- **Sayfa / bölüm:** /work/easycep
- **Açıklama:** Dansçılar durmuş, biri telefonuna bakıyor
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/easycep-a.jpg`
- **Değiştirme:** Yönetim → Medya → `easycep-a` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `easycep-b`

- **Sayfa / bölüm:** /work/easycep
- **Açıklama:** Halka ışığın ortasında, ayaklıkta bir telefon
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/easycep-b.jpg`
- **Değiştirme:** Yönetim → Medya → `easycep-b` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `easycep-film`

- **Sayfa / bölüm:** /work/easycep
- **Açıklama:** Kaydedilmekte olan bir videoda dans eden üç kadın
- **Oran:** 16:9 · 1600 × 900
- **Video:** 35 sn, tam film, sesli
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/easycep-film.jpg`, `public/media/easycep-film.mp4`, `public/media/easycep-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `easycep-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `easycep-hero`

- **Sayfa / bölüm:** /work/easycep
- **Açıklama:** Sıcak ışıklı bir salonda dans eden üç kadın
- **Oran:** 16:9 · 1920 × 1080
- **Video:** 4 sn, 8–10 sn kesintisiz döngü, sessiz
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/easycep-hero.jpg`, `public/media/easycep-hero.mp4`, `public/media/easycep-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `easycep-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `easycep-tall`

- **Sayfa / bölüm:** /work/easycep
- **Açıklama:** Telefon kamerasından görünen dans; ekranda kayıt düğmesi
- **Oran:** 4:5 · 864 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/easycep-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `easycep-tall` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)


## Somewhere Else

### `elsewhere-board-1`

- **Sayfa / bölüm:** /work/somewhere-else
- **Açıklama:** Somewhere Else için storyboard karesi 1
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, enter low, at water level, endless pink plaster arches over a completely still pool, one red sphere at the water’s edge, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/elsewhere-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `elsewhere-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `elsewhere-board-2`

- **Sayfa / bölüm:** /work/somewhere-else
- **Açıklama:** Somewhere Else için storyboard karesi 2
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, arch after arch, no hurry, endless pink plaster arches over a completely still pool, one red sphere at the water’s edge, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/elsewhere-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `elsewhere-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `elsewhere-board-3`

- **Sayfa / bölüm:** /work/somewhere-else
- **Açıklama:** Somewhere Else için storyboard karesi 3
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, the steps go up, we don’t follow, endless pink plaster arches over a completely still pool, one red sphere at the water’s edge, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/elsewhere-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `elsewhere-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `elsewhere-hero`

- **Sayfa / bölüm:** /work/somewhere-else, /expertise/ai-commercial-production
- **Açıklama:** Durgun bir havuzun üzerinde tekrar eden pembe kemerler ve suyun kenarında kırmızı bir küre
- **Oran:** 16:9 · **Şu an:** 2400 × 1350 · **Nihai:** 3840 × 2160
- **Video:** 9 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** wide, arches repeating to the vanishing point; endless pink plaster arches over a completely still pool, one red sphere at the water’s edge, late sun with long geometric shadows, dreamlike but buildable architecture, 35mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. slow dolly forward at water level through the arches; one ring spreads on the surface. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/elsewhere-hero.jpg`, `public/media/elsewhere-hero.mp4`, `public/media/elsewhere-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `elsewhere-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `elsewhere-square`

- **Sayfa / bölüm:** /work/somewhere-else
- **Açıklama:** Durgun suyun içinde beyaz bir küre ve birkaç basamaklık bir merdiven
- **Oran:** 1:1 · **Şu an:** 1400 × 1400 · **Nihai:** 2800 × 2800
- **Video:** yok
- **Görsel prompt’u (Midjourney):** a white sphere and a small flight of steps standing in still water; endless pink plaster arches over a completely still pool, one red sphere at the water’s edge, late sun with long geometric shadows, dreamlike but buildable architecture, 35mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 1:1 --style raw
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/elsewhere-square.jpg`
- **Değiştirme:** Yönetim → Medya → `elsewhere-square` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `elsewhere-tall`

- **Sayfa / bölüm:** /work/somewhere-else
- **Açıklama:** Pembe kemerler dikey kadrajda, uzakta gün ışığı
- **Oran:** 4:5 · **Şu an:** 1200 × 1500 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** portrait, daylight at the far end of the arches; endless pink plaster arches over a completely still pool, one red sphere at the water’s edge, late sun with long geometric shadows, dreamlike but buildable architecture, 35mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/elsewhere-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `elsewhere-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor


## Müşteri işi: English Home

### `englishhome-a`

- **Sayfa / bölüm:** /work/english-home
- **Açıklama:** Altın bilezikli iki el kahve tepsisi uzatıyor
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/englishhome-a.jpg`
- **Değiştirme:** Yönetim → Medya → `englishhome-a` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `englishhome-b`

- **Sayfa / bölüm:** /work/english-home
- **Açıklama:** Kurdeleyle bağlanmış turuncu battaniyeler teslim ediliyor
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/englishhome-b.jpg`
- **Değiştirme:** Yönetim → Medya → `englishhome-b` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `englishhome-c`

- **Sayfa / bölüm:** /work/english-home
- **Açıklama:** Desenli fincanlara dökülen Türk kahvesi
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/englishhome-c.jpg`
- **Değiştirme:** Yönetim → Medya → `englishhome-c` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `englishhome-film`

- **Sayfa / bölüm:** /work/english-home
- **Açıklama:** Sandığın üstündeki adam ve “Erkek Çeyizi ile istersen olur” kapanış yazısı
- **Oran:** 16:9 · 1600 × 900
- **Video:** 34 sn, tam film, sesli, Türkçe altyazılı
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/englishhome-film.jpg`, `public/media/englishhome-film.mp4`, `public/media/englishhome-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `englishhome-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `englishhome-hero`

- **Sayfa / bölüm:** /work/english-home
- **Açıklama:** Ahşap bir sandığın üstünde, bornozlu ve güneş gözlüklü, dövmeli bir adam; elinde kahve fincanı
- **Oran:** 16:9 · 1920 × 1080
- **Video:** 6 sn, 8–10 sn kesintisiz döngü, sessiz
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/englishhome-hero.jpg`, `public/media/englishhome-hero.mp4`, `public/media/englishhome-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `englishhome-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `englishhome-tall`

- **Sayfa / bölüm:** /work/english-home
- **Açıklama:** Güneş gözlüklü adam eliyle çenesine dokunuyor
- **Oran:** 4:5 · 768 × 960
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/englishhome-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `englishhome-tall` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)


## Müşteri işi: Folkart

### `folkart-a`

- **Sayfa / bölüm:** /work/folkart
- **Açıklama:** Aşağıdan görünen, ağaçlı, kıvrımlı beyaz balkonlar
- **Oran:** 16:9 · 1444 × 812
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/folkart-a.jpg`
- **Değiştirme:** Yönetim → Medya → `folkart-a` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `folkart-b`

- **Sayfa / bölüm:** /work/folkart
- **Açıklama:** Açık pencerede duran bir kadın; deniz rüzgârı perdeleri uçuşturuyor
- **Oran:** 16:9 · 1444 × 812
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/folkart-b.jpg`
- **Değiştirme:** Yönetim → Medya → `folkart-b` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `folkart-c`

- **Sayfa / bölüm:** /work/folkart
- **Açıklama:** Boğaziçi köprüsü ve arkasında İstanbul silueti
- **Oran:** 16:9 · 1444 × 812
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/folkart-c.jpg`
- **Değiştirme:** Yönetim → Medya → `folkart-c` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `folkart-film`

- **Sayfa / bölüm:** /work/folkart
- **Açıklama:** Işıldayan açık denizde tek bir yelkenli, yukarıdan
- **Oran:** 16:9 · 1444 × 812
- **Video:** 92 sn, tam film, sesli, Türkçe altyazılı
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/folkart-film.jpg`, `public/media/folkart-film.mp4`, `public/media/folkart-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `folkart-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `folkart-hero`

- **Sayfa / bölüm:** /work/folkart, / (ana sayfa)
- **Açıklama:** İki uzun balkonun arasından mavi koydaki yelkenliye bakış
- **Oran:** 16:9 · 1444 × 812
- **Video:** 7 sn, 8–10 sn kesintisiz döngü, sessiz
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/folkart-hero.jpg`, `public/media/folkart-hero.mp4`, `public/media/folkart-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `folkart-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `folkart-tall`

- **Sayfa / bölüm:** /work/folkart, / (ana sayfa)
- **Açıklama:** İzmir’in üzerinde yükselen iki ince, kıvrımlı kule
- **Oran:** 4:5 · 650 × 812
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/folkart-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `folkart-tall` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)


## Müşteri işi: Fuzul

### `fuzul-a`

- **Sayfa / bölüm:** /work/fuzul
- **Açıklama:** Maç sırasında topla öne doğru eğilen bir oyuncu
- **Oran:** 16:9 · 1536 × 864
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/fuzul-a.jpg`
- **Değiştirme:** Yönetim → Medya → `fuzul-a` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `fuzul-b`

- **Sayfa / bölüm:** /work/fuzul
- **Açıklama:** Son hızda yan yana iki oyuncu; biri top sürüyor
- **Oran:** 16:9 · 1536 × 864
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/fuzul-b.jpg`
- **Değiştirme:** Yönetim → Medya → `fuzul-b` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `fuzul-c`

- **Sayfa / bölüm:** /work/fuzul
- **Açıklama:** Oyuncu sandalyesiyle birlikte yere düşüyor, oyun sürüyor
- **Oran:** 16:9 · 1536 × 864
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/fuzul-c.jpg`
- **Değiştirme:** Yönetim → Medya → `fuzul-c` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `fuzul-film`

- **Sayfa / bölüm:** /work/fuzul
- **Açıklama:** Dolu bir salonda, Galatasaray formalı üç tekerlekli sandalye basketbolcusu kameraya dönük
- **Oran:** 16:9 · 1536 × 864
- **Video:** 50 sn, tam film, sesli
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/fuzul-film.jpg`, `public/media/fuzul-film.mp4`, `public/media/fuzul-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `fuzul-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `fuzul-hero`

- **Sayfa / bölüm:** /work/fuzul
- **Açıklama:** Basketbol tekerlekli sandalyesinin kırmızı tekerleğinde bir oyuncunun eli
- **Oran:** 16:9 · 1536 × 864
- **Video:** 6 sn, 8–10 sn kesintisiz döngü, sessiz
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/fuzul-hero.jpg`, `public/media/fuzul-hero.mp4`, `public/media/fuzul-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `fuzul-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `fuzul-tall`

- **Sayfa / bölüm:** /work/fuzul
- **Açıklama:** Sarı kırmızı formalı tekerlekli sandalye basketbolcusu, tribünün önünde kolunu kaldırıyor
- **Oran:** 4:5 · 691 × 864
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/fuzul-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `fuzul-tall` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)


## Müşteri işi: Hepsiburada

### `hepsiburada-a`

- **Sayfa / bölüm:** /work/hepsiburada
- **Açıklama:** Koridorda emekleyen baba ve kızı; babanın boynunda dürbün
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/hepsiburada-a.jpg`
- **Değiştirme:** Yönetim → Medya → `hepsiburada-a` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `hepsiburada-b`

- **Sayfa / bölüm:** /work/hepsiburada
- **Açıklama:** Renkli evlerin sokağında, elinde koliyle turuncu tişörtlü bir kurye
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/hepsiburada-b.jpg`
- **Değiştirme:** Yönetim → Medya → `hepsiburada-b` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `hepsiburada-c`

- **Sayfa / bölüm:** /work/hepsiburada
- **Açıklama:** Dürbünden görünen, ekranında bir elbise olan tablet
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/hepsiburada-c.jpg`
- **Değiştirme:** Yönetim → Medya → `hepsiburada-c` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `hepsiburada-film`

- **Sayfa / bölüm:** /work/hepsiburada
- **Açıklama:** Mutfaktaki ailenin üzerinde Hepsiburada logosu
- **Oran:** 16:9 · 1600 × 900
- **Video:** 45 sn, tam film, sesli
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/hepsiburada-film.jpg`, `public/media/hepsiburada-film.mp4`, `public/media/hepsiburada-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `hepsiburada-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `hepsiburada-hero`

- **Sayfa / bölüm:** /work/hepsiburada
- **Açıklama:** Battaniyeden yapılmış bir çadırda telefona bakan baba ve kızı
- **Oran:** 16:9 · 1920 × 1080
- **Video:** 7 sn, 8–10 sn kesintisiz döngü, sessiz
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/hepsiburada-hero.jpg`, `public/media/hepsiburada-hero.mp4`, `public/media/hepsiburada-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `hepsiburada-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `hepsiburada-tall`

- **Sayfa / bölüm:** /work/hepsiburada
- **Açıklama:** Baba dürbünle bakarken sırtına çıkmış kızı
- **Oran:** 4:5 · 1440 × 1800
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/hepsiburada-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `hepsiburada-tall` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)


## Bigger Than Hunger

### `hunger-board-1`

- **Sayfa / bölüm:** /work/bigger-than-hunger
- **Açıklama:** Bigger Than Hunger için storyboard karesi 1
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, dust, a shape on the horizon, a perfectly built burger as tall as a six-storey building standing in an empty desert, tiny real people in front of it, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/hunger-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `hunger-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `hunger-board-2`

- **Sayfa / bölüm:** /work/bigger-than-hunger
- **Açıklama:** Bigger Than Hunger için storyboard karesi 2
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, people arrive, nobody speaks, a perfectly built burger as tall as a six-storey building standing in an empty desert, tiny real people in front of it, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/hunger-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `hunger-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `hunger-board-3`

- **Sayfa / bölüm:** /work/bigger-than-hunger
- **Açıklama:** Bigger Than Hunger için storyboard karesi 3
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, look up, keep looking up, a perfectly built burger as tall as a six-storey building standing in an empty desert, tiny real people in front of it, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/hunger-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `hunger-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `hunger-detail`

- **Sayfa / bölüm:** /work/bigger-than-hunger, /ai-lab/burger-was-a-blockbuster
- **Açıklama:** Balkon büyüklüğünde erimiş peynir ve marul; yapraklardan birinin üstünde küçücük bir insan
- **Oran:** 1:1 · **Şu an:** 1600 × 1600 · **Nihai:** 2800 × 2800
- **Video:** yok
- **Görsel prompt’u (Midjourney):** close on melted cheese and lettuce the size of balconies; a perfectly built burger as tall as a six-storey building standing in an empty desert, tiny real people in front of it, late golden light, dust in the air, 28mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 1:1 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/hunger-detail.jpg`
- **Değiştirme:** Yönetim → Medya → `hunger-detail` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `hunger-hero`

- **Sayfa / bölüm:** /work/bigger-than-hunger, /capabilities/advertising-campaigns, / (ana sayfa)
- **Açıklama:** Çölde bina yüksekliğinde bir hamburger ve önünde duran küçücük insanlar
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** 6 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** wide, the burger centred, people the size of its sesame seeds; a perfectly built burger as tall as a six-storey building standing in an empty desert, tiny real people in front of it, late golden light, dust in the air, 28mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. slow tilt up from the people to the top bun; dust drifts through the light; one slice of cheese slides a little. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/hunger-hero.jpg`, `public/media/hunger-hero.mp4`, `public/media/hunger-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `hunger-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `hunger-tall`

- **Sayfa / bölüm:** /work/bigger-than-hunger, / (ana sayfa)
- **Açıklama:** Dev hamburger ve ona doğru yürüyen üç küçük figür
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** portrait, three small figures walking toward it; a perfectly built burger as tall as a six-storey building standing in an empty desert, tiny real people in front of it, late golden light, dust in the air, 28mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/hunger-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `hunger-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor


## AI Lab

### `lab-burger`

- **Sayfa / bölüm:** /ai-lab/burger-was-a-blockbuster
- **Açıklama:** Sisli bir gecede karanlık kulelerin arasında yükselen dev bir hamburger
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** şu an yok, istenirse 8 sn döngü
- **Görsel prompt’u (Midjourney):** a giant burger standing among dark city towers on a misty night, seen from street level only, wet asphalt, headlights, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. mist passes in front of it; traffic lights change; camera never rises above eye height. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-burger.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-burger` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-burger-board-1`

- **Sayfa / bölüm:** /ai-lab/burger-was-a-blockbuster
- **Açıklama:** Kurşun kalem eskiz 1: şehirdeki dev hamburger
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Rain, traffic, nothing unusual. a giant burger standing among dark city towers on a misty night, seen from street level only, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-burger-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-burger-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-burger-board-2`

- **Sayfa / bölüm:** /ai-lab/burger-was-a-blockbuster
- **Açıklama:** Kurşun kalem eskiz 2: şehirdeki dev hamburger
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, The searchlights find something round. a giant burger standing among dark city towers on a misty night, seen from street level only, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-burger-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-burger-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-burger-board-3`

- **Sayfa / bölüm:** /ai-lab/burger-was-a-blockbuster
- **Açıklama:** Kurşun kalem eskiz 3: şehirdeki dev hamburger
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Look up. Lunch is here. a giant burger standing among dark city towers on a misty night, seen from street level only, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-burger-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-burger-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-burger-tall`

- **Sayfa / bölüm:** /ai-lab/burger-was-a-blockbuster
- **Açıklama:** Sisli bir gecede karanlık kulelerin arasında yükselen dev bir hamburger, dikey kadraj
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** a giant burger standing among dark city towers on a misty night, seen from street level only, wet asphalt, headlights, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-burger-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-burger-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-city`

- **Sayfa / bölüm:** /ai-lab/perfume-built-a-city
- **Açıklama:** Gün batımında parfüm şişelerinden bir şehir silüeti
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** şu an yok, istenirse 8 sn döngü
- **Görsel prompt’u (Midjourney):** a skyline built from oversized perfume bottles at sunset, glass towers glowing amber, streets and haze between them, aerial telephoto view, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. slow aerial push; windows of light come on inside the glass towers. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-city.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-city` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-city-board-1`

- **Sayfa / bölüm:** /ai-lab/perfume-built-a-city
- **Açıklama:** Kurşun kalem eskiz 1: parfüm şişelerinden şehir
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Street level. Glass on both sides. a skyline built from oversized perfume bottles at sunset, glass towers glowing amber, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-city-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-city-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-city-board-2`

- **Sayfa / bölüm:** /ai-lab/perfume-built-a-city
- **Açıklama:** Kurşun kalem eskiz 2: parfüm şişelerinden şehir
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, One bottle colors the next. a skyline built from oversized perfume bottles at sunset, glass towers glowing amber, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-city-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-city-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-city-board-3`

- **Sayfa / bölüm:** /ai-lab/perfume-built-a-city
- **Açıklama:** Kurşun kalem eskiz 3: parfüm şişelerinden şehir
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Pull up. The avenue finds the sun. a skyline built from oversized perfume bottles at sunset, glass towers glowing amber, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-city-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-city-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-city-tall`

- **Sayfa / bölüm:** /ai-lab/perfume-built-a-city
- **Açıklama:** Gün batımında parfüm şişelerinden bir şehir silüeti, dikey kadraj
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** a skyline built from oversized perfume bottles at sunset, glass towers glowing amber, streets and haze between them, aerial telephoto view, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-city-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-city-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-coffee`

- **Sayfa / bölüm:** /ai-lab/coffee-woke-the-world
- **Açıklama:** Dev kahve çekirdeklerinden bir vadide doğan güneşe doğru kıvrılan yol ve sabah trafiği
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** 7 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** a valley made of giant roasted coffee beans with a dark river running toward the sunrise, aerial landscape photography, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. drone flight along the river at constant height. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-coffee.jpg`, `public/media/lab-coffee.mp4`, `public/media/lab-coffee-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `lab-coffee` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-coffee-board-1`

- **Sayfa / bölüm:** /ai-lab/coffee-woke-the-world
- **Açıklama:** Kurşun kalem eskiz 1: kahve çekirdeklerinden vadi
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Before sunrise. One pair of headlights. a valley made of giant roasted coffee beans with a dark river running toward the sunrise, aerial landscape photography, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-coffee-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-coffee-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-coffee-board-2`

- **Sayfa / bölüm:** /ai-lab/coffee-woke-the-world
- **Açıklama:** Kurşun kalem eskiz 2: kahve çekirdeklerinden vadi
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Redrawn after the first test: the steam takes the road. a valley made of giant roasted coffee beans with a dark river running toward the sunrise, aerial landscape photography, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-coffee-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-coffee-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-coffee-board-3`

- **Sayfa / bölüm:** /ai-lab/coffee-woke-the-world
- **Açıklama:** Kurşun kalem eskiz 3: kahve çekirdeklerinden vadi
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Sunrise at the end of the road. Everybody’s late. a valley made of giant roasted coffee beans with a dark river running toward the sunrise, aerial landscape photography, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-coffee-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-coffee-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-coffee-film`

- **Sayfa / bölüm:** /ai-lab/coffee-woke-the-world
- **Açıklama:** Sabah Trafiği: kahve çekirdeklerinden bir vadide güneşin doğduğu sekiz saniyelik film, sesli
- **Oran:** 16:9 · **Şu an:** 1920 × 1080 · **Nihai:** 3840 × 2160
- **Video:** 8 sn, tam film, sesli
- **Görsel prompt’u (Midjourney):** Use a frame of the film.
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. drone flight along the river at constant height. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-coffee-film.jpg`, `public/media/lab-coffee-film.mp4`, `public/media/lab-coffee-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `lab-coffee-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-coffee-night`

- **Sayfa / bölüm:** /ai-lab/coffee-woke-the-world
- **Açıklama:** Aynı vadi gün doğmadan önce: mavi, uykuda, yolda tek bir araba
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** a valley made of giant roasted coffee beans with a dark river running toward the sunrise, aerial landscape photography, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-coffee-night.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-coffee-night` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-coffee-tall`

- **Sayfa / bölüm:** /ai-lab/coffee-woke-the-world
- **Açıklama:** Gün doğarken, uçurum kadar yüksek bir kahve çekirdeğinin önünden geçen eski, sarı bir okul servisi
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** a valley made of giant roasted coffee beans with a dark river running toward the sunrise, aerial landscape photography, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-coffee-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-coffee-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-gravity`

- **Sayfa / bölüm:** /ai-lab/gravity-disappeared, /expertise/ai-creative-agency, 404
- **Açıklama:** Masanın, sandalyelerin, portakalların ve kahvenin havada süzüldüğü güneşli bir yemek odası
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** 6 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** a quiet, sunlit dining room at four in the afternoon where table, chairs, cups and oranges float in mid-air, everyday objects, calm rather than chaotic, natural window light, 28mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. objects hang and rotate a few degrees; coffee leaves a cup as one slow sphere; camera locked. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-gravity.jpg`, `public/media/lab-gravity.mp4`, `public/media/lab-gravity-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `lab-gravity` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-gravity-board-1`

- **Sayfa / bölüm:** /ai-lab/gravity-disappeared
- **Açıklama:** Kurşun kalem eskiz 1: yerçekimini kaybeden yemek odası
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Four in the afternoon. Everything still has weight. a quiet, sunlit dining room at four in the afternoon where table, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-gravity-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-gravity-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-gravity-board-2`

- **Sayfa / bölüm:** /ai-lab/gravity-disappeared
- **Açıklama:** Kurşun kalem eskiz 2: yerçekimini kaybeden yemek odası
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, The coffee leaves first. a quiet, sunlit dining room at four in the afternoon where table, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-gravity-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-gravity-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-gravity-board-3`

- **Sayfa / bölüm:** /ai-lab/gravity-disappeared
- **Açıklama:** Kurşun kalem eskiz 3: yerçekimini kaybeden yemek odası
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Locked frame. The room lets go. a quiet, sunlit dining room at four in the afternoon where table, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-gravity-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-gravity-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-gravity-tall`

- **Sayfa / bölüm:** /ai-lab/gravity-disappeared
- **Açıklama:** Masanın, sandalyelerin, portakalların ve kahvenin havada süzüldüğü güneşli bir yemek odası, dikey kadraj
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** a quiet, sunlit dining room at four in the afternoon where table, chairs, cups and oranges float in mid-air, everyday objects, calm rather than chaotic, natural window light, 28mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-gravity-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-gravity-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-green`

- **Sayfa / bölüm:** /ai-lab/style-outlived-the-world
- **Açıklama:** Deve tüyü paltolu bir kadın ve kömür grisi takımlı bir adam, terk edilmiş ve ot bürümüş bir şehirde silik yaya geçidinden karşıya geçiyor
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** 7 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** a woman in a camel wool coat and a man in a charcoal suit, contemporary unbranded clothes, in a city abandoned for twenty years, dry grass, ivy, haze, very low sun behind them, 35mm film, anamorphic, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. six shots in 15 seconds: she walks up the dead avenue, steps over a crack, fixes her collar in the last pane of glass, waits with a stranger at a dead light, it turns green, they cross in step. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-green.jpg`, `public/media/lab-green.mp4`, `public/media/lab-green-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `lab-green` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-green-board-1`

- **Sayfa / bölüm:** /ai-lab/style-outlived-the-world
- **Açıklama:** Kurşun kalem eskiz 1: Yeşil Işık moda filmi
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Wide. The world is over, the coat is pressed. a woman in a camel wool coat and a man in a charcoal suit, contemporary unbranded clothes, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-green-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-green-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-green-board-2`

- **Sayfa / bölüm:** /ai-lab/style-outlived-the-world
- **Açıklama:** Kurşun kalem eskiz 2: Yeşil Işık moda filmi
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Ground level. Her stride doesn’t change. a woman in a camel wool coat and a man in a charcoal suit, contemporary unbranded clothes, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-green-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-green-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-green-board-3`

- **Sayfa / bölüm:** /ai-lab/style-outlived-the-world
- **Açıklama:** Kurşun kalem eskiz 3: Yeşil Işık moda filmi
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, The last pane of glass. She fixes her collar. a woman in a camel wool coat and a man in a charcoal suit, contemporary unbranded clothes, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-green-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-green-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-green-board-4`

- **Sayfa / bölüm:** /ai-lab/style-outlived-the-world
- **Açıklama:** Kurşun kalem eskiz 4: Yeşil Işık moda filmi
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Dead light, no cars. They wait anyway. a woman in a camel wool coat and a man in a charcoal suit, contemporary unbranded clothes, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-green-board-4.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-green-board-4` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-green-board-5`

- **Sayfa / bölüm:** /ai-lab/style-outlived-the-world
- **Açıklama:** Kurşun kalem eskiz 5: Yeşil Işık moda filmi
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Green. a woman in a camel wool coat and a man in a charcoal suit, contemporary unbranded clothes, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-green-board-5.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-green-board-5` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-green-board-6`

- **Sayfa / bölüm:** /ai-lab/style-outlived-the-world
- **Açıklama:** Kurşun kalem eskiz 6: Yeşil Işık moda filmi
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, They cross in step. a woman in a camel wool coat and a man in a charcoal suit, contemporary unbranded clothes, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-green-board-6.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-green-board-6` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-green-film`

- **Sayfa / bölüm:** /ai-lab/style-outlived-the-world
- **Açıklama:** Yeşil Işık: terk edilmiş bir şehirde geçen 15 saniyelik moda filmi, sesli
- **Oran:** 16:9 · **Şu an:** 1920 × 1080 · **Nihai:** 3840 × 2160
- **Video:** 15 sn, tam film, sesli
- **Görsel prompt’u (Midjourney):** Use a frame of the film.
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. six shots in 15 seconds: she walks up the dead avenue, steps over a crack, fixes her collar in the last pane of glass, waits with a stranger at a dead light, it turns green, they cross in step. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-green-film.jpg`, `public/media/lab-green-film.mp4`, `public/media/lab-green-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `lab-green-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-green-look-1`

- **Sayfa / bölüm:** /ai-lab/style-outlived-the-world
- **Açıklama:** Ot bürümüş bir caddede; çenesine kadar koyu renk saçlı, deve tüyü paltolu, beyaz tişörtlü, koyu kot pantolonlu ve siyah loafer’lı bir kadın
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** full-length fashion photograph, Camel wool coat, white T-shirt, dark denim, black loafers. The coat is the warmest color in the film. a woman in a camel wool coat and a man in a charcoal suit, contemporary unbranded clothes, in a city abandoned for twenty years, dry grass, ivy, haze, very low sun behind them, 35mm film, anamorphic, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-green-look-1.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-green-look-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-green-look-2`

- **Sayfa / bölüm:** /ai-lab/style-outlived-the-world
- **Açıklama:** Silik bir yaya geçidinin kenarında; kömür grisi takım elbiseli, açık gri trikolu, beyaz spor ayakkabılı ve sakallı bir adam
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** full-length fashion photograph, Charcoal wool suit, light merino, white sneakers. Dressed for a meeting nobody will attend. a woman in a camel wool coat and a man in a charcoal suit, contemporary unbranded clothes, in a city abandoned for twenty years, dry grass, ivy, haze, very low sun behind them, 35mm film, anamorphic, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-green-look-2.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-green-look-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-green-tall`

- **Sayfa / bölüm:** /ai-lab/style-outlived-the-world
- **Açıklama:** Kadın, ayakta kalan son vitrin camında paltosunun yakasını düzeltiyor
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** a woman in a camel wool coat and a man in a charcoal suit, contemporary unbranded clothes, in a city abandoned for twenty years, dry grass, ivy, haze, very low sun behind them, 35mm film, anamorphic, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-green-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-green-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-mars`

- **Sayfa / bölüm:** /ai-lab/fashion-on-mars, /expertise/ai-fashion-campaigns
- **Açıklama:** Mars’ta, kızıl kumdan bir podyumda turuncu, beyaz ve siyah paltolarla yürüyen yedi model. En öndekinin turuncu kuyruğu küçük mavi güneşin üzerinde uçuşuyor
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** 7 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** a fashion runway on Mars, cloaked models walking toward camera, cold small blue sun, dust haze, front-row view, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. models walk in slow motion; fabric reacts to thin wind. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-mars.jpg`, `public/media/lab-mars.mp4`, `public/media/lab-mars-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `lab-mars` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-mars-board-1`

- **Sayfa / bölüm:** /ai-lab/fashion-on-mars
- **Açıklama:** Kurşun kalem eskiz 1: Mars’taki podyum
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, An empty runway. Only wind. a fashion runway on Mars, cloaked models walking toward camera, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-mars-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-mars-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-mars-board-2`

- **Sayfa / bölüm:** /ai-lab/fashion-on-mars
- **Açıklama:** Kurşun kalem eskiz 2: Mars’taki podyum
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, The train covers the sun. a fashion runway on Mars, cloaked models walking toward camera, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-mars-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-mars-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-mars-board-3`

- **Sayfa / bölüm:** /ai-lab/fashion-on-mars
- **Açıklama:** Kurşun kalem eskiz 3: Mars’taki podyum
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, It clears. The collection arrives. a fashion runway on Mars, cloaked models walking toward camera, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-mars-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-mars-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-mars-empty`

- **Sayfa / bölüm:** /ai-lab/fashion-on-mars
- **Açıklama:** Küçük mavi bir güneşin altında, kızıl kumda taşlarla çizilmiş boş bir podyum
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** a fashion runway on Mars, cloaked models walking toward camera, cold small blue sun, dust haze, front-row view, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-mars-empty.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-mars-empty` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-mars-film`

- **Sayfa / bölüm:** /ai-lab/fashion-on-mars
- **Açıklama:** Sonbahar / Kış / Mars: tek planda sekiz saniyelik moda filmi, sesli
- **Oran:** 16:9 · **Şu an:** 1920 × 1080 · **Nihai:** 3840 × 2160
- **Video:** 8 sn, tam film, sesli
- **Görsel prompt’u (Midjourney):** Use a frame of the film.
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. models walk in slow motion; fabric reacts to thin wind. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-mars-film.jpg`, `public/media/lab-mars-film.mp4`, `public/media/lab-mars-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `lab-mars-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-mars-tall`

- **Sayfa / bölüm:** /ai-lab/fashion-on-mars
- **Açıklama:** Turuncu kapüşonlu paltosuyla bir kadın. Arkasındaki ipek kuyruk küçük, soğuk güneşi kapatıyor
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** a fashion runway on Mars, cloaked models walking toward camera, cold small blue sun, dust haze, front-row view, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-mars-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-mars-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-planet`

- **Sayfa / bölüm:** /ai-lab/chocolate-planet
- **Açıklama:** Aralarından karamel akan bitter çikolata plakaları ve ufkun üzerinde beyaz çikolatadan bir ay
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** 6 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** the horizon of a planet of broken dark chocolate plates with thick caramel between them, thin steam, a ring of cocoa dust and a white chocolate moon, warm low sun, black space, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. caramel wells up and stretches, slow bubbles, steam drifts; camera locked. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-planet.jpg`, `public/media/lab-planet.mp4`, `public/media/lab-planet-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `lab-planet` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-planet-board-1`

- **Sayfa / bölüm:** /ai-lab/chocolate-planet
- **Açıklama:** Kurşun kalem eskiz 1: çikolata gezegen
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Low over the crust. It’s still cooling. the horizon of a planet of broken dark chocolate plates with thick caramel between them, thin steam, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-planet-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-planet-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-planet-board-2`

- **Sayfa / bölüm:** /ai-lab/chocolate-planet
- **Açıklama:** Kurşun kalem eskiz 2: çikolata gezegen
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, The plates part. Caramel. the horizon of a planet of broken dark chocolate plates with thick caramel between them, thin steam, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-planet-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-planet-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-planet-board-3`

- **Sayfa / bölüm:** /ai-lab/chocolate-planet
- **Açıklama:** Kurşun kalem eskiz 3: çikolata gezegen
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Moonrise. White chocolate. the horizon of a planet of broken dark chocolate plates with thick caramel between them, thin steam, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-planet-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-planet-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-planet-tall`

- **Sayfa / bölüm:** /ai-lab/chocolate-planet
- **Açıklama:** Aralarından karamel akan bitter çikolata plakaları ve ufkun üzerinde beyaz çikolatadan bir ay, dikey kadraj
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** the horizon of a planet of broken dark chocolate plates with thick caramel between them, thin steam, a ring of cocoa dust and a white chocolate moon, warm low sun, black space, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-planet-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-planet-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-time`

- **Sayfa / bölüm:** yalnızca kitaplıkta
- **Açıklama:** Islak bir sahanın üzerinde donmuş sıvı sıçraması
- **Oran:** 16:9 · **Şu an:** 2400 × 1350 · **Nihai:** 3840 × 2160
- **Video:** şu an yok, istenirse 8 sn döngü
- **Görsel prompt’u (Midjourney):** a crown of liquid frozen above a wet sports court, every droplet sharp, single hard light, black background, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. camera orbits 40 degrees while the liquid stays frozen. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/lab-time.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-time` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-time-tall`

- **Sayfa / bölüm:** yalnızca kitaplıkta
- **Açıklama:** Islak bir sahanın üzerinde donmuş sıvı sıçraması, dikey kadraj
- **Oran:** 4:5 · **Şu an:** 1200 × 1500 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** a crown of liquid frozen above a wet sports court, every droplet sharp, single hard light, black background, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/lab-time-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-time-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-water`

- **Sayfa / bölüm:** /ai-lab/water-had-a-memory
- **Açıklama:** Karanlık zeminde tek başına duran bir su küpü; üstünde halkalar, içinde kâğıttan bir gemi ve altında parlayan gün batımı
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** 6 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** one cubic metre of clear water standing on its own on a wet black stone floor, ripples on top, a small folded paper boat inside, the warm light of a sunset glowing only inside the cube, dark blue room at blue hour, 50mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. ripples fade and begin again, the boat rocks, the light inside swells and softens; camera locked. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-water.jpg`, `public/media/lab-water.mp4`, `public/media/lab-water-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `lab-water` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-water-board-1`

- **Sayfa / bölüm:** /ai-lab/water-had-a-memory
- **Açıklama:** Kurşun kalem eskiz 1: içinde kâğıt gemi olan su küpü
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, One touch. The first ring. one cubic metre of clear water standing on its own on a wet black stone floor, ripples on top, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-water-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-water-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-water-board-2`

- **Sayfa / bölüm:** /ai-lab/water-had-a-memory
- **Açıklama:** Kurşun kalem eskiz 2: içinde kâğıt gemi olan su küpü
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Nobody’s there. The ring goes on. one cubic metre of clear water standing on its own on a wet black stone floor, ripples on top, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-water-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-water-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-water-board-3`

- **Sayfa / bölüm:** /ai-lab/water-had-a-memory
- **Açıklama:** Kurşun kalem eskiz 3: içinde kâğıt gemi olan su küpü
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite and charcoal, Behind the surface, the boat is still there. one cubic metre of clear water standing on its own on a wet black stone floor, ripples on top, warm off-white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-water-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-water-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `lab-water-tall`

- **Sayfa / bölüm:** /ai-lab/water-had-a-memory
- **Açıklama:** Karanlık zeminde tek başına duran bir su küpü; üstünde halkalar, içinde kâğıttan bir gemi ve altında parlayan gün batımı, dikey kadraj
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** one cubic metre of clear water standing on its own on a wet black stone floor, ripples on top, a small folded paper boat inside, the warm light of a sunset glowing only inside the cube, dark blue room at blue hour, 50mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/lab-water-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `lab-water-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor


## The Little Things

### `little-board-1`

- **Sayfa / bölüm:** /work/the-little-things
- **Açıklama:** The Little Things için storyboard karesi 1
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, the rain has stopped, the gutter is a river, a small folded paper boat glowing warmly from inside, dark wet street after rain, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/little-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `little-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `little-board-2`

- **Sayfa / bölüm:** /work/the-little-things
- **Açıklama:** The Little Things için storyboard karesi 2
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, the boat passes under the city, a small folded paper boat glowing warmly from inside, dark wet street after rain, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/little-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `little-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `little-board-3`

- **Sayfa / bölüm:** /work/the-little-things
- **Açıklama:** The Little Things için storyboard karesi 3
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, someone kept a light on, a small folded paper boat glowing warmly from inside, dark wet street after rain, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/little-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `little-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `little-hero`

- **Sayfa / bölüm:** /work/the-little-things, /expertise/white-label-ai-production
- **Açıklama:** İçinden ışık sızan bir kâğıt gemi, flu şehir ışıkları arasında karanlık suda yüzüyor
- **Oran:** 16:9 · **Şu an:** 2400 × 1350 · **Nihai:** 3840 × 2160
- **Video:** 9 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** wide, the boat floating to the right, soft lights behind; a small folded paper boat glowing warmly from inside, dark wet street after rain, out-of-focus city lights, handmade paper folds, 85mm at water height, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. the boat drifts slowly from left to centre, turning a little; ripples pass through the reflected lights. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/little-hero.jpg`, `public/media/little-hero.mp4`, `public/media/little-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `little-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `little-square`

- **Sayfa / bölüm:** /work/the-little-things
- **Açıklama:** Işıklı kâğıt gemi yukarıdan; çevresinde yayılan su halkaları
- **Oran:** 1:1 · **Şu an:** 1400 × 1400 · **Nihai:** 2800 × 2800
- **Video:** yok
- **Görsel prompt’u (Midjourney):** from above, rings of water spreading around the boat; a small folded paper boat glowing warmly from inside, dark wet street after rain, out-of-focus city lights, handmade paper folds, 85mm at water height, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 1:1 --style raw
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/little-square.jpg`
- **Değiştirme:** Yönetim → Medya → `little-square` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `little-tall`

- **Sayfa / bölüm:** /work/the-little-things
- **Açıklama:** Kâğıt gemi su seviyesinden; üzerinde ateşböceği gibi süzülen ışıklar
- **Oran:** 4:5 · **Şu an:** 1200 × 1500 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** close to the water, lights drifting above like fireflies; a small folded paper boat glowing warmly from inside, dark wet street after rain, out-of-focus city lights, handmade paper folds, 85mm at water height, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/little-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `little-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor


## Müşteri işi: Luppo

### `luppo-a`

- **Sayfa / bölüm:** /work/luppo
- **Açıklama:** Ellerinde çikolatalı keklerle gülen bir adam ve bir genç kız
- **Oran:** 16:9 · 1478 × 831
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/luppo-a.jpg`
- **Değiştirme:** Yönetim → Medya → `luppo-a` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `luppo-b`

- **Sayfa / bölüm:** /work/luppo
- **Açıklama:** Luppo dolu bir tabak ve çay; eller uzanıyor
- **Oran:** 16:9 · 1074 × 604
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/luppo-b.jpg`
- **Değiştirme:** Yönetim → Medya → `luppo-b` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `luppo-film`

- **Sayfa / bölüm:** /work/luppo
- **Açıklama:** Ailenin önünde bir Luppo paketi ve “Bir arada olmanın tadı Ramazan’da da aynı!” yazısı
- **Oran:** 16:9 · 1600 × 900
- **Video:** 16 sn, tam film, sesli
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/luppo-film.jpg`, `public/media/luppo-film.mp4`, `public/media/luppo-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `luppo-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `luppo-hero`

- **Sayfa / bölüm:** /work/luppo
- **Açıklama:** Koltukta birlikte gülen bir aile
- **Oran:** 16:9 · 1478 × 831
- **Video:** 6 sn, 8–10 sn kesintisiz döngü, sessiz
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/luppo-hero.jpg`, `public/media/luppo-hero.mp4`, `public/media/luppo-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `luppo-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `luppo-tall`

- **Sayfa / bölüm:** /work/luppo
- **Açıklama:** Mor kazaklı bir kadın tepsi getiriyor
- **Oran:** 4:5 · 674 × 842
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/luppo-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `luppo-tall` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)


## Müşteri işi: Netflix

### `netflix-a`

- **Sayfa / bölüm:** /work/netflix-kus-ucusu
- **Açıklama:** İki oyuncu, üzerinde Netflix yazan iki boş koltuğa yürüyor
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/netflix-a.jpg`
- **Değiştirme:** Yönetim → Medya → `netflix-a` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `netflix-b`

- **Sayfa / bölüm:** /work/netflix-kus-ucusu
- **Açıklama:** Sorular arasında birbirine gülümseyen iki oyuncu
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/netflix-b.jpg`
- **Değiştirme:** Yönetim → Medya → `netflix-b` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `netflix-film`

- **Sayfa / bölüm:** /work/netflix-kus-ucusu
- **Açıklama:** Başlık kartı: Y Kuşağı vs Z Kuşağı, kâğıttan kalpler ve notlar
- **Oran:** 16:9 · 1600 × 900
- **Video:** 228 sn, tam film, sesli
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/netflix-film.jpg`, `public/media/netflix-film.mp4`, `public/media/netflix-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `netflix-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `netflix-hero`

- **Sayfa / bölüm:** /work/netflix-kus-ucusu, / (ana sayfa)
- **Açıklama:** Gri bir duvarın önünde yönetmen koltuklarında oturan, siyah giyinmiş iki oyuncu
- **Oran:** 16:9 · 1920 × 1080
- **Video:** 6 sn, 8–10 sn kesintisiz döngü, sessiz
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/netflix-hero.jpg`, `public/media/netflix-hero.mp4`, `public/media/netflix-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `netflix-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `netflix-square`

- **Sayfa / bölüm:** / (ana sayfa)
- **Açıklama:** Açık gri bir duvarın önünde yüz yüze gülümseyen iki oyuncu
- **Oran:** 1:1 · 1080 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/netflix-square.jpg`
- **Değiştirme:** Yönetim → Medya → `netflix-square` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `netflix-tall`

- **Sayfa / bölüm:** /work/netflix-kus-ucusu, / (ana sayfa)
- **Açıklama:** Oyunculardan biri kameraya konuşuyor
- **Oran:** 4:5 · 864 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/netflix-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `netflix-tall` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)


## Müşteri işi: OTTO

### `otto-a`

- **Sayfa / bölüm:** /work/otto
- **Açıklama:** Otoparkta siyah bir otomobilin arkasında duran beyaz gömlekli iki adam
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/otto-a.jpg`
- **Değiştirme:** Yönetim → Medya → `otto-a` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `otto-b`

- **Sayfa / bölüm:** /work/otto
- **Açıklama:** Bir tablodan yakın plan: fesli, koyu bıyıklı bir adam
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/otto-b.jpg`
- **Değiştirme:** Yönetim → Medya → `otto-b` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `otto-c`

- **Sayfa / bölüm:** /work/otto
- **Açıklama:** Lambalar ve antikalarla dolu bir odada konuşan üç kişi
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/otto-c.jpg`
- **Değiştirme:** Yönetim → Medya → `otto-c` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `otto-d`

- **Sayfa / bölüm:** /work/otto
- **Açıklama:** Kordonun arkasında çerçeveli bir tablo; etiketinde “Terbiyeli Kaplumbağa, Cem Yılmaz” yazıyor
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/otto-d.jpg`
- **Değiştirme:** Yönetim → Medya → `otto-d` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `otto-film`

- **Sayfa / bölüm:** /work/otto
- **Açıklama:** Açık bir ceketin içinde asılı köstekli saatler
- **Oran:** 16:9 · 1600 × 900
- **Video:** 26 sn, tam film, sesli
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/otto-film.jpg`, `public/media/otto-film.mp4`, `public/media/otto-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `otto-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `otto-film-2`

- **Sayfa / bölüm:** /work/otto
- **Açıklama:** Yuvarlak bir açıklıktan görünen, üstü örtülü bir tablo taşıyan iki adam
- **Oran:** 16:9 · 1600 × 900
- **Video:** 53 sn, tam film, sesli
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/otto-film-2.jpg`, `public/media/otto-film-2.mp4`, `public/media/otto-film-2-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `otto-film-2` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `otto-hero`

- **Sayfa / bölüm:** /work/otto
- **Açıklama:** Kırmızı şapkalı bir adam ceketini açıyor; içinde onlarca köstekli saat asılı
- **Oran:** 16:9 · 1920 × 1080
- **Video:** 10 sn, 8–10 sn kesintisiz döngü, sessiz
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/otto-hero.jpg`, `public/media/otto-hero.mp4`, `public/media/otto-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `otto-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `otto-tall`

- **Sayfa / bölüm:** /work/otto
- **Açıklama:** Koyu kumaşın önünde açık, gümüş köstekli saatler
- **Oran:** 4:5 · 864 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/otto-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `otto-tall` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)


## The Art of Desire

### `perfume-board-1`

- **Sayfa / bölüm:** /work/the-art-of-desire
- **Açıklama:** The Art of Desire için storyboard karesi 1
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, wide, the horizon is made of fabric, a square faceted glass perfume bottle with a black cap and glowing amber-red perfume, dunes of deep red silk, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/perfume-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `perfume-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `perfume-board-2`

- **Sayfa / bölüm:** /work/the-art-of-desire
- **Açıklama:** The Art of Desire için storyboard karesi 2
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, slow orbit, liquid catching the light before the glass, a square faceted glass perfume bottle with a black cap and glowing amber-red perfume, dunes of deep red silk, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/perfume-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `perfume-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `perfume-board-3`

- **Sayfa / bölüm:** /work/the-art-of-desire
- **Açıklama:** The Art of Desire için storyboard karesi 3
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, close, cut just before a touch, a square faceted glass perfume bottle with a black cap and glowing amber-red perfume, dunes of deep red silk, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/perfume-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `perfume-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `perfume-detail`

- **Sayfa / bölüm:** /work/the-art-of-desire
- **Açıklama:** Şişenin cam omzu, metal bileziği ve siyah kapağı yakından; kehribar kırmızısı parfümde iki hava kabarcığı
- **Oran:** 1:1 · **Şu an:** 1600 × 1600 · **Nihai:** 2800 × 2800
- **Video:** yok
- **Görsel prompt’u (Midjourney):** macro of the thick glass edge and shoulder, light refracting through orange perfume; a square faceted glass perfume bottle with a black cap and glowing amber-red perfume, dunes of deep red silk, a huge burning orange disc behind, black surroundings, backlight through glass, 85mm, shallow depth of field, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 1:1 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/perfume-detail.jpg`
- **Değiştirme:** Yönetim → Medya → `perfume-detail` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `perfume-hero`

- **Sayfa / bölüm:** /work/the-art-of-desire, /expertise/ai-beauty-commercials, / (ana sayfa), 404
- **Açıklama:** Kızıl ipeğin üzerinde, dev bir turuncu ışık diskinin önünde duran kalın camlı parfüm şişesi
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** 6 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** wide, bottle right of centre, the silk forms the horizon; a square faceted glass perfume bottle with a black cap and glowing amber-red perfume, dunes of deep red silk, a huge burning orange disc behind, black surroundings, backlight through glass, 85mm, shallow depth of field, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. slow 20-degree orbit around the bottle; silk breathes as if a hand passed over it; light travels through the liquid before it reaches the glass; no cuts, ends on the first frame. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/perfume-hero.jpg`, `public/media/perfume-hero.mp4`, `public/media/perfume-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `perfume-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `perfume-tall`

- **Sayfa / bölüm:** /work/the-art-of-desire, / (ana sayfa)
- **Açıklama:** Üzerine Désir yazısı kazınmış parfüm şişesi önden; çevresinde kızıl ipek yükseliyor
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** front view, bottle centred, silk rising at both sides, blank label area; a square faceted glass perfume bottle with a black cap and glowing amber-red perfume, dunes of deep red silk, a huge burning orange disc behind, black surroundings, backlight through glass, 85mm, shallow depth of field, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/perfume-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `perfume-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor


## Yapım aşamaları (ana sayfa, “From a thought to a world”)

### `process-clay`

- **Sayfa / bölüm:** /insights/brief-to-broadcast-ai-workflow, / (ana sayfa), /studio
- **Açıklama:** Parfüm sahnesi düz gri kil hâlinde
- **Oran:** 16:9 · **Şu an:** 1920 × 1080 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** Grey clay render of the SAME camera position as process-final. The five pictures only work when they line up exactly, so export them from one scene instead of generating them separately.
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/process-clay.jpg`
- **Değiştirme:** Yönetim → Medya → `process-clay` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `process-final`

- **Sayfa / bölüm:** / (ana sayfa), /studio
- **Açıklama:** Parfüm karesinin bitmiş hâli
- **Oran:** 16:9 · **Şu an:** 1920 × 1080 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** Finished frame of the SAME camera position as process-final. The five pictures only work when they line up exactly, so export them from one scene instead of generating them separately.
- **Kaynak:** CGI karesinin üstüne Dreamina
- **Dosya:** `public/media/process-final.jpg`
- **Değiştirme:** Yönetim → Medya → `process-final` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `process-raw`

- **Sayfa / bölüm:** / (ana sayfa), /studio
- **Açıklama:** Parfüm sahnesinin renk düzenlemesi yapılmamış render’ı
- **Oran:** 16:9 · **Şu an:** 1920 × 1080 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** Ungraded render of the SAME camera position as process-final. The five pictures only work when they line up exactly, so export them from one scene instead of generating them separately.
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/process-raw.jpg`
- **Değiştirme:** Yönetim → Medya → `process-raw` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `process-sketch`

- **Sayfa / bölüm:** / (ana sayfa), /studio
- **Açıklama:** Parfüm karesinin kurşun kalem eskizi
- **Oran:** 16:9 · **Şu an:** 1920 × 1080 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** Pencil sketch of the SAME camera position as process-final. The five pictures only work when they line up exactly, so export them from one scene instead of generating them separately.
- **Kaynak:** CGI karesinin üstüne Dreamina
- **Dosya:** `public/media/process-sketch.jpg`
- **Değiştirme:** Yönetim → Medya → `process-sketch` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `process-wire`

- **Sayfa / bölüm:** / (ana sayfa), /studio
- **Açıklama:** Parfüm sahnesinin tel kafes görünümü
- **Oran:** 16:9 · **Şu an:** 1920 × 1080 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** Wireframe of the SAME camera position as process-final. The five pictures only work when they line up exactly, so export them from one scene instead of generating them separately.
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/process-wire.jpg`
- **Değiştirme:** Yönetim → Medya → `process-wire` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor


## Müşteri işi: sahibinden.com

### `sahibinden-a`

- **Sayfa / bölüm:** /work/sahibinden
- **Açıklama:** Bir oto galerici gri bir otomobilin tavanında elini gezdiriyor
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sahibinden-a.jpg`
- **Değiştirme:** Yönetim → Medya → `sahibinden-a` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `sahibinden-b`

- **Sayfa / bölüm:** /work/sahibinden
- **Açıklama:** Bir adamın elinde, üzerinde S harfi olan sarı kupa
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sahibinden-b.jpg`
- **Değiştirme:** Yönetim → Medya → `sahibinden-b` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `sahibinden-c`

- **Sayfa / bölüm:** /work/sahibinden
- **Açıklama:** Ofis bilgisayarının başında çalışan iki kişi
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sahibinden-c.jpg`
- **Değiştirme:** Yönetim → Medya → `sahibinden-c` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `sahibinden-film`

- **Sayfa / bölüm:** /work/sahibinden
- **Açıklama:** Emlakçı sokakta bir müşteriye gülümsüyor
- **Oran:** 16:9 · 1600 × 900
- **Video:** 47 sn, tam film, sesli, Türkçe altyazılı
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sahibinden-film.jpg`, `public/media/sahibinden-film.mp4`, `public/media/sahibinden-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `sahibinden-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `sahibinden-film-2`

- **Sayfa / bölüm:** /work/sahibinden
- **Açıklama:** Bir oto galerici ve çalışma arkadaşı galeride dizüstü bilgisayara bakıyor
- **Oran:** 16:9 · 1600 × 900
- **Video:** 62 sn, tam film, sesli, Türkçe altyazılı
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sahibinden-film-2.jpg`, `public/media/sahibinden-film-2.mp4`, `public/media/sahibinden-film-2-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `sahibinden-film-2` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `sahibinden-film-3`

- **Sayfa / bölüm:** /work/sahibinden
- **Açıklama:** Koyu ceketli bir satış müdürü beyaz bir ticari aracın kapısını açıyor
- **Oran:** 16:9 · 1600 × 900
- **Video:** 57 sn, tam film, sesli, Türkçe altyazılı
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sahibinden-film-3.jpg`, `public/media/sahibinden-film-3.mp4`, `public/media/sahibinden-film-3-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `sahibinden-film-3` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `sahibinden-hero`

- **Sayfa / bölüm:** /work/sahibinden
- **Açıklama:** Üzerinde sahibinden.com yazan, anahtar dolu, ev biçiminde sarı bir anahtarlık
- **Oran:** 16:9 · 1920 × 1080
- **Video:** 9 sn, 8–10 sn kesintisiz döngü, sessiz
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sahibinden-hero.jpg`, `public/media/sahibinden-hero.mp4`, `public/media/sahibinden-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `sahibinden-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `sahibinden-tall`

- **Sayfa / bölüm:** /work/sahibinden
- **Açıklama:** Açık mavi ceketli bir emlakçı defterine yazıyor
- **Oran:** 4:5 · 864 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sahibinden-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `sahibinden-tall` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)


## Müşteri işi: Sevil Parfümeri

### `sevil-a`

- **Sayfa / bölüm:** /work/sevil-parfumeri
- **Açıklama:** Parfümerinin bulunduğu sokak köşesi, eski otomobiller ve karşıya geçen insanlar
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sevil-a.jpg`
- **Değiştirme:** Yönetim → Medya → `sevil-a` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `sevil-b`

- **Sayfa / bölüm:** /work/sevil-parfumeri
- **Açıklama:** Dükkânın eski camlı kapısını açan bir el
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sevil-b.jpg`
- **Değiştirme:** Yönetim → Medya → `sevil-b` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `sevil-c`

- **Sayfa / bölüm:** /work/sevil-parfumeri
- **Açıklama:** Rafta parfüm şişelerinin arasında duran aile fotoğrafları
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sevil-c.jpg`
- **Değiştirme:** Yönetim → Medya → `sevil-c` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `sevil-film`

- **Sayfa / bölüm:** /work/sevil-parfumeri
- **Açıklama:** İçeri bir müşteri girerken tezgâhının başındaki dükkân sahibi
- **Oran:** 16:9 · 1600 × 900
- **Video:** 22 sn, tam film, sesli
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sevil-film.jpg`, `public/media/sevil-film.mp4`, `public/media/sevil-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `sevil-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `sevil-hero`

- **Sayfa / bölüm:** /work/sevil-parfumeri
- **Açıklama:** Ahşap raflı bir parfümeri; aydınlık sokaktan bir müşteri giriyor
- **Oran:** 16:9 · 1920 × 1080
- **Video:** 9 sn, 8–10 sn kesintisiz döngü, sessiz
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sevil-hero.jpg`, `public/media/sevil-hero.mp4`, `public/media/sevil-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `sevil-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `sevil-tall`

- **Sayfa / bölüm:** /work/sevil-parfumeri
- **Açıklama:** Eski otomobillerin dizili olduğu sokakta yürüyen koyu takım elbiseli bir adam
- **Oran:** 4:5 · 1440 × 1800
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/sevil-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `sevil-tall` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)


## Showreel

### `showreel`

- **Sayfa / bölüm:** / (açılış sahnesi ve oynatıcı)
- **Açıklama:** Showreel: Deichmann, Folkart, Tat ve Netflix filmleri; ardından BLINK’in yapay zekâyla kurduğu dünyalar, kızıl ipeğin üzerindeki parfümden kahve fincanındaki gün doğumuna
- **Oran:** 16:9 · **Şu an:** 1920 × 1080 · **Nihai:** 3840 × 2160
- **Video:** 52 sn
- **Görsel prompt’u (Midjourney):** Use a frame of the final edit.
- **Video prompt’u (Dreamina Seedance, üretilmez, kurgulanır):** Edit of approved films, 40–60 s, silent (the music of the site rests while it plays). No generated shot is needed: cut it from the finished films listed below.
- **Kaynak:** Müşteri filmlerinden kurgu (`tools/media/reel.mjs`)
- **Dosya:** `public/media/showreel.jpg`, `public/media/showreel.mp4`, `public/media/showreel-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `showreel` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `showreel-loop`

- **Sayfa / bölüm:** / (açılış sahnesi ve oynatıcı)
- **Açıklama:** Loş bir garajda, motosikletin yanında, elinde kask tutan deri ceketli bir kadın
- **Oran:** 16:9 · **Şu an:** 1920 × 1080 · **Nihai:** 3840 × 2160
- **Video:** 17 sn
- **Görsel prompt’u (Midjourney):** Use a frame of the final edit.
- **Video prompt’u (Dreamina Seedance, üretilmez, kurgulanır):** The opening of the site: 15–20 s, silent, cut from real client films only, nothing generated. No strobing, nothing brighter than the headline that sits on top.
- **Kaynak:** Müşteri filmlerinden kurgu (`tools/media/reel.mjs`)
- **Dosya:** `public/media/showreel-loop.jpg`, `public/media/showreel-loop.mp4`, `public/media/showreel-loop-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `showreel-loop` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)


## Future Skin

### `skin-board-1`

- **Sayfa / bölüm:** /work/future-skin
- **Açıklama:** Future Skin için storyboard karesi 1
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, a horizon: dune or shoulder?, real unretouched olive skin seen like a desert, pores, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/skin-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `skin-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `skin-board-2`

- **Sayfa / bölüm:** /work/future-skin
- **Açıklama:** Future Skin için storyboard karesi 2
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, one drop lands and stays, real unretouched olive skin seen like a desert, pores, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/skin-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `skin-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `skin-board-3`

- **Sayfa / bölüm:** /work/future-skin
- **Açıklama:** Future Skin için storyboard karesi 3
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, through the drop, more detail, real unretouched olive skin seen like a desert, pores, white paper, few lines, no text --ar 16:9
- **Kaynak:** Dreamina
- **Dosya:** `public/media/skin-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `skin-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `skin-detail`

- **Sayfa / bölüm:** /work/future-skin, /insights/ai-beauty-advertising
- **Açıklama:** Çilli tenin üzerinde tek bir su damlası; gözenekler ve ince çizgiler damlanın içinden daha büyük görünüyor
- **Oran:** 1:1 · **Şu an:** 1600 × 1600 · **Nihai:** 2800 × 2800
- **Video:** yok
- **Görsel prompt’u (Midjourney):** close on the freckled skin of the shoulder, one drop magnifies the pores and fine lines beneath it; real unretouched olive skin seen like a desert, pores, fine lines, freckles and the finest peach fuzz, one very low golden sun from behind and from the right, soft brown shadow, smoky mauve-grey sky, 100mm macro, 35mm film grain, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 1:1 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/skin-detail.jpg`
- **Değiştirme:** Yönetim → Medya → `skin-detail` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `skin-hero`

- **Sayfa / bölüm:** /work/future-skin, /capabilities/content-studio, / (ana sayfa)
- **Açıklama:** Gün doğarken kumul sırtı gibi görünen bir omuz; tenin üzerinde tek bir su damlası
- **Oran:** 16:9 · **Şu an:** 2560 × 1440 · **Nihai:** 3840 × 2160
- **Video:** 8 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** wide, the top of a shoulder is the horizon like the crest of a dune, one single drop of water just right of the centre, calm dark skin lower left for a title; real unretouched olive skin seen like a desert, pores, fine lines, freckles and the finest peach fuzz, one very low golden sun from behind and from the right, soft brown shadow, smoky mauve-grey sky, 100mm macro, 35mm film grain, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. one take, eight seconds, locked camera: a dark dune before sunrise breathes once, golden light comes over the crest and runs down the slope, one drop falls, trembles and rests, the light goes through it. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** Dreamina
- **Dosya:** `public/media/skin-hero.jpg`, `public/media/skin-hero.mp4`, `public/media/skin-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `skin-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `skin-tall`

- **Sayfa / bölüm:** /work/future-skin, / (ana sayfa)
- **Açıklama:** Altmış yaşlarında, gümüş saçlı bir kadın; gözleri kapalı, yüzünü ilk ışığa dönmüş
- **Oran:** 4:5 · **Şu an:** 1440 × 1800 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** a woman of about sixty, eyes closed, turns her face to the first light, every line kept, plain linen shirt, no drop (under an eye it reads as a tear); real unretouched olive skin seen like a desert, pores, fine lines, freckles and the finest peach fuzz, one very low golden sun from behind and from the right, soft brown shadow, smoky mauve-grey sky, 100mm macro, 35mm film grain, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** Dreamina
- **Dosya:** `public/media/skin-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `skin-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor


## Müşteri işi: Tat Mayonez

### `tat-a`

- **Sayfa / bölüm:** /work/tat-mayonez
- **Açıklama:** Kızartma dolu bir masanın üzerinde Tat mayonez şişesi tutan el, arkada neon hamburger
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/tat-a.jpg`
- **Değiştirme:** Yönetim → Medya → `tat-a` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `tat-b`

- **Sayfa / bölüm:** /work/tat-mayonez
- **Açıklama:** Yukarıdan, dört renkli dolguya bölünmüş bir lavaş
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/tat-b.jpg`
- **Değiştirme:** Yönetim → Medya → `tat-b` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `tat-c`

- **Sayfa / bölüm:** /work/tat-mayonez
- **Açıklama:** Biber ve tavuk dolu katlanmış bir dürüm yakından
- **Oran:** 16:9 · 1920 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/tat-c.jpg`
- **Değiştirme:** Yönetim → Medya → `tat-c` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `tat-film`

- **Sayfa / bölüm:** /work/tat-mayonez
- **Açıklama:** Dumanı tüten ızgarada mısır, biber ve et
- **Oran:** 16:9 · 1600 × 900
- **Video:** 24 sn, tam film, sesli
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/tat-film.jpg`, `public/media/tat-film.mp4`, `public/media/tat-film-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `tat-film` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `tat-hero`

- **Sayfa / bölüm:** /work/tat-mayonez, / (ana sayfa)
- **Açıklama:** Izgara tavuk, kırmızı lahana ve biberli açık bir dürüm
- **Oran:** 16:9 · 1920 × 1080
- **Video:** 6 sn, 8–10 sn kesintisiz döngü, sessiz
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/tat-hero.jpg`, `public/media/tat-hero.mp4`, `public/media/tat-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `tat-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)

### `tat-tall`

- **Sayfa / bölüm:** /work/tat-mayonez, / (ana sayfa)
- **Açıklama:** Koyu renkli bir kâseye kalın bir şerit hâlinde dökülen mayonez
- **Oran:** 4:5 · 864 × 1080
- **Video:** yok
- **Kaynak:** Müşteri filmi, `Örnek_İşler` klasöründen (`tools/media/client-films.mjs`)
- **Dosya:** `public/media/tat-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `tat-tall` → Dosyayı değiştir
- **Onay durumu:** yazılı izin bekliyor (marka, oyuncular, müzik)


## Born to Move

### `track-board-1`

- **Sayfa / bölüm:** /work/born-to-move
- **Açıklama:** Born to Move için storyboard karesi 1
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, lane level, waiting for the start, a red athletics track with crisp white lanes that lifts off the ground and curves into a loop in the open sky, clean daylight, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/track-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `track-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `track-board-2`

- **Sayfa / bölüm:** /work/born-to-move
- **Açıklama:** Born to Move için storyboard karesi 2
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, the straight refuses to stay straight, a red athletics track with crisp white lanes that lifts off the ground and curves into a loop in the open sky, clean daylight, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/track-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `track-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `track-board-3`

- **Sayfa / bölüm:** /work/born-to-move
- **Açıklama:** Born to Move için storyboard karesi 3
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, side on, the loop is bigger than the frame, a red athletics track with crisp white lanes that lifts off the ground and curves into a loop in the open sky, clean daylight, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/track-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `track-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `track-detail`

- **Sayfa / bölüm:** /work/born-to-move
- **Açıklama:** Pistin yukarı kıvrıldığı yerde üç numaralı kulvar
- **Oran:** 1:1 · **Şu an:** 1400 × 1400 · **Nihai:** 2800 × 2800
- **Video:** yok
- **Görsel prompt’u (Midjourney):** low angle at lane number 3 where the track starts to climb; a red athletics track with crisp white lanes that lifts off the ground and curves into a loop in the open sky, clean daylight, hard sun, long shadows, 35mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 1:1 --style raw
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/track-detail.jpg`
- **Değiştirme:** Yönetim → Medya → `track-detail` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `track-hero`

- **Sayfa / bölüm:** /work/born-to-move, /capabilities/creative-strategy, 404
- **Açıklama:** Yerden kalkıp havada halka çizen kırmızı koşu pisti
- **Oran:** 16:9 · **Şu an:** 2400 × 1350 · **Nihai:** 3840 × 2160
- **Video:** 9 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** wide, the loop larger than the frame suggests; a red athletics track with crisp white lanes that lifts off the ground and curves into a loop in the open sky, clean daylight, hard sun, long shadows, 35mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 16:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. camera glides forward at knee height along lane 3 and begins to climb with the track; constant speed; no runner in frame. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/track-hero.jpg`, `public/media/track-hero.mp4`, `public/media/track-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `track-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `track-tall`

- **Sayfa / bölüm:** /work/born-to-move
- **Açıklama:** Açık gökyüzüne karşı halka çizen koşu pisti
- **Oran:** 4:5 · **Şu an:** 1200 × 1500 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** portrait, the loop against a clear sky; a red athletics track with crisp white lanes that lifts off the ground and curves into a loop in the open sky, clean daylight, hard sun, long shadows, 35mm, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/track-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `track-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor


## A Second Forever

### `watch-board-1`

- **Sayfa / bölüm:** /work/a-second-forever
- **Açıklama:** A Second Forever için storyboard karesi 1
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, horizon of steel, first light on the markers, a midnight-blue watch dial with steel markers treated as a landscape at dawn, one orange second hand, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/watch-board-1.jpg`
- **Değiştirme:** Yönetim → Medya → `watch-board-1` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `watch-board-2`

- **Sayfa / bölüm:** /work/a-second-forever
- **Açıklama:** A Second Forever için storyboard karesi 2
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, the hand travels like a sundial, a midnight-blue watch dial with steel markers treated as a landscape at dawn, one orange second hand, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/watch-board-2.jpg`
- **Değiştirme:** Yönetim → Medya → `watch-board-2` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `watch-board-3`

- **Sayfa / bölüm:** /work/a-second-forever
- **Açıklama:** A Second Forever için storyboard karesi 3
- **Oran:** 16:9 · **Şu an:** 1200 × 675 · **Nihai:** 3840 × 2160
- **Video:** yok
- **Görsel prompt’u (Midjourney):** loose storyboard sketch in graphite, it arrives, cut to black, a midnight-blue watch dial with steel markers treated as a landscape at dawn, one orange second hand, white paper, few lines, no text --ar 16:9
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/watch-board-3.jpg`
- **Değiştirme:** Yönetim → Medya → `watch-board-3` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `watch-hero`

- **Sayfa / bölüm:** /work/a-second-forever, /capabilities/post-production
- **Açıklama:** Gece mavisi saat kadranının üzerinden geçen turuncu saniye ibresi
- **Oran:** 21:9 · **Şu an:** 2520 × 1080 · **Nihai:** 3840 × 1646
- **Video:** 9 sn, 8–10 sn kesintisiz döngü, sessiz
- **Görsel prompt’u (Midjourney):** low across the dial, the orange hand crossing the frame; a midnight-blue watch dial with steel markers treated as a landscape at dawn, one orange second hand, low raking light, no brand name on the dial, extreme macro, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 21:9 --style raw
- **Video prompt’u (Dreamina Seedance):** Start frame: the approved still. the second hand sweeps once through the frame, its shadow turning like a sundial. Photographic, 24 fps, no text, no flashing.
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/watch-hero.jpg`, `public/media/watch-hero.mp4`, `public/media/watch-hero-sd.mp4`
- **Değiştirme:** Yönetim → Medya → `watch-hero` → Dosyayı değiştir (durağan kare ve film birlikte)
- **Onay durumu:** demo, nihai dosya bekleniyor

### `watch-tall`

- **Sayfa / bölüm:** /work/a-second-forever
- **Açıklama:** Saat ibreleri kadranın kenarından, neredeyse göz hizasında
- **Oran:** 4:5 · **Şu an:** 1200 × 1500 · **Nihai:** 2400 × 3000
- **Video:** yok
- **Görsel prompt’u (Midjourney):** from the edge of the dial, almost at eye level with the hands; a midnight-blue watch dial with steel markers treated as a landscape at dawn, one orange second hand, low raking light, no brand name on the dial, extreme macro, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 4:5 --style raw
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/watch-tall.jpg`
- **Değiştirme:** Yönetim → Medya → `watch-tall` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

### `watch-top`

- **Sayfa / bölüm:** /work/a-second-forever, /insights/scale-agency-production-with-ai
- **Açıklama:** Saat kadranı yukarıdan; ince turuncu saniye ibresi altıya yakın
- **Oran:** 1:1 · **Şu an:** 1400 × 1400 · **Nihai:** 2800 × 2800
- **Video:** yok
- **Görsel prompt’u (Midjourney):** straight down on the dial, the orange hand near six; a midnight-blue watch dial with steel markers treated as a landscape at dawn, one orange second hand, low raking light, no brand name on the dial, extreme macro, cinematic minimalism, physically plausible light, real material texture, fine film grain, restrained grade, no text, no logo --ar 1:1 --style raw
- **Kaynak:** CGI (Blender)
- **Dosya:** `public/media/watch-top.jpg`
- **Değiştirme:** Yönetim → Medya → `watch-top` → Dosyayı değiştir
- **Onay durumu:** demo, nihai dosya bekleniyor

