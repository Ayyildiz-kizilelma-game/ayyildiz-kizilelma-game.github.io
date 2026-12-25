# Oyuncu rehberi — Ay Yıldız: Hedef Kızıl Elma

Bu rehber `python3 tools/ozellikler.py` ile oyundaki **Rehber** ekranıyla aynı listeden üretilir. Bütün tuşlar Ayarlar → Kontroller'de değiştirilebilir.

## İlk adımlar

1. **Hemen uçmak için:** Hızlı Oyun → Hemen Başla. En son kullandığın araçla tek tıkla oyuna girersin.
2. **Savaşmak için:** Hızlı Oyun → Hızlı Savaş. Botlara karşı dört mod var: İt Dalaşı, Serbest Çatışma, Yer Taarruzu, Hava Hedefleri. Havada başlarsın.
3. **İlerlemek için:** Kariyer. Önce Eğitim'deki dersleri al; dersler sertifika ve madalya verir. Sonra rütbene göre açılan görevlere geç.
4. **Gezmek için:** Hızlı Oyun → Üssü Gez. Yürü, araçlara ve helikopterlere bin. G ile araç çağırabilirsin.
5. **Arkadaşlarla oynamak için:** Çok Oyunculu → Oda kur. Çıkan kodu arkadaşına gönder.
6. **Oyun yavaşsa:** Ayarlar → Grafik → Sorun giderme → Performans testi.

## Kontroller (klavye)

