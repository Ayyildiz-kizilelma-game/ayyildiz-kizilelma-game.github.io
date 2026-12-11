# Harekât motoru yol haritası

Durum: H0 ve H1 bitti (V3.36, 11 Aralık 2026). Sıradaki H2 (V3.37). Amaç: yeni harekât eklemek **tek bir veri dosyası** olsun; kod kopyalanmasın.

## Bugün nasıl (V3.22)
- İki harekât var, ikisi de ayrı kod kopyası:
  - Kızıl Elma: `src/js/gorev/kampanya.js` (8 bölüm, `CAMP_CH`)
  - Gece Görev Paketi: `src/js/gorev/gece-paketi.js` (5 görev, `GP_CH`)
- Bölüm biçimi zaten benzer: kod, ad, alt başlık, uçaklar ya da helikopter, hikâye, brifing telsizi, bitiş telsizi, görev tanımı (hedefler, bonus, süre, bölge).
- Ekran, kilit, yıldız, kayıt, ödül, madalya her dosyada ayrı yazılmış. Yeni harekât = üçüncü kopya.

## Hedef
- Tek motor: liste ekranı, kilitler (ücretsiz / mağaza ürünü / rütbe / belge), yıldızlar, ilerleme kaydı, ödül ve madalya, kilit nedeni (V3.22), başlatma.
- Harekât = veri: `{ kod, ad, renk, ikon, kilit, madalya, bölümler: [...] }`
- Bölüm = veri: `{ kod, ad, alt, araç (uçak listesi | helikopter | gemi | kara), hikâye, brifing, bitiş, görev: { tür, hedefler, bonus, süre, bölge, gece/hava } }`
- Hedef türleri ortak sözlükten: tara, önle, vur, devriye noktası, gemi tanımla, in ve bindir, indir, refakat, sürü, konvoy…

## Adımlar

| Adım | Ne | Sonuç |
|---|---|---|
| H0 ✅ V3.36 | **Şema ve doğrulayıcı** (`src/js/harekat/sema.js`, `hrkDogrula`). Harekât ve bölüm şeması yazılır; her dosya yüklenirken denetlenir (eksik alan, adada olmayan koordinat, bilinmeyen hedef türü, var olmayan araç). | Hatalı harekât oyuna girmez |
| H1 ✅ V3.36 | **Motor** (`src/js/harekat/motor.js`, `hrmKaydet`, `hrmAc`, `hrmBaslat`). Ortak ekran, kilit, yıldız, kayıt, ödül, madalya ve başlatma tek modülde. | Kopya kod biter |
| H2 | **Taşıma.** Kızıl Elma ve Gece bu motora veri olarak taşınır. Kayıtlı ilerleme (yıldızlar, madalyalar) yeni yere aktarılır, kaybolmaz. | Oyuncu farkı yalnız ekranda görür |
| H3 | **Harekâtlar ekranı.** Kariyer → Harekâtlar: her harekât bir kart (ilerleme, yıldız, "Devam: Bölüm 4"), "Yakında" kartı. Kariyer listesindeki Kızıl Elma ve Gece satırları buraya toplanır. | Yeni harekât kendiliğinden listede |
| H4 | **Yeni harekât = tek dosya.** `src/js/harekat/<ad>.js` (ya da `.json`). Her bölüm için otomatik test: başlıyor mu, hedefler adada mı, süre yetiyor mu. İlk örnek: Mavi Vatan (deniz harekâtı). | Harekât eklemek saatler değil dakikalar |
| H5 | **Görev Editöründen harekât.** Oyundaki Görev Editörü'nde yapılan görevler sıraya dizilip hikâye ve telsizle harekât olarak kaydedilir. | Kod yazmadan harekât |
| H6 | **Uzaktan yayın.** Yönetim panelinden (Mağaza M5 ile aynı panel) harekât yayınlanır; sezon harekâtları oyun güncellemesi olmadan gelir. Ücretli harekâtlar mağaza ürününe bağlanır. | Canlı içerik |
| H7 | **Unity.** Aynı şema Unity'de ScriptableObject'e çevrilir; web ve Unity aynı harekât dosyalarını okur. | İki oyun tek içerik |

## Kurallar
- Kapsam: yalnız Türk yapımı araçlar ve mühimmat; silahlar kurgusal, oyun için ayarlı.
- Her bölüm telefonda da oynanabilir olmalı (dokunmatik denetimle bitirilebilir hedefler).
- Kilitli bölümde neden kilitli olduğu ve nasıl açılacağı kartta yazar (V3.22 kuralı).

## V3.36'da yapılan
- Şema `sema.js` dosyasının başında yazılı. Bugünkü bölüm biçimi (Kızıl Elma ve Gece) aynen geçerli; H2 taşıması veri kopyalamadan olacak.
- Doğrulayıcı iki kademeli: yüklemede hafif denetim (alanlar, araçlar, telsiz konuşanları, mağaza ürünü, çift kimlik); testte, yönetim panelinde ve bölüm başlatılmadan hemen önce tam denetim (görev üretilir, hedef türleri ve koordinatlar denetlenir).
- Kızıl Elma (8 bölüm) ve Gece (5 görev) tam denetimden hatasız geçiyor; Yönetim → Oyun ayarları → Harekât denetimi bunu gösterir.
- Motor ekranı Kızıl Elma ile denendi; eski ekranla aynı görünüyor. Motora henüz harekât kaydedilmedi, oyuncu fark görmez.
- İlerleme anahtarları aynı kalacak (`stats.camp`, `stats.gece`), bu yüzden H2'de yıldızlar ve madalyalar kaybolmaz.
