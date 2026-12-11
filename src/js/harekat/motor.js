/* ------------------------------------------------------------------ V3.36: Harekât motoru H1 — tek motor
   Kızıl Elma (gorev/kampanya.js) ve Gece paketi (gorev/gece-paketi.js) bugüne kadar ekranı, kilidi, yıldızı, kaydı, ödülü,
   madalyayı ve başlatmayı ayrı ayrı yazıyordu. Bunların hepsi artık burada bir kez yazılı; bir harekât yalnız veridir
   (şema: harekat/sema.js):
       hrmKaydet({kod:'mavivatan', ad:'Mavi Vatan', kayit:'mavi', sira:true, madalya:{…}, menu:{…}, bolumler:[…]})
   Kaydedilen harekât kendiliğinden ekran (liste + ayrıntı), kilit nedeni ve yolu (sıra, mağaza ürünü, ehliyet), yıldız,
   ilerleme kaydı (stats.<kayit>, hesaptakiyle aynı yerde), ilk tamamlama TP'si (yalnız kariyer), bitiş telsizi, madalya,
   gece ortamı ve menü satırı alır.
   Bu sürümde motora henüz harekât kaydedilmedi: Kızıl Elma ve Gece eski kodlarıyla çalışmaya devam eder, oyuncu fark görmez.
   V3.37 (H2) ikisini bu motora taşır; kayıtlı yıldızlar aynı anahtarlarda (camp, gece) durduğu için kaybolmaz. */
const HRM={L:[], red:[], run:null, sel:0, kod:null, pending:null, keep:null};
function hrmGet(kod){ return HRM.L.find(function(H){ return H.kod===kod; })||null; }
function hrmKaydet(H){ const r=hrkDogrula(H,false);
  if(!r.tamam){ HRM.red=HRM.red.filter(function(x){ return x.kod!==(H&&H.kod); }).concat([{kod:H&&H.kod,ad:H&&H.ad,hatalar:r.hatalar}]); console.warn('[AyYildiz] harekât oyuna alınmadı:',H&&H.kod,r.hatalar); return false; }
  H.bolumler.forEach(function(c,i){ c.ix=i; }); HRM.L=HRM.L.filter(function(x){ return x.kod!==H.kod; }).concat([H]); hrmMadalya(H); return true; }
/* ---- ilerleme: stats.<kayit> = { bölümId: yıldız } */
function hrmProg(H){ const st=accProfile().stats||{}; return Object.assign({},st[H.kayit]||{}); }
function hrmStars(H,id){ return hrmProg(H)[id]||0; }
function hrmDoneN(H){ const P=hrmProg(H); return H.bolumler.filter(function(c){ return P[c.id]>0; }).length; }
function hrmStarN(H){ const P=hrmProg(H); return H.bolumler.reduce(function(a,c){ return a+(P[c.id]||0); },0); }
function hrmSave(H,id,stars){ const P=hrmProg(H), first=!P[id]; if(stars>(P[id]||0)) P[id]=stars; const p=accProfile(), o={}; o[H.kayit]=P; accSetProfile({stats:Object.assign({},p.stats,o)}); return first; }
/* ---- kilitler: ürün, sıra, belge; her biri neden ve yol ile */
function hrmOwns(H){ return !H.urun||(typeof entOwns==='function'&&entOwns(H.urun)); }
function hrmUrunAd(H){ const s=typeof STORE!=='undefined'&&STORE.find(function(x){ return x.id===H.urun; }); return s?s.ad:H.ad; }
function hrmAracSec(ch){ const ok=function(id){ return typeof AIRCRAFT!=='undefined'&&AIRCRAFT[id]&&!(typeof rankLocked==='function'&&rankLocked(id)); };
  if(!ch.ac) return null; if(typeof selectedId!=='undefined'&&ch.ac.indexOf(selectedId)>=0&&ok(selectedId)) return selectedId; return ch.ac.find(ok)||null; }
