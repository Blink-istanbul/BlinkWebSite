# Bağlantılar

Her dış servisin yerelde çalışan bir karşılığı var. Hangisinin etkin olduğu Yönetim → Genel bakış ekranında yazar.

Gerçek hesapla denenenler **Google Drive** ve, yalnızca okuyarak, **Supabase.** Ötekiler için anahtar verilmedi. “Durum” sütunu neyin nasıl denendiğini söyler. Neyin bağlı olduğuna `npm run check` de bakar.

| Servis | Yerelde yerine geçen | Durum |
| --- | --- | --- |
| Supabase (giriş) | Yerel demo giriş | Taklit bir Supabase sunucusuyla denendi: kullanıcı adıyla ve e-postayla giriş, yanlış şifre, davet, şifre belirleme, unutulan şifre, oturum yenileme, çıkış, yan yana açık iki panel, panelden şifreyle hesap açma, yeni şifre verme ve silme. Gerçek projede servisin açık, dışarıdan üyeliğin kapalı ve üç hesabın girişe hazır olduğu görüldü; şifreyle giriş orada henüz denenmedi |
| Supabase (veritabanı) | Yerel PostgreSQL | Aynı migration dosyaları yerelde çalışıyor. Kurulum, taşıma, gece yedeği ve geri yükleme, Supabase’in yetki düzenini taklit eden bir PostgreSQL’de denendi. Gerçek projede kurulum ve taşıma çalıştı; site onunla derlendi ve açıldı, her müşterinin yalnızca kendini gördüğü orada doğrulandı |
| Supabase (dosya) | `.data/uploads`, `.data/media` | Kendi sunucunuzda dosyalar sunucuda durur, Supabase’e yalnızca kopyaları gider. Kopyalama ve geri getirme taklit bir depoyla denendi |
| Google Drive | `.data/drive` klasörleri | Gerçek hesaba bağlı ve iki müşterinin gerçek klasörüyle denendi: 1.391 dosyalık arşiv, 947 MB’lık film, fotoğraflar, dosya ve klasör indirme. Gerçek bir PDF henüz denenmedi |
| Resend | `.data/outbox` | Alan adı, DNS kayıtları, gönderim anahtarı ve e-postalar taklit bir Resend’le denendi, gerçek hesapla denenmedi |
| HubSpot | Yok, atlanır | Kod hazır, denenmedi |
| Calendly | Toplantı isteği formu | Kod hazır, gerçek bağlantıyla denenmedi |
| Mux, Cloudflare Stream | Yerel MP4 | Kod hazır, denenmedi |
| GA4, GTM, Meta, LinkedIn | Kapalı | Kimlik yokken hiçbir isteğin gitmediği test edildi. Gerçek kimlikle denenmedi |

## Google Drive

Müşteri dosyaları Drive’da kalır. Site onları okur, müşteriye kendi görünümüyle ve kendi adresinden gösterir. Drive bağlantısı müşteriye hiç gitmez. Kod, Google’ın cevaplarını taklit eden testlerle denetleniyor.

**Durum:** 28 Aralık 2026’da bu bilgisayardaki site gerçek hesaba bağlandı. Google Cloud projesi `blink-client-panel`, hizmet hesabının adresi `.env.local` içinde (`GOOGLE_SERVICE_ACCOUNT_EMAIL`). Mandal Ajans ve Kadooglu Holding’in klasörleri bağlı ve çalışıyor. Aşağıdaki kurulum yeniden gerekirse diye burada duruyor.

### Bir kez yapılacaklar (yapıldı)

