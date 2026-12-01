/* ------------------------------------------------------------------ music library: every piece on its own (V2.85)
   Player request (1 Aralık): "menü müziğini beğenmedim; müzik kütüphanemizi kullan, her müziği oraya kaydet".
   • Four new menu themes: Gök Vatan (cinematic), Yüksek İrtifa (electronic), Ufuk (piano), Anadolu (bağlama and ney).
   • Every arrangement of every theme is its own entry in Ses Kütüphanesi → Müzik: listen, add to / take out of the
     playlist, volume, or replace it with a file. A file uploaded there is published to every player with the other
     content (Yönetim → İçerik yayınla), like any sound.
   • The playlist decides what plays: by default the menu plays the four new themes (the older three are kept in the
     library, switched off); flight and combat play all three. */
const MKU={names:{
  menu:['Hicaz destan','Mehter yürüyüşü','Kahramanlık yaylıları','Gök Vatan (sinematik)','Yüksek İrtifa (elektronik)','Ufuk (piyano)','Anadolu (bağlama ve ney)'],
  calm:['Sakin uçuş','Lidya ney','Re majör arpej'],
  combat:['Çatışma','Frig ostinato','Ağır davul']},
  desc:{menu:'Ana menü ve hangar', calm:'Serbest uçuş, gezinti', combat:'Düşman yakın ya da tehdit varken'},
  def:{menu:[3,4,5,6], calm:[0,1,2], combat:[0,1,2]}};
/* ---- new instruments */
function iPiano(dest,t,m,dur,v){ const fr=mtof(m), g=AC.createGain(), f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.setValueAtTime(Math.min(9000,fr*9),t); f.frequency.exponentialRampToValueAtTime(Math.max(300,fr*2),t+1.2);
  [[1,1,'sine'],[2,0.35,'sine'],[3,0.12,'triangle']].forEach(function(p){ const o=AC.createOscillator(), og=AC.createGain(); o.type=p[2]; o.frequency.value=fr*p[0]; o.detune.value=(Math.random()*4-2); og.gain.value=p[1]; o.connect(og); og.connect(f); o.start(t); o.stop(t+Math.max(dur,0.3)+1.6); });
  f.connect(g); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+0.006); g.gain.exponentialRampToValueAtTime(v*0.35,t+0.25); g.gain.exponentialRampToValueAtTime(0.0001,t+Math.max(dur,0.3)+1.5);
  mSend(m2Pan(g,dest,(m-60)/40),dest,0.5); }
function iLead(dest,t,m,dur,v){ const f=AC.createBiquadFilter(), g=AC.createGain(), lfo=AC.createOscillator(), lg=AC.createGain(); f.type='lowpass'; f.Q.value=2; f.frequency.setValueAtTime(900,t); f.frequency.linearRampToValueAtTime(3000,t+0.08); f.frequency.exponentialRampToValueAtTime(1600,t+0.08+Math.max(0.1,dur*0.5));
  lfo.frequency.value=5.5; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(8,t+Math.min(0.4,dur*0.6)); lfo.connect(lg);
  const os=[-8,8].map(function(dt){ const o=AC.createOscillator(); o.type='sawtooth'; o.frequency.value=mtof(m); o.detune.value=dt; lg.connect(o.detune); o.connect(f); return o; });
  f.connect(g); mEnv(g,t,0.02,dur*0.75,0.3,v*0.6); mSend(g,dest,0.5); os.concat([lfo]).forEach(function(x){ x.start(t); x.stop(t+dur+0.4); }); }