function hrmNeden(H,i){ const c=H.bolumler[i]; if(!c) return null;
  if(!c.free&&!hrmOwns(H)) return {tur:'urun',t:'Bu '+(H.bolumAd||'bölüm').toLocaleLowerCase('tr')+' '+hrmUrunAd(H)+' içinde'};
  if(H.sira&&i>0&&!hrmStars(H,H.bolumler[i-1].id)) return {tur:'sira',t:'Önce "'+H.bolumler[i-1].n+'" tamamlanmalı'};
  if(c.heli&&typeof licHas==='function'&&!licHas('heli')) return {tur:'belge',t:((typeof LIC2!=='undefined'&&LIC2.heli&&LIC2.heli.n)||'Helikopter pilotluğu')+' gerekli',lic:'heli'};
  if(!c.heli&&!hrmAracSec(c)){ const k=typeof licFor==='function'?c.ac.map(function(id){ return licFor(id); }).filter(function(k){ return k&&typeof LIC2!=='undefined'&&LIC2[k]; })[0]:null;
    return {tur:'belge',t:(k?LIC2[k].n:'Uygun bir uçak')+' gerekli',lic:k||null}; }
  return null; }
function hrmAcik(H,i){ const w=hrmNeden(H,i); return !w||w.tur==='belge'; }   /* belgesi eksik bölüm görünür ve seçilir, başlatılamaz */
/* ---- başlat */
function hrmBaslat(kod,i){ const H=hrmGet(kod), ch=H&&H.bolumler[i]; if(!ch) return false;
  const w=hrmNeden(H,i); if(w){ toast('🔒 '+w.t,'#ffc24a'); if(w.tur==='urun'&&typeof magOpen==='function'){ hrmKapat(); magOpen(H.urun); } return false; }
  const d=hrkDogrula(Object.assign({},H,{bolumler:[ch]}),true); if(!d.tamam){ console.warn('[AyYildiz] harekât bölümü hatalı:',H.kod,ch.id,d.hatalar); toast('Bu bölüm şu an başlatılamıyor (hatalı tanım)','#ff8a5a'); return false; }
  hrmKapat(); try{ if(typeof CAMP!=='undefined') CAMP.run=null; if(typeof GP!=='undefined'){ GP.run=null; } }catch(e){}
  HRM.run={H:H,ch:ch}; const bas=H.ad+' '+(i+1)+': ';
  if(ch.heli){ ch._M=ch.M(); hmStart(ch._M.id); }
  else { const ac=hrmAracSec(ch); if(ac!==selectedId){ selectedId=ac; setAircraft(ac); toast('Bu '+(H.bolumAd||'bölüm').toLocaleLowerCase('tr')+' için '+AIRCRAFT[ac].short+' seçildi','#b8ecff'); }
    if(ch.mis){ ch._D=null; selectMission(ch.mis); preFlight('missions'); }
    else { const D=ch.D(); Object.assign(D,{id:H.kod+'_'+ch.id,kind:'dyn',sub:'air',cat:'dinamik',dur:Math.round(D.lim/60),name:bas+D.name}); ch._D=D;
      DYN.cur=D; MISSIONS.dyn.name=D.name; MISSIONS.dyn.desc=D.desc; MISSIONS.dyn.limit=D.lim; BMETA.dyn={xp:D.xp,dur:D.dur}; selectMission('dyn'); preFlight('missions'); } }
  (ch.pre||[]).forEach(function(l,k){ setTimeout(function(){ if(HRM.run&&HRM.run.ch===ch) radioSay(l,null,{force:true}); },1500+k*200); });
  return true; }
/* uçuştaki görev bu harekâtın mı */
function hrmHit(){ const r=HRM.run; if(!r||r.ch.heli) return false; const ch=r.ch;
  if(ch.mis) return typeof missionId!=='undefined'&&missionId===ch.mis; return !!(ch._D&&typeof missionId!=='undefined'&&missionId==='dyn'&&DYN.cur===ch._D); }
