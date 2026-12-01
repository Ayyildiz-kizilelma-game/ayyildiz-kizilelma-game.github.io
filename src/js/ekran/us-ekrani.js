/* ------------------------------------------------------------------ the base screen (V2.83)
   The main menu's first level becomes a "base" screen (design: Ay Yıldız — yeni üs ekranı, 30 Kasım):
   • Left: KARİYER · HIZLI OYUN · ÇOK OYUNCULU · HANGAR · MAĞAZA, a live line under each (rank and waiting rewards,
     friends, aircraft count, Akçe), then small links: Rehber · Yenilikler · Rekorlar.
   • Right: today's three tasks, the Harekât Kartı level, Günlük ödül and İkmal sandığı buttons (red dot when ready).
   • Bottom left: an event card that turns every 7 s (bayram, new paints, Gece paketi, the season).
   • Bottom right: the chosen aircraft and a big UÇ button (career free flight; the name opens the hangar).
   At the first level a tap opens a section at once (there is no detail card to fill). The other levels (Hızlı Oyun,
   Kariyer) keep the list + detail card. Keys: G = günlük ödül, H = hangar. */
NAV_IC.store=NAV_IC.store||'<path d="M4 8h16l-1.4 10.2a2 2 0 01-2 1.8H7.4a2 2 0 01-2-1.8L4 8z"/><path d="M8.5 8V6.5a3.5 3.5 0 017 0V8"/>';
const US={ev:0, evT:0, evL:[], t:0};
function usOn(){ return typeof NAV!=='undefined'&&NAV.level==='root'; }
function usEsc(t){ return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
function usBadge(n){ return n>0?'<span class="nbadge">'+n+'</span>':''; }
function usClaim(){ let n=0; try{ if(typeof szClaimable==='function') n+=szClaimable(); }catch(e){} return n; }
/* the five sections */
navRender=HOOK.wrap('navRender','ekran/us-ekrani#_usNav',function(next){ return function(){ next(); const t=$('title'); if(t&&t.classList) t.classList.toggle('us-root',usOn()); if(!usOn()) return;
  const el=$('cNav'); if(!el) return; const p=accProfile(), r=p.rank||0, cl=usClaim(), nAc=Object.keys(AIRCRAFT).length+(typeof HELIS!=='undefined'?Object.keys(HELIS).length:0);
  const bal=typeof akBal==='function'?akBal():0, kis=typeof entOwns==='function'&&!entOwns('paket_kis');
  const sub=function(h,act,txt){ return h.replace('<small>'+txt+'</small>','<small class="'+act+'">'+txt+'</small>'); };
  let h=navBtn('careerMenu','Kariyer',rankName(r)+' · '+(p.xp||0).toLocaleString('tr-TR')+' TP'+(cl?' · '+cl+' ödül bekliyor':''),'star','car').replace('</button>',usBadge(cl)+'</button>')+
    navBtn('start','Hızlı Oyun','Serbest uçuş, Hızlı Savaş, üssü gez','bolt')+
    sub(navBtn('net','Çok Oyunculu','4 kişiye kadar · sesli sohbet','net'),'gr','4 kişiye kadar · sesli sohbet')+
    navBtn('us_hangar','Hangar',nAc+' hava aracı · boya · yük','hangar')+
    sub(navBtn('store','Mağaza',(bal.toLocaleString('tr-TR'))+' Akçe'+(kis?' · Yeni: Kış Harekâtı kaplamaları':''),'store'),'am',(bal.toLocaleString('tr-TR'))+' Akçe'+(kis?' · Yeni: Kış Harekâtı kaplamaları':''));
  el.innerHTML=h; tFocus=Math.min(tFocus,Math.max(0,titleItems().length-1)); titleFocus(tFocus); usRender(); }; },navRender);
titleAct=HOOK.wrap('titleAct','ekran/us-ekrani#_usAct',function(next){ return function(act){ if(state!=='menu') return;
  if(act==='us_hangar'){ if(PLAY.mode==='quick') return next('q_hangar'); return next('c_hangar'); }
  if(act==='us_fly'){ playMode('career'); const pl=usFlyPlan();
    if(pl.lesson){ if(typeof schStart==='function'){ toast('✈ İlk adım: '+pl.lesson.n+' dersi — belgeni al, uçaklar açılsın','#b8ecff'); schStart(pl.lesson.id); return; } return next('c_school'); }
    if(pl.id&&pl.id!==selectedId){ selectedId=pl.id; try{ setAircraft(pl.id); }catch(e){} toast('✈ '+((AIRCRAFT[pl.id]||{}).name||pl.id)+' ile uçuyorsun (seçtiğin uçak henüz kilitli)','#b8ecff'); }
    return next('free'); }
  if(act==='us_ikmal'){ if(typeof odOpen==='function') odOpen('ik'); return; }
  if(act==='us_daily'){ if(typeof odOpen==='function') odOpen('go'); return; }
  return next.apply(this,arguments); }; },titleAct);
/* first level: one tap opens (capture, before the menu's "first tap selects") */
(function(){ const n=$('cNav'); if(n&&n.addEventListener) n.addEventListener('click',function(e){ if(!usOn()) return; const b=e.target.closest&&e.target.closest('.mitem'); if(!b||b.disabled) return;
  e.stopPropagation(); e.preventDefault&&e.preventDefault(); titleAct(b.dataset.act); },true); })();
/* V2.84: what UÇ does. Player report: the button "opened the same place" — a new career pilot has no licence, so the
   chosen aircraft was locked and UÇ only went to the hangar. Now: the chosen aircraft if it can fly; otherwise the best
   one that can; with no licence at all, the next flight-school lesson (that is what opens the aircraft). */
const US_PREF=['kaan','hurjet','kizilelma','akinci','tb3','anka3','aksungur','anka','tb2','hurkus'];
function usCanFly(id){ const m=PLAY.mode; PLAY.mode='career'; try{ return !!AIRCRAFT[id]&&!rankLocked(id); }catch(e){ return false; } finally{ PLAY.mode=m; } }
function usFlyPlan(){ if(usCanFly(selectedId)) return {id:selectedId};
  const id=US_PREF.concat(Object.keys(AIRCRAFT)).find(usCanFly); if(id) return {id:id};
  let L=null; try{ const s=schState(); L=LESSONS.find(function(x){ return x.veh==='air'&&!s[x.id]; })||LESSONS.find(function(x){ return !s[x.id]; }); }catch(e){}
  return L?{lesson:L}:{id:selectedId}; }
/* ---- the right column, the event card, the fly button */
function usBuild(){ const c=$('titleC'); if(!c||$('usSide')||!document.createElement) return; const mk=function(id,cls,tag){ const d=document.createElement(tag||'div'); d.id=id; d.className=cls; c.appendChild(d); return d; };
  mk('usSide','us-side ui','aside').addEventListener('click',function(e){ const b=e.target.closest('[data-us]'); if(b) titleAct(b.dataset.us); });
  mk('usLinks','us-links ui').addEventListener('click',function(e){ const b=e.target.closest('[data-us]'); if(b) titleAct(b.dataset.us); });
  const ev=mk('usEv','us-ev ui','button'); ev.type='button'; ev.addEventListener('click',function(e){ const d=e.target.closest('[data-i]'); if(d){ e.stopPropagation(); US.ev=+d.dataset.i; usEvShow(); return; } const it=US.evL[US.ev]; if(it&&it.go) it.go(); });
  const fl=mk('usFly','us-fly ui'); fl.addEventListener('click',function(e){ const b=e.target.closest('[data-us]'); if(b) titleAct(b.dataset.us); }); }
function usTaskLine(t){ const m=t.k==='flightSec'||t.k==='heliSec'?60:t.k==='dist'?1000:1, v=Math.floor(t.v/m), need=Math.round(t.need/m);
  return '<li class="'+(t.done?'ok':'')+'"><span class="ck">'+(t.done?'✓':'○')+'</span><span class="tx">'+usEsc(t.txt)+(!t.done&&need>1?' <small>'+v+'/'+need+'</small>':'')+'</span><b>+'+t.xp+'</b></li>'; }
function usSezonHtml(){ if(typeof szCur!=='function') return ''; const S=szCur(); if(!S) return ''; const z=szState(), lv=szLevel(z), top=lv>=S.lv, inLv=top?SZ_SP:(z.sp||0)%SZ_SP, nx=top?null:szTrack(S)[lv];
  const rw=nx&&nx.free?(nx.free.tp?'+'+nx.free.tp+' TP':nx.free.emb?'amblem':nx.free.boya?'sezon boyası':''):'';
  const name='SEZON '+SEZONLAR.indexOf(S), days=szDays(szT(S.bit)-Date.now()), cl=usClaim();
  return '<button class="us-card us-sz" type="button" data-us="c_sezon"><div class="uh"><span>HAREKÂT KARTI · '+name+'</span><b class="am">SEVİYE '+lv+'</b></div>'+
    '<div class="ubar"><i style="width:'+Math.round(inLv/SZ_SP*100)+'%"></i></div><div class="uf"><span>'+(top?'Son seviye':inLv+' / '+SZ_SP+' SP')+'</span><span>'+(cl?'<b class="am">'+cl+' ödül al</b>':rw?'Sonraki: '+rw:'')+'</span></div><div class="uf us-d">'+days+' gün kaldı</div>'+(cl?'<i class="dot"></i>':'')+'</button>'; }
function usRender(){ if(!usOn()) return; usBuild(); try{ akUiRefresh(); }catch(e){} const side=$('usSide'); if(!side) return;
  let tasks=''; try{ const X=tasksNow(), L=X.daily, n=L.filter(function(t){ return t.done; }).length;
    tasks='<button class="us-card us-tk" type="button" data-us="career"><div class="uh"><span>BUGÜNÜN GÖREVLERİ</span><b class="gr">'+n+' / '+L.length+'</b></div><ul>'+L.map(usTaskLine).join('')+'</ul></button>'; }catch(e){}
  let gd='', ik=''; try{ const s=goState(); gd='<button class="us-rw'+(s.taken?'':' hot')+'" type="button" data-us="us_daily"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z"/></svg><span><b>Günlük ödül</b><small>'+(s.taken?'Alındı · yarın':s.day+'. gün · +'+s.tp+' TP al')+'</small></span>'+(s.taken?'':'<i class="dot"></i>')+'</button>'; }catch(e){}
  try{ const r=akIkReady(); ik='<button class="us-rw'+(r?' hot':'')+'" type="button" data-us="us_ikmal"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/></svg><span><b>İkmal sandığı</b><small>'+(r?'Hazır · aç':akDur(akIkLeft())+' sonra')+'</small></span>'+(r?'<i class="dot"></i>':'')+'</button>'; }catch(e){}
  side.innerHTML=tasks+usSezonHtml()+'<div class="us-rws">'+gd+ik+'</div>';
  const lk=$('usLinks'); if(lk) lk.innerHTML='<button type="button" data-us="guide">Rehber</button><button type="button" data-us="notes">Yenilikler · '+GAME_VERSION+'</button><button type="button" data-us="records">Rekorlar</button>';
  const fl=$('usFly'); if(fl){ const pl=usFlyPlan(), a=AIRCRAFT[pl.id||selectedId]||{name:selectedId}, L=pl.lesson, ac=L&&AIRCRAFT[L.ac];
    fl.innerHTML=(L?'<button class="us-ac" type="button" data-us="c_school"><span class="k">İLK ADIM · EĞİTİM</span><b>Ders: '+usEsc(L.n)+' ›</b><small>'+usEsc(ac?ac.name:'')+' · belgeni al, uçaklar açılsın</small></button>':
      '<button class="us-ac" type="button" data-us="us_hangar"><span class="k">UÇAK · SERBEST UÇUŞ · BAŞLANGIÇ</span><b>'+usEsc(a.name)+' ›</b><small>'+(pl.id!==selectedId?'Seçtiğin '+usEsc((AIRCRAFT[selectedId]||{}).short||'uçak')+' kilitli · bununla uçarsın':(START_TXT[startPick]||'')+' · '+usEsc(loadSummary(pl.id)))+'</small></button>')+
      '<button class="us-go" type="button" data-us="us_fly"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M7 5l12 7-12 7z"/></svg>UÇ</button>'; }
  usEvList(); usEvShow(); }
/* ---- event card */
function usEvList(){ const L=[], S=typeof szCur==='function'?szCur():null;
  if(typeof szBayram==='function'&&szBayram()) L.push({img:'sezon',k:'BAYRAM ETKİNLİĞİ · BUGÜN',t:'Bayram: her şey 2×',d:'Bugün sezon puanı ve Akçe iki kat sayılır.',go:function(){ titleAct('c_sezon'); }});
  if(typeof entOwns==='function'&&!entOwns('paket_kis')) L.push({img:'kis',k:'MAĞAZA · YENİ',t:'Kış Harekâtı kaplamaları',d:'Kar beyazı, Buzul, Kutup gecesi. '+(typeof akPrice==='function'?akPrice('paket_kis'):900)+' Akçe ya da tanıtım izle, 24 saat dene.',go:function(){ if(typeof magOpen==='function') magOpen('paket_kis'); }});
  if(typeof entOwns==='function'&&!entOwns('gece')) L.push({img:'gece',k:'GÖREV PAKETİ',t:'Gece Görev Paketi',d:'Beş gece görevi, NVG ve termal kamera. İlki ücretsiz.',go:function(){ titleAct('c_gece'); }});
  if(S) L.push({img:'sezon',k:'HAREKÂT KARTI · '+szDays(szT(S.bit)-Date.now())+' GÜN KALDI',t:S.n,d:'Oyna, sezon puanı topla, seviye atla, ödülleri al.',go:function(){ titleAct('c_sezon'); }});
  L.push({img:'tarih',k:'AKÇE',t:'Akçe kazan, mağazada harca',d:'Görev, günlük ödül ve ikmal sandığından Akçe gelir. Kaplama, paket ya da uçak al.',go:function(){ if(typeof magOpen==='function') magOpen(); }});
  US.evL=L; if(US.ev>=L.length) US.ev=0; }
function usEvShow(){ const el=$('usEv'); if(!el) return; const it=US.evL[US.ev]; if(!it){ el.classList.add('hidden'); return; } el.classList.remove('hidden');
  el.innerHTML='<span class="ei" style="background-image:url(assets/tanitim/'+it.img+'.webp)"></span><span class="et"><small>'+usEsc(it.k)+'</small><b>'+usEsc(it.t)+'</b><span>'+usEsc(it.d)+'</span></span>'+
    '<span class="edots">'+US.evL.map(function(x,i){ return '<i data-i="'+i+'"'+(i===US.ev?' class="on"':'')+'></i>'; }).join('')+'</span>';
  el.setAttribute('aria-label',it.t); }
setInterval(function(){ try{ if(state!=='menu'||menuMode!=='title'||!usOn()) return; if(US.evL.length>1){ US.ev=(US.ev+1)%US.evL.length; usEvShow(); } US.t++; if(US.t%5===0) usRender(); }catch(e){} },7000);
/* fresh numbers whenever the menu shows */
refreshTitle=HOOK.wrap('refreshTitle','ekran/us-ekrani#_usTitle',function(next){ return function(){ const r=next.apply(this,arguments); try{ usRender(); }catch(e){} return r; }; },refreshTitle);
/* keys on the base screen */
INPUT.on('keydown',function(e){ if(state!=='menu'||menuMode!=='title'||!usOn()||(typeof anyModalOpen==='function'&&anyModalOpen())) return; const ae=document.activeElement; if(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName||'')) return;
  if(e.code==='KeyG'){ e.preventDefault(); titleAct('us_daily'); } else if(e.code==='KeyH'){ e.preventDefault(); titleAct('us_hangar'); } },false,'ekran/us-ekrani','menü');
titleHints=HOOK.wrap('titleHints','ekran/us-ekrani#_usHints',function(next){ return function(){ next(); const h=$('cHint'); if(!h||!usOn()||lastIn!=='kb') return;
  h.innerHTML='<span><kbd>↑</kbd><kbd>↓</kbd>Seç</span><span><kbd>Enter</kbd>Aç</span><span><kbd>G</kbd>Günlük ödül</span><span><kbd>H</kbd>Hangar</span><span class="v">'+GAME_VERSION+'</span>'; }; },titleHints);
try{ if(typeof state!=='undefined'&&state==='menu') navRender(); }catch(e){}
