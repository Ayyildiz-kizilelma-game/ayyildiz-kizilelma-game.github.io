/* ------------------------------------------------------------------ more music: Turkish and acoustic instruments (V2.86)
   Player request (2 Aralık): "bunlar güzeldi, daha fazla üret; gitar, saz, keman, ney, kanun, ud gibi aletlerden de
   ilham alabilirsin". Five new instruments and eight new pieces, each its own entry in Ses Kütüphanesi → Müzik:
   • Instruments: keman (bowed, delayed vibrato, slide into the note), kanun (bright plucked zither, mızrap tremolo),
     ud (warm fretless lute, small glide), akustik gitar (picked and strummed), elektro saz (distorted, Anadolu rock).
   • Menü: Kanun ve Keman (Hicaz), Ud Taksimi (Kürdi), Gitar Ufku, Halay (davul, zurna, saz).
   • Uçuş: Ney ve Ud, Gitar ve Keman.  • Çatışma: Anadolu Rock, Keman Fırtınası.
   Makams are played on the twelve-tone scale (Hicaz, Kürdi, Hüseyni flavours, no microtones). */
function iKeman(dest,t,m,dur,v){ v*=2.6; const fr=mtof(m), f=AC.createBiquadFilter(), fb=AC.createBiquadFilter(), g=AC.createGain(), lfo=AC.createOscillator(), lg=AC.createGain();
  f.type='lowpass'; f.frequency.setValueAtTime(1200,t); f.frequency.linearRampToValueAtTime(5200,t+0.09); fb.type='peaking'; fb.frequency.value=2800; fb.Q.value=1.2; fb.gain.value=6;
  lfo.frequency.value=6.1; lg.gain.setValueAtTime(0,t); lg.gain.setValueAtTime(0,t+Math.min(0.25,dur*0.3)); lg.gain.linearRampToValueAtTime(14,t+Math.min(0.6,dur*0.7)); lfo.connect(lg);
  const os=[-4,4].map(function(dt){ const o=AC.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(fr*0.97,t); o.frequency.exponentialRampToValueAtTime(fr,t+0.05); o.detune.value=dt; lg.connect(o.detune); o.connect(f); return o; });
  f.connect(fb); fb.connect(g); mEnv(g,t,Math.min(0.07,dur*0.25),dur*0.8,0.25,v*0.55); mSend(m2Pan(g,dest,0.15),dest,0.6); os.concat([lfo]).forEach(function(x){ x.start(t); x.stop(t+dur+0.4); });
  mNoise(dest,t,fr*3,'bandpass',v*0.12,0.08); }
function iKanun(dest,t,m,v){ v*=2.6; const fr=mtof(m), o=AC.createOscillator(), o2=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(), g2=AC.createGain();
  o.type='triangle'; o2.type='sawtooth'; o.frequency.value=fr; o2.frequency.value=fr*1.003; g2.gain.value=0.35; f.type='lowpass'; f.frequency.setValueAtTime(Math.min(12000,fr*10),t); f.frequency.exponentialRampToValueAtTime(Math.max(600,fr*2.2),t+0.5);
  o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+0.002); g.gain.exponentialRampToValueAtTime(0.0001,t+0.9);
  mSend(m2Pan(g,dest,-0.3),dest,0.45); o.start(t); o2.start(t); o.stop(t+1); o2.stop(t+1); }
function iUd(dest,t,m,v){ v*=2.6; const fr=mtof(m), o=AC.createOscillator(), o2=AC.createOscillator(), f=AC.createBiquadFilter(), body=AC.createBiquadFilter(), g=AC.createGain(), g2=AC.createGain();
  o.type='triangle'; o2.type='sawtooth'; [o,o2].forEach(function(x){ x.frequency.setValueAtTime(fr*1.012,t); x.frequency.exponentialRampToValueAtTime(fr,t+0.06); }); g2.gain.value=0.22;
  f.type='lowpass'; f.frequency.setValueAtTime(2600,t); f.frequency.exponentialRampToValueAtTime(500,t+0.8); body.type='peaking'; body.frequency.value=220; body.Q.value=1.5; body.gain.value=7;
  o.connect(f); o2.connect(g2); g2.connect(f); f.connect(body); body.connect(g); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+0.004); g.gain.exponentialRampToValueAtTime(0.0001,t+1.3);
  mSend(m2Pan(g,dest,0.2),dest,0.4); o.start(t); o2.start(t); o.stop(t+1.4); o2.stop(t+1.4); }
