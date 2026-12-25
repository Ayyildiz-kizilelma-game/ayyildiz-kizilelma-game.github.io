/* ------------------------------------------------------------------ Ses 2.0: mix, effects, engine layers, music (V2.84)
   Player report (1 Aralık): music bad and repetitive, levels unbalanced, effects not realistic, menu sounds missing / weak.
   Everything stays generated in the browser (no files, royalty-free); every sound can still be replaced in the Sound Library.
   • Mix: a limiter on the master (no clipping when explosions stack), new default levels (music 34 %, effects 85 %,
     interface 60 %, ambience 75 %; a slider the player moved keeps its value), an outdoor reverb for explosions.
   • Effects: layered synthesis — explosions (crack, body with a falling filter, sub thump, debris, echo), cannon, missile
     ignition and roar, bomb release, flare, gear, touchdown chirp; interface: soft click, bells, Akçe coin, reward fanfare.
   • Jet engine: on top of the old roar, a turbine whine that rises with throttle, a low rumble, afterburner crackle and
     wind noise that grows with airspeed; propeller aircraft get rumble and wind only.
   • Music: richer instruments (ensemble strings, pads with stereo spread, ney, zurna, brass, kanun-like plucks, taiko,
     zil) and three arrangements per theme (menu: Hicaz epic, mehter march, heroic strings; flight: original, Lydian
     ambient with ney, D major arpeggios; combat: original, Phrygian ostinato, half-time drums). Each new phrase picks
     an arrangement different from the last one, on top of the existing key changes and rests. */
const S2={verb:null, comp:null, eng:null, varLast:{}, quiet:0, off:false};
/* ---- mix */
const S2_BUS={music:0.34, sfx:0.85, ui:0.6, radio:1, amb:0.75};
busVol=function(b){ const V=SETTINGS.vol||{}; if(V[b]!=null) return V[b]; return S2_BUS[b]==null?1:S2_BUS[b]; };
/* V3.51 (oyuncu bildirimi: "uçma sesi baş ağrıtıyor"): testere dişli vızıltı üçgen dalgaya indi, gürültünün tizi kesildi, türbin
   ıslığı 2–4 kHz'den 0,8–1,5 kHz'e ve dörtte bire düştü, rüzgâr tıslaması yumuşak bir uğultu oldu. Gaz sabitken ses birkaç
   saniyede geri çekilir (kulak alışınca olan gibi), gaz değişince yeniden öne çıkar. */
SND_JET.n*=0.62; SND_JET.o*=0.5; SND_JET.type='triangle'; SND_JET.f0=44; SND_JET.f1=82; SND_JET.lp0=170; SND_JET.lpK=330; SND_PROP.o*=0.5; SND_PROP.type='triangle'; SND_PROP.f0=44; SND_PROP.f1=84; SND_PROP.lpK=200;
const MOTS={k:1, thr:0, t:0};
function motAdim(){ const now=typeof performance!=='undefined'?performance.now()/1000:0, dt=Math.min(0.2,Math.max(0,now-(MOTS.now||now))), th=(S.ab?1.25:0)+(S.throttle||0); MOTS.now=now; if(Math.abs(th-MOTS.thr)>0.07){ MOTS.thr=th; MOTS.t=0; } else MOTS.t+=dt; const h=MOTS.t<3?1:0.55+0.45*Math.max(0,1-(MOTS.t-3)/7); MOTS.k+=(h-MOTS.k)*Math.min(1,dt*(h>MOTS.k?4:0.8)); return MOTS.k*(0.96+0.04*Math.sin(now*0.7)); }
sndVol=HOOK.wrap('sndVol','ses/ses-2#_mot',function(next){ return function(id){ const v=next(id); return id==='eng_air'&&state==='play'?v*MOTS.k:v; }; },sndVol);
function s2Setup(){ if(!AC||S2.comp||!master) return; try{
    const c=AC.createDynamicsCompressor(); c.threshold.value=-14; c.knee.value=10; c.ratio.value=6; c.attack.value=0.003; c.release.value=0.25;
    master.disconnect(); master.connect(c); c.connect(AC.destination); S2.comp=c;
    const len=Math.floor(AC.sampleRate*1.7), ir=AC.createBuffer(2,len,AC.sampleRate);
    for(let ch=0;ch<2;ch++){ const d=ir.getChannelData(ch); for(let i=0;i<len;i++){ const x=i/len; d[i]=(Math.random()*2-1)*Math.pow(1-x,2.4)*(x<0.02?0.4:1); } [0.06,0.13,0.21].forEach(function(e,k){ const j=Math.floor(e*AC.sampleRate)+ch*37; if(j<len) d[j]+=0.5/(k+1); }); }
    const cv=AC.createConvolver(); cv.buffer=ir; const g=AC.createGain(); g.gain.value=0.35; cv.connect(g); g.connect(sndOut('sfx')); S2.verb=cv;
  }catch(e){} }
