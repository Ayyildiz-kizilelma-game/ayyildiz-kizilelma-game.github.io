# Mağaza yol haritası

Durum: M0 (V3.46) ve M2 (V3.47) bitti, 11 Aralık 2026: ürünler `src/js/veri/urunler-veri.js` listesinde. Kararları Burak verir; her adım ayrı sürüm, önce/sonra görüntüsü ve onayla.

## Hedef
- Mağaza **ayrı bir sayfa** olur, açılır pencere değil.
- Ürünler **arkadaki gerçek modelde denenir** ("deneme kabini"): uçak, gemi, kara aracı.
- Satılan şeyler: boya, desen, kamuflaj, simge, sticker, bayrak, borda numarası, arma, plaka, aksesuar (kabin içi ve dış). Sadece hava araçları değil, gemiler ve kara araçları da.
- Ürünler **yönetim panelinden** eklenir, değiştirilir, kaldırılır; oyun güncellemesi beklemeden.
- Para güç satın almaz: yalnız görünüş ve içerik.

## Bugün nasıl (V3.46)
- Ürün listesi veri dosyasında: `src/js/veri/urunler-veri.js` (`URUNLER`). Mağaza listesi (`STORE`), paket boyaları ve Akçe fiyatları buradan kurulur.
- Bozuk kayıt oyuna alınmaz; Yönetici → Oyun ayarları → **Ürün denetimi** hepsini kontrol eder.
- Uçaklar, kara araçları ve gemiler boyanabiliyor (V3.47: gemi ve kara boyaları ayrı listede, `VSCHEMES`; seçim `ayy-vpaint`). Akçe ile alım ve 24 saat deneme var; gerçek parayla satış (Google Play) Play Console hazır olunca, en sonda.
- Yeni ürün = veri listesine bir kayıt + yeni sürüm; M5 ile panelden, sürümsüz.

## Adımlar

| Adım | Ne | Sonuç |
|---|---|---|
| M0 ✅ V3.46 | **Ürün şeması.** Her ürün tek kayıt: kod, ad, araç sınıfı (hava/deniz/kara), kategori, varyantlar, hangi araçlarda, fiyat (Akçe ya da Google Play kodu), dosyalar (renk, desen, PNG), yayın ve bitiş tarihi, durum (taslak/yayında/kapalı). `STORE` bu şemaya taşınır; liste kod yerine bir veri dosyasından okunur. | Ürün eklemek kod yazmadan, yalnız veriyle |
| M1 | ✅ **V3.23 — Müze Mağaza + deneme platformu (MZ1–MZ6, 10 Aralık).** Ayrı bir yuvarlak salon: duvar boyunca camlı vitrinlerde küçük modeller (Hava 10, Kara 6, Deniz 4), ortada kırmızı halkalı döner platform; vitrine dokunulan araç platforma büyük hâliyle gelir (gemiler kızakla, ölçekli). Aynı platform hangardaki kişiselleştirme ekranında da kullanılır (Boya · Tasarım · Serbest · Silah). Önceki kabin önerisi (D1): Üstte Hava · Deniz · Kara; solda kategori ve ürün listesi; sağ altta ürün kartı (varyant, "Denenen: KAAN ▾", Akçe ile al, 24 sa dene). Arkada hangar sahnesi; seçilen boya modelde hemen görünür, parmakla döndürülür. | Ne aldığını görerek alırsın |
| M2 ✅ V3.47 | **Gemi ve kara aracı boyaları (D2, D3).** Boya sistemi gemi ve kara araçlarına genişler: kamuflaj (orman, çöl, kentsel), gövde deseni. | Mağazada Deniz ve Kara dolar |
| M3 | **Simge, sticker, bayrak.** Tasarım atölyesindeki çıkartma sistemi (V3.10–V3.18) gemi ve kara araçlarına açılır. Bayrak (gönder, pruva), borda numarası stili, birlik arması, plaka. Mağazadan simge paketleri. | Kişiselleştirme bütün araçlarda |
| M4 | **Aksesuar (D4).** Kabin içi: kokpit sahnesine bağlanan nesneler (nazar boncuğu, kask boyası). Dış: gösteri dumanı rengi, hangar önü tabelası. "Kokpitte gör" kamerayı içeri alır. | Yeni ürün türü |
| M5 | **Yönetim paneli (D5).** Supabase'te ürün tablosu ve görsel deposu; yalnız yönetici yazar. Web sayfası: ürün listesi (Hava/Deniz/Kara, taslak, süresi dolan), düzenleme (ad, sınıf, kategori, fiyat, hangi araçlar, varyantlar, dosya yükleme, tarih), önizleme, Taslak kaydet / Yayınla, değişiklik geçmişi. Oyun açılışta listeyi çeker, önbelleğe alır; internet yoksa son liste. | Ürün eklemek için yeni sürüm gerekmez |
| M6 | **Kampanyalar ve rapor.** Günün fırsatı (indirim, süre), sezon ürünleri (millî günler), paketler. Panelde satış ve kullanım raporu. | Mağaza canlı kalır |
| M7 | **Gerçek para (Play Console hazır olunca).** Play Console'daki ürün kodu paneldeki "Google Play ürün kodu" alanına yazılır; satın alma sunucuda doğrulanır. | Destek paketleri satılabilir |

## Güvenlik ve kurallar
- Akçe harcaması ve satın alma **sunucuda doğrulanır** (oyuncu tarafında elle Akçe artırılamaz).
- Panel yalnız yönetici hesabıyla açılır; Supabase satır güvenliği (RLS): herkes okur, yalnız yönetici yazar.
- Şifre, anahtar, veritabanı adresi koda ve depoya yazılmaz; anahtarlar ortam değişkeninde.
- Yüklenen görseller boyut ve tür denetiminden geçer (PNG/WebP, en çok 1024 px).
- Kapsam: Türk yapımı araçlar, Türk sembolleri; gerçek marka ve logo yok.

## Tasarım örnekleri (10 Aralık)
- D1 · Deneme kabini (uçak), D1b · varyant ve uçak değiştirme
- D2 · Gemi: bayrak, borda no, gövde deseni
- D3 · Kara: kamuflaj, arma, plaka
- D4 · Aksesuar: kabin içi ve dış
- D5 · Yönetim paneli
- Daha önce: M1 vitrin, M2 afiş ve raflar, M3 hangar önizleme, M4 sekmeli ızgara, M5 fırsat + Akçe kutusu
