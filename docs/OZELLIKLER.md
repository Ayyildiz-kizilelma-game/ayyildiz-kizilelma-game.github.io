# Özellik envanteri

Üretildi: `python3 tools/ozellikler.py` (kaynak: aynı dosyadaki liste). Oyundaki **Rehber** ekranı da bu listeden üretilir.

**Durum:** ✅ iyi · 🔧 iyileştirilmeli · 🔀 birleştirilmeli · 🗑 kaldırılmalı · 🧪 denenmeli (gerçek cihazda doğrulanmalı)

**Özet:** 116 özellik · ✅ iyi 84 · 🔧 iyileştirilmeli 5 · 🧪 denenmeli 27 · testi olmayan: 0

## Karar listesi

Aşağıdakiler senin kararını bekliyor. "iyi" durumundaki özellikler olduğu gibi kalır.

1. **İHA görünümleri** (🔧 iyileştirilmeli) — Kamera açıları V2.77, gidilebilir yer istasyonu ve yeni EO/IR kamera V2.78 ile gelecek.
2. **Filo** (🧪 denenmeli) — Birden çok gerçek hesapla denenmeli (başvuru, onay, devir).
3. **Çevrimiçi oda** (🧪 denenmeli) — 29 Ekim denemesi: aynı bilgisayarda iki ayrı oyun sayfası (telefon boyutu) oda kurdu, katıldı, maç başladı, konumlar eşleşti (fark < 5 m), yazılı sohbet iki yönde çalıştı, hata yok. Bağlantı katmanı burada taklit edildi (PeerJS sunucusuna bu ortamdan erişilemiyor); internet üzerinden iki gerçek cihaz hâlâ denenmeli.
4. **Karma çok oyunculu ve üs ele geçirme** (🧪 denenmeli) — Oda ve sohbet katmanı 29 Ekim'de iki sayfayla doğrulandı; karma mod ve üs ele geçirme iki gerçek cihazla denenmeli.
5. **Sesli ve yazılı sohbet** (🧪 denenmeli) — Yazılı sohbet 29 Ekim'de doğrulandı. Sesli sohbet mikrofon ve gerçek bağlantı istiyor; yalnız iki gerçek cihazla denenebilir.
6. **Google Play paketi** (🔧 iyileştirilmeli) — Kalan: Play Console hesabı ve kapalı test (12 kişi, 14 gün). Google ile girişin gerçek telefonda denenmesi.
7. **Reklamlar ve tanıtım** (🔧 iyileştirilmeli) — Şimdilik tanıtım kartları (gelir yok). Gerçek reklam için AdMob hesabı ve kimlikleri gerekiyor; Unity sürümünde Unity Ads de seçenek.
8. **Mağaza** (🔧 iyileştirilmeli) — V2.83: kaplama paketleri, tek boyalar, Gece Görev Paketi, Harekât Kartı ve uçağı erken açma Akçe ile alınabiliyor. Gerçek ödeme yok: satın alma V3.46 (Google Play) ile gelecek. Yönetici kendine deneme için ürün tanımlayabilir.
9. **Amblemler** (🧪 denenmeli) — Gerçek sunucuda yükleme denenmeli (supabase/amblem.sql gerekir).
10. **Ortak uçuş** (🧪 denenmeli) — Gerçek filoyla iki cihazda denenmeli.
11. **Apron havası ve kalkış** (🧪 denenmeli) — Telefonda yağmur ve karla FPS ölçülmeli.
12. **Üs Geliştirme** (🧪 denenmeli) — supabase/us-gelistirme.sql çalıştırılmalı; gerçek filoda bağış denenmeli.
13. **Üs düzenleme** (🧪 denenmeli) — Telefonda sürükleme denenmeli; supabase/us-duzen.sql çalıştırılmalı.
14. **Aksesuar mağazası** (🧪 denenmeli) — supabase/us-aksesuar.sql çalıştırılmalı.
15. **Filo ortamı** (🧪 denenmeli) — supabase/us-ortam.sql çalıştırılmalı.
16. **Gemi ve kara aracı boyaları** (🧪 denenmeli) — Boya bir sonraki binişte görünür. Denizaltı oyunda sürülmez.
17. **Kapadokya ve Balon festivali** (🧪 denenmeli) — Harita paketi biçimine geçiş ileride.
18. **Haritalar** (🧪 denenmeli) — Telefonda kare hızı ölçülmedi
19. **Gösteri uçuşları** (🧪 denenmeli) — 
20. **Ses duvarı** (🧪 denenmeli) — 
21. **Duraklatma ekranı** (🧪 denenmeli) — 
22. **Önceki sürümler** (🧪 denenmeli) — 
23. **Yumuşak motor sesi** (🧪 denenmeli) — 
24. **Harita müzikleri** (🧪 denenmeli) — 
25. **Telefonda netlik** (🧪 denenmeli) — Gerçek telefonda FPS ölçülmeli
26. **Kol komutları** (🧪 denenmeli) — 
27. **Kendi gösterin** (🧪 denenmeli) — 
28. **Vecihi K-VI** (🧪 denenmeli) — Boya ayrıntıları kendi yorumumuz
29. **Dolu haritalar** (🧪 denenmeli) — Gerçek telefonda FPS ölçülmeli
30. **Görsel Paket 3** (🧪 denenmeli) — Yüksek ve Ultra kalitede kendiliğinden açık; gerçek telefonda hız ölçülmeli.
31. **Apronda insanlar** (🧪 denenmeli) — Telefonda FPS ölçülmeli.
32. **Uçak, helikopter, araç ve gemi modelleri** (🔧 iyileştirilmeli) — Gerçeğe benzerlik zayıf; ANKA-3 +%37, Kızılelma +%18, Hürjet +%17 ölçü sapması. KARAR: model serisi V2.41'den itibaren, her model onaya sunulur.