initAudio=HOOK.wrap('initAudio','ses/ses-2#_s2Init',function(next){ return function(){ const r=next.apply(this,arguments); s2Setup(); return r; }; },initAudio);
/* ---- building blocks */
function s2Nz(o,t0,dur,type,f0,f1,q,v,att,wet){ if(!AC||!noiseBuf) return; const t=AC.currentTime+(t0||0), s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain();
  s.buffer=noiseBuf; f.type=type; f.frequency.setValueAtTime(Math.max(20,f0),t); if(f1&&f1!==f0) f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur); if(q) f.Q.value=q;
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002,v),t+(att||0.004)); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.connect(f); f.connect(g); g.connect(o); if(wet&&S2.verb){ const w=AC.createGain(); w.gain.value=wet; g.connect(w); w.connect(S2.verb); } s.start(t,Math.random()*1.5,dur+0.05); }
function s2Tn(o,t0,dur,type,f0,f1,v,att,wet){ if(!AC) return; const t=AC.currentTime+(t0||0), x=AC.createOscillator(), g=AC.createGain(); x.type=type||'sine';
  x.frequency.setValueAtTime(f0,t); if(f1&&f1!==f0) x.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002,v),t+(att||0.006)); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  x.connect(g); g.connect(o); if(wet&&S2.verb){ const w=AC.createGain(); w.gain.value=wet; g.connect(w); w.connect(S2.verb); } x.start(t); x.stop(t+dur+0.05); }
/* a bell: a few inharmonic partials with fast decay */
function s2Bell(o,t0,f,v,dur){ [[1,1],[2.76,0.28],[5.4,0.1],[0.5,0.18]].forEach(function(p){ s2Tn(o,t0,(dur||0.5)/(p[0]>2?1.6:1),'sine',f*p[0],f*p[0],v*p[1],0.004); }); }
function s2Set(id,gen,n,d){ const D=SNDI[id]; if(D){ D.gen=gen; return; } const x={id:id,cat:'arayuz',n:n,d:d,bus:'ui',gen:gen}; SND_DEFS.push(x); SNDI[id]=x; }
/* ---- effects */
s2Set('boom',function(o,v,p){ s2Nz(o,0,0.07,'highpass',1800*p,1200*p,0.7,0.5*v,0.002); s2Nz(o,0,1.9,'lowpass',2600*p,120*p,0.7,1.0*v,0.004,0.35);
  s2Tn(o,0,1.0,'sine',72*p,30*p,0.95*v,0.004); s2Nz(o,0.02,2.6,'lowpass',260*p,70*p,0.5,0.45*v,0.05,0.25);
  for(let i=0;i<7;i++){ const f=900+Math.random()*2200; s2Nz(o,0.18+Math.random()*1.3,0.05+Math.random()*0.05,'bandpass',f*p,f*p,2,(0.05+Math.random()*0.08)*v,0.002); } });
s2Set('gun',function(o,v,p){ s2Nz(o,0,0.045,'highpass',3000*p,1800*p,0.7,0.13*v,0.001); s2Tn(o,0,0.07,'sine',170*p,70*p,0.2*v,0.002); s2Nz(o,0,0.09,'bandpass',950*p,600*p,1.2,0.1*v,0.002,0.08); });
s2Set('missile',function(o,v,p){ s2Tn(o,0,0.16,'sine',130*p,50*p,0.32*v,0.003); s2Nz(o,0,0.4,'highpass',3200*p,1100*p,0.6,0.16*v,0.01);
  s2Nz(o,0.03,2.0,'lowpass',1600*p,260*p,0.7,0.34*v,0.06,0.2); s2Nz(o,0.05,1.6,'bandpass',420*p,180*p,1.1,0.16*v,0.08); });