/* ---- gece ortamı (yalnız o bölüm için) */
function hrmGece(){ if(!HRM.keep) HRM.keep={tod:SETTINGS.tod||'day',vis:WX.vis||'off'}; SETTINGS.tod='night'; try{ todReset(); }catch(e){} WX.vis='nvg'; try{ visApply(); }catch(e){} }
function hrmGeriAl(){ if(!HRM.keep) return; SETTINGS.tod=HRM.keep.tod; WX.vis=HRM.keep.vis; HRM.keep=null; try{ todReset(); visApply(); }catch(e){} }
/* ---- bitiş: yıldız, telsiz, TP, madalya, sıradaki bölüm seçili açılır */
function hrmBitir(H,ch,ok,stars){ if(!ok){ toast((H.bolumAd||'Bölüm')+' başarısız — tekrar dene','#ff8a5a'); return false; }
  const first=hrmSave(H,ch.id,Math.max(1,stars|0)); if(ch.post) setTimeout(function(){ radioSay(ch.post,null,{force:true}); },2600);
  if(first&&typeof PLAY!=='undefined'&&PLAY.mode==='career'&&ch.bonusTP) try{ careerAdd(ch.bonusTP,null,H.ad+': '+ch.n); }catch(e){}
  const all=hrmDoneN(H)===H.bolumler.length, son=ch.ix===H.bolumler.length-1;
  toast(all&&first?'🏆 '+H.ad.toLocaleUpperCase('tr-TR')+' TAMAMLANDI'+(H.madalya?' · '+H.madalya.ad+' madalyası':''):'📜 '+(H.bolumAd||'Bölüm')+' '+(ch.ix+1)+' tamamlandı: '+ch.n+(first&&H.sira&&!son?' — sıradaki açıldı':''),'#ffd27a');
  if(all&&H.madalya) try{ const p=accProfile(), st=p.stats||{}, m=(st.medals||[]).slice(); if(m.indexOf(H.madalya.id)<0){ m.push(H.madalya.id); accSetProfile({stats:Object.assign({},st,{medals:m})}); } }catch(e){}
  HRM.pending={kod:H.kod,i:Math.min(H.bolumler.length-1,ch.ix+(son?0:1))}; return first; }
function hrmMadalya(H){ if(!H.madalya||typeof MEDALS==='undefined'||MEDALS.some(function(m){ return m[0]===H.madalya.id; })) return;
  MEDALS.push([H.madalya.id,H.madalya.ad,H.madalya.ne||(H.ad+' harekâtını tamamla'),function(st){ const P=st&&st[H.kayit]; return !!(P&&H.bolumler.every(function(c){ return P[c.id]>0; })); }]); }
/* ---- kancalar: bitiş, helikopter görevi, başka oyuna geçiş, gece, menüye dönüş */
endMission=HOOK.wrap('endMission','harekat/motor#_hrmEnd',function(next){ return function(ok){ const r0=HRM.run; let hit=false, st=0;
  if(r0&&typeof M!=='undefined'&&M&&!M.done&&hrmHit()){ hit=true; try{ st=bStarsFor(ok); }catch(e){ st=1; } }
  const r=next.apply(this,arguments); if(hit) hrmBitir(r0.H,r0.ch,ok,st); return r; }; },endMission);
hmById=HOOK.wrap('hmById','harekat/motor#_hrmHm',function(next){ return function(id){ const r=HRM.run; if(r&&r.ch.heli&&r.ch._M&&r.ch._M.id===id) return r.ch._M; return next.apply(this,arguments); }; },hmById);
hmEnd=HOOK.wrap('hmEnd','harekat/motor#_hrmHmEnd',function(next){ return function(win){ const r0=HRM.run, hit=r0&&r0.ch.heli&&typeof HM!=='undefined'&&HM.M&&HM.M===r0.ch._M&&!HM.ended, t=hit?HM.t:0;
  const r=next.apply(this,arguments); if(hit) hrmBitir(r0.H,r0.ch,win,win?(2+(t<r0.ch._M.lim*0.5?1:0)):0); return r; }; },hmEnd);
setupMission=HOOK.wrap('setupMission','harekat/motor#_hrmSetup',function(next){ return function(){ const hit=hrmHit(); if(!hit&&HRM.run&&!HRM.run.ch.heli){ HRM.run=null; hrmGeriAl(); }
  const r=next.apply(this,arguments); if(hit&&HRM.run.H.ortam&&HRM.run.H.ortam.gece){ hrmGece(); setTimeout(function(){ if(hrmHit()) toast('🌙 Gece görüş açık · termal için '+(typeof TOUCH!=='undefined'&&TOUCH.vis?'👁 düğmesi':'` tuşu'),'#b8ecff'); },2500); } return r; }; },setupMission);