| Araç | Temel tuşlar |
|---|---|
| **Uçak** | W/S burun · A/D yatış · Q/E dümen · R/F gaz · Shift art yakıcı · B fren · G iniş takımı · Space top · X seçili silah · N sıradaki silah · K kilit · Tab hedef değiştir · Z flare · T otomatik taksi · L piste geç · J (iki kez) fırlatma koltuğu |
| **Helikopter** | W/S/A/D cyclic · R/F yüksel/alçal · Q/E pedal · Space top · X silah · Tab silah değiştir · B kanca / asker · J askı yardımı · G ya da Enter in |
| **Kara aracı** | W gaz · S fren/geri · A/D direksiyon · Space el freni · Shift turbo · X ateş · C kamera · T araç değiştir · E/F/Enter in |
| **Deniz aracı** | W/S hız · A/D dümen · Space top · X silah · C kamera · E/F/Enter in |
| **Yaya** | W/S/A/D yürü · Shift koş · Space zıpla · E/F/Enter araca bin · G araç çağır |
| **Her yerde** | Esc/P duraklat · M harita · C kamera · V kamerayı sıfırla · H fotoğraf · U ses · O telsiz · ` gece görüş/termal · F2 görev günlüğü · F3 tekrar · F4 işaret · F6 duman · F7 füzeden kaçış · F8 kanat adamı · I bas-konuş · / sohbet |

**Dokunmatik:**
- Sol tarafa dokunduğun yerde çubuk açılır.
- Sağda gaz (en üstte art yakıcı), ATEŞ, FLARE, TEKER (iniş takımı) ve dümen düğmeleri var.
- Silah değiştirmek için alttaki silah kutularına dokun.
- Düzen Ayarlar → Kontroller → Dokunmatik → Düzeni düzenle'den değiştirilir.

## Uçuş

- **Uçak seçimi ve hangar:** On Türk uçağı ve İHA arasından seçim; hangarda 3B inceleme. V2.93: bilgiler düğmelerle açılır (Ayrıntılar, Boya, Silahlar, Görevler, Karşılaştır); kilitli araçta Belgeyi al. V3.13: tam ekran inceleme — solda açılıp kapanan bilgi paneli (Ayrıntı, Boya, Silah, Görev sekmeleri), sol üstte Hava/Deniz/Kara, sağda yakınlaştırma, altta araç şeridi. V3.14: şeritte simge yerine aracın kendi görseli (boya ve tasarımla birlikte). V3.20: Tasarım ya da Serbest açılınca atölye — geniş koyu panel, uçak yakın, Geri al. V3.19: Boya ya da Silah açılınca düzenleme modu — panel ekranın yarısı, tam boy; Boya içinde Boya · Tasarım · Serbest alt sekmeleri. V3.18: Boya → Tasarım → Serbest: simgeyi uçağa dokunarak istediğin yere koy, boy ve açısını ayarla (en çok 8). *Nereden:* Hızlı Oyun → Serbest Uçuş / Sürüş · Kariyer → Hangar.
- **Uçuş modeli:** Gaz, art yakıcı, fren, iniş takımı; uçağa göre gerçek hız, tırmanma ve servis tavanı. *Nereden:* Her uçuşta. *Tuş:* W/S/A/D · Q/E · R/F · Shift · B · G.
- **Taksi ve kalkış:** Hangardan piste taksi, otomatik taksi ve taksiyi atlama; kule izni. *Nereden:* Başlangıç yeri: Hangardan. *Tuş:* T otomatik taksi · L taksiyi atla.
- **Gerçekçi uçuş modeli:** Ayarlar → Uçuş → Uçuş modeli: Gerçekçi seçilince uçağın gerçek bir hız vektörü olur: hücum açısına bağlı taşıma ve stol (15°), sürükleme ve sert dönüşte enerji kaybı, tam yerçekimi, gerçek G sınırları (savaş uçağı 9, Hürjet 8, Hürkuş 7, İHA'lar 3–4,5). Kumanda G ister; KAAN, Kızılelma, Hürjet ve İHA'larda hücum açısı sınırlayıcı var, Hürkuş stola girebilir. İnsanlı uçaklarda 6,5 G üstünde görüş kararır (G-LOC). Göstergede α, G ve STALL uyarısı. *Nereden:* Ayarlar → Uçuş → Uçuş modeli.
- **İniş yardımı:** Piste yaklaşırken süzülüş ve merkez hattı göstergesi, istenirse otomatik iniş. *Nereden:* Ayarlar → Uçuş → Uçuş yardımı.
- **Uçuş konforu:** Otomatik denge, türbülans ayarı, kare süresi yumuşatma. *Nereden:* Ayarlar → Uçuş.
- **3B kokpit:** Her uçak ve helikopterin üç kokpit düzeni var (V2.75), uçuşta 🛩 düğmesiyle ya da Ayarlar → Uçuş → Kokpit düzeni ile seçilir ve uçak başına hatırlanır. KAAN: A geniş ekran + HUD, B kask ekranı (HUD yok, ön panel), C gece kokpiti (amber ekranlar, kırmızı kabin ışığı). Hürjet: A geniş ekran, B üç ekran + ön panel, C arka koltuk (önde öğrencinin kaskı, HUD tekrar ekranı, eğitmen sayfası). Hürkuş: A askerî (HUD + üç ekran), B eğitim (yedek göstergeler), C sade (tek büyük ekran, büyük düğmeler). T129: A pilot (arka koltuk, önde nişancı), B nişancı (ön koltuk, canlı yakınlaştırılmış nişan kamerası), C gece görüş gözlüğü. T625: A iki geniş ekran + dokunmatik konsol, B dört ekran, C kapı topçusu (açık kapıdan dışarı bakış). Ekranlar düğmeli çerçeve içinde ve canlı; kafa hareketi. V2.76'dan beri kokpit kapalı bir gövde: taban, yan duvarlar, kanopi kenarları, panelin altı tabana kadar dolu, koltuk, pilotun bacakları ve elleri; helikopterlerde ayak altında küçük pencereler. *Nereden:* Uçuşta kamera değiştir · helikopterde kamera · 🛩 düğmesi. *Tuş:* C.
- **İHA görünümleri:** İHA'da kokpit kamerası yerine iki görünüm (Ayarlar → Uçuş → İHA görünümü ya da uçuşta 📺 düğmesi): Sensör (burun EO/IR kamerası) ve Yer kontrol istasyonu (operatör konsolu: bağlantı, telemetri, taktik harita, faydalı yük, masa). VR görünümü V2.75'te kaldırıldı. *Nereden:* İHA ile uçarken kamera (C) → 📺. *Tuş:* C.
- **Kamera açıları:** Tek kamera düğmesiyle (C, 📷 ya da ekrandaki 🎥 çipi) aracın bütün görünümleri sırayla gelir; çipe uzun basınca liste açılır. Uçaklarda kokpit, takip, burun, kuyruk, gövde altı ve sinematik (yandan geçiş); İHA'larda sensör / yer istasyonu, takip, burun (FPV), kuyruk, gövde altı EO/IR (yakınlaştırılmış, artı işaretli, lazer mesafeli), kanat altı (mühimmat) ve üstten taktik görünüm; helikopterlerde kokpit, takip, burun altı, kuyruk, gövde altı (kanca) ve sinematik. Kameralar modelin gerçek yüzeyine oturur; sürükleyerek her görünümde etrafa bakılır. *Nereden:* Uçuşta ve helikopterde. *Tuş:* C kamera.
- **Yer kontrol istasyonları:** İHA'yı yürüyerek gidilen bir istasyondan uçurma (V2.78): İHA ve Test Merkezi'nde YKİ-1 konteyneri (içeride pilot ve operatör koltuğu, canlı kamera ve harita ekranları, raflar) ve İHA Harekât Merkezi (duvar boyu harita ve canlı kamera ekranları, sıra sıra masalar, "Senin masan"); cephe gerisinde Mobil yer istasyonu kamyonu. Koltukta ya da kamyonun arkasında E → İHA seç: konteyner ve merkezde pistten kalkar, kamyonda havada başlar; kamyonun bağlantı menzili 15 km, menzil dışında İHA kendiliğinden geri döner. Gövde altı EO/IR kamerada gündüz/termal, 1–24× yakınlaştırma, KİLİTLE ve LAZER (mesafe ve koordinat), küçük harita. *Nereden:* Hızlı Oyun → Üssü Gez · Harita → YKİ-1 / Harekât Merkezi / Mobil yer istasyonu. *Tuş:* E · C kamera.
- **Lazer işaretleme ve operatör:** İHA'nın EO/IR kamerasında LAZER artı işaretinin altındaki (ya da kilitli) noktayı işaretli tutar; lazer güdümlü bomba ve füzeler (MAM-L, MAM-C, TEBER, L-UMTAS…) o noktaya gider. ATIŞ İSTE: Kılıç 2 (KAAN) 8 saniye sonra noktaya TEBER-82 bırakır (30 sn ara). OPERATÖR: kamerayı yapay zekâ operatöre verirsin, 6 km içindeki en yakın yer hedefini bulup lazerle işaretli tutar; sen istediğin görünümde uçup atarsın (V2.79). İki oyunculu ekip modu sonra. *Nereden:* İHA → gövde altı EO/IR → LAZER · ATIŞ İSTE · OPERATÖR. *Tuş:* C kamera.
- **İHA otomatik kalkış:** İHA yerdeyken ekranda 🛫 Otomatik kalkış: tam güç, pist yönünde düz, kalkış hızında burnu kaldırır, teker toplar, yerden 300 m'ye tırmanıp kumandayı verir. Kumandaya dokununca bırakır. *Nereden:* İHA ile pistte.
- **Kask ekranı ve camda yağmur:** KAAN ve T129 kokpitinde kask ekranı: görüşteki hedeflerin kutusu ve mesafesi, baş HUD'dan çevrilince hız, irtifa ve yön bakışla gelir. Yağmurda kokpit camında damlalar: yavaşken aşağı akar, hızlanınca geriye savrulur (bütün kokpitler ve helikopterler). *Nereden:* Kokpit görünümü. *Tuş:* C kamera.
- **Tıklanabilir kokpit:** KAAN, Hürjet ve Hürkuş kokpitinde iki yan panel: iniş takımı kolu (yeşil lambalar), MASTER ARM (SAFE iken top, füze ve bomba ateşlenmez; her uçuşta yeniden ARM), fırlatma kolu (iki kez çek), flare (sayısıyla), silah seçimi (seçili silah ve sayısı), gece görüş / termal. Taktik harita ekranına dokununca ölçek 6 · 12 · 24 km. Farede üzerine gelince adı ve tuşu görünür. *Nereden:* Uçuşta kokpit kamerası (C) → panellere tıkla / dokun. *Tuş:* C kamera.
- **Akrobasi:** Akrobasi dumanı, figür tanıyıcı ve akrobasi gösterisi görevi. *Nereden:* Görevler · uçuşta duman. *Tuş:* F6 duman.
- **Hasar, yakıt ve fırlatma koltuğu:** Parça hasarı, yakıt tüketimi, ikmal-onarım, fırlatma koltuğu. *Nereden:* Her uçuşta. *Tuş:* J (iki kez) fırlatma.
- **Bakım hangarı:** Yerde bakım hangarına girince silah yükleme ve onarım. *Nereden:* Üste bakım hangarı.
- **İHA uçuş bilgisayarı:** İHA'larda irtifa ve rota tutan uçuş bilgisayarı. *Nereden:* İHA ile uçarken.
- **Ses duvarı:** V3.50: Mach 1 geçilirken yoğuşma konisi ve patlama sesi. *Nereden:* Hızlı uçaklarla uçuşta. *Tuş:* Shift art yakıcı.
- **Kol komutları:** V3.52: Kama, Baklava, Hat, Sütun, Hilal düzenleri; Yelpaze; göğe ay yıldız ve kalp çizme. *Nereden:* Gösteri uçuşlarında KOL düğmesi. *Tuş:* F9, sonra 1–8.
- **Kendi gösterin:** V3.52: programsız gösteri uçuşu; figürler ve akrobasi coşku toplar. *Nereden:* Haritalar → Etkinlikler. *Tuş:* F9.
- **Vecihi K-VI:** V3.52: 1925 yapımı ilk Türk uçağı ile silahsız gezi ve hikâyeli etkinlik. *Nereden:* Haritalar → Etkinlikler → Tarihî uçakla gez.
- **Dolu haritalar:** V3.52: köyler, tarlalar, trafik, tren, türbinler, yılkı atları, Nusret, Conkbayırı, Rumeli Mecidiye, müze. *Nereden:* Haritalar.

## Silah ve savaş

- **Silahlar ve yük ekranı:** Top, 2 bomba ve 3 füze tipi; uçağa göre yük, hazır yük grupları. *Nereden:* Hangar → Yük · Bakım hangarı. *Tuş:* Space top · X silah · N sıradaki · 1–5.
- **Gerçek Türk mühimmatı:** Model serisinden geçen uçaklar gerçek mühimmat taşır: KAAN'da GÖKDOĞAN, BOZDOĞAN, SOM-J (iç silah yuvasında, kapaklar atışta açılır), HGK-82 ve NEB-84 (kanat altında). TB2 (V2.42) ve TB3'te (V2.43) MAM-L, MAM-C ve MAM-T. Akıncı'da TEBER-82, NEB-84, L-UMTAS, GÖKDOĞAN ve SOM-A (V2.44). Kızılelma'da iç silah yuvasıyla BOZDOĞAN, GÖKDOĞAN, SOM-J; kanat altında TEBER-82 ve NEB-84 (V2.45). ANKA-3'te iç yuvada TEBER-82 ve SOM-J, dış kanatta MAM-L (V2.46; model V2.50'de oyuncunun fotoğraflarıyla yenilendi). Aksungur'da TEBER-82, MAM-C ve MAM-T (V2.47). Hürjet'te TEBER-82, HGK-82, BOZDOĞAN ve GÖKDOĞAN; Hürkuş'ta MAM-L, MAM-C ve LUMTAS (V2.48). Veriler Defence Turk Sistem Envanteri'nden. *Nereden:* Hangar → Yük · Model Kütüphanesi → Mühimmat. *Tuş:* X silah · 1–5 silah seç.
- **Hedef kilidi:** Füzeler için hedef kilidi, kilit uyarısı açılıp kapatılabilir. *Nereden:* Uçuşta. *Tuş:* K kilit · Tab hedef değiştir.
- **Düşman uçakları ve kanat adamı:** Kırmızı Kuvvet savaş uçakları, yapay zekâ kanat adamı (Kılıç 2) ve ona emir verme. *Nereden:* Görev ekranı → düşman / kanat adamı. *Tuş:* F8 kanat adamı emirleri.
- **Hava savunma ve füzeden kaçış:** SAM bataryaları, füze uyarısı, gerçekçi füze modeli, flare ve kaçış yardımı. *Nereden:* Görev ekranı → SAM. *Tuş:* Z flare · F7 kaçış.
- **Gece görüş ve termal kamera:** NVG ve FLIR görünümleri. *Nereden:* Uçuşta. *Tuş:* ` (Backquote).

