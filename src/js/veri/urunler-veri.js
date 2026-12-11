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
   • tanitim  : isteğe bağlı; tanıtım kartının resmi (assets/tanitim/<ad>.webp). Yoksa ürün tanıtım kartında çıkmaz.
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
  /* V3.47 (Mağaza M2): kara araçları ve gemiler için kaplamalar. Kamuflaj ölçeği (camoS) gemide büyük, tankta küçük. */
  {kod:'paket_kara_kamuflaj', ad:'Kara kamuflajları', tur:'Kaplama paketi', sinif:'kara', kategori:'kaplama', araclar:'hepsi', deneme:true, durum:'yayinda',
   ne:'Tank, obüs ve zırhlı araçlarda 3 kamuflaj: Orman, Çöl, Kentsel.', fiyat:{akce:900, play:''},
   varyantlar:[
     {id:'kara_orman', n:'Orman', liv:{color:'#56623d',camo:1,camo2:'#262f1a',camoS:0.5}, sw:'#5f6b45'},
     {id:'kara_col', n:'Çöl', liv:{color:'#b89c6a',camo:1,camo2:'#7a5c36',camoS:0.6}, sw:'#c8ae7e'},
     {id:'kara_kentsel', n:'Kentsel', liv:{color:'#9aa0a4',camo:2,camo2:'#5b6166',camoS:0.8}, sw:'#9aa0a4'}]},
  {kod:'paket_kara_desen', ad:'Kara desenleri', tur:'Kaplama paketi', sinif:'kara', kategori:'kaplama', araclar:'hepsi', deneme:true, durum:'yayinda',
   ne:'Kara araçlarında 3 gövde deseni: Kış beyazı, Gece dijitali, Tören yeşili.', fiyat:{akce:900, play:''},
   varyantlar:[
     {id:'kara_kis', n:'Kış beyazı', liv:{color:'#dfe3e6',camo:1,camo2:'#8e979e',camoS:0.6}, sw:'#e3e7ea'},
     {id:'kara_gece', n:'Gece dijitali', liv:{color:'#3a4048',camo:2,camo2:'#1f242a',camoS:0.7}, sw:'#3a4048'},
     {id:'kara_toren', n:'Tören yeşili', liv:{color:'#4c5a3a',gloss:0.55}, sw:'#4c5a3a'}]},
  {kod:'paket_gemi_boya', ad:'Gemi boyaları', tur:'Kaplama paketi', sinif:'deniz', kategori:'kaplama', araclar:'hepsi', deneme:true, durum:'yayinda',
   ne:'Gemilerde 3 düz boya: Ege grisi, Lacivert, Gece grisi.', fiyat:{akce:900, play:''},
   varyantlar:[
     {id:'gemi_ege', n:'Ege grisi', liv:{color:'#9aa8b4',gloss:0.35}, sw:'#9aa8b4'},
     {id:'gemi_lacivert', n:'Lacivert', liv:{color:'#2d3f58',gloss:0.4}, sw:'#2d3f58'},
     {id:'gemi_gece', n:'Gece grisi', liv:{color:'#4a5058',gloss:0.2}, sw:'#4a5058'}]},
  {kod:'paket_gemi_desen', ad:'Gövde desenleri', tur:'Kaplama paketi', sinif:'deniz', kategori:'kaplama', araclar:'hepsi', deneme:true, durum:'yayinda',
   ne:'Gemilerde 3 gövde deseni: Kırık desen, Dijital deniz, Kıyı kamuflajı.', fiyat:{akce:900, play:''},
   varyantlar:[
     {id:'gemi_kirik', n:'Kırık desen', liv:{color:'#d9dde0',camo:3,camo2:'#3d4650',camoS:4}, sw:'#d9dde0'},
     {id:'gemi_dijital', n:'Dijital deniz', liv:{color:'#6f8496',camo:2,camo2:'#3f5263',camoS:2.5}, sw:'#6f8496'},
     {id:'gemi_kiyi', n:'Kıyı kamuflajı', liv:{color:'#8a9a8a',camo:1,camo2:'#55635a',camoS:3.5}, sw:'#8a9a8a'}]},
  {kod:'destekci', ad:'Destekçi paketi', tur:'Paket', sinif:'genel', kategori:'paket', durum:'yayinda',
   ne:'Reklamsız + Kış Harekâtı ve Mavi Vatan kaplamaları + profilinde "Destekçi" unvanı. Oyunun gelişmesine destek olursun.',
   icerir:['reklamsiz','paket_kis','paket_deniz'], fiyat:{akce:0, play:''}},
  {kod:'gece', ad:'Gece Görev Paketi', tur:'Görev paketi', sinif:'genel', kategori:'gorev', durum:'yayinda',
   ne:'Beş gece görevi: gece görüş (NVG) ve termal kamerayla keşif, İHA avı, taarruz, deniz devriyesi ve refakat. İlk görev ücretsiz denenir. Tamamlayana Gece Kartalı madalyası.',
   fiyat:{akce:1200, play:''}}];