misGo=HOOK.wrap('misGo','harekat/motor#_hrmMisGo',function(next){ return function(){ HRM.run=null; hrmGeriAl(); return next.apply(this,arguments); }; },misGo);
quickPlay=HOOK.wrap('quickPlay','harekat/motor#_hrmQuick',function(next){ return function(){ HRM.run=null; hrmGeriAl(); return next.apply(this,arguments); }; },quickPlay);
refreshTitle=HOOK.wrap('refreshTitle','harekat/motor#_hrmTitle',function(next){ return function(){ const r=next.apply(this,arguments);
  if(state==='menu'){ hrmGeriAl(); const p=HRM.pending; if(p){ HRM.pending=null; setTimeout(function(){ if(state==='menu'&&!anyModalOpen()) hrmAc(p.kod,p.i); },450); } } return r; }; },refreshTitle);
/* ---- ekran: Kızıl Elma ve Gece'nin aynı düzeni (liste + ayrıntı) */
function hrmUI(){ let el=$('hrmUI'); if(el||!document.createElement) return el;
  el=document.createElement('div'); el.id='hrmUI'; el.className='modal fs hidden campui hrmui';
  el.innerHTML='<button class="btn back" id="btnHrmX" type="button">← Geri</button><div class="campwrap"><header class="camphd"><p class="k" id="hrmUst"></p><h2 id="hrmAd"></h2><p class="csum" id="hrmSum"></p><div class="cbar"><i id="hrmBar"></i></div></header><div class="campgrid"><nav class="camplist" id="hrmList"></nav><section class="campdet" id="hrmDet"></section></div></div>';
  document.body.appendChild(el); MODALS.push('hrmUI');
  el.querySelector('#hrmList').addEventListener('click',function(e){ const b=e.target.closest('button[data-i]'); if(!b) return; HRM.sel=+b.dataset.i; hrmCiz(); });
  el.querySelector('#hrmDet').addEventListener('click',function(e){ if(e.target.closest('#hrmGo')) hrmBaslat(HRM.kod,HRM.sel);
    else if(e.target.closest('#hrmBuy')){ const H=hrmGet(HRM.kod); hrmKapat(); if(H&&typeof magOpen==='function') magOpen(H.urun); }
    else if(e.target.closest('[data-hrmlic]')){ const k=e.target.closest('[data-hrmlic]').dataset.hrmlic; hrmKapat(); if(typeof licOpen==='function') licOpen(k||undefined); } });
  el.querySelector('#btnHrmX').addEventListener('click',function(){ hrmKapat(); if(state==='menu') refreshTitle(); });
  return el; }
function hrmAc(kod,i){ const H=hrmGet(kod), el=hrmUI(); if(!H||!el) return false; closeModals(); HRM.kod=kod;
  if(i==null){ i=H.bolumler.findIndex(function(c,k){ const w=hrmNeden(H,k); return (!w||w.tur==='belge')&&!hrmStars(H,c.id); }); if(i<0) i=H.sira?H.bolumler.length-1:0; }
  HRM.sel=Math.max(0,Math.min(H.bolumler.length-1,i)); hrmCiz(); el.classList.remove('hidden'); return true; }