s2Set('bomb',function(o,v,p){ s2Tn(o,0,0.13,'triangle',220*p,140*p,0.25*v,0.002); s2Tn(o,0,0.09,'sine',540*p,430*p,0.12*v,0.002); s2Nz(o,0,0.06,'bandpass',1500*p,1500*p,2,0.1*v,0.001); s2Nz(o,0.05,0.45,'lowpass',500*p,200*p,0.6,0.06*v,0.05); });
s2Set('flare',function(o,v,p){ s2Nz(o,0,0.035,'highpass',2200*p,2200*p,0.7,0.26*v,0.001); s2Nz(o,0.02,1.0,'highpass',4200*p,2400*p,0.6,0.07*v,0.02); for(let i=0;i<4;i++) s2Nz(o,0.1+Math.random()*0.7,0.03,'bandpass',3000*p,3000*p,3,0.05*v,0.001); });
s2Set('lock',function(o,v,p){ s2Tn(o,0,0.1,'sine',1250*p,1250*p,0.07*v,0.004); s2Tn(o,0,0.1,'triangle',2500*p,2500*p,0.02*v,0.004); });
s2Set('rwr',function(o,v,p){ s2Tn(o,0,0.06,'square',1600*p,1600*p,0.05*v,0.002); s2Tn(o,0.07,0.06,'square',1150*p,1150*p,0.05*v,0.002); });
s2Set('cue',function(o,v,p){ s2Tn(o,0,0.14,'triangle',1900*p,1900*p,0.08*v,0.004); s2Tn(o,0,0.14,'sine',950*p,950*p,0.04*v,0.004); });
s2Set('gear',function(o,v,p){ s2Tn(o,0,0.85,'triangle',300*p,500*p,0.045*v,0.08); s2Nz(o,0,0.85,'lowpass',420*p,520*p,0.6,0.06*v,0.06);
  s2Tn(o,0.85,0.14,'sine',150*p,70*p,0.26*v,0.002); s2Nz(o,0.85,0.07,'bandpass',950*p,700*p,1.5,0.1*v,0.001); });
s2Set('touch',function(o,v,p){ s2Nz(o,0,0.2,'bandpass',1500*p,900*p,3,0.22*v,0.003); s2Tn(o,0,0.22,'sine',95*p,48*p,0.36*v,0.003); s2Nz(o,0,0.28,'lowpass',320*p,140*p,0.6,0.22*v,0.003); });
s2Set('ui_click',function(o,v,p){ s2Nz(o,0,0.014,'highpass',3600*p,3600*p,0.7,0.05*v,0.001); s2Tn(o,0,0.035,'sine',1750*p,1250*p,0.035*v,0.001); });
s2Set('ui_hover',function(o,v,p){ s2Tn(o,0,0.025,'sine',2300*p,2300*p,0.008*v,0.003); });
s2Set('ui_ok',function(o,v,p){ s2Bell(o,0,784*p,0.05*v,0.4); s2Bell(o,0.07,1175*p,0.045*v,0.5); });
s2Set('ui_back',function(o,v,p){ s2Tn(o,0,0.11,'triangle',620*p,380*p,0.04*v,0.003); s2Nz(o,0,0.012,'highpass',3000*p,3000*p,0.7,0.03*v,0.001); });
s2Set('ui_alert',function(o,v,p){ s2Tn(o,0,0.1,'triangle',540*p,540*p,0.06*v,0.004); s2Tn(o,0.12,0.16,'triangle',400*p,400*p,0.06*v,0.004); });
s2Set('ui_notify',function(o,v,p){ s2Bell(o,0,1047*p,0.035*v,0.45); s2Bell(o,0.09,1319*p,0.035*v,0.6); });
s2Set('ui_coin',function(o,v,p){ s2Bell(o,0,1568*p,0.04*v,0.3); s2Bell(o,0.06,2093*p,0.04*v,0.3); s2Bell(o,0.12,2637*p,0.045*v,0.45); s2Nz(o,0.05,0.35,'highpass',6500*p,6500*p,0.7,0.02*v,0.02); },'Akçe','Akçe kazanınca ve harcayınca');
s2Set('ui_reward',function(o,v,p){ [523,659,784,1047].forEach(function(f,i){ s2Bell(o,i*0.075,f*p,0.045*v,0.55); }); s2Tn(o,0.3,0.9,'triangle',523*p,523*p,0.02*v,0.08); s2Tn(o,0.3,0.9,'triangle',784*p,784*p,0.016*v,0.08);
  s2Nz(o,0.28,0.7,'highpass',7000*p,5000*p,0.7,0.025*v,0.03); },'Ödül','Günlük ödül ve ikmal sandığı alınınca');
