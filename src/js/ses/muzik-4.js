/* ------------------------------------------------------------------ music for every scene (V2.89)
   The roadmap's missing music: until now night flights, walking and driving, the flight school and the mission
   briefing all played the calm flight theme or nothing, and every win, loss and promotion played the same stinger.
   • Gece uçuşu (state play, night, no threat): Gece Devriyesi (ney over a dark pad), Yıldızlar Altında (piano, strings).
   • Yürüyüş (on foot at the base): Üs Sabahı (gitar, bendir), Hangar Arası (ud, light pulse).
   • Araç (driving a car, truck or boat): Konvoy (steady bass pulse), Sahil Yolu (gitar strum, kick).
   • Uçuş okulu (a lesson is running): Ders Başı (piano, plucks), İlk Kanat (strings, soft drums).
   • Brifing (mission board open): Harekât Odası (low pulse, ticking hat), Hedef Kızıl Elma (taiko, brass hint).
   • Stingers: three victories (Zafer, Sancak, Kartal), two defeats (Yenilgi, Ağır Kayıp), a promotion ceremony
     (Tören: brass fanfare, taiko, cymbal); the stinger played is picked at random among those in the playlist.
   Every piece is its own entry in Ses Kütüphanesi → Müzik with the playlist switch, like the other themes.
   Combat still wins over all of these when a threat is near. */
