/* ------------------------------------------------------------------ Akçe: the store currency (V2.83)
   TP stays the career score (rank); Akçe is a second number that is spent. Both are earned by playing, never bought.
   • Earning (only in career play, like TP): 1 Akçe for every 10 TP; +15 a finished daily task, +60 a weekly task;
     +150 a promotion, +30 a medal; +40 every season level (+40 more with the Harekât Kartı); the daily reward and the
     İkmal sandığı give their own Akçe. On a national day ("bayram etkinliği") every Akçe counts twice.
   • Spending (store): kaplama packs, single paints of a pack, the Gece Görev Paketi, this season's Harekât Kartı, an
     aircraft before its rank, opening the İkmal sandığı early. Reklamsız and the Destekçi paketi stay Google Play only.
   • Kept in the profile (stats.akce), so it follows the account like TP. Products bought with Akçe live there too
     (stats.akce.al / boya / ucak) and count as owned everywhere entOwns() asks.
   • İkmal sandığı: every 6 hours a crate: TP, Akçe and one kaplama parçası; five pieces open a pack paint.
   • Günlük ödül (V2.69) becomes forgiving: a missed day no longer resets the week, it continues where it stopped. */
const AK_FIYAT={}; (STORE.tum||STORE).forEach(function(s){ if(s.fiyat&&s.fiyat.akce>0) AK_FIYAT[s.id]=s.fiyat.akce; });   /* V3.46: fiyat ürün kaydından (veri/urunler-veri.js) */
const AK_KART=1500, AK_BOYA=350, AK_IKMAL_HEMEN=60, AK_IKMAL_SURE=6*3600e3, AK_PARCA=5;
const AK_GUN=[10,10,15,15,20,25,60];
const AK={pend:0, pendT:0, pass:null};
function akIcon(){ return '<svg class="akic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#d9a63a" stroke="#ffe39a" stroke-width="1.4"/><circle cx="11" cy="12" r="5.2" fill="#8a5a12"/><circle cx="12.7" cy="12" r="4.3" fill="#d9a63a"/><path d="M16.4 9.6l.5 1.4 1.5.1-1.2.9.4 1.4-1.2-.8-1.2.8.4-1.4-1.2-.9 1.5-.1z" fill="#8a5a12"/></svg>'; }
function akFmt(n){ return Math.round(n||0).toLocaleString('tr-TR'); }
/* the wallet; a new one starts with 200 plus a "birikim" for what the pilot already played (TP / 20, at most 1 500) */
function akW(){ const p=accProfile(), st=p.stats||(p.stats={}); let w=st.akce;
  if(!w||typeof w!=='object'){ const bir=Math.min(1500,Math.floor((p.xp||0)/20)); w=st.akce={b:200+bir, top:200+bir, k:0, al:[], boya:[], ucak:[], ilk:200+bir}; }
  ['al','boya','ucak'].forEach(function(k){ if(!Array.isArray(w[k])) w[k]=[]; }); if(typeof w.b!=='number'||!isFinite(w.b)) w.b=0; return w; }   /* V3.06: a balance below 0 after two devices spent at once is kept (paid back by earnings), not reset to 0 */
function akBal(){ return akW().b; }
function akSave(){ try{ if(typeof careerSave==='function') careerSave(); }catch(e){} try{ akUiRefresh(); }catch(e){} try{ if(typeof usRender==='function'&&state==='menu') usRender(); }catch(e){} }
/* toasts are gathered for a moment so a landing + task + medal show one line */
function akToast(n,why){ AK.pend+=n; if(why) AK.why=why; clearTimeout(AK.pendT); AK.pendT=setTimeout(function(){ if(AK.pend>0) toast('🪙 +'+akFmt(AK.pend)+' Akçe'+(AK.why?' · '+AK.why:''),'#ffd27a'); AK.pend=0; AK.why=''; },1200); }
function akAdd(n,why,quiet){ n=Math.round(n||0); if(!(n>0)) return 0; if(typeof szBayram==='function'&&szBayram()) n*=2;
  const w=akW(); w.b+=n; w.top=(w.top||0)+n; if(!quiet) akToast(n,why); akSave(); return n; }
function akSpend(n,why){ const w=akW(); n=Math.round(n); if(!(n>0)||w.b<n){ toast('🪙 Yetersiz Akçe: '+akFmt(n-w.b)+' eksik — görev yap, günlük ödülü ve ikmali al','#ffc24a'); return false; }
  w.b-=n; akSave(); return true; }