s2Set('ui_open',function(o,v,p){ s2Nz(o,0,0.22,'bandpass',600*p,2400*p,1.2,0.035*v,0.05); },'Pencere açılış','Ödül ve mağaza pencereleri açılınca');
/* interface sounds were ~19 dB under the music: lift them */
['ui_click','ui_hover','ui_ok','ui_back','ui_alert','ui_notify','ui_coin','ui_reward','ui_open'].forEach(function(id){ const D=SNDI[id]; if(!D||!D.gen||D._s2) return; const g=D.gen; D.gen=function(o,v,p){ return g(o,v*2.6,p); }; D._s2=1; });
/* Akçe, rewards and windows make their sounds */
if(typeof akToast==='function') akToast=HOOK.wrap('akToast','ses/ses-2#_s2Coin',function(next){ return function(){ const r=next.apply(this,arguments); clearTimeout(S2.coinT); S2.coinT=setTimeout(function(){ try{ sndPlay('ui_coin'); }catch(e){} },1200); return r; }; },akToast);
if(typeof goTake==='function') goTake=HOOK.wrap('goTake','ses/ses-2#_s2Go',function(next){ return function(){ const r=next.apply(this,arguments); if(r) try{ sndPlay('ui_reward'); }catch(e){} return r; }; },goTake);
if(typeof akIkTake==='function') akIkTake=HOOK.wrap('akIkTake','ses/ses-2#_s2Ik',function(next){ return function(){ const r=next.apply(this,arguments); if(r) try{ sndPlay('ui_reward'); }catch(e){} return r; }; },akIkTake);
if(typeof akBuy==='function') akBuy=HOOK.wrap('akBuy','ses/ses-2#_s2Buy',function(next){ return function(){ const r=next.apply(this,arguments); if(r) try{ sndPlay('ui_coin'); }catch(e){} return r; }; },akBuy);
if(typeof akBuyPaint==='function') akBuyPaint=HOOK.wrap('akBuyPaint','ses/ses-2#_s2BuyP',function(next){ return function(){ const r=next.apply(this,arguments); if(r) try{ sndPlay('ui_coin'); }catch(e){} return r; }; },akBuyPaint);
if(typeof akBuyPlane==='function') akBuyPlane=HOOK.wrap('akBuyPlane','ses/ses-2#_s2BuyA',function(next){ return function(){ const r=next.apply(this,arguments); if(r) try{ sndPlay('ui_coin'); }catch(e){} return r; }; },akBuyPlane);
if(typeof odOpen==='function') odOpen=HOOK.wrap('odOpen','ses/ses-2#_s2Od',function(next){ return function(){ const r=next.apply(this,arguments); if(r&&SETTINGS.uiSnd!==false) try{ sndPlay('ui_open'); }catch(e){} return r; }; },odOpen);
/* ---- jet engine layers */
function s2EngBuild(){ if(!AC||!noiseBuf||S2.eng) return; const out=sndOut('sfx'), mk=function(src,type,f,q){ const fl=AC.createBiquadFilter(), g=AC.createGain(); fl.type=type; fl.frequency.value=f; if(q) fl.Q.value=q; g.gain.value=0; src.connect(fl); fl.connect(g); g.connect(out); return {f:fl,g:g}; };
  const nz=function(){ const s=AC.createBufferSource(); s.buffer=noiseBuf; s.loop=true; s.start(0,Math.random()*1.5); return s; };
  /* afterburner crackle: sparse clicks baked into a 2 s buffer */
  const len=AC.sampleRate*2, cb=AC.createBuffer(1,len,AC.sampleRate), d=cb.getChannelData(0); for(let i=0;i<len;i++){ d[i]=(Math.random()*2-1)*0.25; if(Math.random()<0.0009){ const a=Math.random()*0.9+0.3; for(let k=0;k<60&&i+k<len;k++) d[i+k]+=(Math.random()*2-1)*a*Math.exp(-k/12); } }
  const cs=AC.createBufferSource(); cs.buffer=cb; cs.loop=true; cs.start();
  const w1=AC.createOscillator(), w2=AC.createOscillator(); w1.type='sine'; w2.type='triangle'; const wf=AC.createBiquadFilter(), wg=AC.createGain(); wf.type='bandpass'; wf.Q.value=0.8; wg.gain.value=0; w1.connect(wf); w2.connect(wf); wf.connect(wg); wg.connect(out); w1.start(); w2.start();
  S2.eng={whine:{o1:w1,o2:w2,f:wf,g:wg}, roar:mk(nz(),'bandpass',900,0.6), rumble:mk(nz(),'lowpass',120,0.5), crack:mk(cs,'highpass',350,0.5), wind:mk(nz(),'bandpass',420,0.4), last:{}}; }
