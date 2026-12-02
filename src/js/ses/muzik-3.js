/* ------------------------------------------------------------------ odd meters and regional styles (V2.87)
   Player request (2 Aralık): "zeybek, Karadeniz kemençesi gibi farklı ritimler; üretmeye devam".
   • The sequencer counts 16 steps a bar; a piece can now say how many bars make its loop (bars), so a 9/8 or 7/8
     measure can run across the bar lines: zeybek (9/8, slow: an eighth = 2 steps, 8 measures in 9 bars),
     horon (7/8, fast: an eighth = 1 step, 16 measures in 7 bars), roman havası (9/8 = 2+2+2+3, 16 measures in 9 bars).
   • New instruments: kemençe (bright, nasal, fast vibrato), klarnet, tulum (bagpipe drone and chanter), bendir, kudüm.
   • Menü: Zeybek (Efe), Karadeniz Horonu, Roman Havası.  Uçuş: Semâ (ney, bendir, tanbur), Kemençe Sabahı.
     Çatışma: Karadeniz Hücumu (7/8), Mehter Savaş Marşı.  Each is its own entry in the music library. */
function iKemence(dest,t,m,dur,v){ v*=2.4; const fr=mtof(m), f=AC.createBiquadFilter(), pk=AC.createBiquadFilter(), g=AC.createGain(), lfo=AC.createOscillator(), lg=AC.createGain();
  f.type='lowpass'; f.frequency.setValueAtTime(2500,t); f.frequency.linearRampToValueAtTime(7000,t+0.03); pk.type='peaking'; pk.frequency.value=3400; pk.Q.value=1.6; pk.gain.value=9;
  lfo.frequency.value=7.2; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(dur>0.3?10:0,t+Math.min(0.3,dur*0.6)); lfo.connect(lg);
  const os=[-5,5].map(function(dt){ const o=AC.createOscillator(); o.type='sawtooth'; o.frequency.value=fr; o.detune.value=dt; lg.connect(o.detune); o.connect(f); return o; });
  f.connect(pk); pk.connect(g); mEnv(g,t,Math.min(0.02,dur*0.2),dur*0.7,Math.min(0.18,dur*0.5+0.03),v*0.5); mSend(m2Pan(g,dest,-0.15),dest,0.45); os.concat([lfo]).forEach(function(x){ x.start(t); x.stop(t+dur+0.3); }); }
function iKlarnet(dest,t,m,dur,v){ v*=2.2; const fr=mtof(m), o=AC.createOscillator(), o2=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(), g2=AC.createGain(), lfo=AC.createOscillator(), lg=AC.createGain();
  o.type='square'; o2.type='triangle'; o.frequency.value=fr; o2.frequency.value=fr; g2.gain.value=0.6; f.type='lowpass'; f.frequency.value=3200; f.Q.value=0.7;
  lfo.frequency.value=5.6; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(fr*0.01,t+Math.min(0.35,dur*0.6)); lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
  const og=AC.createGain(); og.gain.value=0.45; o.connect(og); og.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); mEnv(g,t,0.025,dur*0.75,0.12,v*0.45); mSend(m2Pan(g,dest,0.2),dest,0.45);
  [o,o2,lfo].forEach(function(x){ x.start(t); x.stop(t+dur+0.3); }); }
function iTulumDrone(dest,t,m,dur,v){ [m-12,m-5].forEach(function(n,i){ const o=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(); o.type='sawtooth'; o.frequency.value=mtof(n); f.type='lowpass'; f.frequency.value=850; f.Q.value=0.8;
  o.connect(f); f.connect(g); mEnv(g,t,0.15,dur*0.85,0.3,v*(i?0.6:1)); mSend(g,dest,0.3); o.start(t); o.stop(t+dur+0.5); }); }
