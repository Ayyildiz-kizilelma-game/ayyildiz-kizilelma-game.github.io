/* ------------------------------------------------------------------ Sezon sayfası (V3.27)
   Harekât Kartı opens as its own full-screen page instead of a window:
   • head: season name, days left, level and the progress bar;
   • a horizontal reward road: the Premium row (Harekât Kartı) above the level line, the Standart row below it,
     each level a column — taken ✓, ready to take (Al), or still ahead / locked;
   • a short line saying what Premium adds over Standart, and the week's season tasks underneath.
   Data, claiming and the store link are the season module's own (szTrack, szClaim, szClaimAll, szKart). */
function szpRw(rw){ if(!rw) return '<span class="szp-no">—</span>'; if(rw.tp) return '<b class="szp-tp">+'+rw.tp+'</b><small>TP</small>';
  if(rw.boya){ const P=PSCHEMES.find(function(s){ return s.id===rw.boya; }); return P?'<i class="szp-sw" style="background:'+P.sw+(P.liv&&P.liv.camo2?';box-shadow:inset -10px -8px 0 '+P.liv.camo2:'')+'"></i><small>'+lbEscSz(P.n)+'</small>':'<small>Kaplama</small>'; }
  const E=EMBLEMS.find(function(e){ return e[0]===rw.emb; }); return '<b class="szp-em">'+(E?E[1]:'?')+'</b><small>Amblem</small>'; }