## Uçuş

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Uçak seçimi ve hangar** | On Türk uçağı ve İHA arasından seçim; hangarda 3B inceleme. V2.93: bilgiler düğmelerle açılır (Ayrıntılar, Boya, Silahlar, Görevler, Karşılaştır); kilitli araçta Belgeyi al. V3.13: tam ekran inceleme — solda açılıp kapanan bilgi paneli (Ayrıntı, Boya, Silah, Görev sekmeleri), sol üstte Hava/Deniz/Kara, sağda yakınlaştırma, altta araç şeridi. V3.14: şeritte simge yerine aracın kendi görseli (boya ve tasarımla birlikte). V3.20: Tasarım ya da Serbest açılınca atölye — geniş koyu panel, uçak yakın, Geri al. V3.19: Boya ya da Silah açılınca düzenleme modu — panel ekranın yarısı, tam boy; Boya içinde Boya · Tasarım · Serbest alt sekmeleri. V3.18: Boya → Tasarım → Serbest: simgeyi uçağa dokunarak istediğin yere koy, boy ve açısını ayarla (en çok 8). | Hızlı Oyun → Serbest Uçuş / Sürüş · Kariyer → Hangar | — | V1.24 | picker, menu3 | ✅ iyi |
| **Uçuş modeli** | Gaz, art yakıcı, fren, iniş takımı; uçağa göre gerçek hız, tırmanma ve servis tavanı. | Her uçuşta | W/S/A/D · Q/E · R/F · Shift · B · G | V1.02 | features, realperf | ✅ iyi |
| **Taksi ve kalkış** | Hangardan piste taksi, otomatik taksi ve taksiyi atlama; kule izni. | Başlangıç yeri: Hangardan | T otomatik taksi · L taksiyi atla | V1.00 | taxi, hangar_taxi, airport | ✅ iyi |
| **Gerçekçi uçuş modeli** | Ayarlar → Uçuş → Uçuş modeli: Gerçekçi seçilince uçağın gerçek bir hız vektörü olur: hücum açısına bağlı taşıma ve stol (15°), sürükleme ve sert dönüşte enerji kaybı, tam yerçekimi, gerçek G sınırları (savaş uçağı 9, Hürjet 8, Hürkuş 7, İHA'lar 3–4,5). Kumanda G ister; KAAN, Kızılelma, Hürjet ve İHA'larda hücum açısı sınırlayıcı var, Hürkuş stola girebilir. İnsanlı uçaklarda 6,5 G üstünde görüş kararır (G-LOC). Göstergede α, G ve STALL uyarısı. | Ayarlar → Uçuş → Uçuş modeli | — | V2.72 | v272 | ✅ iyi |
| **İniş yardımı** | Piste yaklaşırken süzülüş ve merkez hattı göstergesi, istenirse otomatik iniş. | Ayarlar → Uçuş → Uçuş yardımı | — | V1.96 | assist | ✅ iyi |
| **Uçuş konforu** | Otomatik denge, türbülans ayarı, kare süresi yumuşatma. | Ayarlar → Uçuş | — | V1.84 | comfort | ✅ iyi |
| **3B kokpit** | Her uçak ve helikopterin üç kokpit düzeni var (V2.75), uçuşta 🛩 düğmesiyle ya da Ayarlar → Uçuş → Kokpit düzeni ile seçilir ve uçak başına hatırlanır. KAAN: A geniş ekran + HUD, B kask ekranı (HUD yok, ön panel), C gece kokpiti (amber ekranlar, kırmızı kabin ışığı). Hürjet: A geniş ekran, B üç ekran + ön panel, C arka koltuk (önde öğrencinin kaskı, HUD tekrar ekranı, eğitmen sayfası). Hürkuş: A askerî (HUD + üç ekran), B eğitim (yedek göstergeler), C sade (tek büyük ekran, büyük düğmeler). T129: A pilot (arka koltuk, önde nişancı), B nişancı (ön koltuk, canlı yakınlaştırılmış nişan kamerası), C gece görüş gözlüğü. T625: A iki geniş ekran + dokunmatik konsol, B dört ekran, C kapı topçusu (açık kapıdan dışarı bakış). Ekranlar düğmeli çerçeve içinde ve canlı; kafa hareketi. V2.76'dan beri kokpit kapalı bir gövde: taban, yan duvarlar, kanopi kenarları, panelin altı tabana kadar dolu, koltuk, pilotun bacakları ve elleri; helikopterlerde ayak altında küçük pencereler. | Uçuşta kamera değiştir · helikopterde kamera · 🛩 düğmesi | C | V1.89 | cockpit, v274, v275, v276 | ✅ iyi |
| **İHA görünümleri** | İHA'da kokpit kamerası yerine iki görünüm (Ayarlar → Uçuş → İHA görünümü ya da uçuşta 📺 düğmesi): Sensör (burun EO/IR kamerası) ve Yer kontrol istasyonu (operatör konsolu: bağlantı, telemetri, taktik harita, faydalı yük, masa). VR görünümü V2.75'te kaldırıldı. | İHA ile uçarken kamera (C) → 📺 | C | V2.74 | v274, v275 | 🔧 iyileştirilmeli |
| **Kamera açıları** | Tek kamera düğmesiyle (C, 📷 ya da ekrandaki 🎥 çipi) aracın bütün görünümleri sırayla gelir; çipe uzun basınca liste açılır. Uçaklarda kokpit, takip, burun, kuyruk, gövde altı ve sinematik (yandan geçiş); İHA'larda sensör / yer istasyonu, takip, burun (FPV), kuyruk, gövde altı EO/IR (yakınlaştırılmış, artı işaretli, lazer mesafeli), kanat altı (mühimmat) ve üstten taktik görünüm; helikopterlerde kokpit, takip, burun altı, kuyruk, gövde altı (kanca) ve sinematik. Kameralar modelin gerçek yüzeyine oturur; sürükleyerek her görünümde etrafa bakılır. | Uçuşta ve helikopterde | C kamera | V2.77 | v277 | ✅ iyi |
| **Yer kontrol istasyonları** | İHA'yı yürüyerek gidilen bir istasyondan uçurma (V2.78): İHA ve Test Merkezi'nde YKİ-1 konteyneri (içeride pilot ve operatör koltuğu, canlı kamera ve harita ekranları, raflar) ve İHA Harekât Merkezi (duvar boyu harita ve canlı kamera ekranları, sıra sıra masalar, "Senin masan"); cephe gerisinde Mobil yer istasyonu kamyonu. Koltukta ya da kamyonun arkasında E → İHA seç: konteyner ve merkezde pistten kalkar, kamyonda havada başlar; kamyonun bağlantı menzili 15 km, menzil dışında İHA kendiliğinden geri döner. Gövde altı EO/IR kamerada gündüz/termal, 1–24× yakınlaştırma, KİLİTLE ve LAZER (mesafe ve koordinat), küçük harita. | Hızlı Oyun → Üssü Gez · Harita → YKİ-1 / Harekât Merkezi / Mobil yer istasyonu | E · C kamera | V2.78 | v278 | ✅ iyi |
| **Lazer işaretleme ve operatör** | İHA'nın EO/IR kamerasında LAZER artı işaretinin altındaki (ya da kilitli) noktayı işaretli tutar; lazer güdümlü bomba ve füzeler (MAM-L, MAM-C, TEBER, L-UMTAS…) o noktaya gider. ATIŞ İSTE: Kılıç 2 (KAAN) 8 saniye sonra noktaya TEBER-82 bırakır (30 sn ara). OPERATÖR: kamerayı yapay zekâ operatöre verirsin, 6 km içindeki en yakın yer hedefini bulup lazerle işaretli tutar; sen istediğin görünümde uçup atarsın (V2.79). İki oyunculu ekip modu sonra. | İHA → gövde altı EO/IR → LAZER · ATIŞ İSTE · OPERATÖR | C kamera | V2.79 | v279 | ✅ iyi |
| **İHA otomatik kalkış** | İHA yerdeyken ekranda 🛫 Otomatik kalkış: tam güç, pist yönünde düz, kalkış hızında burnu kaldırır, teker toplar, yerden 300 m'ye tırmanıp kumandayı verir. Kumandaya dokununca bırakır. | İHA ile pistte | — | V2.79 | v279 | ✅ iyi |
| **Kask ekranı ve camda yağmur** | KAAN ve T129 kokpitinde kask ekranı: görüşteki hedeflerin kutusu ve mesafesi, baş HUD'dan çevrilince hız, irtifa ve yön bakışla gelir. Yağmurda kokpit camında damlalar: yavaşken aşağı akar, hızlanınca geriye savrulur (bütün kokpitler ve helikopterler). | Kokpit görünümü | C kamera | V2.79 | v279 | ✅ iyi |
| **Tıklanabilir kokpit** | KAAN, Hürjet ve Hürkuş kokpitinde iki yan panel: iniş takımı kolu (yeşil lambalar), MASTER ARM (SAFE iken top, füze ve bomba ateşlenmez; her uçuşta yeniden ARM), fırlatma kolu (iki kez çek), flare (sayısıyla), silah seçimi (seçili silah ve sayısı), gece görüş / termal. Taktik harita ekranına dokununca ölçek 6 · 12 · 24 km. Farede üzerine gelince adı ve tuşu görünür. | Uçuşta kokpit kamerası (C) → panellere tıkla / dokun | C kamera | V2.73 | v273 | ✅ iyi |
| **Akrobasi** | Akrobasi dumanı, figür tanıyıcı ve akrobasi gösterisi görevi. | Görevler · uçuşta duman | F6 duman | V2.07 | acro | ✅ iyi |
| **Hasar, yakıt ve fırlatma koltuğu** | Parça hasarı, yakıt tüketimi, ikmal-onarım, fırlatma koltuğu. | Her uçuşta | J (iki kez) fırlatma | V1.73 | damage, service | ✅ iyi |
| **Bakım hangarı** | Yerde bakım hangarına girince silah yükleme ve onarım. | Üste bakım hangarı | — | V1.00 | service | ✅ iyi |
| **İHA uçuş bilgisayarı** | İHA'larda irtifa ve rota tutan uçuş bilgisayarı. | İHA ile uçarken | — | V1.96 | uav, assist | ✅ iyi |
| **Ses duvarı** | V3.50: Mach 1 geçilirken yoğuşma konisi ve patlama sesi. | Hızlı uçaklarla uçuşta | Shift art yakıcı | V3.50 | v350 | 🧪 denenmeli |
| **Kol komutları** | V3.52: Kama, Baklava, Hat, Sütun, Hilal düzenleri; Yelpaze; göğe ay yıldız ve kalp çizme. | Gösteri uçuşlarında KOL düğmesi | F9, sonra 1–8 | V3.52 | v352 | 🧪 denenmeli |
| **Kendi gösterin** | V3.52: programsız gösteri uçuşu; figürler ve akrobasi coşku toplar. | Haritalar → Etkinlikler | F9 | V3.52 | v352 | 🧪 denenmeli |
| **Vecihi K-VI** | V3.52: 1925 yapımı ilk Türk uçağı ile silahsız gezi ve hikâyeli etkinlik. | Haritalar → Etkinlikler → Tarihî uçakla gez | — | V3.52 | v352 | 🧪 denenmeli |
| **Dolu haritalar** | V3.52: köyler, tarlalar, trafik, tren, türbinler, yılkı atları, Nusret, Conkbayırı, Rumeli Mecidiye, müze. | Haritalar | — | V3.52 | v352 | 🧪 denenmeli |

## Silah ve savaş

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Silahlar ve yük ekranı** | Top, 2 bomba ve 3 füze tipi; uçağa göre yük, hazır yük grupları. | Hangar → Yük · Bakım hangarı | Space top · X silah · N sıradaki · 1–5 | V1.02 | setup, features, v230 | ✅ iyi |
| **Gerçek Türk mühimmatı** | Model serisinden geçen uçaklar gerçek mühimmat taşır: KAAN'da GÖKDOĞAN, BOZDOĞAN, SOM-J (iç silah yuvasında, kapaklar atışta açılır), HGK-82 ve NEB-84 (kanat altında). TB2 (V2.42) ve TB3'te (V2.43) MAM-L, MAM-C ve MAM-T. Akıncı'da TEBER-82, NEB-84, L-UMTAS, GÖKDOĞAN ve SOM-A (V2.44). Kızılelma'da iç silah yuvasıyla BOZDOĞAN, GÖKDOĞAN, SOM-J; kanat altında TEBER-82 ve NEB-84 (V2.45). ANKA-3'te iç yuvada TEBER-82 ve SOM-J, dış kanatta MAM-L (V2.46; model V2.50'de oyuncunun fotoğraflarıyla yenilendi). Aksungur'da TEBER-82, MAM-C ve MAM-T (V2.47). Hürjet'te TEBER-82, HGK-82, BOZDOĞAN ve GÖKDOĞAN; Hürkuş'ta MAM-L, MAM-C ve LUMTAS (V2.48). Veriler Defence Turk Sistem Envanteri'nden. | Hangar → Yük · Model Kütüphanesi → Mühimmat | X silah · 1–5 silah seç | V2.41 | v241, v242, v243, v244, v245, v246, v247, v248, v250, setup | ✅ iyi |
| **Hedef kilidi** | Füzeler için hedef kilidi, kilit uyarısı açılıp kapatılabilir. | Uçuşta | K kilit · Tab hedef değiştir | V1.02 | features | ✅ iyi |
| **Düşman uçakları ve kanat adamı** | Kırmızı Kuvvet savaş uçakları, yapay zekâ kanat adamı (Kılıç 2) ve ona emir verme. | Görev ekranı → düşman / kanat adamı | F8 kanat adamı emirleri | V1.10 | ai, wing, enemy | ✅ iyi |
| **Hava savunma ve füzeden kaçış** | SAM bataryaları, füze uyarısı, gerçekçi füze modeli, flare ve kaçış yardımı. | Görev ekranı → SAM | Z flare · F7 kaçış | V1.51 | evade, enemy | ✅ iyi |
| **Gece görüş ve termal kamera** | NVG ve FLIR görünümleri. | Uçuşta | ` (Backquote) | V1.74 | weather | ✅ iyi |

## Modeller

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Ayrıntılı helikopter, kara aracı ve gemi modelleri** | T129 ATAK (CİRİT ve L-UMTAS ile), T625 GÖKBEY, Altay, T-155 Fırtına, Pars III 8×8, Kirpi, Korkut, Hisar-A, Ada sınıfı korvet, İstif fırkateyni, TCG Anadolu ve Tuzla sınıfı hücumbot yenilendi (V2.49): eğik zırh plakaları, yol tekerlekleri ve palet bantları, nişangâhlar, uzaktan kumandalı silah istasyonları, gemilerde küpeşte, 76 mm top, can salları. Kütüphanede eski modelle karşılaştırılabilir. | Model Kütüphanesi · Kara üssü · Deniz üssü | — | V2.49 | v249 | ✅ iyi |
| **Uçak, helikopter, araç ve gemi modelleri** | Kodla üretilmiş stilize modeller; parça birleştirme ile az çizim. | Her yerde | — | V1.37 | modelreg, bake | 🔧 iyileştirilmeli |

## Kara ve deniz araçları

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Yürüyüş** | Birinci şahıs yürüme, koşma, zıplama, araçlara ve uçaklara binme. | Hızlı Oyun → Üssü Gez | WASD · Shift · Space · E bin | V1.34 | walk, indoor | ✅ iyi |
| **Kara araçları** | Arabalar, tanklar, zırhlılar, itfaiye, uçak çekici; her birinin kendi sürüşü, turbo, park etmiş araçlara binme. V3.12: kara üssünde Kara Araçları Sergi Hangarı — hangarda seçilen kara aracı döner platformda, yanlarda sergi araçları. | Yürürken araca bin · Araç çağır · Hangar → Kara | W/S/A/D · Shift turbo · T araç değiştir | V1.54 | vehicles, land, collide | ✅ iyi |
| **Deniz araçları** | Hücumbot, korvet, TCG Anadolu; makine telgrafı, dümen, gemi topları, helikopter güvertesi, kıyıya yanaşma. | Marina ve deniz üssü · Araç çağır | W/S hız · A/D dümen · Space top | V1.70 | boats, naval, groundsea | ✅ iyi |
| **Araç çağırma** | Kara, hava ve deniz aracını bulunduğun yere teslim ettirme (lojistik telsizi). | Yürürken | G araç çağır | V1.71 | call | ✅ iyi |
| **Helikopterler** | T129 ATAK ve T625 Gökbey: askı yükü, asker taşıma, kapı silahı, askı yardımı. | Hangar · üslerdeki helikopterler | R/F kolektif · B kanca · J askı yardımı | V1.55 | heli, heliops | ✅ iyi |

## Dünya

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Ada ve üsler** | 30 km'lik ada: hava üssü, deniz üssü, kara üssü, İHA adası, marina, köyler, Hilalkent ve Anadolukent, Kızıl Bölge, simge yapılar. | Harita | M harita | V1.31 | airport, naval, land, uav, marina, town, rural, south, military, landmarks | ✅ iyi |
| **Canlı dünya** | Trafik, yayalar, yer personeli, hava trafiği, martılar, ortam sesleri. | Her yerde | — | V1.42 | airlife, town | ✅ iyi |
| **Gün saati ve hava durumu** | Gün/gece, sabah sisi, yağmur, kar, fırtına, rüzgâr ve türbülans. | Ayarlar → Dünya · görev ekranı | — | V1.46 | daynight, weather | ✅ iyi |
| **Harita ve ışınlanma** | Tam ekran harita, köşe haritası, yerler listesine ışınlanma, haritaya işaret ve işaret çarkı. | Uçuşta ve yürürken | M harita · F4 işaret | V1.53 | map, comms | ✅ iyi |

## Görevler ve modlar

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Gece Görev Paketi** | Beş gece görevi (keşif, İHA avı, gece taarruzu, deniz devriyesi, refakat); gece görüş görev başında açılır, termal görüşe geçilebilir. İlk görev ücretsiz, diğerleri mağazadaki Gece Görev Paketi ile açılır. İlk tamamlamada TP bonusu, beşinde Gece Kartalı madalyası. Gece ve gece görüş yalnız bu görevler için, sonra oyuncunun ayarı geri gelir. | Kariyer → Gece Görev Paketi · Hızlı Oyun → Gece Görev Paketi | ` gece görüş / termal | V2.71 | v271 | ✅ iyi |
| **Hızlı Oyun** | Kariyerden bağımsız: hemen başla, serbest uçuş/sürüş, hızlı görev, üssü gez. Her şey açık, puan kazandırmaz. | Ana menü → Hızlı Oyun | — | V1.82 | menu2, menu3, v229 | ✅ iyi |
| **Hızlı Savaş** | Botlara karşı havada başlayan dört mod: İt Dalaşı, Serbest Çatışma, Yer Taarruzu, Hava Hedefleri. | Ana menü → Hızlı Oyun → Hızlı Savaş | — | V2.29 | v229 | ✅ iyi |
| **Görev panosu** | Bütün görevler tek ekranda: uçak, helikopter, kara, deniz, yarış; brifing, hedef takibi, görev günlüğü, görev sonu raporu. | Kariyer → Görevler · Hızlı Oyun → Hızlı Görev | F2 görev günlüğü | V1.76 | board, misui | ✅ iyi |
| **Dinamik görevler** | Her seferinde farklı, çok aşamalı görevler ve görev ortası olaylar; günlük ve haftalık görevler. | Görev panosu | — | V1.77 | dynamic, progress | ✅ iyi |
| **Harekât: Kızıl Elma** | Sekiz bölümlük hikâyeli harekât; bölümler sırayla açılır, final madalya verir. | Kariyer → Harekât | — | V1.98 | campaign | ✅ iyi |
| **Yarışlar** | Kapılı yarışlar, süre, hayalet ve sıralama tablosu. | Görev panosu → Yarışlar | — | V1.80 | races | ✅ iyi |
| **Görev editörü** | Kendi görevini kur: aşamalar, tetikleyiciler, dene, kaydet ve paylaş. | Görevler → ＋ Görev editörü | — | V1.81 | editor, v237 | ✅ iyi |
| **Kara ve deniz görevleri** | Tank, araç ve gemi ile görevler. | Görev panosu | — | V1.99 | groundsea | ✅ iyi |

