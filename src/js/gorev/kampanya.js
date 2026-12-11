/* ------------------------------------------------------------------ Harekât: "Kızıl Elma" (V1.98; V3.37'den beri harekât motorunda)
   Sekiz bağlı bölüm: hikâye, telsizle brifing (Karargâh / Kartal Gözü / Kule), adada sabit yerler ve bitiş telsizi.
   Uçak bölümleri dinamik görev motorunda, helikopter bölümleri helikopter görev motorunda, final taarruz görevinde koşar.
   Bölümler sırayla açılır; yıldızlar profilde (stats.camp). Kariyerde ilk tamamlama hikâye bonusu TP verir; hepsi bitince
   Kızıl Elma madalyası. Ekran, kilit, kayıt, ödül ve başlatma artık harekat/motor.js'te; bu dosyada yalnız veri var. */
RADIO_WHO.karargah={n:'Karargâh',p:0.86,r:1.0,c:'#ff9a8a'};
function campSpot(seed,x,z,R,minD){ return dynLand(mulberry32(seed),x,z,R,minD)||[x+minD,z]; }
const CAMP_CH=[
  {id:'k1',n:'Uyanış',sub:'İHA keşfi',ac:['tb2','aksungur','anka','tb3','akinci','anka3'],bonusTP:150,
    story:'Kızıl Bölge\'den üç gündür telsiz sessizliği var. Karargâh, adanın doğusundaki dağlık hatta bir şeylerin hazırlandığından şüpheleniyor. Bir İHA ile üç noktayı tara, görüntüleri karargâha aktar.',
    pre:[{w:'karargah',t:'{cs}, burası Karargâh. Kızıl Bölge sessiz; bu sessizlik hoşumuza gitmiyor.'},{w:'karargah',t:'Rüzgâr santrali, radar istasyonu ve kayak zirvesinin üstünde dur, sensörler gerisini halleder.'}],
    post:{w:'karargah',t:'Görüntüler geldi {cs}. Dağın arkasında bir İHA rampası var. Hazırlıklı ol.'},
    D:function(){ return {tp:'uav',name:'Uyanış',desc:'Üç noktayı İHA ile tara.',diff:1,lim:900,xp:220,uav:true,
      obj:[{t:'scan',x:3700,z:-1100,r:600,sec:6,n:'Tara: Rüzgâr santrali'},{t:'scan',x:5360,z:-2680,r:600,sec:6,n:'Tara: Radar istasyonu'},{t:'scan',x:6700,z:-5050,r:650,sec:6,n:'Tara: Kayak zirvesi'}],
      bonus:{t:'fuel',n:'Bonus: yakıtın %50 üstünde bitir'},thr:['Uzun mesafe, dağ rüzgârı'],area:[5000,-3000,6000],load:'rec'}; }},
  {id:'k2',n:'Sessiz Sürü',sub:'Önleme',ac:['hurjet','kaan','kizilelma','hurkus','akinci','tb3'],bonusTP:200,
    story:'Keşfin haklı çıktı: rampadan kalkan kamikaze İHA sürüsü üsse doğru alçaktan geliyor. Hiçbiri üsse 2 kilometreden fazla yaklaşmamalı.',
    pre:[{w:'awacs',t:'{cs}, Kartal Gözü. Kuzeybatıdan beş küçük iz, alçakta, üsse yöneliyor.'},{w:'karargah',t:'Hepsini düşür {cs}. Tek bir tanesi bile üsse ulaşmasın.'}],
    post:{w:'awacs',t:'Hava sahası temiz. Güzel avlandın {cs}.'},
    D:function(){ return {tp:'intercept',name:'Sessiz Sürü',desc:'Kamikaze İHA sürüsünü önle.',diff:2,lim:480,xp:260,obj:[{t:'intercept',n:'Düşman İHA\'larını düşür',count:5}],
      bonus:{t:'nodamage',n:'Bonus: hasar alma (%80 üstü can)'},thr:['Hızlı, alçak uçan İHA\'lar'],area:[-4500,4500,9000],load:'aa'}; }},
  {id:'k3',n:'Kalkan',sub:'Yakın hava desteği',ac:['hurjet','tb2','tb3','akinci','anka','aksungur','hurkus','kaan','anka3','kizilelma'],bonusTP:250,
    story:'Düşman, sürünün arkasından Anadolukent\'in güneyine bir zırhlı öncü birlik çıkardı. Kentin girişindeki dost mevzi baskı altında. Araçları ve onları koruyan hava savunmasını yok et.',
    pre:[{w:'karargah',t:'{cs}, Anadolukent\'teki birliğimiz yardım istiyor. Yerden ateş altındalar.'},{w:'karargah',t:'Yeşil işaret dost mevzi. Çevresindeki bütün araçları vur, sivil binalara dikkat.'}],
    post:{w:'karargah',t:'Mevzi rahatladı. Birlik sana teşekkür ediyor {cs}.'},
    D:function(){ return {tp:'cas',name:'Kalkan',desc:'Anadolukent\'teki dost birliğe hava desteği ver.',diff:2,lim:600,xp:280,pos:[-600,6100],ev:'sam',
      obj:[{t:'killset',set:'cas',n:'Dost birliğe saldıran araçları imha et'}],bonus:{t:'fast',n:'Bonus: 4 dakikada bitir',sec:240},thr:['Düşman uçaksavarı','Görev ortasında yeni SAM'],area:[-600,6100,2500],load:'ag'}; }},
  {id:'k4',n:'Enkaz Altında',sub:'Arama-kurtarma',heli:'t625',bonusTP:250,
    story:'Çatışmada Hilal Barajı yakınındaki gözetleme kulemiz vuruldu. Yaralı askerler barajın güneyinde bekliyor. T625 Gökbey ile in, yaralıları al ve üsse getir.',
    pre:[{w:'kule',t:'{cs}, Gökbey hazır. Baraj bölgesinde rüzgâr sert, alçak ve yavaş yaklaş.'},{w:'karargah',t:'Turuncu işaretin yanına in, yaralıları bindir, Ay Yıldız helipadine getir.'}],
    post:{w:'karargah',t:'Yaralılar revirde, hepsi iyi. Teşekkürler {cs}.'},
    M:function(){ const s=campSpot(404,-3000,11400,700,150); return {id:'k4',heli:'t625',n:'Enkaz Altında',d:'Hilal Barajı yakınındaki yaralıları üsse getir.',spot:[-450,540,Math.PI/2],lim:720,xp:300,
      setup:function(){ trSpawn(s[0],s[1],3,'mis'); },obj:[{t:'board',n:'Yaralıların yanına in, B ile bindir',x:s[0],z:s[1]},{t:'unload',n:'Ay Yıldız helipadine in ve indir (B)',x:-450,z:570,r:60}]}; }},
  {id:'k5',n:'Mavi Hat',sub:'Deniz devriyesi',ac:['tb2','aksungur','anka','hurkus','hurjet','tb3','akinci','anka3','kaan','kizilelma'],bonusTP:250,
    story:'Düşmanın ikmalini denizden yaptığı anlaşıldı. Batı kıyısı açıklarında iki noktayı devriye et, ardından seyir hâlindeki gemileri alçaktan geçerek tanımla.',
    pre:[{w:'awacs',t:'{cs}, Kartal Gözü. Batıda iki şüpheli iz var, hava da bozmak üzere.'},{w:'karargah',t:'Gemileri 600 metrenin altından tanımla, ateş açma.'}],
    post:{w:'karargah',t:'Gemilerden biri düşmana yakıt taşıyormuş. Sahil Güvenlik devraldı.'},
    D:function(){ return {tp:'sea',name:'Mavi Hat',desc:'Batı açıklarında deniz devriyesi.',diff:1,lim:780,xp:240,ev:'weather',
      obj:[{t:'wp',x:-6000,z:2600,r:900,n:'Deniz devriye noktası: Petrol platformu'},{t:'wp',x:-10500,z:2800,r:900,n:'Deniz devriye noktası: Rüzgâr santrali açığı'},{t:'ship',n:'İki gemiyi 600 m altında yakından tanımla',count:2}],
      bonus:null,thr:['Açık deniz, iniş yeri yok','Hava bozabilir'],area:[-8000,2500,8000]}; }},
  {id:'k6',n:'Gölge Avı',sub:'Bölge temizliği',heli:'t129',bonusTP:300,
    story:'Gemiden inen bir düşman birliği Antik kentin harabelerine saklandı. T129 ATAK ile bölgeye gir ve araçların hepsini etkisiz hâle getir.',
    pre:[{w:'karargah',t:'{cs}, ATAK hazır. Harabelerde zırhlı araçlar ve bir SAM görüldü.'},{w:'karargah',t:'Tepelerin arkasından yaklaş, menzil dışından vur.'}],
    post:{w:'karargah',t:'Antik kent temiz. Kızıl Bölge artık açıkta {cs}.'},
    M:function(){ const c=campSpot(606,-6040,5780,900,250), L=[['tank',0,0],['apc',40,25],['truck',-35,30],['sam',-50,-30],['truck',25,-40]];
      return {id:'k6',heli:'t129',n:'Gölge Avı',d:'Antik kentteki düşman araçlarını T129 ile imha et.',spot:[-450,470,Math.PI/2],lim:600,xp:320,
        setup:function(){ const r=mulberry32(606); L.forEach(function(q){ htAdd(q[0],c[0]+q[1],c[1]+q[2],r()*6); }); },obj:[{t:'kill',n:'Düşman araçlarını imha et',x:c[0],z:c[1]}]}; }},
  {id:'k7',n:'Hava Köprüsü',sub:'Refakat',ac:['hurjet','kaan','kizilelma','hurkus','akinci','tb3'],bonusTP:300,
    story:'Son taarruz öncesi Hilal Barajı\'ndaki ileri mevziye mühimmat taşınacak. Aksungur nakliye uçuşuna eşlik et; düşman avcıları onu durdurmaya çalışacak.',
    pre:[{w:'kule',t:'{cs}, nakliye kalkıyor. Anadolukent üzerinden baraja gidecek.'},{w:'awacs',t:'Kızıl Bölge\'den avcılar havalandı. Nakliyeden uzak tut.'}],
    post:{w:'karargah',t:'Mühimmat yerinde. Yarın şafakta Kızıl Elma başlıyor {cs}.'},
    D:function(){ return {tp:'escort',name:'Hava Köprüsü',desc:'Nakliye uçağını baraja kadar koru.',diff:3,lim:600,xp:340,route:[[0,0],[-1450,6300],[-3000,12000]],
      obj:[{t:'escort',n:'Nakliye uçağını hedefe kadar koru'}],bonus:{t:'kills',n:'Bonus: 2 düşman avcısı düşür',k:2},thr:['Düşman avcıları (füze)'],area:[-1500,6000,9000],load:'aa'}; }},
  {id:'k8',n:'Kızıl Elma',sub:'Final: taarruz',mis:'strike',ac:['kaan','hurjet','akinci','tb3','anka3','kizilelma','aksungur','anka','tb2','hurkus'],bonusTP:600,
    story:'Şafak. Bütün hazırlık bu an içindi. Kızıl Bölge\'deki radarı, depoyu, sığınağı, SAM bataryasını ve konvoyu imha et. Harekâtın adı da hedefi de aynı: Kızıl Elma.',
    pre:[{w:'karargah',t:'{cs}, Kızıl Elma harekâtı başladı. Bütün birlikler seni izliyor.'},{w:'awacs',t:'Kartal Gözü seninle. SAM radarları aktif, alçaktan gir.'},{w:'karargah',t:'Allah yar ve yardımcın olsun {cs}.'}],
    post:{w:'karargah',t:'Bütün hedefler imha edildi. Kızıl Elma\'ya ulaştık {cs}. Ada güvende.'}}];