1. [console.cloud.google.com](https://console.cloud.google.com) adresinde bir proje açın.
2. **API’ler ve Hizmetler → Kitaplık → Google Drive API → Etkinleştir** ([Google’ın anlatımı](https://developers.google.com/workspace/guides/enable-apis?hl=tr)).
3. **IAM ve Yönetici → Hizmet Hesapları** bölümünde bir hesap oluşturun. Rol vermeniz gerekmez ([Google’ın anlatımı](https://developers.google.com/workspace/guides/create-credentials?hl=tr)).
4. Hesabı açın: **Anahtarlar → Anahtar ekle → Yeni anahtar oluştur → JSON.** İnen dosya bir şifredir, kimseye göndermeyin.
5. Bu klasördeki **Google Drive Bağla.command** dosyasına çift tıklayın ve inen dosyayı pencereye sürükleyin. Araç anahtarı Google’a sorar. Kabul edilirse iki satırı `.env.local` dosyasına yazar, edilmezse hiçbir şeyi değiştirmez ve nedenini söyler. Terminalden: `npm run drive:connect`.
6. Siteyi kapatıp yeniden açın. Yönetim → Ayarlar → Google Drive artık “Bağlı” der ve hizmet hesabının adresini gösterir.

**Google anahtar oluşturmaya izin vermiyorsa** (“Service account key creation is disabled”): 3 Mayıs 2024’ten sonra açılan Google kuruluşlarında bu, baştan kapalıdır ([Google’ın açıklaması](https://docs.cloud.google.com/organization-policy/restrict-service-accounts)). Bu kuruluşta da kapalı. Yeni bir anahtar gerekirse kuruluş yöneticisi yasağı yalnızca bu proje için kısa süre kaldırır:

1. Kuruluş seçiliyken **IAM → Grant access**: yönetici hesabına `Organization Policy Administrator` ve `Browser`.
2. Proje seçiliyken **Organization Policies → Disable service account key creation → Manage policy → Override parent’s policy → Add a rule → Off → Set policy.** Yerleşmesi birkaç dakika sürer.
3. Anahtarı oluşturun.
4. Aynı sayfada **Inherit parent’s policy** seçip yasağı geri açın, 1. adımdaki iki yetkiyi kaldırın. Önceden oluşturulmuş anahtar çalışmaya devam eder.

**Drive, paylaşırken hizmet hesabının adresini kabul etmiyorsa:** Google Workspace’iniz kuruluş dışıyla paylaşımı kapatmış olabilir. Workspace yöneticinize sorun.

**Yayında:** `npm run live -- setup` bu iki değeri `.env.local` dosyasından kendisi alır. Elle kuruyorsanız `GOOGLE_SERVICE_ACCOUNT_EMAIL` ve `GOOGLE_SERVICE_ACCOUNT_KEY_BASE64` değerlerini sunucunun gizli ayarlarına ekleyin, `DRIVE_ADAPTER=google` kalsın.

### Her müşteri için

1. Müşterinin klasörünü hizmet hesabının adresiyle **Görüntüleyen** olarak paylaşın. “Bağlantıya sahip olan herkes” seçeneğini **açmayın**, üst klasörü paylaşmayın.
2. Yeni müşteri: Yönetim → Müşteriler → *Yeni müşteri paneli*, bağlantıyı **Arşiv** alanına yapıştırın. Var olan müşteri: sayfası → *Klasör bağla*, tür “Arşiv” kalsın: içindeki bütün klasörler, iç içe olanlar da, müşterinin Arşiv’inde aynı düzende aşağı açılır.
3. İsteğe bağlı, bir projenin klasörü: Yönetim → Projeler → proje → *Google Drive klasörü*. Tür “Projenin tümü” kalsın.
4. İsteğe bağlı, sözleşmeler ve belgeler: müşterinin sayfasında *Klasör bağla*, türü “Sözleşmeler” ya da “Belgeler” seçin.

Drive’daki düzen (BLINK’in Google hesabında, Drive’ım):

```text
BLINK CLIENT PANEL/        Siteyle paylaşılmaz
  Mandal Ajans/            Arşiv, yalnızca Mandal Ajans görür
    Ankol/  BizBize 2025/  BizBize 2026/  Gourmoji/
  Kadooglu Holding/        Arşiv, yalnızca Kadooglu Holding görür
    WorldFood/
      Fuar_Film/  WorldFood_Fuar_Fotograf/  WorldFood_Stand_Tasarım/
```

Sözleşme klasörü bağlı bir Arşiv klasörünün içinde olamaz, panel bunu reddeder: Arşiv’i müşteriye bağlı herkes görür, sözleşmeleri yalnızca yetki verdiğiniz kişiler. Teklif ve faturaların klasörünü siteyle hiç paylaşmayın.

**Dikkat:** Müşterinin klasörüne konan her dosyayı ve klasör adını o müşterinin bütün hesapları görür. Teklifi, faturayı ve taslağı oraya koymayın.

### Bilinmesi gerekenler

- Erişim yalnızca okumadır (`drive.readonly`). Site Drive’da hiçbir şeyi değiştiremez ya da silemez.
- Yeni dosya sayfa yenilenince, en geç yarım dakika sonra görünür.
- Müşteri bir klasörü bütün olarak indirebilir. Site dosyaları Drive’dan okudukça iletir, hiçbirini kendinde saklamaz: 9 GB’a kadar tek bir ZIP, daha büyüğünü Chrome ve Edge’de doğrudan bilgisayardaki bir klasöre, öteki tarayıcılarda ZIP parçalarıyla.
- Google Dokümanlar, E-Tablolar ve Slaytlar PDF olarak gösterilir. Formlar ve kısayollar gösterilmez.
- Bağlı bir klasörden en çok 10.000 dosya ve 400 klasör listelenir, sekiz kat derine kadar. Fazlası varsa sayfa bunu söyler.
- Bu bilgisayarda demo klasörler ile gerçek Drive yan yana çalışır: demo müşteriler `.data/drive` içinden okunur, bağlantısını yapıştırdığınız klasörler Google’dan.

## E-posta (Resend)

`npm run live -- mail` aşağıdakilerin hepsini yapar ve eklenecek DNS kayıtlarını yazar ([DEPLOYMENT.md](DEPLOYMENT.md#5-e-posta)). Elle kuruyorsanız:

1. Resend’de `blink-istanbul.com` alan adını ekleyin, verdiği SPF, DKIM ve DMARC kayıtlarını DNS’e girin.
2. Değişkenler: `EMAIL_ADAPTER=resend`, `RESEND_API_KEY`, `EMAIL_FROM="BLINK <hello@blink-istanbul.com>"`, `LEAD_NOTIFY_TO=hello@blink-istanbul.com` (yeni taleplerin bildirileceği kutu, başka bir adres de olabilir).
3. Davet ve şifre e-postalarını Supabase gönderir. Aynı alan adını kullanması için Supabase → SMTP bölümüne Resend’in SMTP bilgilerini girin.

Her talepte iki e-posta çıkar: gönderene teşekkür, ekibe bildirim. Gönderim başarısız olsa bile talep kaydedilmiştir. Yönetim → Kayıtlar sayfasında durumunu görürsünüz, alıcı adresi orada maskelidir.

## Toplantı (Calendly)

Yönetim → Ayarlar → İletişim → *Calendly bağlantısı*. Değişken ya da yeniden yayın gerekmez. Doluysa toplantı bölümünde takvim, boşsa istek formu görünür. Takvim yalnızca ziyaretçi açmak isteyince yüklenir.

## HubSpot

Özel uygulama (private app) oluşturup `crm.objects.contacts` okuma ve yazma izni verin, anahtarı `HUBSPOT_ACCESS_TOKEN` değişkenine yazın. Yalnızca temel iletişim bilgisi gider: ad, e-posta, telefon, şirket ve web sitesi. Proje açıklaması, bütçe ve ekler **gönderilmez**.

## Uzun filmler (Mux ya da Cloudflare Stream)

1. Filmi serviste yükleyin, *Playback ID* değerini kopyalayın.
2. Yönetim → Medya → dosya → *Film kaynağı* alanından servisi seçin, kimliği yapıştırın.
3. Cloudflare için ayrıca `NEXT_PUBLIC_CLOUDFLARE_STREAM_CODE` gerekir ve yeniden derleme ister.

## Analitik

Yalnızca kimliğini girdiğiniz servisler yüklenir, o da **ziyaretçi izin verdikten sonra**. Kimlik yoksa çerez bandı da çıkmaz.

| Değişken | Servis | İzin türü |
| --- | --- | --- |
| `NEXT_PUBLIC_GTM_ID` | Tag Manager | Analitik ya da pazarlama |
| `NEXT_PUBLIC_GA4_ID` | Google Analytics 4 | Analitik |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta Pixel | Pazarlama |
| `NEXT_PUBLIC_LINKEDIN_PARTNER_ID`, `NEXT_PUBLIC_LINKEDIN_CONVERSION_ID` | LinkedIn | Pazarlama |
| `GOOGLE_SITE_VERIFICATION` | Search Console doğrulaması. DNS ile doğrulayınca boş kalır ([adımlar](GOOGLE_SETUP.md#1-search-console)) | Gerekmez |

GTM kullanıyorsanız GA4’ü GTM içinden kurun ve `NEXT_PUBLIC_GA4_ID` alanını boş bırakın, yoksa her şey iki kez sayılır.

**Gönderilen olaylar:** `showreel_played`, `showreel_completed`, `film_played`, `film_completed`, `project_viewed`, `service_viewed`, `contact_cta_clicked`, `brief_started`, `brief_step_completed`, `brief_submitted`, `agency_partnership_requested`, `meeting_booked`, `email_clicked`. GA4’te `brief_submitted`, `agency_partnership_requested`, `meeting_booked` ve `email_clicked` olaylarını dönüşüm olarak işaretleyin. **Tanışalım** bağlantısı form açmaz, hazır bir konu satırıyla e-posta uygulamasını açar: üst menüden tıklanınca `email_clicked` olayı `header`, telefon menüsünden tıklanınca `menu` kimliğini taşır. Olay tıklamayı sayar, e-postanın gerçekten gönderildiğini bilemez.

Ad, e-posta, proje açıklaması, dosya adı ya da bütçe hiçbir olaya eklenmez. Portal ve yönetim sayfalarında analitik hiç yüklenmez. GTM’de form alanlarını okuyan değişken tanımlamayın.