function s2Tgt(par,v,t,k,tc){ const L=S2.eng.last; if(L[k]!=null&&Math.abs(L[k]-v)<(k.charAt(0)==='f'?1:2e-4)) return; L[k]=v; par.setTargetAtTime(v,t,tc||0.1); }
audioUpdate=HOOK.wrap('audioUpdate','ses/ses-2#_s2Eng',function(next){ return function(){ next.apply(this,arguments); if(!AC||!eng) return; s2Setup(); s2EngBuild(); const E=S2.eng; if(!E) return; const t=AC.currentTime; motAdim();
  const on=state==='play'&&typeof S!=='undefined'&&!S.crashed&&!muted&&!SND.buf.eng_air&&!(typeof WALK!=='undefined'&&state==='walk');
  let gw=0,fw=2000,gr=0,fr=900,gu=0,gc=0,gwi=0,fwi=800;
  if(on){ const thr=S.ab?1:(S.throttle||0), spd=S.speed||0, prop=CUR&&CUR.snd===SND_PROP;
    if(!prop){ fw=820+thr*700; gw=0.0012+thr*0.0032; gr=0.018+thr*0.042; fr=240+thr*420+(S.ab?160:0); }
    gu=(prop?0.025:0.03)+thr*0.05+(S.ab?0.08:0); gc=S.ab?0.032:0; const sp=Math.min(1,spd/320); gwi=0.075*sp*sp; fwi=320+spd*1.3; }
  const any=gw+gr+gu+gc+gwi>0; if(!any){ S2.quiet++; } else { S2.quiet=0; if(S2.off){ S2.off=false; [E.whine.g,E.roar.g,E.rumble.g,E.crack.g,E.wind.g].forEach(function(g){ try{ g.connect(sndOut('sfx')); }catch(x){} }); } }
  if(S2.quiet>90&&!S2.off){ S2.off=true; [E.whine.g,E.roar.g,E.rumble.g,E.crack.g,E.wind.g].forEach(function(g){ try{ g.disconnect(); }catch(x){} }); }
  if(S2.off) return; const uv=sndVol('eng_air');
  s2Tgt(E.whine.g.gain,gw*uv,t,'gw'); s2Tgt(E.whine.o1.frequency,fw,t,'fw1'); s2Tgt(E.whine.o2.frequency,fw*1.51,t,'fw2'); s2Tgt(E.whine.f.frequency,fw*1.2,t,'fwf');
  s2Tgt(E.roar.g.gain,gr*uv,t,'gr'); s2Tgt(E.roar.f.frequency,fr,t,'fr'); s2Tgt(E.rumble.g.gain,gu*uv,t,'gu'); s2Tgt(E.crack.g.gain,gc*uv,t,'gc',0.15);
  s2Tgt(E.wind.g.gain,gwi,t,'gwi',0.25); s2Tgt(E.wind.f.frequency,fwi,t,'fwi',0.25); }; },audioUpdate);
/* ---- music: instruments */
function m2Pan(n,dest,pan){ if(AC.createStereoPanner){ const p=AC.createStereoPanner(); p.pan.value=pan; n.connect(p); return p; } return n; }
iPad=function(dest,t,notes,dur,v,cut){ cut=cut||900; notes.forEach(function(m,i){ [-9,0,9].forEach(function(dt,k){ const o=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain();
  o.type='sawtooth'; o.frequency.value=mtof(m); o.detune.value=dt+(Math.random()*4-2); f.type='lowpass'; f.Q.value=0.5; const a=Math.min(1.2,dur*0.35);
  f.frequency.setValueAtTime(cut*0.5,t); f.frequency.linearRampToValueAtTime(cut,t+a); o.connect(f); f.connect(g); mEnv(g,t,a,dur*0.5,1.6,v/notes.length/2.2);
  mSend(m2Pan(g,dest,(k-1)*0.55+(i%2?0.1:-0.1)),dest,0.85); o.start(t); o.stop(t+dur+1.8); }); }); };
iStr=function(dest,t,m,dur,v){ const f=AC.createBiquadFilter(), g=AC.createGain(), lfo=AC.createOscillator(), lg=AC.createGain(); f.type='lowpass'; f.frequency.setValueAtTime(900,t); f.frequency.linearRampToValueAtTime(2400,t+Math.min(0.35,dur*0.5));
  lfo.frequency.value=5.4; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(6,t+Math.min(0.5,dur*0.6)); lfo.connect(lg);
  const os=[-11,0,10].map(function(dt){ const o=AC.createOscillator(); o.type='sawtooth'; o.frequency.value=mtof(m); o.detune.value=dt; lg.connect(o.detune); o.connect(f); return o; });
  f.connect(g); mEnv(g,t,Math.min(0.14,dur*0.3),dur*0.7,0.45,v*0.62); mSend(g,dest,0.55); os.concat([lfo]).forEach(function(x){ x.start(t); x.stop(t+dur+0.6); }); };
