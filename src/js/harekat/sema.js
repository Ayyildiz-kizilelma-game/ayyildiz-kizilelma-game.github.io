/* ------------------------------------------------------------------ V3.36: Harekât motoru H0 — şema ve doğrulayıcı
   Bir harekât artık veridir. Motor (harekat/motor.js) bir harekâtı kaydetmeden önce burada denetler; hatası olan harekât
   oyuna girmez, hata listesi konsola ve Yönetim → Oyun ayarları → Harekât denetimi'ne yazılır.

   HAREKÂT
     kod       'kizilelma'                küçük harf, rakam, _ (2–20)        ZORUNLU
     ad        'Kızıl Elma'               ekranda büyük başlık               ZORUNLU
     ust       'HAREKÂT'                  başlığın üstündeki küçük yazı
     kayit     'camp'                     profilde ilerlemenin anahtarı (stats.<kayit>)   ZORUNLU
     sira      true                       bölümler sırayla açılır (false: hepsi açık)
     urun      'gece'                     mağaza ürünü; ücretsiz olmayan bölümler bu ürünle açılır
     bolumAd   'Bölüm'                    'Bölüm 3', 'Görev 3'…
     ortam     {gece:true}                bölüm boyunca gece + gece görüş (sonra oyuncunun ayarı geri gelir)
     madalya   {id,ad,ne}                 bütün bölümler bitince verilir
     menu      {kariyer,hizli,ikon,alt}   ana menü satırı (H3'te Harekâtlar ekranına toplanacak)
     bolumler  [BÖLÜM, …]                                                    ZORUNLU, en az 1
   BÖLÜM (Kızıl Elma ve Gece'nin bugünkü biçimi; H2 taşıması veri kopyalamadan olur)
     id, n (ad), sub (alt başlık), story (hikâye)                            ZORUNLU
     ac: [uçak…] | heli: 't625'                araç (biri zorunlu)
     D(): dinamik görev tanımı (uçak) | M(): helikopter görevi | mis: 'strike' (hazır görev)
     pre: [{w:'karargah',t:'…{cs}…'}], post: {w,t}   telsiz (w = konuşan; RADIO_WHO'da olmalı)
     bonusTP   ilk tamamlamada kariyer TP'si, free: true (ürün gerekmez)
   Hedef türleri ortak sözlükten (HRK_HEDEF). Koordinatlar haritanın içinde olmalı (|x|,|z| ≤ 15 km). */
const HRK_HEDEF={
  dyn:{scan:'Noktayı tara',intercept:'Önle',killset:'Hedef grubunu vur',wp:'Devriye noktası',ship:'Gemi tanımla',escort:'Refakat'},
  heli:{board:'İn ve bindir',unload:'İndir',kill:'Bölgeyi temizle',cp:'Kontrol noktası',deliver:'Yük bırak',hook:'Kancayla al'}};
const HRK_SINIR=15000;
function hrkSemaTur(v,t){ return t==='array'?Array.isArray(v):t==='fn'?typeof v==='function':typeof v===t; }
/* bir bölümün görev tanımı üretilir ve denetlenir (üretim hata verirse o da hatadır) */
function hrkSemaGorev(ch,yer,uret,E){
  const G=ch.heli?ch.M:ch.D; if(ch.mis){ if(typeof MISSIONS!=='undefined'&&!MISSIONS[ch.mis]) E.push(yer+': hazır görev yok ('+ch.mis+')'); return; }
  if(!hrkSemaTur(G,'fn')){ E.push(yer+': görev tanımı yok ('+(ch.heli?'M()':'D()')+')'); return; }
  if(!uret) return;   /* görev üretimi araziyi ister: tam denetim yüklemede değil, testte, yönetim panelinde ve başlatmadan hemen önce */
  let d=null; try{ d=G.call(ch); }catch(e){ E.push(yer+': görev üretilemedi ('+(e&&e.message||e)+')'); return; }
  if(!d||!Array.isArray(d.obj)||!d.obj.length){ E.push(yer+': hedef listesi boş'); return; }
  if(!(d.lim>0)) E.push(yer+': süre (lim) yok');
  const S=ch.heli?HRK_HEDEF.heli:HRK_HEDEF.dyn;
  d.obj.forEach(function(o,k){ const oy=yer+' hedef '+(k+1);
    if(!o||!S[o.t]) E.push(oy+': bilinmeyen hedef türü ('+(o&&o.t)+')');
    if(!o||typeof o.n!=='string'||!o.n) E.push(oy+': hedef yazısı yok');
    if(o&&(o.x!=null||o.z!=null)&&!(isFinite(o.x)&&isFinite(o.z)&&Math.abs(o.x)<=HRK_SINIR&&Math.abs(o.z)<=HRK_SINIR)) E.push(oy+': koordinat haritanın dışında ('+o.x+', '+o.z+')'); });
  if(d.area&&!(Math.abs(d.area[0])<=HRK_SINIR&&Math.abs(d.area[1])<=HRK_SINIR)) E.push(yer+': görev bölgesi haritanın dışında');
  if(d.pos&&!(Math.abs(d.pos[0])<=HRK_SINIR&&Math.abs(d.pos[1])<=HRK_SINIR)) E.push(yer+': görev konumu haritanın dışında');
  if(d.route) d.route.forEach(function(p,k){ if(!(Math.abs(p[0])<=HRK_SINIR&&Math.abs(p[1])<=HRK_SINIR)) E.push(yer+': rota noktası '+(k+1)+' haritanın dışında'); }); }