function lbEscSz(t){ return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
function szpDiff(S){ const T=szTrack(S), k=T.filter(function(r){ return r.kart; }), fb=T.filter(function(r){ return r.free&&r.free.boya; }).length, fe=T.filter(function(r){ return r.free&&r.free.emb; }).length;
  const kb=k.filter(function(r){ return r.kart.boya; }).length, ke=k.length-kb;
  return {std:'TP her seviyede'+(fe?' · '+fe+' amblem':'')+(fb?' · '+fb+' sezon kaplaması':''), pre:k.length?'Standart\'ın hepsi + '+kb+' sezon kaplaması ve '+ke+' amblem':'İlk sezonla gelir'}; }
function szpRender(){ const el=$('szpBody'); if(!el) return; const S=szCur(), N=szNext(SZ.now);
  if(!S){ el.innerHTML='<p class="szp-empty">Şu an sezon yok.'+(N?' Sıradaki: '+lbEscSz(N.n)+', '+szDays(szT(N.bas)-Date.now())+' gün sonra.':'')+'</p>'; return; }
  const z=szState(), lv=szLevel(z), kart=szKart(S), into=lv>=S.lv?SZ_SP:(z.sp||0)-lv*SZ_SP, left=szT(S.bit)-(SZ.now==null?Date.now():SZ.now), cl=szClaimable(), D=szpDiff(S), pre=!S.hazirlik;
  const P=$('szP'); if(P) P.style.setProperty('--szc',S.renk||'#c9a24a');
  let h='<div class="szp-head"><div class="szp-t"><small>'+(S.hazirlik?'SEZON 0':'SEZON '+S.id.slice(1))+' · '+szDays(left)+' gün kaldı</small><h3>'+lbEscSz(S.n)+'</h3></div>'+
    '<div class="szp-lv"><small>Seviye</small><b>'+lv+'</b><span>/ '+S.lv+'</span></div>'+
    '<div class="szp-prog"><div class="szp-bar"><i style="width:'+Math.round(into/SZ_SP*100)+'%"></i></div><small>'+(lv>=S.lv?'Son seviyedesin':into+' / '+SZ_SP+' SP · her TP sezon puanı da sayılır')+'</small></div>'+
    (cl?'<button class="btn primary" type="button" data-szall="1">Hepsini al ('+cl+')</button>':'')+'</div>';
  if(szBayram(SZ.now)) h+='<p class="szp-bay">🇹🇷 Bayram: bugün her TP 2 kat sezon puanı.</p>';
  const cell=function(r,k){ const rw=k?r.kart:r.free, on=r.lv<=lv; if(!rw) return '<div class="szp-c empty"></div>';
    const got=(k?z.alK:z.al).indexOf(r.lv)>=0, can=on&&!got&&(!k||kart);
    return '<div class="szp-c'+(got?' got':can?' can':'')+(k&&!kart?' lk':'')+'">'+szpRw(rw)+(got?'<em>✓</em>':can?'<button class="btn sm primary" type="button" data-szl="'+r.lv+'" data-szk="'+(k?1:0)+'">Al</button>':(k&&!kart?'<em class="lkic">🔒</em>':''))+'</div>'; };
  const T=szTrack(S);
  h+='<div class="szp-road"><div class="szp-lab"><div class="szp-lp"><b>PREMIUM</b><small>Harekât Kartı'+(kart?' ✓':'')+'</small>'+(pre&&!kart?'<button class="btn sm" type="button" data-szbuy="1">Mağazada gör</button>':'')+'</div><div class="szp-ll">Sv.</div><div class="szp-ls"><b>STANDART</b><small>Herkese açık</small></div></div>'+
    '<div class="szp-cols" id="szpCols">'+T.map(function(r){ const on=r.lv<=lv;
      return '<div class="szp-col'+(on?' on':'')+(r.lv===lv+1?' nx':'')+'">'+(pre?cell(r,true):'<div class="szp-c empty soon"></div>')+'<div class="szp-n"><span>'+r.lv+'</span></div>'+cell(r,false)+'</div>'; }).join('')+'</div></div>';
  h+='<div class="szp-diff"><div><b>Standart</b><span>'+D.std+'</span></div><div class="pre"><b>Premium</b><span>'+D.pre+'</span></div><p>Para güç satın almaz: ödüller kaplama, amblem ve TP. Sezon bitince alınmamış ödüller kendiliğinden verilir.</p></div>';
  const W=szTasks(); h+='<h4>Bu haftanın sezon görevleri</h4><div class="szp-tasks">'+W.map(function(t){ return '<div class="szp-tk'+(t.done?' on':'')+'"><b>'+(t.done?'✓ ':'')+lbEscSz(t.txt)+'</b><div class="szp-bar sm"><i style="width:'+Math.round(Math.min(1,t.v/t.need)*100)+'%"></i></div><small>'+(t.k==='flightSec'||t.k==='heliSec'?Math.floor(t.v/60)+' / '+t.need/60+' dk':t.k==='dist'?Math.floor(t.v/1000)+' / '+t.need/1000+' km':t.v+' / '+t.need)+' · +'+t.sp+' SP</small></div>'; }).join('')+'</div>';
  if(S.hazirlik&&N) h+='<p class="szp-not">Premium yol ilk sezonla gelir: '+lbEscSz(N.n)+', '+N.bas.split('-').reverse().join('.')+'. Sezonlar millî günlerde başlar.</p>';
  else if(N) h+='<p class="szp-not">Sıradaki sezon: '+lbEscSz(N.n)+' ('+N.bas.split('-').reverse().join('.')+').</p>';
  el.innerHTML=h;
  const C=el.querySelector('#szpCols'), cn=C&&C.querySelector('.szp-c.can'), nx=C&&(C.querySelector('.szp-col.nx')||C.querySelector('.szp-col:last-child')), tg=cn?cn.parentNode:nx; if(C&&tg&&tg.getBoundingClientRect){ const x=tg.getBoundingClientRect().left-C.getBoundingClientRect().left+C.scrollLeft; C.scrollLeft=Math.max(0,x-(cn?8:C.clientWidth*0.35)); } }   /* the first reward to take, else the next level */
function szpClose(){ const el=$('szP'); if(el) el.classList.add('hidden'); document.body.classList.remove('szpon'); if(typeof state!=='undefined'&&state==='menu'&&typeof navRender==='function') navRender(); }
szOpen=HOOK.wrap('szOpen','ekran/sezon-sayfasi#_szp',function(next){ return function(){ if(typeof document==='undefined'||!document.createElement) return next();
  let el=$('szP'); if(!el){ el=document.createElement('div'); el.id='szP'; el.className='szp hidden'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Harekât Kartı');
    el.innerHTML='<div class="szp-top"><button type="button" class="szp-x" id="szpX" aria-label="Geri">‹</button><h2>HAREKÂT KARTI</h2></div><div class="szp-body" id="szpBody"></div>';
    document.body.appendChild(el); if(typeof MODALS!=='undefined') MODALS.push('szP');
    el.querySelector('#szpX').addEventListener('click',szpClose);
    el.addEventListener('keydown',function(e){ if(e.key==='Escape'){ e.preventDefault(); szpClose(); } });
    el.querySelector('#szpBody').addEventListener('click',function(e){ const b=e.target.closest('button[data-szl]'); if(b){ szClaim(+b.dataset.szl,b.dataset.szk==='1'); szpRender(); return; }
      if(e.target.closest('button[data-szall]')){ const n=szClaimAll(); if(n>1) toast('🎖 '+n+' ödül alındı','#ffd27a'); szpRender(); return; }
      if(e.target.closest('button[data-szbuy]')&&typeof magOpen==='function'){ const S=szCur(); szpClose(); magOpen(S&&'kart_'+S.id); } }); }
  try{ closeModals(); }catch(e){} el.classList.remove('hidden'); document.body.classList.add('szpon'); szpRender(); try{ $('szpX').focus(); }catch(e){} }; },szOpen);