const CAMP_H={kod:'kizilelma',ad:'Kızıl Elma',ust:'HAREKÂT',kayit:'camp',sira:true,gorevOnek:'camp',
  madalya:{id:'kizilelma',ad:'Kızıl Elma',ne:'Harekât kampanyasını tamamla'},
  bitis:'🏆 Harekât tamamlandı — Kızıl Elma madalyası senin.',
  /* V2.29: harekât bir kariyer hikâyesi (kayıtlı ilerleme, hikâye TP'si): yalnız Kariyer'de, Hızlı Oyun'da yok */
  menu:{kariyer:true,hizli:false,ad:'Harekât: Kızıl Elma',act:{k:'c_camp',q:'q_camp'},ikonAd:'camp',alt:'hikâyeli harekât'},
  bolumler:CAMP_CH};
NAV_IC.camp='<path d="M4 20l6-14 4 8 3-5 3 11z"/>';
NAV_D.q_camp=['HIZLI OYUN','Harekât: Kızıl Elma','Sekiz bölümlük hikâyeli harekât: keşif, önleme, hava desteği, arama-kurtarma, deniz devriyesi, helikopter taarruzu, refakat ve final. Bölümler sırayla açılır.',[],'Harekâtı aç'];
NAV_D.c_camp=['KARİYER','Harekât: Kızıl Elma','Sekiz bölümlük hikâyeli harekât. Her bölüm ilk tamamlamada hikâye bonusu TP verir; final Kızıl Elma madalyasını kazandırır.',[],'Harekâtı aç'];
hrmKaydet(CAMP_H);
/* ---- eski adlarla çağıranlar için köprüler (görev ekranı, günlük ödül, eski testler) */
const CAMP={ get run(){ return HRM.run&&HRM.run.H===CAMP_H?HRM.run.ch:null; }, set run(ch){ if(ch) HRM.run={H:CAMP_H,ch:ch}; else if(HRM.run&&HRM.run.H===CAMP_H) HRM.run=null; },
  get sel(){ return HRM.kod==='kizilelma'?HRM.sel:0; }, set sel(i){ HRM.kod='kizilelma'; HRM.sel=i; } };
function campProg(){ return hrmProg(CAMP_H); }
function campStars(id){ return hrmStars(CAMP_H,id); }
function campOpenIx(i){ const w=hrmNeden(CAMP_H,i); return !!CAMP_H.bolumler[i]&&(!w||w.tur==='belge'); }
function campDoneN(){ return hrmDoneN(CAMP_H); }
function campSave(id,stars){ return hrmSave(CAMP_H,id,stars); }
function campAc(ch){ return hrmAracSec(ch); }
function campStart(i){ return hrmBaslat('kizilelma',i); }
function campDone(ch,ok,stars){ return hrmBitir(CAMP_H,ch,ok,stars); }
function campOpen(i){ return hrmAc('kizilelma',i); }
function campClose(){ hrmKapat(); }
function campRender(){ if(HRM.kod==='kizilelma') hrmCiz(); }