function iBendir(dest,t,v,hi){ if(hi){ mNoise(dest,t,1900,'bandpass',v*0.7,0.06,0.25); return; } const o=AC.createOscillator(), g=AC.createGain(); o.frequency.setValueAtTime(85,t); o.frequency.exponentialRampToValueAtTime(50,t+0.4); o.connect(g); mEnv(g,t,0.003,0.04,0.5,v); mSend(g,dest,0.5); o.start(t); o.stop(t+0.7); mNoise(dest,t,320,'lowpass',v*0.4,0.25,0.3); }
function iKudum(dest,t,v,hi){ const o=AC.createOscillator(), g=AC.createGain(); o.frequency.setValueAtTime(hi?300:170,t); o.frequency.exponentialRampToValueAtTime(hi?220:110,t+0.12); o.connect(g); mEnv(g,t,0.002,0.02,0.2,v); mSend(g,dest,0.3); o.start(t); o.stop(t+0.3); mNoise(dest,t,hi?3200:1400,'bandpass',v*0.25,0.04); }
/* a piece can loop over its own number of bars */
m2Pick=HOOK.wrap('m2Pick','ses/muzik-3#_bars',function(next){ return function(n){ const r=next.apply(this,arguments); try{ const V=M2[n]&&M2[n][MUS.v2[n]]; MUS_T[n].bars=(V&&V.bars)||8; if(MUS.bar>=MUS_T[n].bars) MUS.bar=0; }catch(e){} return r; }; },m2Pick);
const MZ3_MEL=function(L,s,fn){ if(L) L.forEach(function(n){ if(n[1]===s) fn(n[0],n[2]); }); };
/* ---- menu */
M2.menu[11]={bpm:100, bars:9, tick:function(o,b,s,t,sd){   /* Zeybek (Efe) — 9/8, an eighth = 2 steps, A Hüseyni */
  const g=b*16+s, me=Math.floor(g/18), p=g%18; if(p%2) return; const e=p/2;
  if(e===0) iTulumDrone(o,t,57,sd*17,0.05);
  if(e===0||e===4) iTaiko(o,t,0.42); if(e===2||e===6||e===7) iDarb(o,t,0.12,true); if(e===8) iDarb(o,t,0.1,false);
  const M=[[[69,0,2],[71,2,1],[72,3,1],[74,4,2],[72,6,3]],[[71,0,2],[69,2,2],[67,4,2],[69,6,3]],[[74,0,2],[76,2,2],[78,4,1],[76,5,1],[74,6,3]],[[72,0,2],[71,2,2],[72,4,2],[69,6,3]],
    [[76,0,3],[74,3,1],[72,4,2],[74,6,3]],[[72,0,2],[71,2,2],[69,4,2],[67,6,3]],[[69,0,2],[71,2,2],[72,4,2],[71,6,1],[72,7,2]],[[69,0,9]]][me];
  MZ3_MEL(M,e,function(m,d){ if(me<4){ for(let r=0;r<d*2;r++) iSaz(o,t+r*sd,m,r===0?0.07:0.03); } else { iZurna(o,t,m,sd*d*2*0.92,0.06); iSaz(o,t,m-12,0.05); } }); }};
const HORON=[[76,74,76,77,76,74,72],[74,72,74,76,74,72,71],[72,71,72,74,72,71,69],[71,72,74,72,71,69,69]], HORON_SEQ=[0,0,1,1,2,2,3,3,0,1,0,1,2,2,3,3];
M2.menu[12]={bpm:125, bars:7, tick:function(o,b,s,t,sd){   /* Karadeniz Horonu — 7/8, an eighth = 1 step */
  const g=b*16+s, me=Math.floor(g/7), p=g%7, mot=HORON[HORON_SEQ[me]];
  iKemence(o,t,mot[p],sd*0.9,me>=8?0.06:0.05);
  if(p===0&&me%2===0) iTulumDrone(o,t,57,sd*14,0.05);
  if(p===0) iTaiko(o,t,0.36); if(p===2||p===4) iTaiko(o,t,0.18); if(p===1||p===3||p===5||p===6) iKudum(o,t,0.06,true); }};
const ROMAN=[[69,null,73,74,76,null,74,73,70],[69,null,70,73,69,null,67,65,64],[76,null,77,79,81,null,79,77,76],[74,null,73,70,69,null,null,69,null]], ROMAN_SEQ=[0,1,0,1,2,3,2,3,0,1,0,1,2,3,2,3];
M2.menu[13]={bpm:136, bars:9, tick:function(o,b,s,t,sd){   /* Roman Havası — 9/8 = 2+2+2+3, klarnet, darbuka, kanun */
  const g=b*16+s, me=Math.floor(g/9), p=g%9, n=ROMAN[ROMAN_SEQ[me]][p];
  if(n!=null) iKlarnet(o,t,n,sd*(ROMAN[ROMAN_SEQ[me]][p+1]==null?1.8:0.95),0.05);
  if(p===0||p===4) iDarb(o,t,0.16,false); if(p===2||p===6||p===8) iDarb(o,t,0.1,true);
  if(p===0||p===4) [57,61,64].forEach(function(m){ iKanun(o,t,m+12,0.03); }); if(p===0) iBass(o,t,45,sd*3.5,0.11); }};
/* ---- flight */
M2.calm[5]={bpm:60, tick:function(o,b,s,t,sd){   /* Semâ — ney, bendir, tanbur; D */
  if(s===0) iPad(o,t,[50,57,62],sd*16,0.05,600);
  if(s===0) iBendir(o,t,0.3); if(s===8) iBendir(o,t,0.18); if(s===4||s===12) iBendir(o,t,0.12,true);
  if(s%4===2&&Math.random()<0.55) iUd(o,t,[62,64,66,67,69,71,72][Math.floor(Math.random()*7)]+12,0.045);
  MZ3_MEL([[[74,0,8],[72,8,8]],[[71,0,4],[69,4,4],[67,8,8]],[[69,0,6],[71,6,2],[72,8,8]],[[74,0,16]],[[76,0,8],[74,8,8]],[[72,0,4],[71,4,4],[69,8,8]],[[67,0,6],[66,6,2],[64,8,8]],[[62,0,16]]][b],s,function(m,d){ iNey(o,t,m,sd*d,0.06); }); }};