function iGitar(dest,t,m,v){ v*=2.6; const fr=mtof(m), o=AC.createOscillator(), o2=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(), g2=AC.createGain();
  o.type='sawtooth'; o2.type='triangle'; o.frequency.value=fr; o2.frequency.value=fr; g2.gain.value=0.8; f.type='lowpass'; f.Q.value=0.8; f.frequency.setValueAtTime(Math.min(7000,fr*8),t); f.frequency.exponentialRampToValueAtTime(Math.max(300,fr*1.2),t+0.6);
  const og=AC.createGain(); og.gain.value=0.35; o.connect(og); og.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+0.003); g.gain.exponentialRampToValueAtTime(0.0001,t+1.6);
  mSend(m2Pan(g,dest,(m-55)/50),dest,0.35); o.start(t); o2.start(t); o.stop(t+1.7); o2.stop(t+1.7); }
function iStrum(dest,t,notes,v,down){ (down===false?notes.slice().reverse():notes).forEach(function(m,i){ iGitar(dest,t+i*0.014,m,v*(1-i*0.06)); }); }
const MZ_CURVE=(function(){ const n=1024, c=new Float32Array(n); for(let i=0;i<n;i++){ const x=i/(n-1)*2-1; c[i]=Math.tanh(x*6)*0.8; } return c; })();
function iRock(dest,t,m,dur,v){ const o=AC.createOscillator(), o2=AC.createOscillator(), ws=AC.createWaveShaper(), f=AC.createBiquadFilter(), g=AC.createGain();
  o.type='sawtooth'; o2.type='square'; o.frequency.value=mtof(m); o2.frequency.value=mtof(m)*0.998; ws.curve=MZ_CURVE; f.type='lowpass'; f.frequency.value=2600; f.Q.value=0.9;
  o.connect(ws); o2.connect(ws); ws.connect(f); f.connect(g); mEnv(g,t,0.004,Math.max(0.02,dur*0.7),0.06,v); mSend(g,dest,0.15); o.start(t); o2.start(t); o.stop(t+dur+0.15); o2.stop(t+dur+0.15); }
const MZ_MEL=function(L,s,fn){ if(L) L.forEach(function(n){ if(n[1]===s) fn(n[0],n[2]); }); };
/* ---- menu */
M2.menu[7]={bpm:76, tick:function(o,b,s,t,sd){   /* Kanun ve Keman — Hicaz on D */
  const gm=b===2||b===5, A=gm?[67,70,74,79,74,70,67,70]:[62,66,69,74,69,66,62,66];
  if(s%2===0) iKanun(o,t,A[s/2],0.045+(s%8===0?0.02:0));
  if(b===3||b===7){ if(s>=8&&s%1===0) iKanun(o,t,74,0.02); }
  if(s===0) iUd(o,t,gm?43:50,0.12); if(s===8) iUd(o,t,gm?50:45,0.1);
  if(s===0||s===8) iDarb(o,t,0.12,false); if(s===6||s===12) iDarb(o,t,0.09,true);
  if(s===0&&b>=4) iPad(o,t,gm?[55,58,62]:[50,54,57],sd*16,0.06,800);
  MZ_MEL([[[74,0,6],[72,6,2],[70,8,4],[69,12,4]],[[70,0,4],[69,4,4],[66,8,4],[67,12,4]],[[69,0,8],[70,8,4],[72,12,4]],[[74,0,12]],
    [[78,0,4],[79,4,4],[78,8,4],[74,12,4]],[[75,0,4],[74,4,4],[72,8,4],[70,12,4]],[[69,0,4],[70,4,2],[69,6,2],[67,8,4],[66,12,4]],[[62,0,12]]][b],s,function(m,d){ iKeman(o,t,m,sd*d,0.07); }); }};