iPluck=function(dest,t,m,v,type){ if(MUS.sparse&&Math.random()<0.6) return; const c=AC.createOscillator(), md=AC.createOscillator(), mg=AC.createGain(), f=AC.createBiquadFilter(), g=AC.createGain(), fr=mtof(m);
  c.type=type==='sine'?'sine':'triangle'; c.frequency.value=fr; md.frequency.value=fr*2; mg.gain.setValueAtTime(fr*2.2,t); mg.gain.exponentialRampToValueAtTime(fr*0.05,t+0.35); md.connect(mg); mg.connect(c.frequency);
  f.type='lowpass'; f.frequency.setValueAtTime(4200,t); f.frequency.exponentialRampToValueAtTime(700,t+0.4); c.connect(f); f.connect(g); mEnv(g,t,0.003,0.02,0.45,v*1.1); mSend(m2Pan(g,dest,Math.random()*0.6-0.3),dest,0.45);
  c.start(t); md.start(t); c.stop(t+0.6); md.stop(t+0.6); };
iBass=function(dest,t,m,dur,v){ const o=AC.createOscillator(), s=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(); o.type='sawtooth'; s.type='sine'; o.frequency.value=mtof(m); s.frequency.value=mtof(m);
  f.type='lowpass'; f.frequency.setValueAtTime(520,t); f.frequency.exponentialRampToValueAtTime(150,t+Math.max(0.1,dur)); o.connect(f); s.connect(f); f.connect(g); mEnv(g,t,0.008,dur*0.6,dur*0.4+0.06,v*0.85); g.connect(dest);
  o.start(t); s.start(t); o.stop(t+dur+0.2); s.stop(t+dur+0.2); };
iKick=function(dest,t,v){ const o=AC.createOscillator(), g=AC.createGain(); o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(44,t+0.2); o.connect(g); mEnv(g,t,0.002,0.03,0.32,v); g.connect(dest); o.start(t); o.stop(t+0.45); mNoise(dest,t,4500,'highpass',v*0.12,0.012); };
iTaiko=function(dest,t,v){ const o=AC.createOscillator(), g=AC.createGain(); o.frequency.setValueAtTime(110,t); o.frequency.exponentialRampToValueAtTime(46,t+0.5); o.connect(g); mEnv(g,t,0.003,0.06,0.85,v); mSend(g,dest,0.6); o.start(t); o.stop(t+1.0);
  mNoise(dest,t,260,'lowpass',v*0.55,0.22,0.3); mNoise(dest,t,1400,'bandpass',v*0.1,0.05); };
iSnare=function(dest,t,v){ mNoise(dest,t,2300,'bandpass',v*0.9,0.17,0.35); mNoise(dest,t,6000,'highpass',v*0.35,0.09); const o=AC.createOscillator(), g=AC.createGain(); o.frequency.setValueAtTime(220,t); o.frequency.exponentialRampToValueAtTime(160,t+0.08); o.connect(g); mEnv(g,t,0.002,0.01,0.1,v*0.45); g.connect(dest); o.start(t); o.stop(t+0.15); };
iHat=function(dest,t,v,open){ mNoise(dest,t,8200,'highpass',v,open?0.25:0.04,open?0.2:0); };
function iCym(dest,t,v){ mNoise(dest,t,5200,'highpass',v,1.3,0.4); mNoise(dest,t,3400,'bandpass',v*0.5,0.5); }
function iNey(dest,t,m,dur,v){ const o=AC.createOscillator(), o2=AC.createOscillator(), g=AC.createGain(), g2=AC.createGain(), lfo=AC.createOscillator(), lg=AC.createGain(), fr=mtof(m);
  o.type='sine'; o2.type='triangle'; o.frequency.value=fr; o2.frequency.value=fr*2; g2.gain.value=0.12; lfo.frequency.value=4.8; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(fr*0.012,t+Math.min(0.6,dur*0.6)); lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
  o.connect(g); o2.connect(g2); g2.connect(g); mEnv(g,t,Math.min(0.18,dur*0.3),dur*0.7,0.4,v); mSend(g,dest,0.7); [o,o2,lfo].forEach(function(x){ x.start(t); x.stop(t+dur+0.5); });
  mNoise(dest,t,fr*2,'bandpass',v*0.18,Math.min(dur,0.5),0.5); }
function iZurna(dest,t,m,dur,v){ const o=AC.createOscillator(), o2=AC.createOscillator(), f=AC.createBiquadFilter(), f2=AC.createBiquadFilter(), g=AC.createGain(), lfo=AC.createOscillator(), lg=AC.createGain(), fr=mtof(m);
  o.type='sawtooth'; o2.type='square'; o.frequency.value=fr; o2.frequency.value=fr; o2.detune.value=6; f.type='bandpass'; f.frequency.value=1300; f.Q.value=1.4; f2.type='lowpass'; f2.frequency.value=3600;
  lfo.frequency.value=5.8; lg.gain.value=fr*0.008; lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); o.connect(f); o2.connect(f); f.connect(f2); f2.connect(g);
  mEnv(g,t,0.04,dur*0.75,0.2,v); mSend(g,dest,0.4); [o,o2,lfo].forEach(function(x){ x.start(t); x.stop(t+dur+0.3); }); }
