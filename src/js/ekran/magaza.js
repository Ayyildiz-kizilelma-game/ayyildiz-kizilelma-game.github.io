/* ------------------------------------------------------------------ store (V2.61, income route step 1)
   The game stays free and money never buys power: the store sells cosmetics and comfort. This step builds the store
   screen, the product list and owned products (entitlements); real payments come with Google Play in V2.89, ads in V2.62.
   • STORE: products. A pack unlocks paint schemes (PSCHEMES entries with p:'<product>'); a bundle contains other products.
   • Owned products: cloud table 'entitlements' (supabase/magaza.sql; a player can only read their own rows, only the
     server or an admin writes), cached on the device ('ayy-ent') so the paints stay on offline. Guests own nothing.
   • Hangar paint chips of packs show a cart; choosing one opens the store at that pack.
   • Admins can grant a product to themselves from the store to test (source 'yonetici'). */
NAV_IC.store='<path d="M4 8h16l-1.4 10.2a2 2 0 01-2 1.8H7.4a2 2 0 01-2-1.8L4 8z"/><path d="M8.5 8V6.5a3.5 3.5 0 017 0V8"/>';
NAV_D.store=['OYNA','Mağaza','Kaplama paketleri, reklamsız oyun ve destekçi paketi. Para güç satın almaz: yalnız görünüm ve rahatlık.',[],'Mağazayı aç'];
/* V3.46 (Mağaza M0): ürünler kodda değil, veri listesinde (veri/urunler-veri.js → URUNLER). STORE ve paket boyaları
   (PSCHEMES içindeki p:'<ürün>' kayıtları) bu listeden kurulur; Akçe fiyatı da kayıttan okunur (ag/akce.js → AK_FIYAT). */
