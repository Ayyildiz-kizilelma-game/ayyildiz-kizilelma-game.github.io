/* ------------------------------------------------------------------ harekât: why a chapter cannot start (V3.22)
   Field report (phone): Kızıl Elma 4 "Enkaz Altında" — "Bölümü başlat" did nothing. The chapter needs the helicopter
   licence; campStart showed a toast, but in menus toasts are drawn on the flight HUD canvas, under the open window, so the
   player saw nothing at all.
   • The chapter card now says why up front and offers the way there: "🔒 Helikopter pilotluğu gerekli" + "Ehliyet ve
     Sertifikalar ›" in place of the start button (Kızıl Elma and the Night pack).
   • In menus a toast also shows as a small bar above every window, so no menu message is lost again. */
function hrkWhy(ch){ if(!ch) return null;
  if(ch.heli&&typeof licHas==='function'&&!licHas('heli')) return {t:(LIC2.heli?LIC2.heli.n:'Helikopter pilotluğu')+' gerekli', lic:'heli'};
  if(!ch.heli&&ch.ac&&typeof campAc==='function'&&!campAc(ch)){ const k=ch.ac.map(function(id){ return licFor(id); }).filter(function(k){ return k&&LIC2[k]; })[0];
    return {t:(k?LIC2[k].n:'Uygun bir uçak')+' gerekli', lic:k||null}; }
  return null; }
function hrkLockUI(goId, ch){ const b=$(goId); if(!b) return; const w=hrkWhy(ch); if(!w) return;
  const d=document.createElement('div'); d.className='hrklock'; d.innerHTML='<p class="clock">🔒 '+w.t+'. Önce bu belgeyi al.</p><button type="button" class="btn wide" data-hrklic="'+(w.lic||'')+'">Ehliyet ve Sertifikalar ›</button>';
  b.replaceWith(d); }
function hrkGoLic(k){ try{ if(typeof campClose==='function') campClose(); if(typeof gpClose==='function') gpClose(); }catch(e){} if(typeof licOpen==='function') licOpen(k||undefined); }
campRender=HOOK.wrap('campRender','gorev/harekat-kilit#_hkCamp',function(next){ return function(){ next(); try{ hrkLockUI('campGo',CAMP_CH[CAMP.sel]); }catch(e){} }; },campRender);
if(typeof gpRender==='function') gpRender=HOOK.wrap('gpRender','gorev/harekat-kilit#_hkGp',function(next){ return function(){ next(); try{ hrkLockUI('gpGo',GP_CH[GP.sel]); }catch(e){} }; },gpRender);
document.addEventListener('click',function(e){ const b=e.target&&e.target.closest&&e.target.closest('[data-hrklic]'); if(!b) return; hrkGoLic(b.dataset.hrklic); });
/* menu toasts: a DOM bar above windows (the HUD canvas copy stays for flight) */
const MTOAST={el:null, tm:0};
function mtoastShow(text,color){ let el=MTOAST.el; if(!el){ el=document.createElement('div'); el.id='mToast'; el.setAttribute('role','status'); el.setAttribute('aria-live','polite'); document.body.appendChild(el); MTOAST.el=el; }
  el.textContent=String(text); el.style.borderColor=color||'#b8ecff'; el.style.color=color||'#e8f4ff'; el.classList.add('on'); clearTimeout(MTOAST.tm); MTOAST.tm=setTimeout(function(){ el.classList.remove('on'); },3200); }
toast=HOOK.wrap('toast','gorev/harekat-kilit#_hkToast',function(next){ return function(text,color){ const menu=state!=='play'&&state!=='walk'; next(text,color);
  if(menu){ const L=msgs[msgs.length-1]; if(L&&L.text===text) msgs.pop(); try{ mtoastShow(text,color); }catch(e){} } }; },toast);
