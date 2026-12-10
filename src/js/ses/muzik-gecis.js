/* ------------------------------------------------------------------ crossfade between pieces (V2.88)
   Player request (2 Aralık): "müzikler arası geçişte çalan kısılırken yeni parça kısıktan yükselerek çalsın".
   Before, the old piece stopped being written the moment a new one began (only its last notes faded) and the new one
   came up in 2 s. Now the outgoing piece keeps playing while it fades out and the incoming one rises from silence,
   both on equal-power curves so the loudness stays even. Length: Ayarlar → Ses → Müzik geçişi (Kısa 1.5 s, Normal
   4 s, Uzun 8 s). Short stingers (victory, defeat) still come in at once while the old piece fades faster. */
const MFADE={kisa:1.5, normal:4, uzun:8};
function mgLen(){ return MFADE[SETTINGS.musFade]||MFADE.normal; }
const MG={old:null};
function mgCurve(from,to,n){ const c=new Float32Array(n); for(let i=0;i<n;i++){ const x=i/(n-1); c[i]=Math.max(0.0001,from<to?to*Math.sin(x*Math.PI/2):from*Math.cos(x*Math.PI/2)); } return c; }
function mgFade(g,from,to,t,dur){ try{ g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(0.0001,from),t); g.gain.setValueCurveAtTime(mgCurve(from,to,64),t+0.01,Math.max(0.05,dur)); }catch(e){ try{ g.gain.linearRampToValueAtTime(Math.max(0.0001,to),t+dur); }catch(x){} } }
function mgDrop(o,t,dur){ if(!o) return; mgFade(o.gain,o.gain.gain.value,0.0001,t,dur); if(o.file) try{ o.file.stop(t+dur+0.05); }catch(e){} const g=o.gain; setTimeout(function(){ try{ g.disconnect(); }catch(e){} },(dur+1.5)*1000); }
musStart=HOOK.wrap('musStart','ses/muzik-gecis#_mgStart',function(next){ return function(name){ if(!AC) return next.apply(this,arguments); const t=AC.currentTime, F=mgLen(), sting=!!(name&&MUS_T[name]&&MUS_T[name].once);
  /* hand the playing piece over to the fader instead of letting musStart cut it */
  let out=null; if(MUS.gain){ const cur=MUS.cur, tr=cur&&MUS_T[cur], vk=MUS.v2&&MUS.v2[cur], V=cur&&typeof M2!=='undefined'&&M2[cur]&&M2[cur][vk];
    out={name:cur, gain:MUS.gain, file:MUS.file, bar:MUS.bar, step:MUS.step, next:MUS.next, tr:MUS.tr, sparse:MUS.sparse, bpm:V?V.bpm:(tr&&tr.bpm), bars:(V&&V.bars)||(tr&&tr.bars)||8, tick:V?V.tick:(tr&&tr.tick), once:!!(tr&&tr.once), end:t+(sting?Math.min(F,1.5):F)};
    MUS.gain=null; MUS.file=null; }
  if(MG.old) mgDrop(MG.old,t,0.4);   /* a third change while still fading: the oldest goes quickly */
  const r=next.apply(this,arguments);
  if(out){ mgDrop(out,t,out.end-t); MG.old=(out.file||out.once)?null:out; }
  if(MUS.gain&&!sting){ const v=sndVol('mus_'+name); mgFade(MUS.gain,0.0001,v,t,F); }
  return r; }; },musStart);
/* the outgoing piece keeps being written while it fades */
musStep=HOOK.wrap('musStep','ses/muzik-gecis#_mgStep',function(next){ return function(){ const r=next.apply(this,arguments); const o=MG.old; if(!o||!AC) return r;
  const now=AC.currentTime; if(now>o.end+0.1||!o.tick||!(o.bpm>0)){ MG.old=null; return r; }
  const sd=60/(o.bpm*sndPitch('mus_'+o.name))/4, ahead=Math.min(now+(typeof musAhead==='function'?musAhead():0.22),o.end), keepTr=MUS.tr, keepSp=MUS.sparse; MUS.tr=o.tr; MUS.sparse=o.sparse;
  try{ if(o.next<now-0.5) o.next=now+0.02; while(o.next<ahead){ try{ o.tick(o.gain,o.bar%o.bars,o.step,o.next,sd); }catch(e){} o.next+=sd; o.step++; if(o.step>=16){ o.step=0; o.bar++; if(o.bar>=o.bars) o.bar=0; } } }
  finally{ MUS.tr=keepTr; MUS.sparse=keepSp; }
  return r; }; },musStep);
/* settings: Ayarlar → Ses → Müzik geçişi */
(function(){ const mm=$('setMusMode'), row=mm&&mm.closest&&mm.closest('.srow'); if(!row||!row.parentNode||$('setMusFade')||!document.createElement) return;
  const d=document.createElement('div'); d.className='srow'; d.innerHTML='<div class="sl"><b>Müzik geçişi</b><small>Parça değişirken çalan yavaşça kısılır, yenisi sessizden yükselir · Kısa 1,5 sn · Normal 4 sn · Uzun 8 sn</small></div>'+
    '<div class="seg" id="setMusFade" role="group" aria-label="Müzik geçişi"><button type="button" data-f="kisa">Kısa</button><button type="button" data-f="normal">Normal</button><button type="button" data-f="uzun">Uzun</button></div>';
  row.parentNode.insertBefore(d,row.nextSibling);
  d.addEventListener('click',function(e){ const b=e.target.closest('button[data-f]'); if(!b) return; SETTINGS.musFade=b.dataset.f; saveSettings(); mgSync(); });
  mgSync(); })();
function mgSync(){ const s=$('setMusFade'); if(!s||!s.children) return; const v=MFADE[SETTINGS.musFade]?SETTINGS.musFade:'normal'; Array.prototype.forEach.call(s.children,function(b){ b.setAttribute('aria-pressed',String(b.dataset.f===v)); }); }
syncSettingsUI=HOOK.wrap('syncSettingsUI','ses/muzik-gecis#_mgSync',function(next){ return function(){ const r=next.apply(this,arguments); try{ mgSync(); }catch(e){} return r; }; },syncSettingsUI);