const URUN_SINIF=['hava','deniz','kara','genel'], URUN_KAT=['kaplama','rahatlik','paket','gorev','sezon'], URUN_DURUM=['yayinda','taslak','kapali'];
function urunDogrula(U,liste){ const E=[], W=[], L=liste||URUNLER;
  if(!U||typeof U!=='object') return {tamam:false,hatalar:['ürün kaydı yok'],uyarilar:W};
  if(typeof U.kod!=='string'||!/^[a-z0-9_]{2,32}$/.test(U.kod)) E.push('kod geçersiz ('+U.kod+')');
  else if(L.filter(function(x){ return x&&x.kod===U.kod; }).length>1) E.push('kod iki kez kullanılmış: '+U.kod);
  if(!U.ad||typeof U.ad!=='string') E.push('ad yok'); if(!U.ne) W.push('açıklama yok'); if(!U.tur) W.push('etiket (tur) yok');
  if(URUN_SINIF.indexOf(U.sinif)<0) E.push('sınıf hava/deniz/kara/genel olmalı ('+U.sinif+')');
  if(URUN_KAT.indexOf(U.kategori)<0) E.push('kategori geçersiz ('+U.kategori+')');
  if(URUN_DURUM.indexOf(U.durum||'yayinda')<0) E.push('durum yayinda/taslak/kapali olmalı ('+U.durum+')');
  const F=U.fiyat||{}; if(F.akce!=null&&!(typeof F.akce==='number'&&F.akce>=0&&F.akce%1===0)) E.push('Akçe fiyatı tam sayı olmalı');
  if(F.play&&!/^[a-z0-9_.]{1,100}$/.test(F.play)) E.push('Google Play ürün kodu geçersiz ('+F.play+')');
  if(U.kategori==='kaplama'){
    if(!Array.isArray(U.varyantlar)||!U.varyantlar.length) E.push('kaplama paketinde boya (varyant) yok');
    else U.varyantlar.forEach(function(v,i){ if(!v||!/^[a-z0-9_]{2,32}$/.test(v.id||'')) E.push('boya '+(i+1)+': id geçersiz'); if(!v||!v.n) E.push('boya '+(i+1)+': ad yok');
      if(!v||!v.liv||!/^#[0-9a-f]{6}$/i.test(v.liv.color||'')) E.push('boya '+(i+1)+': renk (#rrggbb) yok');
      if(v&&v.id&&L.some(function(x){ return x!==U&&(x.varyantlar||[]).some(function(w){ return w.id===v.id; }); })) E.push('boya id başka üründe de var: '+v.id); });
    if(U.araclar!=='hepsi'&&!(Array.isArray(U.araclar)&&U.araclar.length)) E.push('araclar "hepsi" ya da araç listesi olmalı');
    else if(Array.isArray(U.araclar)) U.araclar.forEach(function(a){ const bilinen=U.sinif==='hava'?(typeof AIRCRAFT==='undefined'||AIRCRAFT[a]):(typeof VB_ARACLAR==='undefined'||VB_ARACLAR[U.sinif].some(function(x){ return x[0]===a; })); if(!bilinen) W.push('bilinmeyen araç: '+a); });
    if(U.sinif==='genel') E.push('kaplama paketinin sınıfı hava, deniz ya da kara olmalı'); }
  else if(U.varyantlar&&U.varyantlar.length) W.push('kaplama olmayan üründe boya var; kullanılmaz');
  if(U.kategori==='paket'){ if(!Array.isArray(U.icerir)||!U.icerir.length) E.push('paketin içi boş');
    else U.icerir.forEach(function(k){ if(k===U.kod) E.push('paket kendini içeriyor'); else if(!L.some(function(x){ return x&&x.kod===k; })) E.push('pakette bilinmeyen ürün: '+k); }); }
  ['yayin','bitis'].forEach(function(t){ if(U[t]&&!/^\d{4}-\d{2}-\d{2}$/.test(U[t])) E.push(t+' tarihi YYYY-AA-GG olmalı'); });
  if(U.yayin&&U.bitis&&U.yayin>U.bitis) E.push('bitiş, yayından önce');
  if(!F.akce&&!F.play&&U.kategori!=='sezon') W.push('fiyat yok: Akçe ile alınamaz, Google Play kodu da yok');
  return {tamam:!E.length,hatalar:E,uyarilar:W}; }
/* mağazada görünür mü: yayında ve tarih içinde; taslak yalnız yöneticiye */
function urunGorunur(U,t){ const d=U.durum||'yayinda', g=(t?new Date(t):new Date()).toISOString().slice(0,10);
  if(d==='kapali') return false; if(d==='taslak') return typeof accIsAdmin==='function'&&!!accIsAdmin();
  return !(U.yayin&&g<U.yayin)&&!(U.bitis&&g>U.bitis); }
const URUN_RED=[];
function urunMagaza(U){ return {id:U.kod, ad:U.ad, tur:U.tur||'', ne:U.ne||'', icerir:U.icerir, sinif:U.sinif, kategori:U.kategori, fiyat:U.fiyat||{}, deneme:!!U.deneme, durum:U.durum||'yayinda', u:U}; }
const VSCHEMES=[];   /* V3.47: gemi ve kara aracı boyaları (uçak boya listesi PSCHEMES'e karışmaz): {id,n,p,liv,sw,cls:'deniz'|'kara',araclar} */
const STORE=[]; Object.defineProperty(STORE,'tum',{value:[],enumerable:false});   /* STORE: görünür ürünler; STORE.tum: geçerli bütün ürünler (alınmış ama kapalı olanlar dahil) */
function urunKur(L){ const liste=L||URUNLER; STORE.length=0; STORE.tum.length=0; URUN_RED.length=0; VSCHEMES.length=0;
  for(let i=PSCHEMES.length-1;i>=0;i--) if(PSCHEMES[i].p&&!PSCHEMES[i].sz) PSCHEMES.splice(i,1);
  liste.forEach(function(U){ const d=urunDogrula(U,liste); if(!d.tamam){ URUN_RED.push({ad:(U&&(U.ad||U.kod))||'?',hatalar:d.hatalar}); console.warn('[AyYildiz] ürün alınmadı',U&&U.kod,d.hatalar); return; }
    const S=urunMagaza(U); STORE.tum.push(S); if(urunGorunur(U)) STORE.push(S);
    (U.kategori==='kaplama'?U.varyantlar:[]).forEach(function(v){ const P={id:v.id,n:v.n,r:0,p:U.kod,liv:v.liv,sw:v.sw||v.liv.color}; if(U.sinif==='hava'||U.sinif==='genel') PSCHEMES.push(P); else VSCHEMES.push(Object.assign(P,{cls:U.sinif,araclar:U.araclar})); }); }); }
urunKur();
function urunBul(pid){ return STORE.find(function(s){ return s.id===pid; })||STORE.tum.find(function(s){ return s.id===pid; }); }
const ENT={own:{}, from:'yok', busy:false};
try{ const c=JSON.parse(stGet('ayy-ent')||'null'); if(c&&c.own) ENT.own=c.own; }catch(e){}
function entSave(){ try{ stSet('ayy-ent',JSON.stringify({own:ENT.own,t:Date.now()})); }catch(e){} }
/* owned = bought directly or inside an owned bundle */
/* V2.62: a pack can also be tried for 24 hours after a rewarded ad (ENT.trial: product → end time, this device only) */
ENT.trial={}; try{ const t=JSON.parse(stGet('ayy-ent-dene')||'{}'); if(t&&typeof t==='object') ENT.trial=t; }catch(e){}
function entTrialLeft(pid){ return Math.max(0,(ENT.trial[pid]||0)-Date.now()); }
function entTrial(pid){ ENT.trial[pid]=Date.now()+24*3600e3; try{ stSet('ayy-ent-dene',JSON.stringify(ENT.trial)); }catch(e){} if(typeof paintUI==='function') paintUI(); magRender();
  toast('🎨 '+((urunBul(pid)||{}).ad||'Paket')+' 24 saat açık: hangarda Boya\'dan seç','#7dffb0'); }
setInterval(function(){ let ch=false; Object.keys(ENT.trial).forEach(function(k){ if(ENT.trial[k]<=Date.now()){ delete ENT.trial[k]; ch=true; } });
  if(ch){ try{ stSet('ayy-ent-dene',JSON.stringify(ENT.trial)); }catch(e){} entTidyPaint(); if(typeof paintUI==='function') paintUI(); magRender(); } },60000);
function entOwns(pid){ if(ENT.own[pid]||entTrialLeft(pid)>0) return true; return STORE.tum.concat(STORE).some(function(s){ return s.icerir&&s.icerir.indexOf(pid)>=0&&ENT.own[s.id]; }); }
function entSet(list){ const o={}; (list||[]).forEach(function(r){ if(r&&r.product) o[r.product]=r.source||'play'; }); ENT.own=o; entSave(); entTidyPaint(); if(typeof paintUI==='function') paintUI(); magRender(); }
/* a paint of a pack the player does not own (signed out, refund) goes back to standard */
function entTidyPaint(){ let ch=false; Object.keys(PAINT).forEach(function(id){ const P=PSCHEMES.find(function(s){ return s.id===PAINT[id]; }); if(P&&P.p&&!entOwns(P.p)){ PAINT[id]='std'; LIV.data[id]=null; ch=true; if(typeof liveryRefresh==='function') liveryRefresh(id); } });
  if(ch) try{ stSet('ayy-paint',JSON.stringify(PAINT)); }catch(e){} }
function entPull(){ if(!ACC||!ACC.sb||!ACC.user) return Promise.resolve(); ENT.busy=true;
  return Promise.resolve().then(function(){ return ACC.sb.from('entitlements').select('product,source'); }).then(function(r){ if(r.error) throw r.error; ENT.from='bulut'; entSet(r.data); })
    .catch(function(e){ ENT.from='hata'; console.warn('ürünler okunamadı',e&&e.message||e); }).then(function(){ ENT.busy=false; }); }
function entIsSupporter(){ return entOwns('destekci'); }
function magEsc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
function magSw(pid){ return PSCHEMES.concat(VSCHEMES).filter(function(P){ return P.p===pid; }).map(function(P){ return '<i title="'+magEsc(P.n)+'" style="background:'+P.sw+(P.liv&&P.liv.camo2?';box-shadow:inset -7px -7px 0 '+P.liv.camo2:'')+'"></i>'; }).join(''); }
function magRender(){ const el=$('magBody'); if(!el) return; const admin=typeof accIsAdmin==='function'&&accIsAdmin()&&ACC.user;
  el.innerHTML=STORE.map(function(s){ const own=entOwns(s.id), trial=!ENT.own[s.id]&&entTrialLeft(s.id)>0, canTry=!own&&!s.icerir&&magSw(s.id)&&typeof adsOfferable==='function'&&adsOfferable(), sw=s.icerir?s.icerir.map(magSw).join(''):magSw(s.id);
    return '<div class="mgc'+(own?' own':'')+(MAG.focus===s.id?' fx':'')+'" data-pid="'+s.id+'"><div class="mgh"><b>'+magEsc(s.ad)+'</b><small>'+magEsc(s.tur)+'</small></div>'+
      (sw?'<div class="mgsw">'+sw+'</div>':'')+'<p>'+magEsc(s.ne)+'</p><div class="mga">'+
      (trial?'<span class="mgok">⏳ Deneme: '+Math.ceil(entTrialLeft(s.id)/3600e3)+' saat kaldı</span>':own?'<span class="mgok">✓ Sahipsin</span>':'<button class="btn" type="button" disabled title="Google Play satın alımı V2.89 ile gelecek">Yakında · Google Play</button>')+
      (canTry?'<button class="btn ghost" type="button" data-trial="'+s.id+'">'+adsLabel()+'24 saat dene</button>':'')+(admin&&!own?'<button class="btn ghost" type="button" data-grant="'+s.id+'">Kendime tanımla (deneme)</button>':'')+'</div></div>'; }).join('')+
    '<p class="mgn">'+(ACC&&ACC.user?'Sahip olduğun ürünler hesabına bağlı; her cihazda giriş yapınca gelir.':'Satın alınan ürünler hesaba bağlanır; misafir oyuncular için mağaza yalnız tanıtım.')+
    ' Ödeme yalnız Google Play uygulamasından yapılabilecek. Para güç satın almaz: uçaklar ve silahlar ilerledikçe açılır.</p>'+
    (typeof ADS!=='undefined'&&((ADS.native&&!ADS.house)||ADS.sim)?'<p class="mgn"><button class="btn ghost" type="button" data-adpref="1">Reklam tercihleri</button></p>':'');
  const f=el.querySelector('.fx'); if(f&&f.scrollIntoView) try{ f.scrollIntoView({block:'center'}); }catch(e){} }
const MAG={focus:null};
function magGrant(pid){ if(!ACC||!ACC.sb||!ACC.user||!accIsAdmin()) return;
  Promise.resolve().then(function(){ return ACC.sb.from('entitlements').insert({user_id:ACC.user.id, product:pid, source:'yonetici'}); }).then(function(r){ if(r.error) throw r.error; toast('Tanımlandı: '+(STORE.find(function(s){ return s.id===pid; })||{}).ad,'#7dffb0'); return entPull(); })
    .catch(function(e){ toast('Tanımlanamadı: '+(e&&e.message||e),'#ff6a5a'); }); }
function magOpen(focus){ MAG.focus=focus||null; let el=$('magUI'); if(!el&&document.createElement){ el=document.createElement('div'); el.id='magUI'; el.className='modal hidden';
    el.innerHTML='<div class="card wide relcard magcard"><button class="xbtn" type="button" id="magX" aria-label="Kapat">✕</button><h2>Mağaza</h2><div class="relbody magbody" id="magBody"></div></div>';
    document.body.appendChild(el); MODALS.push('magUI');
    el.querySelector('#magX').addEventListener('click',function(){ el.classList.add('hidden'); });
    el.querySelector('#magBody').addEventListener('click',function(e){ const b=e.target.closest('button[data-grant]'); if(b) magGrant(b.dataset.grant);
      const t=e.target.closest('button[data-trial]'); if(t&&typeof adsReward==='function'){ t.disabled=true; adsReward('kaplama').then(function(ok){ if(ok) entTrial(t.dataset.trial); else magRender(); }); }
      const a=e.target.closest('button[data-adpref]'); if(a&&typeof adsPrefOpen==='function') adsPrefOpen(); }); }
  if(!el) return; magRender(); el.classList.remove('hidden'); if(ACC&&ACC.user) entPull(); }
/* hangar: pack paints show a cart and open the store */
paintSet=HOOK.wrap('paintSet','ekran/magaza#_mgPaint',function(next){ return function(id,sid){ const P=PSCHEMES.find(function(s){ return s.id===sid; });
  if(P&&P.p&&!entOwns(P.p)){ magOpen(P.p); return; } return next(id,sid); }; },paintSet);
paintUI=HOOK.wrap('paintUI','ekran/magaza#_mgPaintUI',function(next){ return function(){ next(); const el=$('hPaint'); if(!el||!el.querySelectorAll) return;
  Array.prototype.forEach.call(el.querySelectorAll('button[data-p]'),function(b){ const P=PSCHEMES.find(function(s){ return s.id===b.dataset.p; }); if(P&&P.p&&!entOwns(P.p)){ b.classList.add('buy'); const sp=b.querySelector('span'); if(sp&&sp.textContent.indexOf('🛒')<0) sp.textContent+=' 🛒'; } }); }; },paintUI);
/* the store in the main menu, after the guide */
navRender=HOOK.wrap('navRender','ekran/magaza#_mgNav',function(next){ return function(){ next(); if(NAV.level!=='root') return; const el=$('cNav'); if(!el) return; const h=el.innerHTML; if(h.indexOf('data-act="store"')>=0) return;
  let k=h.indexOf('data-act="guide"'); if(k<0) k=h.indexOf('data-act="notes"'); if(k<0) return; const j=h.indexOf('</button>',k)+9;
  el.innerHTML=h.slice(0,j)+navBtn('store','Mağaza','Kaplamalar · reklamsız · destekçi','store')+h.slice(j); }; },navRender);
titleAct=HOOK.wrap('titleAct','ekran/magaza#_mgAct',function(next){ return function(act){ if(act==='store'&&state==='menu') return magOpen(); return next(act); }; },titleAct);
/* owned products follow the account */
accAfterLogin=HOOK.wrap('accAfterLogin','ekran/magaza#entPull',function(next){ return function(){ const p=next(); Promise.resolve(p).then(function(ok){ if(ok) entPull(); }); return p; }; },accAfterLogin);
/* signing out: the button is bound to accSignOut directly, so listen on the button itself */
{ const o=$('accOut'); if(o&&o.addEventListener) o.addEventListener('click',function(){ entSet([]); }); }
/* a device with a cached list but nobody signed in (session expired) keeps nothing */
/* (offline keeps the list, so bought paints stay on without internet) */
if(ACC&&ACC.cfg&&!ACC.user&&Object.keys(ENT.own).length) setTimeout(function(){ if(!ACC.user&&ACC.status==='guest') entSet([]); },8000);
/* V3.46: yönetici paneli → Oyun ayarları: ürün denetimi (harekât denetiminin altında) */
function urunDenetimHtml(){ const R=URUNLER.map(function(U){ const d=urunDogrula(U); return {ad:(U&&(U.ad||U.kod))||'?',U:U||{},d:d}; });
  return '<div class="hrmden urden"><b>Ürün denetimi · '+R.filter(function(r){ return r.d.tamam; }).length+'/'+R.length+' geçerli</b>'+R.map(function(r){ const ok=r.d.tamam, U=r.U, F=U.fiyat||{};
    const bilgi=[U.sinif,U.kategori,(U.durum||'yayinda')+(ok&&!urunGorunur(U)&&(U.durum||'yayinda')==='yayinda'?' (tarih dışı)':''),F.akce?F.akce+' Akçe':'',F.play?'Play: '+F.play:'',U.varyantlar&&U.varyantlar.length?U.varyantlar.length+' boya':''].filter(Boolean).join(' · ');
    return '<div class="'+(ok?'ok':'bad')+'"><span>'+(ok?'✓':'✕')+' '+magEsc(r.ad)+'</span> <small>'+magEsc(bilgi)+'</small>'+
      (r.d.hatalar.length?'<ul>'+r.d.hatalar.slice(0,8).map(function(t){ return '<li>'+magEsc(t)+'</li>'; }).join('')+'</ul>':'')+(r.d.uyarilar.length?'<small>'+r.d.uyarilar.length+' uyarı: '+magEsc(r.d.uyarilar[0])+(r.d.uyarilar.length>1?' …':'')+'</small>':'')+'</div>'; }).join('')+'</div>'; }
admLoad=HOOK.wrap('admLoad','ekran/magaza#_urAdm',function(next){ return function(t){ const r=next.apply(this,arguments);
  if(t==='game') try{ const sec=document.querySelector('#adminUI .admsec[data-t="game"]'); if(sec){ const d=sec.querySelector('.urden'), x=document.createElement('div'); x.innerHTML=urunDenetimHtml(); if(d) d.replaceWith(x.firstChild); else sec.appendChild(x.firstChild); } }catch(e){ console.warn('ürün denetimi',e); }
  return r; }; },admLoad);