function iBrass(dest,t,m,dur,v){ const f=AC.createBiquadFilter(), g=AC.createGain(); f.type='lowpass'; f.Q.value=1.2; f.frequency.setValueAtTime(380,t); f.frequency.linearRampToValueAtTime(2600,t+0.06); f.frequency.exponentialRampToValueAtTime(1100,t+0.06+Math.max(0.1,dur*0.6));
  const os=[-7,7].map(function(dt){ const o=AC.createOscillator(); o.type='sawtooth'; o.frequency.value=mtof(m); o.detune.value=dt; o.connect(f); return o; });
  f.connect(g); mEnv(g,t,0.04,dur*0.6,0.3,v*0.7); mSend(g,dest,0.45); os.forEach(function(x){ x.start(t); x.stop(t+dur+0.4); }); }
/* ---- music: arrangements (8 bars, 16 steps) */
const M2_MEL=function(list,s,fn){ list.forEach(function(n){ if(n[1]===s) fn(n[0],n[2]); }); };
const M2={
  menu:[
    null,   /* 0: the original Hicaz theme with the new instruments */
    {bpm:92, tick:function(o,b,s,t,sd){   /* 1: mehter march in A Hicaz: davul, zil, zurna */
      if(s===0) iPad(o,t,b%4===3?[55,58,62]:[57,61,64],sd*16,0.12,1000);
      if(s===0||s===8) iBass(o,t,b%4===3?43:45,sd*7,0.15);
      if(s===0||s===6||s===8) iTaiko(o,t,s===0?0.45:0.3); if(s===12&&b%2===1) iTaiko(o,t,0.28); if(s===4||s===12) iCym(o,t,0.05);
      const L=[[[69,0,4],[70,4,2],[73,6,2],[74,8,4],[73,12,4]],[[76,0,4],[74,4,2],[73,6,2],[70,8,4],[69,12,4]],[[69,0,2],[73,2,2],[74,4,2],[76,6,2],[77,8,4],[76,12,4]],[[74,0,4],[73,4,4],[70,8,4],[69,12,4]],
        [[81,0,4],[79,4,2],[77,6,2],[76,8,8]],[[77,0,4],[76,4,4],[74,8,4],[73,12,4]],[[74,0,4],[76,4,4],[73,8,4],[70,12,4]],[[69,0,12]]][b];
      M2_MEL(L,s,function(m,d){ iZurna(o,t,m,sd*d*0.92,0.06); }); }},
    {bpm:70, tick:function(o,b,s,t,sd){   /* 2: heroic strings, E minor */
      const ch=[[52,55,59],[48,52,55],[55,59,62],[50,54,57],[52,55,59],[45,48,52],[47,51,54,57],[52,55,59]][b];
      if(s===0){ ch.forEach(function(m){ iStr(o,t,m+12,sd*15,0.05); }); iBass(o,t,ch[0]-12,sd*14,0.13); }
      if(s===0) iTaiko(o,t,0.32); if((b===3||b===7)&&s>=8&&s%2===0) iTaiko(o,t,0.12+s*0.012);
      const L=b>=4?[[[76,0,6],[74,6,2],[71,8,8]],[[72,0,6],[71,6,2],[69,8,8]],[[71,0,4],[72,4,4],[74,8,4],[75,12,4]],[[76,0,16]]][b-4]:null;
      if(L) M2_MEL(L,s,function(m,d){ iStr(o,t,m+12,sd*d,0.075); if(d>=8) iBrass(o,t,m-12,sd*4,0.04); });
      if(b<4&&s%4===2) iPluck(o,t,ch[(s/4|0)%ch.length]+24,0.025); }}],
  calm:[
    null,
    {bpm:76, tick:function(o,b,s,t,sd){   /* 1: Lydian ambient with ney */
      const ch=[[53,57,60,64],[55,59,62,64],[52,55,59,62],[57,60,64,67],[53,57,60,64],[55,59,62,64],[57,60,64,67],[48,52,55,59]][b];
      if(s===0){ iPad(o,t,ch,sd*16,0.12,700); iBass(o,t,ch[0]-24,sd*15,0.07); }
      if(s%4===2&&Math.random()<0.7) iPluck(o,t,ch[Math.floor(Math.random()*4)]+24,0.018,'sine');
      if(s===8) iHat(o,t,0.006,true);
      const L={2:[[72,0,8],[69,8,8]],3:[[67,0,6],[64,6,10]],6:[[76,0,6],[74,6,2],[72,8,8]],7:[[71,0,16]]}[b]; if(L) M2_MEL(L,s,function(m,d){ iNey(o,t,m,sd*d,0.05); }); }},
    {bpm:96, tick:function(o,b,s,t,sd){   /* 2: D major arpeggios */
      const ch=[[62,66,69],[57,61,64],[59,62,66],[55,59,62],[62,66,69],[57,61,64],[55,59,62],[57,61,64]][b];
      if(s===0){ iPad(o,t,ch,sd*16,0.08,900); iBass(o,t,ch[0]-24,sd*15,0.1); }
      const arp=[0,1,2,1,0,1,2,3][s%8], m=arp===3?ch[0]+12:ch[arp]; iPluck(o,t,m+12,s%4===0?0.034:0.022,'sine');
      if(s===0||s===8) iKick(o,t,0.18); if(s===4||s===12) iHat(o,t,0.01); }}],
  combat:[
    null,   /* 0: the original combat loop (4 bars, played twice) */
    {bpm:140, tick:function(o,b,s,t,sd){   /* 1: E Phrygian ostinato with brass stabs */
      const ost=[0,0,12,0,1,0,12,0,0,0,12,0,3,1,0,-2]; iBass(o,t,40+ost[s],sd*0.85,0.13);
      if(s===0||s===8||(b%2&&s===10)) iKick(o,t,0.5); if(s===4||s===12) iSnare(o,t,0.22); if(s%2===1) iHat(o,t,0.025);
      if(b%2===0&&(s===0||s===3)) [64,65,69].forEach(function(m){ iBrass(o,t,m,sd*2,0.05); });
      if(s===0) iStr(o,t,76,sd*16,0.04); if(b===7&&s>=8) iTaiko(o,t,0.22+(s-8)*0.02); if(s===0&&b%4===0) iCym(o,t,0.06); }},
    {bpm:116, tick:function(o,b,s,t,sd){   /* 2: half-time drums, D minor */
      if(s===0||s===10) iKick(o,t,0.55); if(s===8) iSnare(o,t,0.26); if(s===0||s===3||s===6) iTaiko(o,t,0.28); if(s%4===2) iHat(o,t,0.02);
      if(s%2===0) iStr(o,t,[62,65,69,65][(s/2)%4]+(b%4===3?-2:0),sd*1.6,0.045);
      if(s===0) iBass(o,t,b%4===3?36:38,sd*14,0.15);
      const L=b>=4?[[[74,0,4],[72,4,4],[70,8,4],[69,12,4]],[[70,0,8],[69,8,8]],[[67,0,4],[69,4,4],[70,8,4],[72,12,4]],[[74,0,16]]][b-4]:null;
      if(L) M2_MEL(L,s,function(m,d){ iBrass(o,t,m,sd*d,0.06); }); if(s===0&&b===4) iCym(o,t,0.07); }}]};