/* TP gives Akçe: careerAdd is wrapped outside the quick-play guard, so only TP that really counted converts */
careerAdd=HOOK.wrap('careerAdd','ag/akce#_akAdd',function(next){ return function(xp,patch,why){ const p=accProfile(), x0=p.xp||0, r0=p.rank||0, m0=((p.stats||{}).medals||[]).length;
  const r=next.apply(this,arguments); const p2=accProfile(), dx=(p2.xp||0)-x0; if(!(dx>0)&&!(p2.rank>r0)) return r;
  const w=akW(); let n=0; w.k=(w.k||0)+dx; n+=Math.floor(w.k/10); w.k=w.k%10;
  if(patch&&patch.dailyDone) n+=15; if(patch&&patch.weeklyDone) n+=60;
  if((p2.rank||0)>r0) n+=150*((p2.rank||0)-r0);
  const m1=((p2.stats||{}).medals||[]).length; if(m1>m0) n+=30*(m1-m0);
  if(n>0) akAdd(n,(p2.rank||0)>r0?'terfi':why||''); return r; }; },careerAdd);
/* playing for a reward from the menu must count even when the last game was quick play (it earns nothing) */
function akCareer(fn){ const m=typeof PLAY!=='undefined'?PLAY.mode:null; if(m) PLAY.mode='career'; try{ return fn(); } finally{ if(m) PLAY.mode=m; } }
/* season levels */
if(typeof szAddSP==='function') szAddSP=HOOK.wrap('szAddSP','ag/akce#_akSz',function(next){ return function(n,why){ const z=szState(), lv0=szLevel(z); const r=next.apply(this,arguments); const dl=szLevel(szState())-lv0;
  if(dl>0){ const S=szCur(); akAdd(dl*(40+(szKart(S)?40:0)),'sezon seviyesi'); } return r; }; },szAddSP);
/* ---- owned through Akçe */
function akOwns(pid){ return akW().al.indexOf(pid)>=0; }
function akOwnsPaint(sid){ return akW().boya.indexOf(sid)>=0; }
entOwns=HOOK.wrap('entOwns','ag/akce#_akOwn',function(next){ return function(pid){ if(AK.pass&&pid===AK.pass) return true; try{ if(akOwns(pid)) return true; }catch(e){} return next.apply(this,arguments); }; },entOwns);
/* a single paint bought with Akçe goes through the pack check */
paintSet=HOOK.wrap('paintSet','ag/akce#_akPaint',function(next){ return function(id,sid){ const P=PSCHEMES.find(function(s){ return s.id===sid; });
  if(P&&P.p&&akOwnsPaint(P.id)){ AK.pass=P.p; try{ return next.apply(this,arguments); } finally{ AK.pass=null; } } return next.apply(this,arguments); }; },paintSet);
entTidyPaint=function(){ let ch=false; Object.keys(PAINT).forEach(function(id){ const P=PSCHEMES.find(function(s){ return s.id===PAINT[id]; }); if(P&&P.p&&!entOwns(P.p)&&!akOwnsPaint(P.id)){ PAINT[id]='std'; LIV.data[id]=null; ch=true; if(typeof liveryRefresh==='function') liveryRefresh(id); } });
  if(ch) try{ stSet('ayy-paint',JSON.stringify(PAINT)); }catch(e){} };
paintUI=HOOK.wrap('paintUI','ag/akce#_akPaintUI',function(next){ return function(){ next(); const el=$('hPaint'); if(!el||!el.querySelectorAll) return;
  Array.prototype.forEach.call(el.querySelectorAll('button[data-p]'),function(b){ if(!akOwnsPaint(b.dataset.p)) return; b.classList.remove('buy'); const sp=b.querySelector('span'); if(sp) sp.textContent=sp.textContent.replace(' 🛒',''); }); }; },paintUI);
/* aircraft opened early */
function akOwnsPlane(id){ return akW().ucak.indexOf(id)>=0; }
rankLocked=HOOK.wrap('rankLocked','ag/akce#_akRank',function(next){ return function(id){ try{ if(akOwnsPlane(id)) return false; }catch(e){} return next.apply(this,arguments); }; },rankLocked);
function akPlanePrice(id){ const need=RANK_LOCK[id]; if(need==null) return 0; const gap=Math.max(1,need-(accProfile().rank||0)); return 400+300*gap; }
/* ---- prices */
function akPrice(pid){ if(AK_FIYAT[pid]) return AK_FIYAT[pid]; if(/^kart_/.test(pid)) return AK_KART; return 0; }
function akBuy(pid){ const price=akPrice(pid), s=STORE.find(function(x){ return x.id===pid; }); if(!price||!s||entOwns(pid)) return false; if(!akSpend(price,s.ad)) return false;
  akW().al.push(pid); akSave(); toast('✓ '+s.ad+' senin · −'+akFmt(price)+' Akçe','#7dffb0'); try{ entTidyPaint(); if(typeof paintUI==='function') paintUI(); }catch(e){} try{ magRender(); }catch(e){} return true; }