## Modeller

- **Ayrıntılı helikopter, kara aracı ve gemi modelleri:** T129 ATAK (CİRİT ve L-UMTAS ile), T625 GÖKBEY, Altay, T-155 Fırtına, Pars III 8×8, Kirpi, Korkut, Hisar-A, Ada sınıfı korvet, İstif fırkateyni, TCG Anadolu ve Tuzla sınıfı hücumbot yenilendi (V2.49): eğik zırh plakaları, yol tekerlekleri ve palet bantları, nişangâhlar, uzaktan kumandalı silah istasyonları, gemilerde küpeşte, 76 mm top, can salları. Kütüphanede eski modelle karşılaştırılabilir. *Nereden:* Model Kütüphanesi · Kara üssü · Deniz üssü.
- **Uçak, helikopter, araç ve gemi modelleri:** Kodla üretilmiş stilize modeller; parça birleştirme ile az çizim. *Nereden:* Her yerde.

## Kara ve deniz araçları

- **Yürüyüş:** Birinci şahıs yürüme, koşma, zıplama, araçlara ve uçaklara binme. *Nereden:* Hızlı Oyun → Üssü Gez. *Tuş:* WASD · Shift · Space · E bin.
- **Kara araçları:** Arabalar, tanklar, zırhlılar, itfaiye, uçak çekici; her birinin kendi sürüşü, turbo, park etmiş araçlara binme. V3.12: kara üssünde Kara Araçları Sergi Hangarı — hangarda seçilen kara aracı döner platformda, yanlarda sergi araçları. *Nereden:* Yürürken araca bin · Araç çağır · Hangar → Kara. *Tuş:* W/S/A/D · Shift turbo · T araç değiştir.
- **Deniz araçları:** Hücumbot, korvet, TCG Anadolu; makine telgrafı, dümen, gemi topları, helikopter güvertesi, kıyıya yanaşma. *Nereden:* Marina ve deniz üssü · Araç çağır. *Tuş:* W/S hız · A/D dümen · Space top.
- **Araç çağırma:** Kara, hava ve deniz aracını bulunduğun yere teslim ettirme (lojistik telsizi). *Nereden:* Yürürken. *Tuş:* G araç çağır.
- **Helikopterler:** T129 ATAK ve T625 Gökbey: askı yükü, asker taşıma, kapı silahı, askı yardımı. *Nereden:* Hangar · üslerdeki helikopterler. *Tuş:* R/F kolektif · B kanca · J askı yardımı.