function iSaz(dest,t,m,v){ /* bağlama-like: bright short pluck with a metallic second partial */ const fr=mtof(m), c=AC.createOscillator(), c2=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain();
  c.type='sawtooth'; c2.type='square'; c.frequency.value=fr; c2.frequency.value=fr*2.005; f.type='bandpass'; f.Q.value=1.1; f.frequency.setValueAtTime(fr*5,t); f.frequency.exponentialRampToValueAtTime(fr*1.6,t+0.3);
  const g2=AC.createGain(); g2.gain.value=0.25; c.connect(f); c2.connect(g2); g2.connect(f); f.connect(g); mEnv(g,t,0.002,0.01,0.38,v); mSend(m2Pan(g,dest,0.25),dest,0.35); c.start(t); c2.start(t); c.stop(t+0.5); c2.stop(t+0.5); }
function iDarb(dest,t,v,hi){ if(hi){ mNoise(dest,t,4200,'bandpass',v*0.6,0.06,0.1); return; } const o=AC.createOscillator(), g=AC.createGain(); o.frequency.setValueAtTime(240,t); o.frequency.exponentialRampToValueAtTime(90,t+0.12); o.connect(g); mEnv(g,t,0.002,0.02,0.16,v); g.connect(dest); o.start(t); o.stop(t+0.25); }
const MK_MEL=function(L,s,fn){ if(L) L.forEach(function(n){ if(n[1]===s) fn(n[0],n[2]); }); };
/* ---- four new menu themes (8 bars of 16 steps) */
M2.menu[3]={bpm:72, tick:function(o,b,s,t,sd){   /* Gök Vatan: low strings ostinato, taiko, brass theme, D minor */
  const ch=[[50,53,57],[46,50,53],[53,57,60],[48,52,55],[50,53,57],[46,50,53],[43,46,50],[45,49,52]][b];
  if(s===0){ iPad(o,t,ch.map(function(m){ return m+12; }),sd*16,0.11,1000); iBass(o,t,ch[0]-12,sd*15,0.14); }
  if(s%2===0) iStr(o,t,ch[0]-12+(s%8===6?7:0),sd*1.6,0.04);
  if(s===0||s===8) iTaiko(o,t,b>=4?0.45:0.32); if(b>=4&&(s===6||s===14)) iTaiko(o,t,0.22); if(b===3&&s>=8&&s%2===0) iTaiko(o,t,0.1+s*0.015); if(s===0&&b===4) iCym(o,t,0.07);
  MK_MEL(b>=4?[[[74,0,8],[77,8,4],[76,12,4]],[[74,0,6],[72,6,2],[70,8,8]],[[70,0,4],[72,4,4],[74,8,4],[77,12,4]],[[76,0,8],[73,8,8]]][b-4]:null,s,function(m,d){ iBrass(o,t,m-12,sd*d,0.06); iStr(o,t,m,sd*d,0.06); });
  if(b<4) MK_MEL([[[69,0,8]],[[70,0,8]],[[72,0,8]],[[67,0,8],[69,8,8]]][b],s,function(m,d){ iStr(o,t,m,sd*d,0.04); }); }};
M2.menu[4]={bpm:100, tick:function(o,b,s,t,sd){   /* Yüksek İrtifa: pulsing bass, arpeggio, four-on-the-floor, A minor */
  const ch=[[57,60,64],[53,57,60],[48,52,55],[55,59,62],[57,60,64],[53,57,60],[48,52,55],[55,59,62]][b];
  if(s===0) iPad(o,t,ch.map(function(m){ return m+12; }),sd*16,0.08,1400);
  if(s%2===0) iBass(o,t,ch[0]-24+(s%4===2?12:0),sd*1.5,0.11);
  iPluck(o,t,ch[[0,1,2,1][s%4]]+24+(s>=8?12:0),0.018,'sine');
  if(s%4===0) iKick(o,t,0.4); if(s===4||s===12) iSnare(o,t,0.16); if(s%2===1) iHat(o,t,0.012); if(s===0&&b%4===0) iCym(o,t,0.04);
  MK_MEL(b>=4?[[[76,0,4],[79,4,4],[81,8,6],[79,14,2]],[[77,0,8],[76,8,8]],[[72,0,4],[74,4,4],[76,8,4],[79,12,4]],[[76,0,16]]][b-4]:null,s,function(m,d){ iLead(o,t,m,sd*d,0.05); }); }};