## Kariyer ve ilerleme

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Rütbe ve tecrübe puanı** | Er'den Orgeneral'e rütbeler, terfi töreni; rütbeyle açılan uçaklar, araçlar, görevler ve boyalar. | Ana menü → Kariyer | — | V1.67 | career, progress | ✅ iyi |
| **Uçuş okulu** | Adım adım dersler: kalkış, iniş, rüzgârlı iniş, helikopter, askı yükü, silah, gemiye iniş. | Kariyer → Eğitim | — | V1.78 | school | ✅ iyi |
| **Sezonlar ve Harekât Kartı** | Sezonlar millî günlerde başlar (18 Mart, 19 Mayıs, 30 Ağustos, 29 Ekim; ilk sezon 18 Mart 2027, o güne kadar Hazırlık Dönemi). Kariyerde kazanılan her TP sezon puanı da sayılır (millî günde 2 kat); haftalık 3 sezon görevi. Ücretsiz yolda TP, sezon amblemi ve kaplaması; Harekât Kartı yolunda yalnız sezon kaplamaları ve amblemler. Alınmamış ödüller sezon bitince verilir. | Kariyer → Harekât Kartı | — | V2.69 | v269 | ✅ iyi |
| **Günlük ödül** | Her gün ilk girişte günlük ödül: 7 günlük hafta, 50 → 150 TP ve 10 → 60 Akçe; 7. gün bir kaplama parçası. V2.83'ten beri affedici: bir gün kaçarsa hafta bozulmaz, kaldığı günden sürer. İstenirse tanıtım/ödüllü reklamla 2 kat (Reklamsız ürününde reklamsız). Aynı pencerede İkmal sandığı. | Ana menü (günde bir kez) · üs ekranında Günlük ödül · G | G | V2.69 | v269, v283 | ✅ iyi |
| **Akçe** | Mağaza için oyun içi para; oynayarak kazanılır, satın alınmaz. Kariyerde her 10 TP = 1 Akçe; günlük görev +15, haftalık +60, terfi +150, madalya +30, sezon seviyesi +40 (Harekât Kartı ile +80); günlük ödül ve İkmal sandığı; bayram günlerinde 2×. İlk açılışta 200 Akçe ve oynadıklarına göre birikim (TP/20, en çok 1 500). Profilde durur, hesapla gelir. Harcama: kaplama paketi 900, tek boya 350, Gece Görev Paketi 1 200, Harekât Kartı 1 500, uçağı rütbeden önce açma 400 + 300 × rütbe farkı, ikmali hemen açma 60. Reklamsız ve Destekçi paketi Akçe ile alınmaz. | Ana menü üst çubuğu (🪙) · Mağaza | — | V2.83 | v283 | ✅ iyi |
| **İkmal sandığı** | Altı saatte bir gelen sandık: 30–70 TP, 15–40 Akçe ve bir kaplama parçası; 5 parça bir paket kaplamasını açar (hepsi açıksa parça yerine 20 Akçe). Tanıtım izleyerek ikiye katlanır, beklemeden 60 Akçe ile açılır. | Üs ekranı → İkmal sandığı | G | V2.83 | v283 | ✅ iyi |
| **Filo** | V3.28: filoya girince 3B apron açılır; her pilotun uçağı ışıklı platformunda (sen kırmızı, haftanın birincisi altın), komutan V, Çizgi ya da Blok dizilişi seçer, gökyüzü saate göre değişir, Hürjet gösteri kolu geçer, bayramda havai fişek, haftalık hedefte kutlama; yönetim Filo işlemleri düğmesinde. V3.29: sürükleyerek kamerayı döndür, iki parmak ya da tekerlekle yakınlaştır; her platformun üstünde ışık; gösteri kolu kırmızı-beyaz duman bırakır. V3.30: kol geçerken kamera ona odaklanır, havai fişek ve konfeti patlar, jet sesi duyulur; platformların üstünde ışık halesi. V3.32: uçağa ya da şeritteki pilota dokununca pilot kartı açılır (Birlikte uç); 📷 fotoğraf modunda arayüz gizlenir, logolu kare paylaşılır ya da kaydedilir. V3.33: komutan ve yardımcı filo rengini seçer (8 renk); 10/25/50 bin TP toplanan haftalar bronz, gümüş, altın kupa olarak hangar vitrinine girer. V3.34: Görünüm panelinde hangar, ışık ve platform rengi; arka planda yan hangarlar, helikopter hangarı ve hangar sırası. Oyuncuların kurduğu en çok 30 pilotluk gruplar: Teğmen rütbesinden filo kur (ad, etiket, arma, açıklama) ya da açık filoya katıl, kapalıya başvur. Komutan, yardımcı ve pilot rolleri; duyuru, başvuru onayı, pilot çıkarma, komutanlık devri. Filoda kazanılan TP filonun haftalık toplamına yazılır; 10/25/50 bin TP hedefine ulaşan filonun katkı verenleri 50/100/200 TP alır. Filo etiketi sıralamada görünür, Sıralama'da Filolar sekmesi. | Kariyer → Filo | — | V2.70 | v270 | 🧪 denenmeli |
| **Sıralama ve birlik yarışı** | Bulut sıralaması: bu haftanın ve tüm zamanların en çok TP kazanan pilotları, her yarışın en iyi süreleri. Birlik yarışı: haftanın TP'si birliklere (Hilal Kanatlar, Mavi Kanatlar, Bozkurtlar) toplanır; kazanan birlikte o hafta TP kazanan herkes 150 TP alır. Hafta Pazartesi 00:00'da (Türkiye saati) başlar. Misafir okuyabilir, giriş yapan listeye girer. | Kariyer → Sıralama | — | V2.68 | v268 | ✅ iyi |
| **Ehliyet ve sertifikalar** | İHA pilotu, pilot, tank sürücüsü, araç sürücüsü, kaptan belgeleri ve sınavları; belgesiz kullanım engeli. | Kariyer → Ehliyet ve Sertifikalar | — | V1.92 | licenses | ✅ iyi |
| **Başarımlar, madalyalar, istatistikler** | Başarımlar, madalyalar, uçuş istatistikleri, rekorlar. | Kariyer · üstteki kupa düğmesi | — | V1.79 | progress | ✅ iyi |
| **Harekâtlar sayfası** | V3.38: bütün harekâtlar tek sayfada; her biri bir kart (ilerleme, yıldız, kaldığın bölüm), sonda Yakında kartı, altında Eğitim ve belgeler. Yeni harekât eklenince kendiliğinden çıkar. | Kariyer → Harekâtlar; Hızlı Oyun → Harekâtlar | — | V3.38 | v338 | ✅ iyi |
| **Ortak uçuş** | V3.39: komutan ya da yardımcı ortak uçuş zamanını seçer, filo duyurusuna yazılır (elle yazılan "Ortak uçuş Cumartesi 21:00" da tanınır). 15 dakika kala apronda geri sayım ve Katıl; herkes aynı çok oyunculu odaya gider (en çok 4 pilot). Saat gelince gösteri kolu ve havai fişek. | Kariyer → Filo → apron → Ortak uçuş | — | V3.39 | v339 | 🧪 denenmeli |
| **Apron havası ve kalkış** | V3.40: her gün filoya göre hava (açık, yağmur ve ıslak beton, sis, kışın kar; bütün filo aynısını görür). Haftalık hedefe ulaşılınca motorlar sırayla çalışır, haftanın birincisinin uçağı kalkıp tırmanır, sonra yerine döner. | Kariyer → Filo → apron | — | V3.40 | v340 | 🧪 denenmeli |
| **Üs Geliştirme** | V3.41: filo üssü 10 seviye. Üyeler kasaya Akçe bağışlar (sunucuda bakiyeden düşülür), komutan ya da yardımcı kasa ve filonun toplam TP si yetince geliştirir. Her seviye apronda yeni bir şey açar. | Kariyer → Filo → apron → Üs | — | V3.41 | v341 | 🧪 denenmeli |
| **Üs düzenleme** | V3.42: komutan ya da yardımcı apronda Düzenle der; ızgaraya 12 tür nesne koyar (yer aracı, römork, bayrak direği, bank, çiçeklik, radar, SİHA çadırı, tanıtım panosu, ışıklı tabela, koni, merdiven, itfaiye), sürükler, döndürür, kaldırır. En çok 60 nesne; filoya kaydedilir. | Kariyer → Filo → apron → Düzenle | — | V3.42 | v342 | 🧪 denenmeli |
| **Aksesuar mağazası** | V3.43: Müze Mağaza içinde Üs sekmesi. Kişisel: kaide, hale rengi, levha çerçevesi (apronda senin platformun; bütün filo görür). Üs: çay ocağı, şadırvan, personel otobüsü, saat kulesi, fener sırası, dev bayrak direği (filoya bağışlanır, Üs düzenlemede yerleştirilir). Akçe ile. | Mağaza → Üs | — | V3.43 | v343 | 🧪 denenmeli |
| **Filo ortamı** | V3.45: apronun yerine dört ortam: hangar içi, İHA üssü, deniz üssü, TCG Anadolu güvertesi. Akçe ile filoya bağışlanır; komutan ya da yardımcı seçer, bütün filo aynı ortamı görür. | Mağaza → Üs → Ortam; apronda Ortam düğmesi | — | V3.45 | v345 | 🧪 denenmeli |
| **Ürün listesi (mağaza verisi)** | V3.46: mağaza ürünleri kodda değil tek bir veri listesinde: kod, ad, araç sınıfı, kategori, boyalar, Akçe fiyatı, Google Play kodu, yayın ve bitiş tarihi, durum. Bozuk kayıt oyuna alınmaz; yönetici panelinde ürün denetimi. | Mağaza; Yönetici → Oyun ayarları | — | V3.46 | v346 | ✅ iyi |
| **Gemi ve kara aracı boyaları** | V3.47: Mağaza Deniz ve Kara sekmelerinde kaplama paketleri (Kara kamuflajları, Kara desenleri, Gemi boyaları, Gövde desenleri) ve tek boyalar. Platformda denenir; Araca uygula ile sürülen tank, zırhlı araç ve gemide görünür, borda numarası kalır. | Mağaza → Deniz / Kara | — | V3.47 | v347 | 🧪 denenmeli |
| **Kapadokya ve Balon festivali** | V3.49: ana adanın 30 km kuzeyinde yeni bölge: karlı Erciyes, peribacalı vadiler, kaya kale, köy, pist ve sıcak hava balonları. Balon festivali görevinde gün doğumunda 12 altın balonun yanından sırayla geçilir. | Görevler → Balon festivali; Harita (M) → Kapadokya | — | V3.49 | v349 | 🧪 denenmeli |
| **Haritalar** | V3.50: ayrı ve seçilebilir haritalar. Türkiye haritasından seçilir: Ay Yıldız Adası, Kapadokya, Çanakkale, Ankara. Her harita kısa bir çekimle açılır; uçarak ya da yürüyerek gezilir. İlk açılışta kurulur, kapalı haritalar çizilmez. | Ana menü → Haritalar | — | V3.50 | v350 | 🧪 denenmeli |
| **Gösteri uçuşları** | V3.50: Şehitlere saygı uçuşu (Çanakkale) ve Başkent gösterisi (Ankara). Dört Hürjet kolda gelir, duman bırakır; duraklarda istenen hareket puanlanır, anıt selamında kamera yerden izler. | Haritalar → etkinlik ya da Görevler | F6 duman | V3.50 | v350 | 🧪 denenmeli |
| **Görsel Paket 3** | V3.49: atmosfer pusu, hacimli bulutlar, Samanyolu, tarlalar, yeni ağaçlar, kıyı köpüğü, şok elmaslı alev, mercek parlaması. | Ayarlar → Grafik → Gelişmiş görsel | — | V3.49 | v349 | 🧪 denenmeli |
| **Apronda insanlar** | V3.44: teknisyenler uçakların yanında çalışır ya da platformlar arasında yürür, işaretçi lider platformun önünde çubuklarını sallar, çevrimiçi pilotlar kendi uçaklarının yanında durur. Düşük grafikte sayı azalır. | Kariyer → Filo → apron | — | V3.44 | v344 | 🧪 denenmeli |