## Dünya

- **Ada ve üsler:** 30 km'lik ada: hava üssü, deniz üssü, kara üssü, İHA adası, marina, köyler, Hilalkent ve Anadolukent, Kızıl Bölge, simge yapılar. *Nereden:* Harita. *Tuş:* M harita.
- **Canlı dünya:** Trafik, yayalar, yer personeli, hava trafiği, martılar, ortam sesleri. *Nereden:* Her yerde.
- **Gün saati ve hava durumu:** Gün/gece, sabah sisi, yağmur, kar, fırtına, rüzgâr ve türbülans. *Nereden:* Ayarlar → Dünya · görev ekranı.
- **Harita ve ışınlanma:** Tam ekran harita, köşe haritası, yerler listesine ışınlanma, haritaya işaret ve işaret çarkı. *Nereden:* Uçuşta ve yürürken. *Tuş:* M harita · F4 işaret.

## Görevler ve modlar

- **Gece Görev Paketi:** Beş gece görevi (keşif, İHA avı, gece taarruzu, deniz devriyesi, refakat); gece görüş görev başında açılır, termal görüşe geçilebilir. İlk görev ücretsiz, diğerleri mağazadaki Gece Görev Paketi ile açılır. İlk tamamlamada TP bonusu, beşinde Gece Kartalı madalyası. Gece ve gece görüş yalnız bu görevler için, sonra oyuncunun ayarı geri gelir. *Nereden:* Kariyer → Gece Görev Paketi · Hızlı Oyun → Gece Görev Paketi. *Tuş:* ` gece görüş / termal.
- **Hızlı Oyun:** Kariyerden bağımsız: hemen başla, serbest uçuş/sürüş, hızlı görev, üssü gez. Her şey açık, puan kazandırmaz. *Nereden:* Ana menü → Hızlı Oyun.
- **Hızlı Savaş:** Botlara karşı havada başlayan dört mod: İt Dalaşı, Serbest Çatışma, Yer Taarruzu, Hava Hedefleri. *Nereden:* Ana menü → Hızlı Oyun → Hızlı Savaş.
- **Görev panosu:** Bütün görevler tek ekranda: uçak, helikopter, kara, deniz, yarış; brifing, hedef takibi, görev günlüğü, görev sonu raporu. *Nereden:* Kariyer → Görevler · Hızlı Oyun → Hızlı Görev. *Tuş:* F2 görev günlüğü.
- **Dinamik görevler:** Her seferinde farklı, çok aşamalı görevler ve görev ortası olaylar; günlük ve haftalık görevler. *Nereden:* Görev panosu.
- **Harekât: Kızıl Elma:** Sekiz bölümlük hikâyeli harekât; bölümler sırayla açılır, final madalya verir. *Nereden:* Kariyer → Harekât.
- **Yarışlar:** Kapılı yarışlar, süre, hayalet ve sıralama tablosu. *Nereden:* Görev panosu → Yarışlar.
- **Görev editörü:** Kendi görevini kur: aşamalar, tetikleyiciler, dene, kaydet ve paylaş. *Nereden:* Görevler → ＋ Görev editörü.
- **Kara ve deniz görevleri:** Tank, araç ve gemi ile görevler. *Nereden:* Görev panosu.

## Kariyer ve ilerleme

- **Rütbe ve tecrübe puanı:** Er'den Orgeneral'e rütbeler, terfi töreni; rütbeyle açılan uçaklar, araçlar, görevler ve boyalar. *Nereden:* Ana menü → Kariyer.
- **Uçuş okulu:** Adım adım dersler: kalkış, iniş, rüzgârlı iniş, helikopter, askı yükü, silah, gemiye iniş. *Nereden:* Kariyer → Eğitim.
- **Sezonlar ve Harekât Kartı:** Sezonlar millî günlerde başlar (18 Mart, 19 Mayıs, 30 Ağustos, 29 Ekim; ilk sezon 18 Mart 2027, o güne kadar Hazırlık Dönemi). Kariyerde kazanılan her TP sezon puanı da sayılır (millî günde 2 kat); haftalık 3 sezon görevi. Ücretsiz yolda TP, sezon amblemi ve kaplaması; Harekât Kartı yolunda yalnız sezon kaplamaları ve amblemler. Alınmamış ödüller sezon bitince verilir. *Nereden:* Kariyer → Harekât Kartı.
- **Günlük ödül:** Her gün ilk girişte günlük ödül: 7 günlük hafta, 50 → 150 TP ve 10 → 60 Akçe; 7. gün bir kaplama parçası. V2.83'ten beri affedici: bir gün kaçarsa hafta bozulmaz, kaldığı günden sürer. İstenirse tanıtım/ödüllü reklamla 2 kat (Reklamsız ürününde reklamsız). Aynı pencerede İkmal sandığı. *Nereden:* Ana menü (günde bir kez) · üs ekranında Günlük ödül · G. *Tuş:* G.
- **Akçe:** Mağaza için oyun içi para; oynayarak kazanılır, satın alınmaz. Kariyerde her 10 TP = 1 Akçe; günlük görev +15, haftalık +60, terfi +150, madalya +30, sezon seviyesi +40 (Harekât Kartı ile +80); günlük ödül ve İkmal sandığı; bayram günlerinde 2×. İlk açılışta 200 Akçe ve oynadıklarına göre birikim (TP/20, en çok 1 500). Profilde durur, hesapla gelir. Harcama: kaplama paketi 900, tek boya 350, Gece Görev Paketi 1 200, Harekât Kartı 1 500, uçağı rütbeden önce açma 400 + 300 × rütbe farkı, ikmali hemen açma 60. Reklamsız ve Destekçi paketi Akçe ile alınmaz. *Nereden:* Ana menü üst çubuğu (🪙) · Mağaza.
- **İkmal sandığı:** Altı saatte bir gelen sandık: 30–70 TP, 15–40 Akçe ve bir kaplama parçası; 5 parça bir paket kaplamasını açar (hepsi açıksa parça yerine 20 Akçe). Tanıtım izleyerek ikiye katlanır, beklemeden 60 Akçe ile açılır. *Nereden:* Üs ekranı → İkmal sandığı. *Tuş:* G.
- **Filo:** V3.28: filoya girince 3B apron açılır; her pilotun uçağı ışıklı platformunda (sen kırmızı, haftanın birincisi altın), komutan V, Çizgi ya da Blok dizilişi seçer, gökyüzü saate göre değişir, Hürjet gösteri kolu geçer, bayramda havai fişek, haftalık hedefte kutlama; yönetim Filo işlemleri düğmesinde. V3.29: sürükleyerek kamerayı döndür, iki parmak ya da tekerlekle yakınlaştır; her platformun üstünde ışık; gösteri kolu kırmızı-beyaz duman bırakır. V3.30: kol geçerken kamera ona odaklanır, havai fişek ve konfeti patlar, jet sesi duyulur; platformların üstünde ışık halesi. V3.32: uçağa ya da şeritteki pilota dokununca pilot kartı açılır (Birlikte uç); 📷 fotoğraf modunda arayüz gizlenir, logolu kare paylaşılır ya da kaydedilir. V3.33: komutan ve yardımcı filo rengini seçer (8 renk); 10/25/50 bin TP toplanan haftalar bronz, gümüş, altın kupa olarak hangar vitrinine girer. V3.34: Görünüm panelinde hangar, ışık ve platform rengi; arka planda yan hangarlar, helikopter hangarı ve hangar sırası. Oyuncuların kurduğu en çok 30 pilotluk gruplar: Teğmen rütbesinden filo kur (ad, etiket, arma, açıklama) ya da açık filoya katıl, kapalıya başvur. Komutan, yardımcı ve pilot rolleri; duyuru, başvuru onayı, pilot çıkarma, komutanlık devri. Filoda kazanılan TP filonun haftalık toplamına yazılır; 10/25/50 bin TP hedefine ulaşan filonun katkı verenleri 50/100/200 TP alır. Filo etiketi sıralamada görünür, Sıralama'da Filolar sekmesi. *Nereden:* Kariyer → Filo.
- **Sıralama ve birlik yarışı:** Bulut sıralaması: bu haftanın ve tüm zamanların en çok TP kazanan pilotları, her yarışın en iyi süreleri. Birlik yarışı: haftanın TP'si birliklere (Hilal Kanatlar, Mavi Kanatlar, Bozkurtlar) toplanır; kazanan birlikte o hafta TP kazanan herkes 150 TP alır. Hafta Pazartesi 00:00'da (Türkiye saati) başlar. Misafir okuyabilir, giriş yapan listeye girer. *Nereden:* Kariyer → Sıralama.
- **Ehliyet ve sertifikalar:** İHA pilotu, pilot, tank sürücüsü, araç sürücüsü, kaptan belgeleri ve sınavları; belgesiz kullanım engeli. *Nereden:* Kariyer → Ehliyet ve Sertifikalar.
- **Başarımlar, madalyalar, istatistikler:** Başarımlar, madalyalar, uçuş istatistikleri, rekorlar. *Nereden:* Kariyer · üstteki kupa düğmesi.
- **Harekâtlar sayfası:** V3.38: bütün harekâtlar tek sayfada; her biri bir kart (ilerleme, yıldız, kaldığın bölüm), sonda Yakında kartı, altında Eğitim ve belgeler. Yeni harekât eklenince kendiliğinden çıkar. *Nereden:* Kariyer → Harekâtlar; Hızlı Oyun → Harekâtlar.
- **Ortak uçuş:** V3.39: komutan ya da yardımcı ortak uçuş zamanını seçer, filo duyurusuna yazılır (elle yazılan "Ortak uçuş Cumartesi 21:00" da tanınır). 15 dakika kala apronda geri sayım ve Katıl; herkes aynı çok oyunculu odaya gider (en çok 4 pilot). Saat gelince gösteri kolu ve havai fişek. *Nereden:* Kariyer → Filo → apron → Ortak uçuş.
- **Apron havası ve kalkış:** V3.40: her gün filoya göre hava (açık, yağmur ve ıslak beton, sis, kışın kar; bütün filo aynısını görür). Haftalık hedefe ulaşılınca motorlar sırayla çalışır, haftanın birincisinin uçağı kalkıp tırmanır, sonra yerine döner. *Nereden:* Kariyer → Filo → apron.
- **Üs Geliştirme:** V3.41: filo üssü 10 seviye. Üyeler kasaya Akçe bağışlar (sunucuda bakiyeden düşülür), komutan ya da yardımcı kasa ve filonun toplam TP si yetince geliştirir. Her seviye apronda yeni bir şey açar. *Nereden:* Kariyer → Filo → apron → Üs.
- **Üs düzenleme:** V3.42: komutan ya da yardımcı apronda Düzenle der; ızgaraya 12 tür nesne koyar (yer aracı, römork, bayrak direği, bank, çiçeklik, radar, SİHA çadırı, tanıtım panosu, ışıklı tabela, koni, merdiven, itfaiye), sürükler, döndürür, kaldırır. En çok 60 nesne; filoya kaydedilir. *Nereden:* Kariyer → Filo → apron → Düzenle.
- **Aksesuar mağazası:** V3.43: Müze Mağaza içinde Üs sekmesi. Kişisel: kaide, hale rengi, levha çerçevesi (apronda senin platformun; bütün filo görür). Üs: çay ocağı, şadırvan, personel otobüsü, saat kulesi, fener sırası, dev bayrak direği (filoya bağışlanır, Üs düzenlemede yerleştirilir). Akçe ile. *Nereden:* Mağaza → Üs.
- **Filo ortamı:** V3.45: apronun yerine dört ortam: hangar içi, İHA üssü, deniz üssü, TCG Anadolu güvertesi. Akçe ile filoya bağışlanır; komutan ya da yardımcı seçer, bütün filo aynı ortamı görür. *Nereden:* Mağaza → Üs → Ortam; apronda Ortam düğmesi.
- **Ürün listesi (mağaza verisi):** V3.46: mağaza ürünleri kodda değil tek bir veri listesinde: kod, ad, araç sınıfı, kategori, boyalar, Akçe fiyatı, Google Play kodu, yayın ve bitiş tarihi, durum. Bozuk kayıt oyuna alınmaz; yönetici panelinde ürün denetimi. *Nereden:* Mağaza; Yönetici → Oyun ayarları.
- **Gemi ve kara aracı boyaları:** V3.47: Mağaza Deniz ve Kara sekmelerinde kaplama paketleri (Kara kamuflajları, Kara desenleri, Gemi boyaları, Gövde desenleri) ve tek boyalar. Platformda denenir; Araca uygula ile sürülen tank, zırhlı araç ve gemide görünür, borda numarası kalır. *Nereden:* Mağaza → Deniz / Kara.
- **Kapadokya ve Balon festivali:** V3.49: ana adanın 30 km kuzeyinde yeni bölge: karlı Erciyes, peribacalı vadiler, kaya kale, köy, pist ve sıcak hava balonları. Balon festivali görevinde gün doğumunda 12 altın balonun yanından sırayla geçilir. *Nereden:* Görevler → Balon festivali; Harita (M) → Kapadokya.
- **Haritalar:** V3.50: ayrı ve seçilebilir haritalar. Türkiye haritasından seçilir: Ay Yıldız Adası, Kapadokya, Çanakkale, Ankara. Her harita kısa bir çekimle açılır; uçarak ya da yürüyerek gezilir. İlk açılışta kurulur, kapalı haritalar çizilmez. *Nereden:* Ana menü → Haritalar.
- **Gösteri uçuşları:** V3.50: Şehitlere saygı uçuşu (Çanakkale) ve Başkent gösterisi (Ankara). Dört Hürjet kolda gelir, duman bırakır; duraklarda istenen hareket puanlanır, anıt selamında kamera yerden izler. *Nereden:* Haritalar → etkinlik ya da Görevler. *Tuş:* F6 duman.
- **Görsel Paket 3:** V3.49: atmosfer pusu, hacimli bulutlar, Samanyolu, tarlalar, yeni ağaçlar, kıyı köpüğü, şok elmaslı alev, mercek parlaması. *Nereden:* Ayarlar → Grafik → Gelişmiş görsel.
- **Apronda insanlar:** V3.44: teknisyenler uçakların yanında çalışır ya da platformlar arasında yürür, işaretçi lider platformun önünde çubuklarını sallar, çevrimiçi pilotlar kendi uçaklarının yanında durur. Düşük grafikte sayı azalır. *Nereden:* Kariyer → Filo → apron.

## Hesap ve kayıt

- **Üs ekranı:** Ana menünün ilk seviyesi: solda Kariyer, Hızlı Oyun, Çok Oyunculu, Hangar, Mağaza (altlarında rütbe ve bekleyen ödüller, Akçe) ve Rehber · Yenilikler (V3.27: Rekorlar, Profil → İstatistik → En iyiler bölümüne taşındı); sağda bugünün görevleri, Harekât Kartı seviyesi, Günlük ödül ve İkmal sandığı; sol altta 7 saniyede bir dönen etkinlik kartı; sağ altta seçili uçak ve büyük UÇ (kariyerde serbest uçuş). İlk seviyede tek dokunuş açar. *Nereden:* Ana menü. *Tuş:* G günlük ödül · H hangar.
- **Kendi adresi:** Oyun V2.55'ten beri kendi adresinde (ayyildiz-kizilelma-game.github.io); tarayıcı kaydı aynı GitHub hesabındaki başka uygulamalarla ortak değil, biri temizlenince öteki silinmiyor. Eski adres yeni adrese yönlendiriyor ve cihazdaki kaydı da taşıyor. *Nereden:* Eski adres → yeni adres.
- **Model bulut yedeği:** Model Kütüphanesi'nde içe aktarılan modeller giriş yapan oyuncu için buluta da yedeklenir; tarayıcı verisi silinse ya da başka cihazdan girilse bile girişten sonra kendiliğinden geri gelir. Yalnız cihazda olan modeller ilk girişte buluta çıkar. *Nereden:* Model Kütüphanesi · giriş.
- **Hesabımı sil:** Giriş yapmış oyuncu hesabını (giriş bilgisi dahil), profilini, bulut kaydını ve buluttaki modellerini oyunun içinden kalıcı olarak siler (iki kez basılır; V2.57'de tam silme). Google Play şartı; web sayfası: gizlilik → Hesap silme. *Nereden:* Profil → Hesap.
- **Google Play paketi:** Android uygulaması (V2.62'den beri Capacitor; oyun dosyaları APK'nın içinde) her sürümde GitHub Actions'ta imzalı .apk ve .aab olarak üretilir, emülatörde denenir ve indirme sayfasına konur. Geri tuşu menüleri kapatır; Google ile giriş tarayıcı sekmesinde açılıp oyuna döner. Mağaza metinleri ve yükleme rehberi docs/PLAY-STORE.md'de. *Nereden:* GitHub → Actions → Android uygulaması.
- **Hızlı güncelleme:** Android uygulaması açılışta yeni sürüm olup olmadığına bakar; varsa "Yeni sürüm" kartı çıkar, Şimdi güncelle ile oyun dosyaları (~1,5 MB) indirilir ve uygulama birkaç saniyede yeni sürümle açılır. APK indirmek gerekmez. Yeni sürüm açılamazsa eski sürüme kendiliğinden döner; yeni sürümler telefonlara yalnız emülatör denemesi geçerse sunulur. *Nereden:* Uygulama açılışı.
- **Reklamlar ve tanıtım:** V2.81: AdMob hesabı bağlanana kadar reklam yok; onun yerine web'de ve uygulamada oyunun kendi 5 saniyelik tanıtım kartları (mağaza paketleri, Harekât Kartı, Gece Görev Paketi, filolar, çok oyunculu, yeni sürüm) izlenir ve aynı ödül verilir: görev sonu 2× TP, 2× günlük ödül, Harekât'ta kaldığın yerden devam, kaplama paketini 24 saat deneme. V2.82: her kartın kendi resmi ve hareketi var (resim yavaşça yaklaşır, üstünden ışık geçer, yazılar sırayla gelir, süre dolunca ödül düğmesi parlar); telefonda resim solda, yazı sağda. Geçiş reklamı yok, AdMob başlamaz, reklam kimliği toplanmaz. AdMob kimlikleri girilince eski yol kendiliğinden döner: Google AdMob ile isteğe bağlı ödüllü reklamla görev ödülünü (TP) ikiye katlama ve bir kaplama paketini 24 saat deneme; isteğe bağlı ödüllü reklamla görev ödülünü (TP) ikiye katlama ve bir kaplama paketini 24 saat deneme; bitmiş görevden çıkarken en çok 5 dakikada bir geçiş reklamı (ilk oturumda hiç). Günlük ödülü 2 katına çıkarma ve Harekât'ta başarısız bölümde kaldığın yerden devam (V2.69). Afiş yok. İlk açılışta kişiselleştirilmiş/kişiselleştirilmemiş seçimi, gereken ülkelerde Google izin formu. Reklamsız ürünü olan reklam görmez, ödülleri reklamsız alır. *Nereden:* Görev sonu · Günlük ödül · Mağaza.
- **Mağaza:** Ana menüde Mağaza (V3.23: Müze Mağaza salonu — duvar boyunca camlı vitrinlerde 20 küçük model; alttaki araç şeridinden seçince kamera önce o vitrine gider, maket ekranın ortasında yaklaşık 2,5 saniye gösterilir, sonra araç ortadaki platforma büyük hâliyle gelir; aracın adı üstte tek bir satırda yazar (V3.24–V3.25), seçilen boya üstünde denenir; Hava, Deniz, Kara sekmeleri): Reklamsız, üç kaplama paketi (Kış Harekâtı, Mavi Vatan, Tarihî; her biri 3 kaplama) ve Destekçi paketi. Sahip olunan ürünler hesaba bağlı (bulut tablosu entitlements, cihazda önbellek). Hangarda paket kaplamaları 🛒 ile görünür, seçince mağaza açılır. Para güç satın almaz. *Nereden:* Ana menü → Mağaza · Hangar → Boya.
- **Hesap ve profil:** Misafir ya da bulut hesabı, oyuncu kartı, birden çok profil, bulut eşitleme. *Nereden:* Ana menü → sağ üstteki profil.
- **Kayıt ve yedek:** Bütün ilerleme tek kayıtta, her oturum yedekleniyor; grafik ayarları cihaza özel. *Nereden:* Kendiliğinden.
- **Uygulama olarak yükleme:** Ana ekrana ekleme, kısayollar, Android (Play Store) hazırlığı. *Nereden:* Ana menü → Uygulamayı yükle.
- **Duyurular ve sürüm notları:** Yönetici duyuruları, güncellemeden sonra yenilikler şeridi, Yenilikler ekranı. *Nereden:* Ana menü → Yenilikler.

## Çok oyunculu

- **Çevrimiçi oda:** Sunucusuz P2P oda (en çok 4 kişi): işbirliği, takım savaşı, herkes herkese; boş yerleri botlar doldurur. V3.17: herkes ötekinin boyasını ve tasarım simgelerini görür; boya ve simgeler yalnız oyuncunun kendi uçağında (düşmanlar ve üslerdeki uçaklar fabrika görünüşünde). *Nereden:* Ana menü → Çok Oyunculu.
- **Karma çok oyunculu ve üs ele geçirme:** Uçak, araç ve gemiler aynı maçta; üs ele geçirme modu; kule görevlisi rolü. *Nereden:* Çok Oyunculu → mod.
- **Sesli ve yazılı sohbet:** Bas-konuş sesli sohbet, yazılı sohbet, oyuncu çıkarma. *Nereden:* Çok oyunculu maçta. *Tuş:* I bas-konuş · / sohbet.

## Ses ve telsiz

- **Müzik:** Oyunun kendi bestesi: menü, sakin uçuş, çatışma, zafer, yenilgi; ara ara çalar. V2.84: yeni çalgılar (yaylılar, ney, zurna, nefesliler, davul, zil, kanun benzeri telli) ve her tema için üç düzenleme: menüde Hicaz destan, mehter yürüyüşü, kahramanlık yaylıları; uçuşta sakin, Lidya ney, Re majör arpej; çatışmada asıl tema, Frig ostinato, ağır davul. Her yeni bölümde farklı bir düzenleme seçilir. V2.85: menüye dört yeni tema (Gök Vatan, Yüksek İrtifa, Ufuk, Anadolu); her düzenleme Ses Kütüphanesi → Müzik'te ayrı kayıt: dinle, çalma listesine ekle/çıkar, kendi dosyanı yükle (Yönetim → İçerik yayınla ile herkese gider). V2.86: yeni çalgılar (keman, kanun, ud, akustik gitar, elektro saz) ve sekiz yeni parça: menüde Kanun ve Keman, Ud Taksimi, Gitar Ufku, Halay; uçuşta Ney ve Ud, Gitar ve Keman; çatışmada Anadolu Rock, Keman Fırtınası (toplam 21). V2.87: aksak ritimler ve yeni çalgılar (kemençe, klarnet, tulum, bendir, kudüm): menüde Zeybek (9/8), Karadeniz Horonu (7/8), Roman Havası (9/8); uçuşta Semâ, Kemençe Sabahı; çatışmada Karadeniz Hücumu (7/8), Mehter Savaş Marşı (toplam 28). V2.88: parçalar arası yumuşak geçiş: çalan kısılırken yenisi sessizden yükselir; süre Ayarlar → Ses → Müzik geçişi (Kısa 1,5 · Normal 4 · Uzun 8 sn). *Nereden:* Ayarlar → Ses → Müzik / Müzik sıklığı. *Tuş:* U sesi kapat.
- **Ses efektleri ve denge:** V2.84 Ses 2.0: ana çıkışta sınırlayıcı (patlamalar üst üste binince cızırtı yok), yeni varsayılan seviyeler (müzik %34, efekt %85, arayüz %60, ortam %75; oynatılan kaydırıcı kendi değerinde kalır). Katmanlı efektler: patlama (çatlama, gövde, alt bas, kıymıklar, yankı), top, füze ateşleme ve uğultu, bomba bırakma, flare, iniş takımı, teker teması. Jet motorunda türbin ıslığı, alçak uğultu, art yakıcı çatırtısı ve hızla artan rüzgâr. Arayüzde yumuşak tık, çan sesleri, Akçe ve ödül sesleri. Her ses Ses Kütüphanesinden dosyayla değiştirilebilir. *Nereden:* Her yerde · Ayarlar → Ses.
- **Telsiz:** Kule, AWACS (Kartal Gözü), kanat adamı ve eğitmen konuşmaları; hazır mesaj menüsü, altyazı. *Nereden:* Uçuşta. *Tuş:* O telsiz menüsü.
- **Yumuşak motor sesi:** V3.51: vızıltı ve tiz ıslık azaltıldı; sabit gazda ses kendiliğinden kısılır. *Nereden:* Uçuşta.
- **Harita müzikleri:** V3.51: Çanakkale, Ankara ve Anadolu için altı yeni parça. *Nereden:* Haritalar; Ses Kütüphanesi.

## Kontroller

- **Dokunmatik kontroller:** Serbest çubuk, gaz, ATEŞ, FLARE, TEKER, dümen; düzen düzenleyici ve hazır düzenler (Klasik, Sol el, Eğerek uç). *Nereden:* Telefonda kendiliğinden · Ayarlar → Kontroller → Dokunmatik.
- **Oyun kolu ve klavye:** Tam oyun kolu desteği, tuş atama, kontrol şemaları; kısayol çakışma denetimi. *Nereden:* Ayarlar → Kontroller.
- **Titreşim ve eğerek uçuş:** Telefon titreşimi ve telefonu eğerek yönlendirme. *Nereden:* Ayarlar → Kontroller.

## Fotoğraf ve tekrar

- **Tekrar izleme:** Son uçuşu kameralar ve zaman çubuğuyla yeniden izleme. *Nereden:* Uçuşta. *Tuş:* F3.
- **Fotoğraf modu:** Arayüzsüz serbest kamera ile fotoğraf; görüş açısı kaydırıcısı ve dört görünüm (Normal, Sinema, Siyah-beyaz, Sıcak; V2.79), seçilen görünüm fotoğrafa da işlenir. *Nereden:* Uçuşta. *Tuş:* H.

## Grafik ve performans

- **Hızlı ikinci açılış:** Oyun kodu ayrı bir dosyada (oyun.js): tarayıcı ve çevrimdışı önbellek derlenmiş kodu saklar, ikinci açılış daha hızlı. Her sürüm yeni adla yüklenir, eski kod kalmaz. Her şeyin tek dosyada olduğu tek-dosya.html indirme ve paylaşma için duruyor. *Nereden:* Kendiliğinden.
- **Grafik ayarları:** Otomatik / hazır ayarlar, ayrıntılı ayarlar, maliyet etiketleri, canlı fark, arama, varsayılana dön. *Nereden:* Ayarlar → Grafik.
- **Akıllı performans:** Otomatik çözünürlük, kalite basamakları, eşit aralıklı 30 FPS, ısınmaya karşı sabit kalite. *Nereden:* Ayarlar → Grafik → Otomatik.
- **Performans testi:** 2 dakikalık sabit rota, özellik maliyetleri, darboğaz, önerilen ayarlar, anonim rapor. *Nereden:* Ayarlar → Grafik → Sorun giderme → Performans testi.
- **Gelişmiş görsel:** Metal uçak kaplaması ve panel çizgileri, dalgalı ve yansımalı deniz, ayrıntılı arazi, hacimli bulutlar, güneş huzmesi. Otomatik: Yüksek ve Ultra kalitede açık. *Nereden:* Ayarlar → Grafik → Gelişmiş görsel.
- **Görüntü sorunu testi:** Katmanları tek tek kapatıp görüntü hatasının kaynağını bulma. *Nereden:* Ayarlar → Grafik → Sorun giderme → Görüntü testi.
- **Grafik tanılama:** Cihaz bilgisi, derinlik, efekt durumu gibi tanılama satırları. *Nereden:* Ayarlar → Grafik → Sorun giderme → Tanılama.
- **Yükleme ekranı:** Dönen 3B ay yıldız, uçak biçimli ilerleme çubuğu, ipucu kartları, oyun dilinde aşama adları, hafif yükleme sesi. *Nereden:* Açılışta.
- **Telefonda netlik:** V3.51: daha yüksek çözünürlük, daha hafif kenar yumuşatma ve arazi hesabı. *Nereden:* Kendiliğinden.

## Arayüz

- **Klasik sürüm:** V3.50: önceki oyun (V3.48) klasik/ adresinde ayrı oynanır; kayıtlar ortaktır. *Nereden:* Ayarlar → Grafik → Klasik sürümü aç.
- **Duraklatma ekranı:** V3.51: canlı sahnenin üstünde yan menü; sağda hava, gün saati ve ses ayarı; baştan başla ve harita değiştir. *Nereden:* Uçuşta duraklat. *Tuş:* Esc / P.
- **Önceki sürümler:** V3.51: V3.50 ve V3.48 ayrı adreslerde oynanır; kayıtlar ortaktır. *Nereden:* Ayarlar → Grafik → Önceki sürümler.