(function(){
const MEL=M2_MEL;
/* ---- the new themes (arrangement lists) */
M2.night=[
  {bpm:72, bars:8, tick:function(o,b,s,t,sd){   /* Gece Devriyesi: D Hüseyni, ney over a dark pad */
    const ch=[[50,53,57],[48,52,55],[46,50,53],[45,48,52],[50,53,57],[43,46,50],[46,50,53],[45,49,52]][b];
    if(s===0) iPad(o,t,ch,sd*16,0.13,650);
    if(s===0) iBass(o,t,ch[0]-12,sd*15,0.08);
    if(s===8&&b%2) iBendir(o,t,0.12);
    if(s%4===2) iPluck(o,t,ch[(s/4|0)%3]+24,0.018,'sine');
    const L=[[[69,0,6],[67,6,2],[65,8,8]],[[64,0,4],[65,4,4],[67,8,8]],[[69,0,4],[70,4,4],[69,8,4],[67,12,4]],[[64,0,16]],
             [[74,0,6],[72,6,2],[70,8,8]],[[69,0,4],[67,4,4],[65,8,8]],[[67,0,4],[69,4,4],[70,8,8]],[[69,0,16]]][b];
    if(b>=2) MEL(L,s,function(m,d){ iNey(o,t,m,sd*d,0.05); }); }},
  {bpm:80, bars:8, tick:function(o,b,s,t,sd){   /* Yıldızlar Altında: piano arpeggio, string pad */
    const ch=[[50,57,62,65],[46,53,58,62],[43,50,55,58],[45,52,57,61],[50,57,62,65],[48,55,60,64],[46,53,58,62],[45,52,57,61]][b];
    if(s===0) iPad(o,t,ch.slice(1),sd*16,0.09,700);
    if(s%2===0) iPiano(o,t,ch[[0,1,2,3,2,1,2,3][s/2]]+12,sd*3,0.16);
    if(s===0) iBass(o,t,ch[0]-12,sd*14,0.07);
    if(b>=4&&s===0) iStr(o,t,ch[3]+12,sd*14,0.035); }}];
M2.walk=[
  {bpm:96, bars:8, tick:function(o,b,s,t,sd){   /* Üs Sabahı: G major, picked guitar, bendir */
    const ch=[[55,59,62],[52,55,59],[48,52,55],[50,54,57],[55,59,62],[47,50,55],[48,52,55],[50,54,57]][b];
    if(s%2===0) iGitar(o,t,ch[[0,1,2,1,0,2,1,2][s/2]]+12,0.03);
    if(s===0||s===8) iBass(o,t,ch[0]-12,sd*6,0.1);
    if(s===0||s===6||s===10) iBendir(o,t,0.12,false); if(s===4||s===12) iBendir(o,t,0.07,true);
    const L=b>=4?[[[71,0,4],[74,4,4],[72,8,8]],[[71,0,4],[69,4,4],[67,8,8]],[[64,0,4],[67,4,4],[69,8,8]],[[66,0,8],[67,8,8]]][b-4]:null;
    if(L) MEL(L,s,function(m,d){ iKeman(o,t,m,sd*d,0.035); }); }},
  {bpm:104, bars:8, tick:function(o,b,s,t,sd){   /* Hangar Arası: A Kürdi, ud and a light pulse */
    const R=[57,55,53,52,57,53,55,52][b];
    if(s%4===0||s===6||s===14) iUd(o,t,R+12+[0,3,7,5][(s/4|0)%4],0.03);
    if(s===0||s===8) iBass(o,t,R-12,sd*6,0.1);
    if(s%4===0) iKick(o,t,0.28); if(s%4===2) iHat(o,t,0.018);
    if(s===0&&b%4===0) iPad(o,t,[R,R+3,R+7],sd*32,0.06,800); }}];
M2.drive=[
  {bpm:118, bars:8, tick:function(o,b,s,t,sd){   /* Konvoy: E minor, steady eighth-note bass, kick on every beat */
    const R=[40,40,36,38,40,40,43,38][b];
    if(s%2===0) iBass(o,t,R+(s%8===6?7:0),sd*1.6,0.12);
    if(s%4===0) iKick(o,t,0.45); if(s===4||s===12) iSnare(o,t,0.12); if(s%2===1) iHat(o,t,0.02);
    if(s===0) iPad(o,t,[R+24,R+27,R+31],sd*16,0.07,1200);
    if(b%2===1&&(s===8||s===11||s===14)) iStr(o,t,R+36,sd*2,0.035); }},
  {bpm:110, bars:8, tick:function(o,b,s,t,sd){   /* Sahil Yolu: D major, strummed guitar, kick and clap */
    const ch=[[50,54,57],[57,61,64],[59,62,66],[55,59,62],[50,54,57],[57,61,64],[55,59,62],[57,61,64]][b];
    if(s===0||s===3||s===6||s===10||s===12) ch.forEach(function(m,i){ iGitar(o,t+i*0.012,m+12,0.022); });
    if(s===0||s===10) iKick(o,t,0.42); if(s===4||s===12) iSnare(o,t,0.14); if(s%2===1) iHat(o,t,0.016);
    if(s===0||s===8) iBass(o,t,ch[0]-12,sd*6,0.11); }}];
M2.school=[
  {bpm:100, bars:8, tick:function(o,b,s,t,sd){   /* Ders Başı: C major, piano and plucks, curious and light */
    const ch=[[48,52,55],[45,48,52],[41,45,48],[43,47,50],[48,52,55],[45,48,52],[41,45,48],[43,47,50]][b];
    if(s===0||s===8) iPiano(o,t,ch[0],sd*7,0.3);
    if(s%2===0) iPluck(o,t,ch[(s/2)%3]+24,0.035,'triangle');
    if(s%4===2) iHat(o,t,0.012);
    const L=b>=4?[[[76,0,2],[79,2,2],[81,4,4],[79,8,8]],[[76,0,4],[74,4,4],[72,8,8]],[[72,0,2],[74,2,2],[76,4,4],[77,8,8]],[[74,0,16]]][b-4]:null;
    if(L) MEL(L,s,function(m,d){ iPiano(o,t,m,sd*d,0.22); }); }},
  {bpm:88, bars:8, tick:function(o,b,s,t,sd){   /* İlk Kanat: F major, strings and soft drums, rising */
    const ch=[[53,57,60],[50,53,57],[46,50,53],[48,52,55],[53,57,60],[50,53,57],[46,50,53],[48,52,55]][b];
    if(s===0) iPad(o,t,ch.map(function(m){ return m+12; }),sd*16,0.1,1000);
    if(s===0||s===8) iBass(o,t,ch[0]-12,sd*7,0.09);
    if(s===0) iBendir(o,t,0.1); if(s===10) iBendir(o,t,0.06,true);
    if(b>=2&&s%4===0) iStr(o,t,ch[(s/4)%3]+24,sd*3.5,0.03); }}];
M2.brief=[
  {bpm:90, bars:8, tick:function(o,b,s,t,sd){   /* Harekât Odası: C minor, low pulse, ticking hat */
    const R=[36,36,32,34,36,36,31,35][b];
    if(s%4===0) iBass(o,t,R,sd*3,0.11); if(s%2===0) iHat(o,t,0.014);
    if(s===0) iPad(o,t,[R+24,R+27,R+31],sd*16,0.08,600);
    if(s===8&&b%2===1) iTaiko(o,t,0.18);
    if(b>=4&&(s===0||s===6)) iStr(o,t,R+36+(s===6?3:0),sd*5,0.03); }},
  {bpm:84, bars:8, tick:function(o,b,s,t,sd){   /* Hedef Kızıl Elma: D minor, taiko, a brass hint of the menu theme */
    const R=[38,38,34,36,38,38,33,37][b];
    if(s===0||s===6||s===10) iTaiko(o,t,s===0?0.3:0.18);
    if(s===0) iBass(o,t,R,sd*14,0.1);
    if(s===0) iPad(o,t,[R+24,R+27,R+31],sd*16,0.07,700);
    const L=b>=4?[[[62,0,4],[63,4,2],[66,6,2],[67,8,8]],[[69,0,8],[67,8,8]],[[66,0,4],[63,4,4],[62,8,8]],[[62,0,16]]][b-4]:null;
    if(L) MEL(L,s,function(m,d){ iBrass(o,t,m,sd*d,0.045); }); }}];
/* ---- stingers: more than one of each */
M2.victory=[
  {bpm:MUS_T.victory.bpm, bars:1, tick:MUS_T.victory.tick},
  {bpm:96, bars:2, tick:function(o,b,s,t,sd){   /* Sancak: brass rising D–F#–A–D, taiko roll, cymbal */
    if(b===0){ [[0,62],[3,66],[6,69]].forEach(function(n){ if(n[0]===s) iBrass(o,t,n[1],sd*2.5,0.08); }); if(s>=10&&s%2===0) iTaiko(o,t,0.2+s*0.015); }
    if(b===1&&s===0){ [62,66,69,74].forEach(function(m){ iBrass(o,t,m,sd*12,0.06); }); iPad(o,t,[62,66,69,74],sd*14,0.16,1600); iTaiko(o,t,0.55); iCym(o,t,0.09); } }},
  {bpm:112, bars:2, tick:function(o,b,s,t,sd){   /* Kartal: strings and kanun run up the scale, wide chord */
    if(b===0&&s%2===0) iKanun(o,t,[62,64,66,67,69,71,73,74][s/2],0.04);
    if(b===0&&s===0) iTaiko(o,t,0.35);
    if(b===1&&s===0){ iStr(o,t,74,sd*12,0.1); iStr(o,t,78,sd*12,0.07); iPad(o,t,[50,57,62,66],sd*14,0.16,1500); iTaiko(o,t,0.5); iCym(o,t,0.07); } }}];
M2.defeat=[
  {bpm:MUS_T.defeat.bpm, bars:1, tick:MUS_T.defeat.tick},
  {bpm:60, bars:2, tick:function(o,b,s,t,sd){   /* Ağır Kayıp: ney falling over a low drone */
    if(b===0&&s===0){ iPad(o,t,[45,48,52],sd*30,0.12,600); iBass(o,t,33,sd*28,0.09); }
    if(b===0) MEL([[69,0,6],[67,6,2],[65,8,8]],s,function(m,d){ iNey(o,t,m,sd*d,0.07); });
    if(b===1){ MEL([[64,0,6],[62,6,2],[57,8,8]],s,function(m,d){ iNey(o,t,m,sd*d,0.06); }); if(s===8) iTaiko(o,t,0.3); } }}];
M2.ceremony=[
  {bpm:92, bars:2, tick:function(o,b,s,t,sd){   /* Tören: fanfare in D, taiko, cymbal on the last chord */
    const F=[[0,62,2],[2,62,1],[3,62,1],[4,69,4],[8,66,2],[10,69,2],[12,74,4]];
    if(b===0){ F.forEach(function(n){ if(n[0]===s){ iBrass(o,t,n[1],sd*n[2],0.085); iBrass(o,t,n[1]-12,sd*n[2],0.04); } }); if(s%4===0) iTaiko(o,t,0.32); if(s===0) iPad(o,t,[50,57,62],sd*16,0.1,1200); }
    if(b===1&&s===0){ [62,66,69,74].forEach(function(m){ iBrass(o,t,m,sd*14,0.06); }); iStr(o,t,78,sd*14,0.06); iPad(o,t,[50,57,62,66],sd*16,0.18,1600); iTaiko(o,t,0.6); iCym(o,t,0.1); }
    if(b===1&&(s===4||s===8)) iTaiko(o,t,0.25); }}];
/* ---- tracks the sequencer knows */
const NEW=[['night','Gece uçuşu',false],['walk','Yürüyüş',false],['drive','Araç',false],['school','Uçuş okulu',false],['brief','Brifing',false],['ceremony','Tören',true]];
NEW.forEach(function(a){ MUS_T[a[0]]={n:a[1], bpm:M2[a[0]][0].bpm, bars:M2[a[0]][0].bars, once:a[2], tick:null}; });
['night','walk','drive','school','brief','ceremony','victory','defeat'].forEach(function(n){
  MUS_T[n].tick=function(o,b,s,t,sd){ const V=M2[n][MUS.v2&&MUS.v2[n]||0]||M2[n][0]; return V.tick(o,b,s,t,sd); }; });
MUS_REST.night=[90,200]; MUS_LEN.night=[60,90]; MUS_REST.walk=[80,180]; MUS_LEN.walk=[50,80];
MUS_REST.drive=[60,150]; MUS_LEN.drive=[60,100]; MUS_REST.school=[60,150]; MUS_LEN.school=[50,80];
/* ---- library and playlist */
Object.assign(MKU.names,{night:['Gece Devriyesi','Yıldızlar Altında'], walk:['Üs Sabahı','Hangar Arası'], drive:['Konvoy','Sahil Yolu'],
  school:['Ders Başı','İlk Kanat'], brief:['Harekât Odası','Hedef Kızıl Elma'], victory:['Zafer','Sancak','Kartal'], defeat:['Yenilgi','Ağır Kayıp'], ceremony:['Tören']});
Object.assign(MKU.desc,{night:'Gece uçuşu, tehdit yokken', walk:'Üste yürürken', drive:'Araç, kamyon ya da tekne kullanırken', school:'Uçuş okulu dersleri',
  brief:'Görev seçimi ve brifing ekranı', victory:'Görev başarıyla bitince (biri rastgele)', defeat:'Görev başarısız ya da kaza (biri rastgele)', ceremony:'Rütbe terfisi'});
Object.assign(MKU.def,{night:[0,1], walk:[0,1], drive:[0,1], school:[0,1], brief:[0,1], victory:[0,1,2], defeat:[0,1], ceremony:[0]});
['night','walk','drive','school','brief','ceremony','victory','defeat'].forEach(function(n){ MKU.names[n].forEach(function(nm,k){ const id='mus_'+n+'_'+k; if(SNDI[id]) return;
  const d={id:id,cat:'muzik',n:nm,d:MKU.desc[n],bus:'music',music:n,mk:k}; SND_DEFS.push(d); SNDI[id]=d; }); });
['victory','defeat'].forEach(function(n){ const d=SNDI['mus_'+n]; if(d) d.d=(d.d||'')+' · dosya yüklersen bütün '+(n==='victory'?'zafer':'yenilgi')+' müziklerinin yerine çalar'; });
/* ---- which scene wants which music */
function m4Threat(){ try{ return (typeof RWR!=='undefined'&&RWR.msl>0)||(typeof CUE!=='undefined'&&CUE.level>=1)||ACT.some(function(a){ return a.team==='red'&&a.alive&&a.pos.distanceToSquared(S.pos)<6500*6500; }); }catch(e){ return false; } }
function m4Shown(id){ const e=typeof $==='function'&&$(id); return !!(e&&e.classList&&!e.classList.contains('hidden')); }
musWanted=HOOK.wrap('musWanted','ses/muzik-4#_m4Want',function(next){ return function(){
  if(SETTINGS.music===false) return next.apply(this,arguments);
  try{
    if(state==='menu'&&m4Shown('missionsUI')) return musPhrase('brief');
    if(state==='walk') return musPhrase(typeof WALK!=='undefined'&&WALK.mode==='car'?'drive':'walk');
    if(state==='play'&&!m4Threat()&&!(MUS.cur==='combat'&&AC.currentTime-(MUS.combatT||0)<12)){
      if(typeof SCH!=='undefined'&&SCH.on) return musPhrase('school');
      if(typeof S2!=='undefined'&&S2.night) return musPhrase('night'); }
  }catch(e){}
  return next.apply(this,arguments); }; },musWanted);
/* brief keeps its phrase going without the long rests of the menu (the board is a short visit) */
MUS_REST.brief=[20,40]; MUS_LEN.brief=[90,140];
/* the promotion plays the ceremony instead of the victory stinger */
if(typeof careerCeremony==='function') careerCeremony=HOOK.wrap('careerCeremony','ses/muzik-4#_m4Cer',function(next){ return function(){
  const s=musSting; musSting=function(n){ return s(n==='victory'?'ceremony':n); }; try{ return next.apply(this,arguments); } finally { musSting=s; } }; },careerCeremony);
})();