## Hesap ve kayıt

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Üs ekranı** | Ana menünün ilk seviyesi: solda Kariyer, Hızlı Oyun, Çok Oyunculu, Hangar, Mağaza (altlarında rütbe ve bekleyen ödüller, Akçe) ve Rehber · Yenilikler (V3.27: Rekorlar, Profil → İstatistik → En iyiler bölümüne taşındı); sağda bugünün görevleri, Harekât Kartı seviyesi, Günlük ödül ve İkmal sandığı; sol altta 7 saniyede bir dönen etkinlik kartı; sağ altta seçili uçak ve büyük UÇ (kariyerde serbest uçuş). İlk seviyede tek dokunuş açar. | Ana menü | G günlük ödül · H hangar | V2.83 | v283, v236 | ✅ iyi |
| **Kendi adresi** | Oyun V2.55'ten beri kendi adresinde (ayyildiz-kizilelma-game.github.io); tarayıcı kaydı aynı GitHub hesabındaki başka uygulamalarla ortak değil, biri temizlenince öteki silinmiyor. Eski adres yeni adrese yönlendiriyor ve cihazdaki kaydı da taşıyor. | Eski adres → yeni adres | — | V2.55 | v255 | ✅ iyi |
| **Model bulut yedeği** | Model Kütüphanesi'nde içe aktarılan modeller giriş yapan oyuncu için buluta da yedeklenir; tarayıcı verisi silinse ya da başka cihazdan girilse bile girişten sonra kendiliğinden geri gelir. Yalnız cihazda olan modeller ilk girişte buluta çıkar. | Model Kütüphanesi · giriş | — | V2.53 | v253 | ✅ iyi |
| **Hesabımı sil** | Giriş yapmış oyuncu hesabını (giriş bilgisi dahil), profilini, bulut kaydını ve buluttaki modellerini oyunun içinden kalıcı olarak siler (iki kez basılır; V2.57'de tam silme). Google Play şartı; web sayfası: gizlilik → Hesap silme. | Profil → Hesap | — | V2.52 | v252 | ✅ iyi |
| **Google Play paketi** | Android uygulaması (V2.62'den beri Capacitor; oyun dosyaları APK'nın içinde) her sürümde GitHub Actions'ta imzalı .apk ve .aab olarak üretilir, emülatörde denenir ve indirme sayfasına konur. Geri tuşu menüleri kapatır; Google ile giriş tarayıcı sekmesinde açılıp oyuna döner. Mağaza metinleri ve yükleme rehberi docs/PLAY-STORE.md'de. | GitHub → Actions → Android uygulaması | — | V2.52 | setup, v262 | 🔧 iyileştirilmeli |
| **Hızlı güncelleme** | Android uygulaması açılışta yeni sürüm olup olmadığına bakar; varsa "Yeni sürüm" kartı çıkar, Şimdi güncelle ile oyun dosyaları (~1,5 MB) indirilir ve uygulama birkaç saniyede yeni sürümle açılır. APK indirmek gerekmez. Yeni sürüm açılamazsa eski sürüme kendiliğinden döner; yeni sürümler telefonlara yalnız emülatör denemesi geçerse sunulur. | Uygulama açılışı | — | V2.63 | v263 | ✅ iyi |
| **Reklamlar ve tanıtım** | V2.81: AdMob hesabı bağlanana kadar reklam yok; onun yerine web'de ve uygulamada oyunun kendi 5 saniyelik tanıtım kartları (mağaza paketleri, Harekât Kartı, Gece Görev Paketi, filolar, çok oyunculu, yeni sürüm) izlenir ve aynı ödül verilir: görev sonu 2× TP, 2× günlük ödül, Harekât'ta kaldığın yerden devam, kaplama paketini 24 saat deneme. V2.82: her kartın kendi resmi ve hareketi var (resim yavaşça yaklaşır, üstünden ışık geçer, yazılar sırayla gelir, süre dolunca ödül düğmesi parlar); telefonda resim solda, yazı sağda. Geçiş reklamı yok, AdMob başlamaz, reklam kimliği toplanmaz. AdMob kimlikleri girilince eski yol kendiliğinden döner: Google AdMob ile isteğe bağlı ödüllü reklamla görev ödülünü (TP) ikiye katlama ve bir kaplama paketini 24 saat deneme; isteğe bağlı ödüllü reklamla görev ödülünü (TP) ikiye katlama ve bir kaplama paketini 24 saat deneme; bitmiş görevden çıkarken en çok 5 dakikada bir geçiş reklamı (ilk oturumda hiç). Günlük ödülü 2 katına çıkarma ve Harekât'ta başarısız bölümde kaldığın yerden devam (V2.69). Afiş yok. İlk açılışta kişiselleştirilmiş/kişiselleştirilmemiş seçimi, gereken ülkelerde Google izin formu. Reklamsız ürünü olan reklam görmez, ödülleri reklamsız alır. | Görev sonu · Günlük ödül · Mağaza | — | V2.62 | v262, v281, v282 | 🔧 iyileştirilmeli |
| **Mağaza** | Ana menüde Mağaza (V3.23: Müze Mağaza salonu — duvar boyunca camlı vitrinlerde 20 küçük model; alttaki araç şeridinden seçince kamera önce o vitrine gider, maket ekranın ortasında yaklaşık 2,5 saniye gösterilir, sonra araç ortadaki platforma büyük hâliyle gelir; aracın adı üstte tek bir satırda yazar (V3.24–V3.25), seçilen boya üstünde denenir; Hava, Deniz, Kara sekmeleri): Reklamsız, üç kaplama paketi (Kış Harekâtı, Mavi Vatan, Tarihî; her biri 3 kaplama) ve Destekçi paketi. Sahip olunan ürünler hesaba bağlı (bulut tablosu entitlements, cihazda önbellek). Hangarda paket kaplamaları 🛒 ile görünür, seçince mağaza açılır. Para güç satın almaz. | Ana menü → Mağaza · Hangar → Boya | — | V2.61 | v261, v283 | 🔧 iyileştirilmeli |
| **Hesap ve profil** | Misafir ya da bulut hesabı, oyuncu kartı, birden çok profil, bulut eşitleme. | Ana menü → sağ üstteki profil | — | V1.66 | account, pcard | ✅ iyi |
| **Kayıt ve yedek** | Bütün ilerleme tek kayıtta, her oturum yedekleniyor; grafik ayarları cihaza özel. | Kendiliğinden | — | V2.26 | depo | ✅ iyi |
| **Uygulama olarak yükleme** | Ana ekrana ekleme, kısayollar, Android (Play Store) hazırlığı. | Ana menü → Uygulamayı yükle | — | V2.01 | install | ✅ iyi |
| **Duyurular ve sürüm notları** | Yönetici duyuruları, güncellemeden sonra yenilikler şeridi, Yenilikler ekranı. | Ana menü → Yenilikler | — | V1.66 | notes | ✅ iyi |

## Çok oyunculu

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Çevrimiçi oda** | Sunucusuz P2P oda (en çok 4 kişi): işbirliği, takım savaşı, herkes herkese; boş yerleri botlar doldurur. V3.17: herkes ötekinin boyasını ve tasarım simgelerini görür; boya ve simgeler yalnız oyuncunun kendi uçağında (düşmanlar ve üslerdeki uçaklar fabrika görünüşünde). | Ana menü → Çok Oyunculu | — | V1.24 | net, net_ffa | 🧪 denenmeli |
| **Karma çok oyunculu ve üs ele geçirme** | Uçak, araç ve gemiler aynı maçta; üs ele geçirme modu; kule görevlisi rolü. | Çok Oyunculu → mod | — | V1.83 | net_mix | 🧪 denenmeli |
| **Sesli ve yazılı sohbet** | Bas-konuş sesli sohbet, yazılı sohbet, oyuncu çıkarma. | Çok oyunculu maçta | I bas-konuş · / sohbet | V1.62 | net, comms | 🧪 denenmeli |

## Ses ve telsiz

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Müzik** | Oyunun kendi bestesi: menü, sakin uçuş, çatışma, zafer, yenilgi; ara ara çalar. V2.84: yeni çalgılar (yaylılar, ney, zurna, nefesliler, davul, zil, kanun benzeri telli) ve her tema için üç düzenleme: menüde Hicaz destan, mehter yürüyüşü, kahramanlık yaylıları; uçuşta sakin, Lidya ney, Re majör arpej; çatışmada asıl tema, Frig ostinato, ağır davul. Her yeni bölümde farklı bir düzenleme seçilir. V2.85: menüye dört yeni tema (Gök Vatan, Yüksek İrtifa, Ufuk, Anadolu); her düzenleme Ses Kütüphanesi → Müzik'te ayrı kayıt: dinle, çalma listesine ekle/çıkar, kendi dosyanı yükle (Yönetim → İçerik yayınla ile herkese gider). V2.86: yeni çalgılar (keman, kanun, ud, akustik gitar, elektro saz) ve sekiz yeni parça: menüde Kanun ve Keman, Ud Taksimi, Gitar Ufku, Halay; uçuşta Ney ve Ud, Gitar ve Keman; çatışmada Anadolu Rock, Keman Fırtınası (toplam 21). V2.87: aksak ritimler ve yeni çalgılar (kemençe, klarnet, tulum, bendir, kudüm): menüde Zeybek (9/8), Karadeniz Horonu (7/8), Roman Havası (9/8); uçuşta Semâ, Kemençe Sabahı; çatışmada Karadeniz Hücumu (7/8), Mehter Savaş Marşı (toplam 28). V2.88: parçalar arası yumuşak geçiş: çalan kısılırken yenisi sessizden yükselir; süre Ayarlar → Ses → Müzik geçişi (Kısa 1,5 · Normal 4 · Uzun 8 sn). | Ayarlar → Ses → Müzik / Müzik sıklığı | U sesi kapat | V1.61 | sound, v228, v284, v285, v286, v287, v288 | ✅ iyi |
| **Ses efektleri ve denge** | V2.84 Ses 2.0: ana çıkışta sınırlayıcı (patlamalar üst üste binince cızırtı yok), yeni varsayılan seviyeler (müzik %34, efekt %85, arayüz %60, ortam %75; oynatılan kaydırıcı kendi değerinde kalır). Katmanlı efektler: patlama (çatlama, gövde, alt bas, kıymıklar, yankı), top, füze ateşleme ve uğultu, bomba bırakma, flare, iniş takımı, teker teması. Jet motorunda türbin ıslığı, alçak uğultu, art yakıcı çatırtısı ve hızla artan rüzgâr. Arayüzde yumuşak tık, çan sesleri, Akçe ve ödül sesleri. Her ses Ses Kütüphanesinden dosyayla değiştirilebilir. | Her yerde · Ayarlar → Ses | — | V2.84 | v284 | ✅ iyi |
| **Telsiz** | Kule, AWACS (Kartal Gözü), kanat adamı ve eğitmen konuşmaları; hazır mesaj menüsü, altyazı. | Uçuşta | O telsiz menüsü | V1.62 | radio | ✅ iyi |
| **Yumuşak motor sesi** | V3.51: vızıltı ve tiz ıslık azaltıldı; sabit gazda ses kendiliğinden kısılır. | Uçuşta | — | V3.51 | v351 | 🧪 denenmeli |
| **Harita müzikleri** | V3.51: Çanakkale, Ankara ve Anadolu için altı yeni parça. | Haritalar; Ses Kütüphanesi | — | V3.51 | v351 | 🧪 denenmeli |

## Kontroller

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Dokunmatik kontroller** | Serbest çubuk, gaz, ATEŞ, FLARE, TEKER, dümen; düzen düzenleyici ve hazır düzenler (Klasik, Sol el, Eğerek uç). | Telefonda kendiliğinden · Ayarlar → Kontroller → Dokunmatik | — | V1.52 | phone, touch2, controls | ✅ iyi |
| **Oyun kolu ve klavye** | Tam oyun kolu desteği, tuş atama, kontrol şemaları; kısayol çakışma denetimi. | Ayarlar → Kontroller | — | V1.52 | controls, input | ✅ iyi |
| **Titreşim ve eğerek uçuş** | Telefon titreşimi ve telefonu eğerek yönlendirme. | Ayarlar → Kontroller | — | V1.90 | phone | ✅ iyi |

## Fotoğraf ve tekrar

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Tekrar izleme** | Son uçuşu kameralar ve zaman çubuğuyla yeniden izleme. | Uçuşta | F3 | V1.87 | replay | ✅ iyi |
| **Fotoğraf modu** | Arayüzsüz serbest kamera ile fotoğraf; görüş açısı kaydırıcısı ve dört görünüm (Normal, Sinema, Siyah-beyaz, Sıcak; V2.79), seçilen görünüm fotoğrafa da işlenir. | Uçuşta | H | V1.87 | replay, v279 | ✅ iyi |

## Grafik ve performans

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Hızlı ikinci açılış** | Oyun kodu ayrı bir dosyada (oyun.js): tarayıcı ve çevrimdışı önbellek derlenmiş kodu saklar, ikinci açılış daha hızlı. Her sürüm yeni adla yüklenir, eski kod kalmaz. Her şeyin tek dosyada olduğu tek-dosya.html indirme ve paylaşma için duruyor. | Kendiliğinden | — | V2.51 | boot | ✅ iyi |
| **Grafik ayarları** | Otomatik / hazır ayarlar, ayrıntılı ayarlar, maliyet etiketleri, canlı fark, arama, varsayılana dön. | Ayarlar → Grafik | — | V1.57 | gfx2, settings2, quality, settings | ✅ iyi |
| **Akıllı performans** | Otomatik çözünürlük, kalite basamakları, eşit aralıklı 30 FPS, ısınmaya karşı sabit kalite. | Ayarlar → Grafik → Otomatik | — | V1.94 | perf, perf2, quality | ✅ iyi |
| **Performans testi** | 2 dakikalık sabit rota, özellik maliyetleri, darboğaz, önerilen ayarlar, anonim rapor. | Ayarlar → Grafik → Sorun giderme → Performans testi | — | V2.12 | perftest, v234 | ✅ iyi |
| **Gelişmiş görsel** | Metal uçak kaplaması ve panel çizgileri, dalgalı ve yansımalı deniz, ayrıntılı arazi, hacimli bulutlar, güneş huzmesi. Otomatik: Yüksek ve Ultra kalitede açık. | Ayarlar → Grafik → Gelişmiş görsel | — | V2.90 | v290 | ✅ iyi |
| **Görüntü sorunu testi** | Katmanları tek tek kapatıp görüntü hatasının kaynağını bulma. | Ayarlar → Grafik → Sorun giderme → Görüntü testi | — | V1.97 | gfxtest, v237 | ✅ iyi |
| **Grafik tanılama** | Cihaz bilgisi, derinlik, efekt durumu gibi tanılama satırları. | Ayarlar → Grafik → Sorun giderme → Tanılama | — | V1.59 | gfxtest, v237 | ✅ iyi |
| **Yükleme ekranı** | Dönen 3B ay yıldız, uçak biçimli ilerleme çubuğu, ipucu kartları, oyun dilinde aşama adları, hafif yükleme sesi. | Açılışta | — | V2.20 | boot, v238 | ✅ iyi |
| **Telefonda netlik** | V3.51: daha yüksek çözünürlük, daha hafif kenar yumuşatma ve arazi hesabı. | Kendiliğinden | — | V3.51 | v351 | 🧪 denenmeli |

## Yönetici araçları

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Yönetim paneli** | Duyuru yayını, görev yayını, kütüphanelere giriş (yalnız yönetici). | Ana menü → kalkan düğmesi | — | V1.68 | account | ✅ iyi |
| **Model kütüphanesi** | Bütün modelleri 3B inceleme, test, boya, kendi modelini yükleme (.glb .gltf .fbx .obj .stl .dae), ölçü denetimi. | Yönetim paneli → Kütüphaneler | — | V1.37 | library, modelreg | ✅ iyi |
| **Ses kütüphanesi** | Her sesi dinleme, kendi ses dosyasıyla değiştirme, kanal karışımı. | Yönetim paneli → Kütüphaneler | — | V1.60 | sound | ✅ iyi |
| **Amblemler** | PNG ya da SVG yükle (512 piksel PNG olarak saklanır), ad, tür ve fiyat ver. Türler: pilot amblemi (Profil), filo arması (filo kurma), çıkartma (Boyama atölyesi), tabela logosu (Filo apronu, Görünüm, Logo). Akçeli olanlar bir kez alınır. Apronda her pilotun uçağı kendi simgeleri ve numarasıyla görünür. | Yönetim paneli → Amblemler | — | V3.35 | v335 | 🧪 denenmeli |
| **Harekât denetimi** | V3.36: harekât motorunun doğrulayıcısı her harekâtı denetler (eksik alan, olmayan araç ya da helikopter, bilinmeyen hedef türü, harita dışı koordinat, çift kimlik). Hatalı harekât oyuna girmez; sonuç burada görünür. | Yönetim paneli → Oyun ayarları | — | V3.36 | v336 | ✅ iyi |
| **Sistem envanteri** | Gerçek Türk sistemlerinin verileri (Defence Turk kaynaklı, atıflı). | Hangar → Gerçek veriler | — | V1.86 | envanter | ✅ iyi |

## Arayüz

| Özellik | Ne yapar | Nereden | Tuş | Sürüm | Test | Durum |
|---|---|---|---|---|---|---|
| **Klasik sürüm** | V3.50: önceki oyun (V3.48) klasik/ adresinde ayrı oynanır; kayıtlar ortaktır. | Ayarlar → Grafik → Klasik sürümü aç | — | V3.50 | v350 | ✅ iyi |
| **Duraklatma ekranı** | V3.51: canlı sahnenin üstünde yan menü; sağda hava, gün saati ve ses ayarı; baştan başla ve harita değiştir. | Uçuşta duraklat | Esc / P | V3.51 | v351 | 🧪 denenmeli |
| **Önceki sürümler** | V3.51: V3.50 ve V3.48 ayrı adreslerde oynanır; kayıtlar ortaktır. | Ayarlar → Grafik → Önceki sürümler | — | V3.51 | v351 | 🧪 denenmeli |