function hrmKapat(){ const el=$('hrmUI'); if(el) el.classList.add('hidden'); }
function hrmHedefler(ch){ try{ return ch.heli?ch.M().obj.map(function(o){ return o.n; }):ch.mis?((typeof BMETA!=='undefined'&&BMETA[ch.mis]&&BMETA[ch.mis].obj)||[]):ch.D().obj.map(function(o){ return o.n; }); }catch(e){ return []; } }
function hrmCiz(){ const H=hrmGet(HRM.kod); if(!H||!$('hrmList')) return; const P=hrmProg(H), n=hrmDoneN(H), N=H.bolumler.length, ba=H.bolumAd||'Bölüm';
  $('hrmUst').textContent=H.ust||'HAREKÂT'; $('hrmAd').textContent=H.ad.toLocaleUpperCase('tr-TR');
  $('hrmSum').textContent=n+' / '+N+' '+ba.toLocaleLowerCase('tr')+' · '+hrmStarN(H)+' / '+N*3+' ★'+(H.urun&&!hrmOwns(H)&&H.bolumler.some(function(c){ return c.free; })?' · ilk '+ba.toLocaleLowerCase('tr')+' ücretsiz':'');
  $('hrmBar').style.width=Math.round(n/N*100)+'%';
  $('hrmList').innerHTML=H.bolumler.map(function(c,i){ const w=hrmNeden(H,i), kilit=w&&w.tur!=='belge', s=P[c.id]||0;
    return '<button type="button" class="cch'+(i===HRM.sel?' on':'')+(kilit?' lock':'')+(s?' done':'')+'" data-i="'+i+'"><span class="cn">'+(kilit?(w.tur==='urun'?(H.ikonKilit||'🔒'):'🔒'):(s?'✓':i+1))+'</span><span class="ct"><b>'+c.n+'</b><small>'+c.sub+'</small></span>'+(s?starsHTML(s):'')+'</button>'; }).join('');
  const c=H.bolumler[HRM.sel], w=hrmNeden(H,HRM.sel), s=P[c.id]||0, objs=hrmHedefler(c);
  const veh=c.heli?((typeof HELI_DEF!=='undefined'&&HELI_DEF[c.heli]&&HELI_DEF[c.heli].name)||c.heli):c.ac.slice(0,4).map(function(id){ return AIRCRAFT[id]?AIRCRAFT[id].short:id; }).join(' · ');
  let alt;
  if(!w) alt='<button type="button" class="btn primary wide" id="hrmGo">'+(s?'▶ Tekrar oyna':'▶ Başlat')+'</button>';
  else if(w.tur==='urun') alt='<div class="gpbuy"><p>'+(H.ikonKilit||'🔒')+' '+w.t+'.</p><button type="button" class="btn primary wide" id="hrmBuy">Mağazada gör</button></div>';
  else if(w.tur==='belge') alt='<div class="hrklock"><p class="clock">🔒 '+w.t+'. Önce bu belgeyi al.</p><button type="button" class="btn wide" data-hrmlic="'+(w.lic||'')+'">Ehliyet ve Sertifikalar ›</button></div>';
  else alt='<p class="clock">🔒 '+w.t+'</p>';
  $('hrmDet').innerHTML='<p class="k">'+ba.toLocaleUpperCase('tr-TR')+' '+(HRM.sel+1)+' · '+c.sub.toLocaleUpperCase('tr-TR')+'</p><h3>'+c.n+'</h3>'+(s?'<div class="cst">'+starsHTML(s)+'</div>':'')+
    '<p class="cstory">'+c.story+'</p><div class="cobj"><b>Görevler</b><ul>'+objs.map(function(o){ return '<li>'+o+'</li>'; }).join('')+'</ul></div>'+
    '<p class="cveh"><b>Araç:</b> '+veh+(H.ortam&&H.ortam.gece?' · <b>Saat:</b> gece, gece görüş açık':'')+'</p><p class="crw">'+(typeof PLAY!=='undefined'&&PLAY.mode==='career'?'Ödül: görev TP\'si'+(c.bonusTP?' + ilk tamamlamada '+c.bonusTP+' TP':''):'Hızlı oyunda TP kazanılmaz; yıldızlar yine kaydedilir')+'</p>'+alt+
    (n===N?'<p class="cfin">🏆 '+H.ad+' tamamlandı'+(H.madalya?' — '+H.madalya.ad+' madalyası senin.':'.')+'</p>':''); }
/* ---- menü satırları: H.menu = {kariyer:true, hizli:true, ikon:'<path…/>', alt:'…', ne:'…'} */
navRender=HOOK.wrap('navRender','harekat/motor#_hrmNav',function(next){ return function(){ next(); const el=$('cNav'); if(!el||!HRM.L.length) return; let h=el.innerHTML, ch=false;
  HRM.L.forEach(function(H){ const m=H.menu; if(!m) return; let act=null, before=null;
    if(NAV.level==='career'&&m.kariyer){ act='h_'+H.kod+'_k'; before='data-act="c_missions"'; } else if(NAV.level==='start'&&m.hizli){ act='h_'+H.kod+'_q'; before='data-act="back"'; } else return;
    if(h.indexOf('data-act="'+act+'"')>=0) return; const k=h.indexOf(before); if(k<0) return; const j=h.lastIndexOf('<button',k);
    if(m.ikon) NAV_IC['h_'+H.kod]=m.ikon; const sub=hrmDoneN(H)+' / '+H.bolumler.length+' '+(H.bolumAd||'Bölüm').toLocaleLowerCase('tr')+(m.alt?' · '+m.alt:'');
    NAV_D[act]=[NAV.level==='career'?'KARİYER':'HIZLI OYUN',H.ad,m.ne||'',[],'Aç'];
    h=h.slice(0,j)+navBtn(act,H.ad,sub,m.ikon?'h_'+H.kod:'camp')+h.slice(j); ch=true; });
  if(ch){ el.innerHTML=h; tFocus=Math.min(tFocus,Math.max(0,titleItems().length-1)); titleFocus(tFocus); } }; },navRender);