function akBuyPaint(sid){ const P=PSCHEMES.concat(typeof VSCHEMES!=='undefined'?VSCHEMES:[]).find(function(s){ return s.id===sid; }); if(!P||!P.p||entOwns(P.p)||akOwnsPaint(sid)) return false; if(!akSpend(AK_BOYA,P.n)) return false;
  akW().boya.push(sid); akSave(); toast('🎨 '+P.n+' boyası senin · hangarda Boya\'dan seç','#7dffb0'); try{ if(typeof paintUI==='function') paintUI(); }catch(e){} try{ magRender(); }catch(e){} return true; }
function akBuyPlane(id){ const A=AIRCRAFT[id], price=akPlanePrice(id); if(!A||!price||akOwnsPlane(id)||!(RANK_LOCK[id]>(accProfile().rank||0))) return false; if(!akSpend(price,A.name)) return false;
  akW().ucak.push(id); akSave(); toast('✈ '+A.name+' açıldı · −'+akFmt(price)+' Akçe','#7dffb0'); try{ magRender(); }catch(e){} return true; }
/* ---- İkmal sandığı */
function akIk(){ const st=accProfile().stats||(accProfile().stats={}); let k=st.ikmal; if(!k||typeof k!=='object') k=st.ikmal={hazir:Date.now(), parca:0}; if(!(k.parca>=0)) k.parca=0; return k; }
function akIkLeft(ms){ return Math.max(0,(akIk().hazir||0)-(ms==null?Date.now():ms)); }
function akIkReady(ms){ return akIkLeft(ms)<=0; }
function akIkTarget(){ const k=akIk(); let P=k.hedef&&PSCHEMES.find(function(s){ return s.id===k.hedef; });
  if(!P||!P.p||entOwns(P.p)||akOwnsPaint(P.id)){ P=PSCHEMES.find(function(s){ return s.p&&!entOwns(s.p)&&!akOwnsPaint(s.id); })||null; k.hedef=P?P.id:null; } return P; }
function akIkContents(){ const k=akIk(), r=mulberry32(hashStr(String(accProfile().id||'p')+':'+Math.round((k.hazir||0)/1000)));
  return {tp:30+10*Math.floor(r()*5), akce:15+5*Math.floor(r()*6), parca:1}; }
function akIkTake(x2){ if(!akIkReady()) return null; const c=akIkContents(), m=x2?2:1;
  akCareer(function(){ careerAdd(c.tp*m,{ikmalAcilan:1},'İkmal sandığı'); }); akAdd(c.akce*m,'ikmal',true);
  const k=akIk(), P=akIkTarget();   /* read again: saving the career can reload the profile object */
  let got=null; if(P){ k.parca+=c.parca; if(k.parca>=AK_PARCA){ k.parca=0; akW().boya.push(P.id); got=P; k.hedef=null; akIkTarget(); } } else akAdd(20,'parça',true);
  k.hazir=Date.now()+AK_IKMAL_SURE; akSave();
  toast('📦 İkmal: +'+c.tp*m+' TP · +'+c.akce*m+' Akçe'+(P?' · kaplama parçası':'')+(x2?' (2×)':''),'#7dffb0'); if(got) toast('🎨 5 parça tamam: '+got.n+' kaplaması senin','#ffd27a');
  return c; }
function akIkNow(){ if(akIkReady()) return true; if(!akSpend(AK_IKMAL_HEMEN,'İkmal sandığı')) return false; akIk().hazir=Date.now(); akSave(); return true; }
function akDur(ms){ const m=Math.ceil(ms/60000), h=Math.floor(m/60); return h>0?h+' sa '+(m%60)+' dk':m+' dk'; }
/* ---- Günlük ödül: forgiving week, Akçe on every day */
goState=function(ms){ const st=accProfile().stats||(accProfile().stats={}), g=st.gunluk||{son:null,seri:0}, today=goToday(ms);
  const day=g.son===today?g.seri:(g.seri||0)%7+1, hafta=(g.hafta||1)+(g.son!==today&&(g.seri||0)===7?1:0);
  return {today:today, taken:g.son===today, day:day, tp:GO_TP[day-1], akce:AK_GUN[day-1], hafta:hafta}; };