M2.menu[5]={bpm:84, tick:function(o,b,s,t,sd){   /* Ufuk: piano with soft strings, C major */
  const ch=[[48,55,64,67],[47,55,62,67],[45,57,60,64],[41,57,60,65],[48,55,64,67],[43,55,59,62],[41,57,60,65],[43,55,59,62]][b];
  if(s===0) iPiano(o,t,ch[0]-12,sd*14,0.45); if(s===8) iPiano(o,t,ch[0],sd*6,0.27);
  if(s%2===0) iPiano(o,t,ch[1+((s/2)%3)]+12,sd*3,0.19+(s%8===0?0.07:0));
  if(s===0&&b>=4) iPad(o,t,ch.slice(1),sd*16,0.06,900);
  MK_MEL(b>=4?[[[76,0,6],[74,6,2],[72,8,8]],[[74,0,6],[72,6,2],[71,8,8]],[[72,0,4],[74,4,4],[76,8,4],[77,12,4]],[[79,0,8],[74,8,8]]][b-4]:null,s,function(m,d){ iStr(o,t,m,sd*d,0.07); });
  if(b===7&&s===8) iCym(o,t,0.03); }};
M2.menu[6]={bpm:88, tick:function(o,b,s,t,sd){   /* Anadolu: bağlama, darbuka, davul, ney; A Uşşak flavour */
  if(s===0) iPad(o,t,[57,64,69],sd*16,0.06,800); if(s===0||s===8) iBass(o,t,45,sd*7,0.12);
  if(s===0||s===10) iTaiko(o,t,0.32); [0,3,6,8,11,14].forEach(function(k){ if(k===s) iDarb(o,t,0.14,s===3||s===11); }); if(s%4===2) iDarb(o,t,0.06,true);
  const mel=[[[69,0,2],[70,2,2],[72,4,4],[74,8,4],[72,12,4]],[[70,0,4],[69,4,4],[67,8,4],[69,12,4]],[[72,0,4],[74,4,2],[76,6,2],[77,8,4],[76,12,4]],[[74,0,4],[72,4,4],[70,8,4],[69,12,4]]][b%4];
  MK_MEL(mel,s,function(m,d){ if(b<4){ for(let r=0;r<d;r+=1) iSaz(o,t+r*sd,m,r===0?0.06:0.03); } else { iNey(o,t,m+12,sd*d,0.05); iSaz(o,t,m,0.045); } });
  if(b>=4&&s===0) iStr(o,t,57,sd*16,0.035); }};
/* ---- playlist */
function mkList(n){ const L=(SETTINGS.musList&&SETTINGS.musList[n])||MKU.def[n]||[0]; const ok=L.filter(function(k){ return M2[n]&&M2[n][k]; }); return ok.length?ok:[0]; }
function mkOn(n,k){ return mkList(n).indexOf(k)>=0; }
function mkToggle(n,k){ const L=mkList(n).slice(), i=L.indexOf(k); if(i>=0){ if(L.length<=1){ toast('En az bir müzik çalma listesinde kalmalı','#ffc24a'); return; } L.splice(i,1); } else L.push(k);
  SETTINGS.musList=Object.assign({},SETTINGS.musList||{}); SETTINGS.musList[n]=L.sort(function(a,b){ return a-b; }); saveSettings(); }
m2Pick=function(n){ const L=M2[n]; if(!L) return; MUS.v2=MUS.v2||{}; let k;
  if(MUS.force&&MUS.force.n===n){ k=MUS.force.k; MUS.force=null; }
  else { const P=mkList(n); k=P[Math.floor(Math.random()*P.length)]; if(P.length>1&&k===S2.varLast[n]) k=P[(P.indexOf(k)+1)%P.length]; }
  S2.varLast[n]=k; MUS.v2[n]=k; MUS_T[n].bpm=L[k].bpm; };
