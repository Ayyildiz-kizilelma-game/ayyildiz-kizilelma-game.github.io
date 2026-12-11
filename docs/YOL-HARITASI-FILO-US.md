# Filo apronu ve Üs Geliştirme — yol haritası

Filo apronu V3.28'de geldi. V3.29 ve V3.30 sürümleri ışığı, dumanı, kamerayı ve gösteri kolunu düzeltti. Bu belge, Burak'ın 11 Aralık 2026'da istediği her şeyi sürümlere böler. Her sürüm bitince denenir, "devam" denince sıradakine geçilir.

## Biten

| Sürüm | Ne geldi |
|---|---|
| V3.28 | 3B apron: her pilotun uçağı ışıklı platformda; V/Çizgi/Blok dizilişi; gündüz/akşam/gece; Hürjet gösteri kolu; açılış turu; bayram ve hedef kutlaması; ortam sesi |
| V3.29 | Karartma düzeldi; dumanlı gösteri kolu; kamera sürükle-döndür ve yakınlaştır; hangar yazısı ve arması parlak |
| V3.30 | Kol geçerken kamera ona odaklanır, havai fişek ve konfeti patlar; Hürjetler artık burnu önde uçar; geçişte sağdan sola kayan jet sesi; ışık direkleri yerine platformların üstünde ışık halesi |

## Sıradaki sürümler

| Sürüm | Konu | İçerik |
|---|---|---|
| V3.31 | Pilot kartı + fotoğraf modu | Bir uçağa ya da şeritteki pilota dokununca kart açılır: rütbe, madalyalar, bu haftaki katkı, en çok uçtuğu uçak, "Birlikte uç" daveti. Fotoğraf modunda arayüz gizlenir; kamera serbest dolaşır, çekilen kare paylaşılır ya da kaydedilir. |
| V3.32 | Filo rengi + filo kupaları | Komutan filo rengini seçer: tabela, halkalar, flamalar ve hale o renkte olur. Hangarın içinde kupa vitrini durur: kazanılan haftalık hedefler ve sezon dereceleri. |
| V3.33 | Ortak uçuş anı | Duyurudaki ortak uçuş saatine 15 dakika kala apronda geri sayım başlar. "Katıl" düğmesi doğrudan filonun çok oyunculu odasını açar. Saat gelince gösteri kolu geçer. |
| V3.34 | Hava durumu + kalkış gösterisi | Ara sıra yağmur yağar (ıslak beton parlar), sis çöker, kışın kar yağar. Haftalık hedefe ulaşınca uçaklar sırayla motor çalıştırır, haftanın birincisi aprondan havalanır. |
| V3.35 | Üs Geliştirme | Üssün 10 seviyesi olur. Geliştirme iki kaynakla yapılır: **Filo kasası** (pilotların bağışladığı Akçe) ve **filo TP'si** (haftalık katkılar birikir). Her seviye yeni bir şey açar: daha büyük hangar, ikinci hangar, kontrol kulesi, pist ışıkları, radar, yakıt tankları, çevre düzenlemesi. Geliştirmeyi komutan ve yardımcı başlatır, herkes bağış yapabilir. |
| V3.36 | Üs düzenleme (kişiselleştirme) | Düzenleme modunda ızgara açılır. Nesneler yerleştirilir, taşınır, döndürülür, kaldırılır. Örnek nesneler: yer araçları, römorklar, bayrak direkleri, banklar, çiçeklikler, radar, SİHA çadırı, tanıtım panoları, ışıklı tabelalar. Yerleşim filoya kaydedilir, herkes aynısını görür. |
| V3.37 | Aksesuar mağazası | Müze Mağaza'ya **Üs** sekmesi eklenir; aksesuarlar orada vitrinde döner. İki tür aksesuar vardır: kişisel aksesuarlar (platform kaidesi, halka ve hale rengi, levha çerçevesi, platform amblemi) ve üs aksesuarları (filoya bağışlanır, düzenleme modunda yerleştirilir). Satış Akçe ile yapılır, Google Play açılınca gerçek parayla da yapılabilir. |
| V3.38 | İnsanlar | Apronda yer personeli dolaşır: teknisyenler uçakların yanında çalışır, işaretçi el sallar. Çevrimiçi pilotlar kendi uçaklarının yanında durur. Figürler düşük poligonlu ve az hareketlidir; telefonda sayıları azalır. |
| V3.39 | Gelir yolu 3 | Google Play satın alımları (Play Billing): Akçe paketleri, Harekât Kartı, aksesuarlar. |

## Sunucu tarafı

Bu adımların bazıları veritabanına yeni alanlar ister. Her biri ayrı bir SQL dosyası olur; yalnız ekleme yapar, var olan veriye dokunmaz.

| Sürüm | Veritabanına eklenecekler |
|---|---|
| V3.32 | `filolar.renk` |
| V3.35 | `filo_kasa` (Akçe), `filo_us_seviye`, `filo_bagis(miktar)`, `filo_gelistir()`; bağış ve harcamalar kayıt tablosuna yazılır, kimin ne bağışladığı görünür |
| V3.36 | `filolar.duzen jsonb` (nesne listesi: tür, x, z, yön), en çok 60 nesne |
| V3.37 | Kişisel aksesuarlar oyuncunun eşyalarına (`ENT`), üs aksesuarları filo deposuna yazılır |

## Performans kuralı

Her sürümde telefonda ölçülür: hedef 30–60 FPS. Düşük grafik ayarında şunlar azaltılır ya da kapatılır:
- yeni nesneler;
- insanlar;
- hava efektleri.

## Açık sorular

- Bağışlanan Akçe yalnız oyun içinde kazanılan Akçe mi olsun, yoksa satın alınan Akçe de bağışlanabilsin mi?
- Üs Geliştirme'yi kimler başlatabilsin: yalnız komutan mı, yardımcı da mı?
- Fotoğraf modunda çekilen kare oyunun logosuyla mı paylaşılsın?