/* the original tracks become arrangement 0 */
M2.menu[0]={bpm:MUS_T.menu.bpm, tick:MUS_T.menu.tick}; M2.calm[0]={bpm:MUS_T.calm.bpm, tick:MUS_T.calm.tick};
(function(){ const c=MUS_T.combat.tick; M2.combat[0]={bpm:MUS_T.combat.bpm, tick:function(o,b,s,t,sd){ return c(o,b%4,s,t,sd); }}; })();
['menu','calm','combat'].forEach(function(n){ MUS_T[n].bars=8; MUS_T[n].tick=function(o,b,s,t,sd){ const V=M2[n][MUS.v2&&MUS.v2[n]||0]||M2[n][0]; return V.tick(o,b,s,t,sd); }; });
function m2Pick(n){ const L=M2[n]; if(!L) return; MUS.v2=MUS.v2||{}; let k=Math.floor(Math.random()*L.length); if(L.length>1&&k===S2.varLast[n]) k=(k+1)%L.length; S2.varLast[n]=k; MUS.v2[n]=k; MUS_T[n].bpm=L[k].bpm; }
musStart=HOOK.wrap('musStart','ses/ses-2#_m2Start',function(next){ return function(name){ if(name&&M2[name]&&(name!==MUS.cur||MUS.newPh)) m2Pick(name); return next.apply(this,arguments); }; },musStart);
/* long combat: a new arrangement every 8 loops instead of only a key change */
setInterval(function(){ try{ if(MUS.cur==='combat'&&MUS.loops>0&&MUS.loops%8===0&&MUS.v2Loop!==MUS.loops){ MUS.v2Loop=MUS.loops; m2Pick('combat'); } }catch(e){} },1000);