/* ---- library entries: one per arrangement */
['menu','calm','combat'].forEach(function(n){ MKU.names[n].forEach(function(nm,k){ const id='mus_'+n+'_'+k; if(SNDI[id]) return;
  const d={id:id,cat:'muzik',n:nm,d:MKU.desc[n],bus:'music',music:n,mk:k}; SND_DEFS.push(d); SNDI[id]=d; }); });
['menu','calm','combat'].forEach(function(n){ const d=SNDI['mus_'+n]; if(d) d.d=(d.d||'')+' · dosya yüklersen bu temanın bütün düzenlemelerinin yerine çalar'; });
/* listening to one arrangement plays exactly that one */
sndPlay=HOOK.wrap('sndPlay','ses/muzik-kutuphanesi#_mkPlay',function(next){ return function(id,o){ const d=SNDI[id]; if(d&&d.music&&d.mk!=null){ if(!AC||muted) return; MUS.force={n:d.music,k:d.mk}; MUS.cur=null; if(typeof musPreview==='function') musPreview(d.music); return; } return next.apply(this,arguments); }; },sndPlay);
/* a file uploaded for one arrangement plays instead of the generated one */
musStart=HOOK.wrap('musStart','ses/muzik-kutuphanesi#_mkFile',function(next){ return function(name){ const r=next.apply(this,arguments);
  try{ if(name&&M2[name]&&!MUS.file&&MUS.gain&&MUS.v2){ const id='mus_'+name+'_'+MUS.v2[name], buf=SND.buf[id];
    if(buf){ const s=AC.createBufferSource(); s.buffer=buf; s.loop=true; s.playbackRate.value=sndPitch(id); const g=AC.createGain(); g.gain.value=sndVol(id); s.connect(g); g.connect(MUS.gain); s.start(AC.currentTime); MUS.file=s; } } }catch(e){}
  return r; }; },musStart);
/* the library shows the playlist switch on every arrangement */
syncSoundLib=HOOK.wrap('syncSoundLib','ses/muzik-kutuphanesi#_mkLib',function(next){ return function(){ next.apply(this,arguments); if(SND.cat!=='muzik') return; const el=$('sndList'); if(!el||!el.querySelectorAll) return;
  if(el.insertAdjacentHTML) el.insertAdjacentHTML('afterbegin','<p class="mknote">Her müzik ayrı: ▶ Dinle ile dene, <b>Çalma listesi</b> ile oyunda çalıp çalmayacağını seç, istersen kendi dosyanı yükle. Yüklediğin dosyalar Yönetim → İçerik yayınla ile bütün oyunculara gider.</p>');
  Array.prototype.forEach.call(el.querySelectorAll('.sndcard[data-id]'),function(c){ const d=SNDI[c.dataset.id]; if(!d||d.mk==null) return; const on=mkOn(d.music,d.mk), ctl=c.querySelector('.sndctl'), h=c.querySelector('.sndh b');
    if(h&&h.insertAdjacentHTML) h.insertAdjacentHTML('beforeend','<span class="tagm '+(on?'on':'off')+'">'+(on?'LİSTEDE':'KAPALI')+'</span>');
    if(ctl&&ctl.insertAdjacentHTML) ctl.insertAdjacentHTML('afterbegin','<button type="button" class="btn '+(on?'primary':'')+'" data-act="mklist">'+(on?'✓ Çalma listesinde':'+ Çalma listesine ekle')+'</button>'); }); }; },syncSoundLib);
(function(){ const L=$('sndList'); if(L&&L.addEventListener) L.addEventListener('click',function(e){ const b=e.target.closest&&e.target.closest('button[data-act="mklist"]'), c=b&&b.closest('.sndcard'); if(!c) return; e.stopPropagation(); const d=SNDI[c.dataset.id]; if(!d) return; mkToggle(d.music,d.mk); syncSoundLib(); },true); })();