M2.menu[8]={bpm:66, tick:function(o,b,s,t,sd){   /* Ud Taksimi — Kürdi on A, ud then ney */
  if(s===0) iPad(o,t,[45,52,57],sd*16,0.05,600);
  const U=[[[69,0],[70,3],[72,6],[74,8],[72,11],[70,13]],[[69,0],[67,4],[65,6],[64,8],[65,12]],[[67,0],[69,2],[70,4],[72,6],[74,8],[76,10],[74,12],[72,14]],[[69,0]]];
  if(b<4){ U[b].forEach(function(n){ if(n[1]===s) iUd(o,t,n[0],0.13); }); if(b===3&&s<10) iUd(o,t,69,0.12-s*0.008); if(s===0) iUd(o,t,45,0.1); }
  else { if(s===0||s===8) iUd(o,t,s===0?45:52,0.1); if(s%4===2&&Math.random()<0.6) iKanun(o,t,[69,72,76,81][Math.floor(Math.random()*4)],0.025);
    MZ_MEL([[[76,0,6],[74,6,2],[72,8,8]],[[74,0,4],[72,4,4],[70,8,4],[69,12,4]],[[70,0,8],[72,8,8]],[[69,0,16]]][b-4],s,function(m,d){ iNey(o,t,m,sd*d,0.06); }); } }};
M2.menu[9]={bpm:92, tick:function(o,b,s,t,sd){   /* Gitar Ufku — fingerpicked guitar, keman theme, E minor */
  const C=[[40,47,52,55,59,64],[48,52,55,60,64,67],[43,47,50,55,59,67],[50,57,62,66,69,74],[40,47,52,55,59,64],[48,52,55,60,64,67],[43,47,50,55,59,67],[47,54,59,63,66,71]][b];
  if(s%2===0){ const k=[0,3,2,4,1,3,2,5][s/2]; iGitar(o,t,C[k],k===0||k===1?0.1:0.07); }
  if(b>=4){ if(s===0) iPad(o,t,C.slice(2,5),sd*16,0.06,900); if(s===0||s===8) iKick(o,t,0.18); if(s===4||s===12) iHat(o,t,0.008,true); }
  MZ_MEL(b>=4?[[[71,0,6],[72,6,2],[74,8,8]],[[76,0,6],[74,6,2],[71,8,8]],[[67,0,4],[69,4,4],[71,8,4],[74,12,4]],[[71,0,16]]][b-4]:null,s,function(m,d){ iKeman(o,t,m,sd*d,0.07); }); }};
M2.menu[10]={bpm:112, tick:function(o,b,s,t,sd){   /* Halay — davul, zurna, saz; A Hüseyni */
  if(s===0||s===6||s===8) iTaiko(o,t,s===8?0.3:0.4); if(s===3||s===11||s===14) iDarb(o,t,0.12,true); if(b>=4&&s===0&&b%2===0) iCym(o,t,0.05);
  if(s===0) iBass(o,t,45,sd*14,0.12);
  const mel=[[[69,0,2],[71,2,2],[72,4,2],[74,6,2],[76,8,4],[74,12,2],[72,14,2]],[[71,0,4],[72,4,2],[71,6,2],[69,8,8]],[[76,0,2],[78,2,2],[79,4,4],[78,8,2],[76,10,2],[74,12,4]],[[72,0,4],[71,4,4],[69,8,8]]][b%4];
  MZ_MEL(mel,s,function(m,d){ iZurna(o,t,m,sd*d*0.9,0.06); if(b>=4) iSaz(o,t,m-12,0.05); });
  if(b<4&&s%2===1) iSaz(o,t,57,0.025); }};
/* ---- flight */
M2.calm[3]={bpm:70, tick:function(o,b,s,t,sd){   /* Ney ve Ud — Kürdi on D */
  const P=[[50,57,62],[46,53,58],[48,55,60],[50,57,62]][b%4]; if(s===0) iPad(o,t,P,sd*16,0.07,600);
  if(s%4===0&&Math.random()<0.75) iUd(o,t,[62,63,65,67,69,70,72][Math.floor(Math.random()*7)],0.07); if(s===0) iUd(o,t,P[0]-12,0.08);
  MZ_MEL({1:[[74,0,8],[72,8,8]],3:[[70,0,6],[69,6,10]],5:[[77,0,6],[75,6,2],[74,8,8]],7:[[74,0,16]]}[b],s,function(m,d){ iNey(o,t,m,sd*d,0.05); }); }};
