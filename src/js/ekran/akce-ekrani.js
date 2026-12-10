/* ------------------------------------------------------------------ Akçe ekranı (V3.26)
   Tapping the Akçe counter on the main screen used to open the store; it now opens this page:
   • Akçe packs — sold for real money with Google Play billing (planned V3.27); until then they show "Yakında";
   • free ways to earn Akçe (daily reward, İkmal sandığı, rank-ups and season levels), each with a button that goes there;
   • a link to the store, where Akçe is spent. */
const AK_PAKET=[{id:'akce_500',n:500,ek:0},{id:'akce_1200',n:1200,ek:20},{id:'akce_2600',n:2600,ek:30},{id:'akce_6000',n:6000,ek:50}];
function akpEsc(t){ return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
function akpWays(){ const L=[];
  try{ const s=goState(); L.push({k:'daily', t:'Günlük ödül', d:s.taken?'Bugünkü alındı · yarın yeni ödül':'Hazır · her gün Akçe, 7. gün 60 Akçe', on:!s.taken}); }catch(e){}
  try{ const r=akIkReady(); L.push({k:'ikmal', t:'İkmal sandığı', d:r?'Hazır · aç, Akçe ve kaplama parçası al':'Her 6 saatte bir yeni sandık', on:r}); }catch(e){}
  L.push({k:'career', t:'Görev ve terfi', d:'Uçtukça TP kazanırsın; terfi ve madalyalar Akçe getirir', on:false});
  L.push({k:'sezon', t:'Harekât Kartı', d:'Sezon seviyesi atladıkça Akçe', on:false});
  return L; }
function akpRender(){ const el=$('akpBody'); if(!el) return; const bal=akBal();
  el.innerHTML='<div class="akp-bal">'+akIcon()+'<b>'+akFmt(bal)+'</b><small>Akçen</small></div>'+
    '<h4>Akçe paketleri</h4><div class="akp-grid">'+AK_PAKET.map(function(p){ return '<div class="akp-pk">'+(p.ek?'<i class="akp-ek">+%'+p.ek+'</i>':'')+
      '<span class="akp-ic">'+akIcon()+'</span><b>'+akFmt(p.n)+'</b><small>Akçe</small><button type="button" class="btn" disabled>Yakında · Google Play</button></div>'; }).join('')+'</div>'+
    '<p class="akp-not">Gerçek parayla Akçe alma Google Play ile gelecek. Satın alınan Akçe hesabına yazılır, cihaz değişse de kaybolmaz.</p>'+
    '<h4>Ücretsiz Akçe kazan</h4><div class="akp-ways">'+akpWays().map(function(w){ return '<button type="button" class="akp-w'+(w.on?' hot':'')+'" data-akp="'+w.k+'"><span><b>'+akpEsc(w.t)+'</b><small>'+akpEsc(w.d)+'</small></span><em>'+(w.on?'Al':'Git')+' ›</em></button>'; }).join('')+'</div>'+
    '<button type="button" class="btn ghost wide" data-akp="store">Akçeni harcamak için Mağaza ›</button>'; }
function akpOpen(){ if(typeof state!=='undefined'&&state!=='menu') return; let el=$('akpUI');
  if(!el){ el=document.createElement('div'); el.id='akpUI'; el.className='modal hidden'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Akçe');
    el.innerHTML='<div class="card akp"><div class="akp-h"><h2>Akçe</h2><button type="button" class="btn icon" id="akpX" aria-label="Kapat">✕</button></div><div id="akpBody"></div></div>';
    document.body.appendChild(el); if(typeof MODALS!=='undefined') MODALS.push('akpUI');
    el.addEventListener('click',function(e){ if(e.target===el||e.target.closest('#akpX')){ el.classList.add('hidden'); return; } const b=e.target.closest('[data-akp]'); if(!b) return; const k=b.dataset.akp;
      el.classList.add('hidden');
      if(k==='daily'&&typeof odOpen==='function') odOpen('go'); else if(k==='ikmal'&&typeof odOpen==='function') odOpen('ik');
      else if(k==='career') titleAct('careerMenu'); else if(k==='sezon') titleAct('c_sezon'); else if(k==='store'&&typeof magOpen==='function') magOpen(); }); }
  try{ closeModals(); }catch(e){} akpRender(); el.classList.remove('hidden'); }