goTake=function(x2,ms){ const s=goState(ms); if(s.taken) return 0; const st=accProfile().stats, m=x2?2:1, n=s.tp*m;
  st.gunluk={son:s.today, seri:s.day, hafta:s.hafta}; akCareer(function(){ careerAdd(n,{dailyLogin:1},'Günlük ödül'); }); akAdd(s.akce*m,'',true);
  if(s.day===7){ const k=akIk(), P=akIkTarget(); if(P){ k.parca+=1; if(k.parca>=AK_PARCA){ k.parca=0; akW().boya.push(P.id); k.hedef=null; toast('🎨 5 parça tamam: '+P.n+' kaplaması senin','#ffd27a'); } } akSave(); }
  toast('🎁 Günlük ödül: +'+n+' TP · +'+s.akce*m+' Akçe'+(x2?' (2×)':''),'#7dffb0'); return n; };
/* ---- one window for both rewards (design: "Günlük ödül ve İkmal sandığı") */
const OD={busy:false, t:0};
function odRender(){ const el=$('odBody'); if(!el) return; const only=OD.only; const s=goState(), ad=typeof adsOfferable==='function'&&adsOfferable(), no=typeof adsNoAds==='function'&&adsNoAds(), adl=no?'⭐ ':(typeof adsLabel==='function'?adsLabel():'');
  const days=GO_TP.map(function(v,i){ const d=i+1, got=s.taken?d<=s.day:d<s.day, now=!s.taken&&d===s.day, last=d===7;
    return '<div class="odd'+(got?' got':'')+(now?' now':'')+(last?' last':'')+'"><small>'+(now?'BUGÜN':d+'. gün')+'</small>'+(got?'<i>✓</i>':'')+'<b>'+v+'</b><em>TP</em><span>+'+AK_GUN[i]+' '+akIcon()+'</span>'+(last?'<span class="odp">+1 parça</span>':'')+'</div>'; }).join('');
  const P=akIkTarget(), k=akIk(), ready=akIkReady(), c=akIkContents();
  el.className='odbody'+(only?' one':''); el.innerHTML=(only==='ik'?'':'<section class="odg"><div class="odh"><h2>Günlük ödül</h2><span>Hafta '+s.hafta+' · '+s.day+'. gün</span></div>'+
    '<p class="odn">Bir gün kaçırsan da serin bozulmaz, kaldığın günden devam eder.</p><div class="oddays">'+days+'</div>'+
    (s.taken?'<p class="odok">✓ Bugünün ödülü alındı · yarın '+GO_TP[s.day%7]+' TP + '+AK_GUN[s.day%7]+' Akçe</p>':
      '<div class="odbtns"><button class="btn primary" type="button" data-od="go1">+'+s.tp+' TP · +'+s.akce+' Akçe al</button>'+(ad?'<button class="btn gold" type="button" data-od="go2">'+adl+'2× al</button>':'')+'</div>')+
    '<p class="odn">7. gün: '+GO_TP[6]+' TP, '+AK_GUN[6]+' Akçe ve bir kaplama parçası.</p></section>')+(only==='go'?'':
    '<section class="odi'+(ready?' ready':'')+'"><div class="odk">'+(ready?'İKMAL GELDİ':'SONRAKİ İKMAL')+'</div><h2>İkmal sandığı</h2>'+
    '<div class="odbox"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/></svg><div>'+
      (ready?'<span><b>+'+c.tp+' TP</b> · <b class="ak">+'+c.akce+' Akçe</b></span>':'<span>Hazır olmasına <b>'+akDur(akIkLeft())+'</b></span>')+
      (P?'<span>Kaplama parçası <b>'+k.parca+' / '+AK_PARCA+'</b></span><span class="odm">'+AK_PARCA+' parça = '+magEsc(P.n)+' kaplaması</span>':'<span class="odm">Bütün paket kaplamaları açık: parça yerine +20 Akçe</span>')+
    '</div></div>'+(P?'<div class="odbar"><i style="width:'+Math.round(k.parca/AK_PARCA*100)+'%"></i></div>':'')+
    '<div class="odbtns">'+(ready?'<button class="btn primary" type="button" data-od="ik1">Al</button>'+(ad?'<button class="btn gold" type="button" data-od="ik2">'+adl+'ikiye katla</button>':''):
      '<button class="btn" type="button" data-od="ikn">Hemen aç · '+AK_IKMAL_HEMEN+' Akçe</button>')+'</div>'+
    '<p class="odn">Her 6 saatte bir yeni ikmal · Akçen: <b class="ak">'+akFmt(akBal())+'</b></p></section>'); }