titleAct=HOOK.wrap('titleAct','harekat/motor#_hrmAct',function(next){ return function(act){ const m=state==='menu'&&typeof act==='string'&&/^h_([a-z0-9_]+)_([kq])$/.exec(act);
  if(m&&hrmGet(m[1])){ playMode(m[2]==='k'?'career':'quick'); return hrmAc(m[1]); } return next.apply(this,arguments); }; },titleAct);
/* ---- yönetici: Oyun ayarları → Harekât denetimi (motordakiler, reddedilenler ve bugünkü iki harekâtın tam denetimi) */
function hrmDenetim(){ const R=[];
  HRM.L.forEach(function(H){ const d=hrkDogrula(H,true); R.push({ad:H.ad,n:H.bolumler.length,ba:H.bolumAd,hatalar:d.hatalar,uyarilar:d.uyarilar,motor:true}); });
  HRM.red.forEach(function(x){ R.push({ad:x.ad||x.kod,n:0,hatalar:x.hatalar,uyarilar:[],red:true}); });
  if(typeof CAMP_CH!=='undefined'&&!hrmGet('kizilelma')){ const d=hrkDogrula({kod:'kizilelma',ad:'Kızıl Elma',kayit:'camp',bolumler:CAMP_CH},true); R.push({ad:'Kızıl Elma',n:CAMP_CH.length,hatalar:d.hatalar,uyarilar:d.uyarilar}); }
  if(typeof GP_CH!=='undefined'&&!hrmGet('gece')){ const d=hrkDogrula({kod:'gece',ad:'Gece Görev Paketi',kayit:'gece',urun:'gece',bolumler:GP_CH,bolumAd:'Görev'},true); R.push({ad:'Gece Görev Paketi',n:GP_CH.length,ba:'Görev',hatalar:d.hatalar,uyarilar:d.uyarilar}); }
  return R; }
function hrmDenetimHtml(){ return '<div class="hrmden"><b>Harekât denetimi</b>'+hrmDenetim().map(function(r){ const ok=!r.hatalar.length;
  return '<div class="'+(ok?'ok':'bad')+'"><span>'+(ok?'✓':'✕')+' '+r.ad+(r.n?' · '+r.n+' '+(r.ba||'bölüm').toLocaleLowerCase('tr'):'')+(r.motor?' · motorda':r.red?' · oyuna alınmadı':' · eski kodda (V3.37\'de motora taşınacak)')+'</span>'+
    (r.hatalar.length?'<ul>'+r.hatalar.slice(0,8).map(function(t){ return '<li>'+String(t).replace(/</g,'&lt;')+'</li>'; }).join('')+'</ul>':'')+(r.uyarilar.length?'<small>'+r.uyarilar.length+' uyarı: '+String(r.uyarilar[0]).replace(/</g,'&lt;')+(r.uyarilar.length>1?' …':'')+'</small>':'')+'</div>'; }).join('')+'</div>'; }
admLoad=HOOK.wrap('admLoad','harekat/motor#_hrmAdm',function(next){ return function(t){ const r=next.apply(this,arguments);
  if(t==='game') try{ const sec=document.querySelector('#adminUI .admsec[data-t="game"]'); if(sec){ let d=sec.querySelector('.hrmden'); const x=document.createElement('div'); x.innerHTML=hrmDenetimHtml(); if(d) d.replaceWith(x.firstChild); else sec.appendChild(x.firstChild); } }catch(e){ console.warn('harekât denetimi',e); }
  return r; }; },admLoad);
