/* ------------------------------------------------------------------ Gece Görev Paketi (V2.71; V3.37'den beri harekât motorunda)
   Beş gece görevi dinamik görev motorunda; her biri gece ve gece görüş (NVG) açık başlar, oyuncu ` ya da 👁 ile termale
   geçebilir. İlk görev ücretsiz denenir; diğerleri mağazadaki 'gece' ürünüyle açılır. İçerik, güç değil: görevler, yıldızlar,
   ilk tamamlamada TP ve "Gece Kartalı" madalyası. Gece ve NVG yalnız paket görevi için; sonra oyuncunun saati ve görüşü geri gelir.
   Kariyer → Gece Görev Paketi; Hızlı Oyun → Gece Görev Paketi (orada TP yok, yıldızlar kaydedilir).
   Ekran, kilit, kayıt, ödül, gece ortamı ve başlatma harekat/motor.js'te; bu dosyada yalnız veri var. */
const GP_CH=[
  {id:'g1',n:'Karanlık Devriye',sub:'Gece keşfi · ücretsiz',ac:['tb2','aksungur','anka','tb3','akinci','anka3'],bonusTP:150,free:true,
    story:'Gece yarısı Kızıl Bölge\'de araç hareketi görüldü. İHA ile ışıksız uç; gece görüşle üç noktayı tara ve görüntüleri karargâha aktar.',
    pre:[{w:'karargah',t:'{cs}, ay batmak üzere. Gece görüş açık, ışıkların kapalı.'},{w:'karargah',t:'Santral, radar ve zirve. Her birinin üstünde dur, sensörler gerisini halleder.'}],
    post:{w:'karargah',t:'Görüntüler net {cs}. Radarın arkasında yeni bir mevzi kurmuşlar.'},
    D:function(){ return {tp:'uav',name:'Karanlık Devriye',desc:'Üç noktayı gece İHA ile tara.',diff:1,lim:900,xp:240,uav:true,
      obj:[{t:'scan',x:3700,z:-1100,r:600,sec:6,n:'Tara: Rüzgâr santrali'},{t:'scan',x:5360,z:-2680,r:600,sec:6,n:'Tara: Radar istasyonu'},{t:'scan',x:6700,z:-5050,r:650,sec:6,n:'Tara: Kayak zirvesi'}],
      bonus:{t:'fuel',n:'Bonus: yakıtın %50 üstünde bitir'},thr:['Karanlık, dağ rüzgârı'],area:[5000,-3000,6000],load:'rec'}; }},
  {id:'g2',n:'Gece Avcısı',sub:'Gece önleme',ac:['hurjet','kaan','kizilelma','hurkus','akinci','tb3'],bonusTP:250,
    story:'Kamikaze İHA\'lar karanlıktan yararlanıp üsse sızmaya çalışıyor. Altı iz, alçakta. Gece görüşle bul, hepsini düşür.',
    pre:[{w:'awacs',t:'{cs}, Kartal Gözü. Altı küçük iz, ışıksız, alçakta.'},{w:'karargah',t:'Termal kamera motor sıcaklığını gösterir {cs}. Hiçbiri üsse ulaşmasın.'}],
    post:{w:'awacs',t:'Gökyüzü temiz. Gece avı sana yaraşıyor {cs}.'},
    D:function(){ return {tp:'intercept',name:'Gece Avcısı',desc:'Gece sızan İHA sürüsünü önle.',diff:2,lim:540,xp:300,obj:[{t:'intercept',n:'Düşman İHA\'larını düşür',count:6}],
      bonus:{t:'nodamage',n:'Bonus: hasar alma (%80 üstü can)'},thr:['Karanlıkta, alçak uçan İHA\'lar'],area:[-4500,4500,9000],load:'aa'}; }},
  {id:'g3',n:'Ay Işığında Taarruz',sub:'Gece hava desteği',ac:['hurjet','tb2','tb3','akinci','anka','aksungur','hurkus','kaan','anka3','kizilelma'],bonusTP:300,
    story:'Düşman, radarın arkasındaki yeni mevziye gece ikmal yapıyor. Araçlar farlarını kapatmış. Termal kamerayla bul, uçaksavarına dikkat ederek hepsini vur.',
    pre:[{w:'karargah',t:'{cs}, mevzi radarın doğusunda. Araçlar ışıksız ama motorları sıcak.'},{w:'karargah',t:'Termal görüşe geç: sıcak olan her şey hedef.'}],
    post:{w:'karargah',t:'İkmal kesildi. Sabaha kadar toparlanamazlar {cs}.'},
    D:function(){ return {tp:'cas',name:'Ay Işığında Taarruz',desc:'Gece ikmal konvoyunu ve mevziyi vur.',diff:3,lim:600,xp:330,pos:[4600,-2000],ev:'sam',
      obj:[{t:'killset',set:'cas',n:'Mevzideki araçları imha et'}],bonus:{t:'fast',n:'Bonus: 4 dakikada bitir',sec:240},thr:['Düşman uçaksavarı','Görev ortasında yeni SAM'],area:[4600,-2000,2500],load:'ag'}; }},
  {id:'g4',n:'Sessiz Liman',sub:'Gece deniz devriyesi',ac:['tb2','aksungur','anka','hurkus','hurjet','tb3','akinci','anka3','kaan','kizilelma'],bonusTP:250,
    story:'Işıklarını kapatmış gemiler gece kıyıya yanaşmaya çalışıyor. İki devriye noktasından geç, ardından üç gemiyi alçaktan geçerek tanımla.',
    pre:[{w:'awacs',t:'{cs}, Kartal Gözü. Batıda ışıksız üç iz, deniz dalgalı.'},{w:'karargah',t:'600 metrenin altından tanımla, ateş açma. Gece görüşle güverteyi seçebilirsin.'}],
    post:{w:'karargah',t:'Üç gemi de tanımlandı. Sahil Güvenlik yolda {cs}.'},
    D:function(){ return {tp:'sea',name:'Sessiz Liman',desc:'Gece deniz devriyesi ve gemi tanımlama.',diff:2,lim:840,xp:280,ev:'weather',
      obj:[{t:'wp',x:-10500,z:2800,r:900,n:'Deniz devriye noktası: Rüzgâr santrali açığı'},{t:'wp',x:-6000,z:2600,r:900,n:'Deniz devriye noktası: Petrol platformu'},{t:'ship',n:'Üç gemiyi 600 m altında yakından tanımla',count:3}],
      bonus:null,thr:['Karanlık açık deniz','Hava bozabilir'],area:[-8000,2500,8000]}; }},
  {id:'g5',n:'Şafak Öncesi',sub:'Gece refakati',ac:['hurjet','kaan','kizilelma','hurkus','akinci','tb3'],bonusTP:400,
    story:'Şafaktan önce ileri mevziye bir nakliye uçağı gidecek. Düşman avcıları gece görüşle bekliyor. Nakliyeye kadar eşlik et; onu kaybetme.',
    pre:[{w:'kule',t:'{cs}, nakliye ışıksız kalkıyor. Yanından ayrılma.'},{w:'awacs',t:'Kızıl Bölge\'den avcılar havalandı. Karanlıkta füze izlerine dikkat.'}],
    post:{w:'karargah',t:'Nakliye indi, güneş doğuyor. Gece Kartalı unvanı senin {cs}.'},
    D:function(){ return {tp:'escort',name:'Şafak Öncesi',desc:'Nakliye uçağını gece boyunca koru.',diff:3,lim:600,xp:360,route:[[0,0],[-1450,6300],[-3000,12000]],
      obj:[{t:'escort',n:'Nakliye uçağını hedefe kadar koru'}],bonus:{t:'kills',n:'Bonus: 2 düşman avcısı düşür',k:2},thr:['Düşman avcıları (füze)','Karanlık'],area:[-1500,6000,9000],load:'aa'}; }}];