/* V2.84: each button opens its own card (Günlük ödül → the week, İkmal → the crate); odOpen() with nothing shows both */
function odOpen(which){ OD.only=which==='go'||which==='ik'?which:null; let el=$('odUI'); if(!el&&document.createElement){ el=document.createElement('div'); el.id='odUI'; el.className='modal hidden';
    el.innerHTML='<div class="card odcard"><button class="xbtn" type="button" id="odX" aria-label="Kapat">✕</button><div id="odBody" class="odbody"></div></div>'; document.body.appendChild(el); MODALS.push('odUI');
    el.querySelector('#odX').addEventListener('click',function(){ el.classList.add('hidden'); akUiRefresh(); });
    el.addEventListener('click',function(e){ const b=e.target.closest('button[data-od]'); if(!b||OD.busy) return; const a=b.dataset.od;
      const after=function(){ OD.busy=false; odRender(); akUiRefresh(); if(state==='menu') try{ navRender(); }catch(x){} };
      if(a==='go1'){ goTake(false); return after(); } if(a==='ik1'){ akIkTake(false); return after(); } if(a==='ikn'){ akIkNow(); return after(); }
      OD.busy=true; Array.prototype.forEach.call(el.querySelectorAll('button[data-od]'),function(x){ x.disabled=true; });
      adsReward(a==='go2'?'günlük ödül':'ikmal').then(function(ok){ if(ok){ if(a==='go2') goTake(true); else akIkTake(true); } after(); }); });
    clearInterval(OD.t); OD.t=setInterval(function(){ if(el&&!el.classList.contains('hidden')&&!OD.busy) odRender(); },30000); }
  if(!el) return false; odRender(); el.classList.remove('hidden'); GO.shown=goState().today; return true; }
/* the daily popup (gunluk-odul's timer calls goOpen) opens the new window */
goOpen=function(){ if(goState().taken) return false; return odOpen(akIkReady()?null:'go'); };
/* ---- store: prices, single paints, aircraft, how to earn */
function akStoreHtml(){
  let h='<div class="akhead">'+akIcon()+'<div><b>'+akFmt(akBal())+' Akçe</b><small>Oynayarak kazanılır, satın alınmaz</small></div><details class="aknasil"><summary>Nasıl kazanılır?</summary><ul>'+
    '<li>Her 10 TP = 1 Akçe (görev, uçuş, iniş… kariyer modunda)</li><li>Günlük görev +15 · haftalık görev +60</li><li>Günlük ödül: 10–60 Akçe</li><li>İkmal sandığı (6 saatte bir): 15–40 Akçe</li>'+
    '<li>Terfi +150 · madalya +30 · sezon seviyesi +40</li><li>Bayram günlerinde her Akçe 2×</li></ul></details></div>';
  return h; }
function akPlanesHtml(){ const rk=accProfile().rank||0, planes=Object.keys(RANK_LOCK).filter(function(id){ return AIRCRAFT[id]&&RANK_LOCK[id]>rk&&!akOwnsPlane(id); }); let h='';
  if(planes.length&&PLAY.mode!=='quick') h+='<div class="akrow"><h3>Uçağı erken aç</h3><p class="mgn">Rütbeni beklemeden kariyer hangarında aç.</p><div class="akplanes">'+planes.map(function(id){ const pr=akPlanePrice(id);
    return '<div class="akp"><b>'+magEsc(AIRCRAFT[id].name)+'</b><small>'+rankName(RANK_LOCK[id])+' rütbesinde açılır</small><button class="btn sm" type="button" data-akp="'+id+'"'+(akBal()<pr?' disabled':'')+'>'+akIcon()+akFmt(pr)+'</button></div>'; }).join('')+'</div></div>';
  return h; }