M2.calm[4]={bpm:80, tick:function(o,b,s,t,sd){   /* Gitar ve Keman — D major */
  const C=[[50,57,62,66,69],[43,50,55,59,62],[47,54,59,62,66],[45,52,57,61,64]][b%4];
  if(s%2===0){ const k=[0,2,3,4,1,3,2,4][s/2]; iGitar(o,t,C[k],k===0?0.09:0.06); }
  MZ_MEL({2:[[74,0,8],[76,8,8]],3:[[73,0,16]],6:[[78,0,6],[76,6,2],[74,8,8]],7:[[76,0,8],[73,8,8]]}[b],s,function(m,d){ iKeman(o,t,m,sd*d,0.05); }); }};
/* ---- combat */
M2.combat[3]={bpm:132, tick:function(o,b,s,t,sd){   /* Anadolu Rock — distorted saz riff, E Phrygian */
  const R=[40,40,52,40,41,40,52,40,43,41,40,38,40,40,47,45]; iRock(o,t,R[s]+(b%4===3&&s>=8?-2:0),sd*0.85,0.05);
  if(s===0||s===6||s===8||(b%2&&s===10)) iKick(o,t,0.5); if(s===4||s===12) iSnare(o,t,0.24); if(s%2===0) iHat(o,t,0.02); if(s===0&&b%4===0) iCym(o,t,0.06);
  MZ_MEL(b>=4?[[[76,0,4],[77,4,4],[76,8,2],[74,10,2],[72,12,4]],[[71,0,8],[72,8,4],[71,12,4]],[[69,0,4],[71,4,4],[72,8,4],[74,12,4]],[[76,0,16]]][b-4]:null,s,function(m,d){ iZurna(o,t,m,sd*d*0.95,0.05); iKeman(o,t,m,sd*d,0.04); }); }};
M2.combat[4]={bpm:144, tick:function(o,b,s,t,sd){   /* Keman Fırtınası — spiccato strings, A minor */
  const C=[[57,60,64],[53,57,60],[55,59,62],[52,56,59]][b%4], k=C[[0,1,2,1][s%4]]+12+(s>=8?12:0);
  iKeman(o,t,k,sd*0.55,0.045); if(s===0) iBass(o,t,C[0]-12,sd*14,0.15);
  if(s===0||s===8) iTaiko(o,t,0.4); if(s===12) iSnare(o,t,0.2); if(s%4===2) iHat(o,t,0.02);
  if(s===0&&b%2===0) C.forEach(function(m){ iBrass(o,t,m,sd*3,0.04); }); if(b===7&&s>=8&&s%2===0) iTaiko(o,t,0.2+(s-8)*0.02); }};
/* ---- library entries and playlists */
MKU.names.menu.push('Kanun ve Keman (Hicaz)','Ud Taksimi (Kürdi)','Gitar Ufku','Halay (davul, zurna, saz)');
MKU.names.calm.push('Ney ve Ud','Gitar ve Keman'); MKU.names.combat.push('Anadolu Rock','Keman Fırtınası');
MKU.def={menu:[3,4,5,6,7,8,9,10], calm:[0,1,2,3,4], combat:[0,1,2,3,4]};
['menu','calm','combat'].forEach(function(n){ MKU.names[n].forEach(function(nm,k){ const id='mus_'+n+'_'+k; if(SNDI[id]) return; const d={id:id,cat:'muzik',n:nm,d:MKU.desc[n]+' · yeni',bus:'music',music:n,mk:k}; SND_DEFS.push(d); SNDI[id]=d; }); });
/* a playlist saved before this version gets the new pieces once */
(function(){ try{ if(SETTINGS.musList&&SETTINGS.musListV!==2){ const add={menu:[7,8,9,10],calm:[3,4],combat:[3,4]}; Object.keys(add).forEach(function(n){ const L=SETTINGS.musList[n]; if(Array.isArray(L)) add[n].forEach(function(k){ if(L.indexOf(k)<0) L.push(k); }); }); }
  if(SETTINGS.musListV!==2){ SETTINGS.musListV=2; saveSettings(); } }catch(e){} })();