STORE.push({id:'gece', ad:'Gece Görev Paketi', tur:'Görev paketi', ne:'Beş gece görevi: gece görüş (NVG) ve termal kamerayla keşif, İHA avı, taarruz, deniz devriyesi ve refakat. İlk görev ücretsiz denenir. Tamamlayana Gece Kartalı madalyası.'});
const GP_H={kod:'gece',ad:'Gece Görev Paketi',baslik:'Gece',ust:'GÖREV PAKETİ',kayit:'gece',sira:false,sinif:'gpui',urun:'gece',bolumAd:'Görev',etiket:'Gece',adKisa:'Gece',gorevOnek:'gece',
  ortam:{gece:true},ikonKilit:'🌙',urunNe:'Bu görev <b>Gece Görev Paketi</b>\'nde: beş gece görevi ve Gece Kartalı madalyası.',
  madalya:{id:'gecekartali',ad:'Gece Kartalı',ne:'Gece Görev Paketi\'nin beş görevini tamamla'},bitis:'🌙 Paket tamamlandı — Gece Kartalı madalyası senin.',
  menu:{kariyer:true,hizli:true,ad:'Gece Görev Paketi',act:{k:'c_gece',q:'q_gece'},ikonAd:'gece',alt:function(){ return gpOwns()?'gece görüş':'ilk görev ücretsiz'; }},
  bolumler:GP_CH};
NAV_IC.gece='<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>';
NAV_D.c_gece=['KARİYER','Gece Görev Paketi','Beş gece görevi: gece görüş ve termal kamerayla keşif, İHA avı, taarruz, deniz devriyesi ve refakat. İlk görev ücretsiz; diğerleri paketle açılır. İlk tamamlamada TP bonusu, hepsinde Gece Kartalı madalyası.',[],'Paketi aç'];
NAV_D.q_gece=['HIZLI OYUN','Gece Görev Paketi','Beş gece görevi, gece görüş açık. İlk görev ücretsiz. Hızlı oyunda TP kazanılmaz, yıldızlar kaydedilir.',[],'Paketi aç'];
hrmKaydet(GP_H);
/* ---- eski adlarla çağıranlar için köprüler */
const GP={ prod:'gece', get run(){ return HRM.run&&HRM.run.H===GP_H?HRM.run.ch:null; }, set run(ch){ if(ch) HRM.run={H:GP_H,ch:ch}; else if(HRM.run&&HRM.run.H===GP_H) HRM.run=null; },
  get keep(){ return HRM.keep; }, get sel(){ return HRM.kod==='gece'?HRM.sel:0; }, set sel(i){ HRM.kod='gece'; HRM.sel=i; } };
function gpOwns(){ return hrmOwns(GP_H); }
function gpOpenIx(i){ const w=hrmNeden(GP_H,i); return !!GP_H.bolumler[i]&&(!w||w.tur!=='urun'); }
function gpProg(){ return hrmProg(GP_H); }
function gpDoneN(){ return hrmDoneN(GP_H); }
function gpSave(id,stars){ return hrmSave(GP_H,id,stars); }
function gpNight(){ hrmGece(); }
function gpRestore(){ hrmGeriAl(); }
function gpHit(){ return !!(HRM.run&&HRM.run.H===GP_H&&hrmHit()); }
function gpStart(i){ return hrmBaslat('gece',i); }
function gpDone(ch,ok,stars){ return hrmBitir(GP_H,ch,ok,stars); }
function gpOpen(i){ return hrmAc('gece',i); }
function gpClose(){ hrmKapat(); }
function gpRender(){ if(HRM.kod==='gece') hrmCiz(); }