function akPackPaints(pid){ return PSCHEMES.filter(function(P){ return P.p===pid&&!akOwnsPaint(P.id); }); }
magRender=HOOK.wrap('magRender','ag/akce#_akMag',function(next){ return function(){ next(); const el=$('magBody'); if(!el||!el.querySelectorAll) return; const bal=akBal();
  if(el.insertAdjacentHTML){ el.insertAdjacentHTML('afterbegin',akStoreHtml()); const n=el.querySelector('.mgn'); if(n&&n.insertAdjacentHTML) n.insertAdjacentHTML('beforebegin',akPlanesHtml()); else el.insertAdjacentHTML('beforeend',akPlanesHtml()); }
  Array.prototype.forEach.call(el.querySelectorAll('.mgc[data-pid]'),function(c){ const pid=c.dataset.pid, pr=akPrice(pid), trial=!ENT.own[pid]&&!akOwns(pid)&&entTrialLeft(pid)>0, own=entOwns(pid)&&!trial, a=c.querySelector('.mga'); if(!a) return;
    if(own&&akOwns(pid)){ const ok=a.querySelector('.mgok'); if(ok) ok.textContent='✓ Sahipsin (Akçe ile)'; }
    if(pr&&!own&&a.insertAdjacentHTML) a.insertAdjacentHTML('afterbegin','<button class="btn primary akbuy" type="button" data-akb="'+pid+'"'+(bal<pr?' disabled':'')+'>'+akIcon()+akFmt(pr)+' Akçe ile al</button>'+(bal<pr?'<span class="akeks">'+akFmt(pr-bal)+' Akçe eksik</span>':''));
    const one=!own&&!entOwns(pid)&&akPackPaints(pid); if(one&&one.length&&c.insertAdjacentHTML&&a.insertAdjacentHTML) a.insertAdjacentHTML('afterend','<div class="aksingle"><small>Tek boya · '+AK_BOYA+' Akçe:</small>'+one.map(function(P){ return '<button class="btn sm ghost" type="button" data-aks="'+P.id+'"'+(bal<AK_BOYA?' disabled':'')+'><i style="background:'+P.sw+'"></i>'+magEsc(P.n)+'</button>'; }).join('')+'</div>'); });
  if(!STORE.some(function(x){ return /^kart_/.test(x.id); })&&typeof szCur==='function'&&szCur()&&szCur().hazirlik&&el.insertAdjacentHTML){ const N=szNext();
    el.insertAdjacentHTML('beforeend','<p class="mgn">Harekât Kartı ilk sezonla gelir'+(N?' ('+N.n+', '+N.bas.split('-').reverse().join('.')+')':'')+': o gün '+AK_KART+' Akçe ile de alınabilecek.</p>'); } }; },magRender);
(function(){ document.addEventListener&&document.addEventListener('click',function(e){ const t=e.target&&e.target.closest&&e.target.closest('#magBody button[data-akb],#magBody button[data-aks],#magBody button[data-akp]'); if(!t) return;
  if(t.dataset.akb) akBuy(t.dataset.akb); else if(t.dataset.aks) akBuyPaint(t.dataset.aks); else if(t.dataset.akp) akBuyPlane(t.dataset.akp); }); })();
/* ---- the balance on screen: a chip in the menu header (opens the store) */
function akUiRefresh(){ const c=$('cAkce'); if(c) c.innerHTML=akIcon()+'<b>'+akFmt(akBal())+'</b>'; }
(function(){ const pr=$('cProf'); if(!pr||!pr.parentNode||$('cAkce')||!document.createElement) return; const b=document.createElement('button'); b.type='button'; b.id='cAkce'; b.className='c-akce ui'; b.title='Akçe'; b.setAttribute('aria-label','Akçe: bakiye ve Akçe alma');
  b.addEventListener('click',function(){ if(state!=='menu') return; if(typeof akpOpen==='function') akpOpen(); else if(typeof magOpen==='function') magOpen(); });   /* V3.26: Akçe page, not the store */ if(pr.parentNode.insertBefore) pr.parentNode.insertBefore(b,pr); akUiRefresh(); })();
refreshTitle=HOOK.wrap('refreshTitle','ag/akce#_akTitle',function(next){ return function(){ const r=next.apply(this,arguments); try{ akUiRefresh(); }catch(e){} return r; }; },refreshTitle);
/* first look: the wallet is made the first time the menu shows, with a note about the birikim */
setTimeout(function(){ try{ const st=accProfile().stats||{}; if(st.akce) return; const w=akW(); akSave(); toast('🪙 Yeni: Akçe! '+akFmt(w.b)+' Akçe ile başlıyorsun · mağazada harca','#ffd27a'); }catch(e){} },6000);
