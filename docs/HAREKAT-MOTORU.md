# Harekât motoru yol haritası

Durum: H0, H1 (V3.36), H2 (V3.37) ve H3 (V3.38) bitti. Sıradaki H4: yeni harekât = tek dosya (ilk örnek Mavi Vatan); takvimi filo/üs yol haritasından sonra. Amaç: yeni harekât eklemek **tek bir veri dosyası** olsun; kod kopyalanmasın.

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
| H2 ✅ V3.37 | **Taşıma.** Kızıl Elma ve Gece bu motora veri olarak taşınır. Kayıtlı ilerleme (yıldızlar, madalyalar) yeni yere aktarılır, kaybolmaz. | Oyuncu farkı yalnız ekranda görür |
| H3 ✅ V3.38 | **Harekâtlar ekranı.** Kariyer → Harekâtlar: her harekât bir kart (ilerleme, yıldız, "Devam: Bölüm 4"), "Yakında" kartı. Kariyer listesindeki Kızıl Elma ve Gece satırları buraya toplanır. | Yeni harekât kendiliğinden listede |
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

## V3.37'de yapılan (H2)
- `gorev/kampanya.js` ve `gorev/gece-paketi.js` artık yalnız veri: bölümler (`CAMP_CH`, `GP_CH`) ve harekât tanımı (`CAMP_H`, `GP_H`). Ekran, kilit, kayıt, ödül, gece ortamı, başlatma ve menü motorda.
- Eski adlarla çağıran yerler için ince köprüler kaldı (`campOpen`, `campStart`, `gpOpen`, `gpProg`, `CAMP.run`, `GP.run`…); eski testler değişmeden geçiyor.
- Aynı kalanlar: kayıt anahtarları (`stats.camp`, `stats.gece`), madalya kimlikleri (`kizilelma`, `gecekartali`), görev kimlikleri (`camp_k1`, `gece_g1`), menü kimlikleri (`c_camp`, `c_gece`, `q_gece`) ve menüdeki sıra (Kızıl Elma · Harekât Kartı · Gece).
- Ekranlar eskisiyle aynı (önce/sonra görüntüleri karşılaştırıldı). Gece'nin mavi başlığı `sinif:'gpui'` ile.
- "Kaldığın yerden devam" (reklamlı) önceden yalnız Kızıl Elma'daydı; artık motordaki bütün harekâtlarda çalışır.
- Body'deki sabit Kızıl Elma penceresi (`#campUI`) kaldırıldı; motor kendi penceresini (`#hrmUI`) kurar.
- Motora eklenen ayarlar: `baslik`, `etiket`, `ikonKilit`, `urunNe`, `bitis`, `gorevOnek`, `adKisa`, `sinif`, `menu.ad`, `menu.act`, `menu.ikonAd`, `menu.alt(H)`. Menü satırı harekât kaydedildiği anda eklenir, böylece menüdeki yeri yükleme sırasına göre kalır.

## V3.38'de yapılan (H3)
- Burak'ın kararı (11 Aralık 2026): "Harekâtlar adlı yeni bir sayfa olacak, burada tüm harekâtlar olacak ve yeni eklenecekler de olacak." Eğitim ve Ehliyet de ayrı bir sırada kart olarak.
- `src/js/harekat/harekatlar.js`: Kariyer → **Harekâtlar** (Kızıl Elma ve Gece satırlarının yerine tek satır, Harekât Kartı'nın üstünde); Hızlı Oyun'da Gece'nin yerine **Harekâtlar**.
- Sayfa: üstte toplam (harekât, bölüm, yıldız); her harekât bir kart (renk, ilerleme çubuğu, yıldız, etiketler, "Başla / Devam: Bölüm 4 · Enkaz Altında / Tamamlandı"; paket gerekiyorsa "Görev 2 paketle açılır"); sonda **Yakında: Mavi Vatan**; altında **Eğitim ve belgeler** (Uçuş okulu, Ehliyet ve Sertifikalar; yalnız Kariyer'de).
- Karta dokununca harekâtın ekranı açılır; "← Geri" sayfaya döner. Hızlı Oyun'da yalnız Kariyer harekâtı (Kızıl Elma) soluk ve "Kariyer'de oynanır" yazar.
- Motora kaydedilen yeni harekât sayfada kendiliğinden çıkar; menüye ayrı satır eklenmez (`HRM.liste`).
- Ayrıca: Kariyer menüsündeki Eğitim satırı "x / 8 ders" diyordu, ders sayısı 13; artık gerçek sayıyı yazıyor.