M2.calm[6]={bpm:72, tick:function(o,b,s,t,sd){   /* Kemençe Sabahı — slow kemençe, tulum drone, kanun ripples */
  if(s===0&&b%2===0) iTulumDrone(o,t,57,sd*31,0.025);
  if(s%4===2&&Math.random()<0.5) iKanun(o,t,[69,72,74,76,79][Math.floor(Math.random()*5)],0.02);
  MZ3_MEL([[[76,0,6],[74,6,2],[72,8,8]],[[71,0,8],[69,8,8]],[[72,0,4],[74,4,4],[76,8,8]],[[74,0,16]],[[79,0,6],[77,6,2],[76,8,8]],[[74,0,8],[72,8,8]],[[71,0,4],[72,4,4],[74,8,8]],[[69,0,16]]][b],s,function(m,d){ iKemence(o,t,m,sd*d,0.08); }); }};
/* ---- combat */
M2.combat[5]={bpm:150, bars:7, tick:function(o,b,s,t,sd){   /* Karadeniz Hücumu — 7/8 with rock drums */
  const g=b*16+s, me=Math.floor(g/7), p=g%7, mot=HORON[HORON_SEQ[me]], root=[45,45,43,43,41,41,40,40][HORON_SEQ[me]*2%8];
  iKemence(o,t,mot[p],sd*0.85,0.05); if(p===0||p===4) iRock(o,t,root,sd*(p===0?3.6:2.6),0.045);
  if(p===0||p===4) iKick(o,t,0.5); if(p===2||p===6) iSnare(o,t,0.22); iHat(o,t,0.016); if(p===0&&me%4===0) iCym(o,t,0.06); }};
M2.combat[6]={bpm:120, tick:function(o,b,s,t,sd){   /* Mehter Savaş Marşı — kös, nakkare, zil, zurna, nefesliler; A Hicaz */
  if(s%4===0) iTaiko(o,t,s===0?0.48:0.32); if(s%2===1||s===14) iKudum(o,t,0.07,s%4===1); if(s===0) iCym(o,t,0.07); if(s===8&&b%2) iCym(o,t,0.05);
  if(s===0) iBass(o,t,45,sd*14,0.13);
  MZ3_MEL([[[69,0,4],[70,4,4],[73,8,4],[74,12,4]],[[76,0,8],[74,8,4],[73,12,4]],[[74,0,4],[73,4,4],[70,8,4],[69,12,4]],[[70,0,8],[69,8,8]],[[81,0,4],[79,4,4],[77,8,4],[76,12,4]],[[77,0,4],[76,4,4],[74,8,8]],[[73,0,4],[74,4,4],[76,8,4],[73,12,4]],[[69,0,16]]][b],s,function(m,d){ iZurna(o,t,m,sd*d*0.92,0.06); if(b>=4) iBrass(o,t,m-12,sd*d,0.05); }); }};
/* ---- library entries and playlists */
MKU.names.menu.push('Zeybek (Efe, 9/8)','Karadeniz Horonu (7/8)','Roman Havası (9/8)'); MKU.names.calm.push('Semâ (ney, bendir)','Kemençe Sabahı'); MKU.names.combat.push('Karadeniz Hücumu (7/8)','Mehter Savaş Marşı');
MKU.def={menu:[3,4,5,6,7,8,9,10,11,12,13], calm:[0,1,2,3,4,5,6], combat:[0,1,2,3,4,5,6]};
['menu','calm','combat'].forEach(function(n){ MKU.names[n].forEach(function(nm,k){ const id='mus_'+n+'_'+k; if(SNDI[id]) return; const d={id:id,cat:'muzik',n:nm,d:MKU.desc[n]+' · yeni',bus:'music',music:n,mk:k}; SND_DEFS.push(d); SNDI[id]=d; }); });
(function(){ try{ if(SETTINGS.musList&&SETTINGS.musListV!==3){ const add={menu:[11,12,13],calm:[5,6],combat:[5,6]}; Object.keys(add).forEach(function(n){ const L=SETTINGS.musList[n]; if(Array.isArray(L)) add[n].forEach(function(k){ if(L.indexOf(k)<0) L.push(k); }); }); }
  if(SETTINGS.musListV!==3){ SETTINGS.musListV=3; saveSettings(); } }catch(e){} })();
