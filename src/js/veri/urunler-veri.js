/* ------------------------------------------------------------------ mağaza ürünleri (V3.46, Mağaza M0)
   Her ürün tek kayıt. Yeni ürün eklemek için kod yazılmaz: bu listeye bir kayıt eklenir (M5'te aynı kayıtlar
   yönetim panelinden, Supabase'ten gelecek). Alanlar (ekran/magaza.js içindeki urunDogrula denetler):
   • kod      : benzersiz ürün kodu (küçük harf, rakam, _). Satın alınanlar bu kodla kaydedilir; değiştirilmez.
   • ad, ne   : mağazada görünen ad ve açıklama.  tur: kartın üstündeki küçük etiket.
   • sinif    : 'hava' | 'deniz' | 'kara' | 'genel' (araca bağlı olmayan ürün: reklamsız, görev paketi).
   • kategori : 'kaplama' (boya paketi) | 'rahatlik' | 'paket' (başka ürünleri içerir) | 'gorev' (görev paketi).
   • araclar  : 'hepsi' ya da araç kodları listesi (ör. ['kaan','hurjet']); yalnız kaplamalarda anlamlı.
   • varyantlar: kaplama paketinin boyaları: {id, n (ad), liv (renk, kamuflaj, parlaklık), sw (örnek renk)}.
   • icerir   : paket ise içindeki ürün kodları.
   • fiyat    : {akce: Akçe fiyatı ya da 0/yok (Akçe ile satılmaz), play: Google Play ürün kodu (M7'de doldurulur)}.
   • deneme   : true ise ödüllü tanıtımla 24 saat denenebilir.
   • yayin, bitis: 'YYYY-AA-GG' (boş = her zaman). Tarih dışındaki ürün mağazada görünmez, alınmış olan yine kullanılır.
   • durum    : 'yayinda' | 'taslak' (yalnız yöneticiye görünür) | 'kapali' (satıştan kalkar, alınmış olan kullanılır). */
const URUNLER=[
  {kod:'reklamsiz', ad:'Reklamsız', tur:'Tek seferlik', sinif:'genel', kategori:'rahatlik', durum:'yayinda',
   ne:'Görev aralarındaki reklamlar kapanır; ödüllü reklamların ödülü (2× TP, günlük ödül, kaldığın yerden devam) reklam izlemeden verilir.',
   fiyat:{akce:0, play:''}},
  {kod:'paket_kis', ad:'Kış Harekâtı kaplamaları', tur:'Kaplama paketi', sinif:'hava', kategori:'kaplama', araclar:'hepsi', deneme:true, durum:'yayinda',
   ne:'Bütün uçaklarda kullanılan 3 kaplama: Kar beyazı, Buzul, Kutup gecesi.', fiyat:{akce:900, play:''},
   varyantlar:[
     {id:'kis_kar', n:'Kar beyazı', liv:{color:'#e6ebef',camo:1,camo2:'#b9c3cc',camoS:1.3,gloss:0.35}, sw:'#e6ebef'},
     {id:'kis_buzul', n:'Buzul', liv:{color:'#cfd9e2',camo:2,camo2:'#8fa3b5'}, sw:'#cfd9e2'},
     {id:'kis_kutup', n:'Kutup gecesi', liv:{color:'#3a4552',camo:1,camo2:'#e3e8ec',camoS:1.6,gloss:0.25}, sw:'#3a4552'}]},
  {kod:'paket_deniz', ad:'Mavi Vatan kaplamaları', tur:'Kaplama paketi', sinif:'hava', kategori:'kaplama', araclar:'hepsi', deneme:true, durum:'yayinda',
   ne:'Bütün uçaklarda kullanılan 3 kaplama: Ege mavisi, Derin deniz, Fırtına grisi.', fiyat:{akce:900, play:''},
   varyantlar:[
     {id:'deniz_ege', n:'Ege mavisi', liv:{color:'#4f7fa8',gloss:0.45}, sw:'#4f7fa8'},
     {id:'deniz_derin', n:'Derin deniz', liv:{color:'#2c4a68',camo:2,camo2:'#1b2f45'}, sw:'#2c4a68'},
     {id:'deniz_firtina', n:'Fırtına grisi', liv:{color:'#7d8a96',camo:3,camo2:'#4d5a66',camoS:1.2}, sw:'#7d8a96'}]},
  {kod:'paket_tarih', ad:'Tarihî kaplamalar', tur:'Kaplama paketi', sinif:'hava', kategori:'kaplama', araclar:'hepsi', deneme:true, durum:'yayinda',
   ne:'Bütün uçaklarda kullanılan 3 kaplama: Hilal, Kartal, Kurtuluş.', fiyat:{akce:900, play:''},
   varyantlar:[
     {id:'tarih_hilal', n:'Hilal', liv:{color:'#f1f2f2',camo:3,camo2:'#c8102e',camoS:2.2,gloss:0.7}, sw:'#f1f2f2'},
     {id:'tarih_kartal', n:'Kartal', liv:{color:'#1f2328',camo:3,camo2:'#d4a72c',camoS:1.8,gloss:0.6}, sw:'#1f2328'},
     {id:'tarih_kurtulus', n:'Kurtuluş', liv:{color:'#8a7b55',camo:1,camo2:'#4e4a33',camoS:1.1}, sw:'#8a7b55'}]},
  {kod:'destekci', ad:'Destekçi paketi', tur:'Paket', sinif:'genel', kategori:'paket', durum:'yayinda',
   ne:'Reklamsız + Kış Harekâtı ve Mavi Vatan kaplamaları + profilinde "Destekçi" unvanı. Oyunun gelişmesine destek olursun.',
   icerir:['reklamsiz','paket_kis','paket_deniz'], fiyat:{akce:0, play:''}},
  {kod:'gece', ad:'Gece Görev Paketi', tur:'Görev paketi', sinif:'genel', kategori:'gorev', durum:'yayinda',
   ne:'Beş gece görevi: gece görüş (NVG) ve termal kamerayla keşif, İHA avı, taarruz, deniz devriyesi ve refakat. İlk görev ücretsiz denenir. Tamamlayana Gece Kartalı madalyası.',
   fiyat:{akce:1200, play:''}}];