function hrkSemaTelsiz(l,yer,E){ if(!l||typeof l.t!=='string'||!l.t){ E.push(yer+': telsiz yazısı yok'); return; }
  if(typeof RADIO_WHO!=='undefined'&&!RADIO_WHO[l.w]) E.push(yer+': bilinmeyen konuşan ('+l.w+')'); }
/* { tamam, hatalar:[…], uyarilar:[…] }; tam=true ise her bölümün görevi üretilip hedefleri de denetlenir */
function hrkDogrula(H,tam){ const E=[], W=[];
  if(!H||typeof H!=='object') return {tamam:false,hatalar:['harekât tanımı yok'],uyarilar:W};
  const ad=H.ad||H.kod||'?';
  if(typeof H.kod!=='string'||!/^[a-z0-9_]{2,20}$/.test(H.kod)) E.push('kod geçersiz ('+H.kod+')');
  if(typeof H.ad!=='string'||!H.ad) E.push('ad yok');
  if(typeof H.kayit!=='string'||!/^[a-z0-9_]{2,20}$/.test(H.kayit)) E.push('kayıt anahtarı geçersiz ('+H.kayit+')');
  if(H.urun!=null&&typeof STORE!=='undefined'&&!(STORE.tum||STORE).concat(STORE).some(function(s){ return s.id===H.urun; })) E.push('mağazada böyle ürün yok ('+H.urun+')');
  if(H.madalya&&!(H.madalya.id&&H.madalya.ad)) E.push('madalyanın kimliği ya da adı yok');
  if(!Array.isArray(H.bolumler)||!H.bolumler.length){ E.push('bölüm yok'); return {tamam:false,hatalar:E,uyarilar:W}; }
  const ids={};
  H.bolumler.forEach(function(ch,i){ const yer=(H.bolumAd||'Bölüm')+' '+(i+1)+(ch&&ch.n?' ('+ch.n+')':'');
    if(!ch||typeof ch!=='object'){ E.push(yer+': tanım yok'); return; }
    if(typeof ch.id!=='string'||!/^[a-z0-9_]{1,16}$/.test(ch.id)) E.push(yer+': kimlik geçersiz ('+ch.id+')'); else if(ids[ch.id]) E.push(yer+': kimlik iki kez kullanılmış ('+ch.id+')'); else ids[ch.id]=1;
    ['n','sub','story'].forEach(function(k){ if(typeof ch[k]!=='string'||!ch[k]) E.push(yer+': '+{n:'ad',sub:'alt başlık',story:'hikâye'}[k]+' yok'); });
    if(ch.heli){ if(typeof HELI_DEF!=='undefined'&&!HELI_DEF[ch.heli]) E.push(yer+': böyle helikopter yok ('+ch.heli+')'); }
    else if(Array.isArray(ch.ac)&&ch.ac.length){ const yok=ch.ac.filter(function(id){ return typeof AIRCRAFT!=='undefined'&&!AIRCRAFT[id]; }); if(yok.length) E.push(yer+': böyle uçak yok ('+yok.join(', ')+')'); }
    else E.push(yer+': araç yok (ac ya da heli)');
    if(ch.bonusTP!=null&&!(ch.bonusTP>=0)) E.push(yer+': bonus TP geçersiz');
    if(ch.pre!=null){ if(!Array.isArray(ch.pre)) E.push(yer+': brifing telsizi liste değil'); else ch.pre.forEach(function(l,k){ hrkSemaTelsiz(l,yer+' brifing '+(k+1),E); }); } else W.push(yer+': brifing telsizi yok');
    if(ch.post!=null) hrkSemaTelsiz(ch.post,yer+' bitiş telsizi',E); else W.push(yer+': bitiş telsizi yok');
    hrkSemaGorev(ch,yer,!!tam,E); });
  if(H.urun&&!H.bolumler.some(function(c){ return c.free; })) W.push(ad+': ücretsiz deneme bölümü yok');
  return {tamam:!E.length,hatalar:E,uyarilar:W}; }
