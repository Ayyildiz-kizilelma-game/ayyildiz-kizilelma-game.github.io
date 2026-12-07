/* V2.93 — hangar: bilgiler düğmelerle açılır (oyuncu isteği, 7 Aralık)
   Önce hangarın sol tarafında açıklama, gerçek veriler, performans çubukları, boya listesi ve görevler hep birlikte açıktı;
   uçağın üstüne biniyor, telefonda okunmuyordu. Şimdi her zaman görünen yalnız üst bilgi (tür, ad, temel değerler).
   Gerisi bir sıra düğmeyle açılan tek bir çekmecede:
     Ayrıntılar (açıklama, gerçek veriler, hız/manevra/itki) · Boya · Silahlar (yuvalar ve taşıyabildiği mühimmat)
     · Görevler (varsa) · Karşılaştır · Kanatları katla (varsa).
   Aynı anda tek çekmece açık; aynı düğmeye yeniden basınca kapanır. Uçak değişince açık çekmece açık kalır.
   Kilitli araçta başlat düğmesi "Belgeyi al" olur ve Ehliyet ve Sertifikalar ekranını o belgeyle açar.
   Var olan öğeler (id'leri aynı) yalnız yer değiştirir, onları dolduran modüller değişmeden çalışır. */
const HDR={open:null, built:false};
function hdrBuild(){ if(HDR.built) return true; const info=document.querySelector('#hangarUI .hinfo'); if(!info||!$('hStats')||typeof $('hStats').insertAdjacentElement!=='function'||typeof document.createElement!=='function') return false;
  const row=document.createElement('div'); row.className='hbtns ui'; row.id='hBtns'; row.setAttribute('role','toolbar'); row.setAttribute('aria-label','Araç bilgileri');
  row.innerHTML='<button type="button" class="hb" data-d="det" aria-expanded="false">ⓘ Ayrıntılar</button>'+
    '<button type="button" class="hb" data-d="paint" aria-expanded="false">🎨 Boya</button>'+
    '<button type="button" class="hb" data-d="wpn" aria-expanded="false">🎯 Silahlar</button>'+
    '<button type="button" class="hb" data-d="mis" aria-expanded="false">⚑ Görevler</button>';
  const dr=document.createElement('div'); dr.className='hdrawer ui hidden'; dr.id='hDrawer';
  dr.innerHTML='<div class="hdp" data-p="det"></div><div class="hdp" data-p="paint"></div><div class="hdp" data-p="wpn"><div id="hWpn"></div></div><div class="hdp" data-p="mis"></div>';
  $('hStats').insertAdjacentElement('afterend',row); row.insertAdjacentElement('afterend',dr);
  const P=function(k){ return dr.querySelector('.hdp[data-p="'+k+'"]'); };
  ['hDesc','btnEnvAc','hPerf'].forEach(function(id){ const e=$(id); if(e) P('det').appendChild(e); });
  if($('hPaint')) P('paint').appendChild($('hPaint'));
  if($('hMis')) P('mis').appendChild($('hMis'));
  ['btnCmp','btnFold'].forEach(function(id){ const e=$(id); if(e){ e.classList.add('hb'); row.appendChild(e); } });
  row.addEventListener('click',function(e){ const b=e.target.closest('button[data-d]'); if(!b) return; hdrOpen(HDR.open===b.dataset.d?null:b.dataset.d); });
  HDR.built=true; return true; }
/* hangi düğmenin anlamı var: boya yalnız boyanabilen araçta, görev yalnız görev varken, silah yalnız uçakta */
function hdrHas(k){ const hid=function(id){ const e=$(id); return !e||e.classList.contains('hidden'); };
  if(k==='paint') return !hid('hPaint'); if(k==='mis') return !hid('hMis')&&$('hMis').children.length>0;
  if(k==='wpn') return !HSEL&&!(typeof VSEL!=='undefined'&&VSEL)&&!!(typeof AIRCRAFT!=='undefined'&&AIRCRAFT[selectedId]); return true; }
function hdrWpnHtml(id){ const n=(typeof SLOTS!=='undefined'&&SLOTS[id])||0, fl=(typeof FLARES!=='undefined'&&FLARES[id])||0;
  if(!n) return '<p class="hdn">Bu araç silah taşımıyor'+(fl?' · '+fl+' flare':'')+'.</p>';
  const L=wpnOf(id).map(function(k){ const W=wOf(id,k); return '<li><b>'+W.name+'</b><small>'+W.tip+'</small></li>'; }).join('');
  return '<p class="hdn"><b>'+n+'</b> silah yuvası · <b>'+fl+'</b> flare</p><ul class="hwl">'+L+'</ul><p class="hdn sm">Yükü uçuştan hemen önce seçersin: Oyuna başla → Silah yükü.</p>'; }
function hdrOpen(k){ if(!hdrBuild()) return; if(k&&!hdrHas(k)) k=null; HDR.open=k; const dr=$('hDrawer');
  dr.classList.toggle('hidden',!k); const hi=dr.parentNode; if(hi&&hi.classList) hi.classList.toggle('dopen',!!k); Array.prototype.forEach.call(dr.children,function(p){ p.hidden=p.dataset.p!==k; });
  Array.prototype.forEach.call($('hBtns').querySelectorAll('button[data-d]'),function(b){ const on=b.dataset.d===k; b.classList.toggle('on',on); b.setAttribute('aria-expanded',on?'true':'false'); });
  if(k==='wpn') $('hWpn').innerHTML=hdrWpnHtml(selectedId); }
function hdrSync(){ if(!hdrBuild()) return; Array.prototype.forEach.call($('hBtns').querySelectorAll('button[data-d]'),function(b){ b.hidden=!hdrHas(b.dataset.d); });
  hdrOpen(HDR.open); hdrLock(); }
/* kilitli araç: "Belgeyi al" — belgeler ekranını o belgeyle açar */
function hdrLic(){ if(typeof licFor!=='function'||typeof licOk!=='function'||typeof PLAY==='undefined'||PLAY.mode!=='career') return null;
  const v=(typeof VSEL!=='undefined'&&VSEL)?{id:VSEL.id,k:VSEL.g}:(HSEL?{id:HSEL,k:'heli'}:{id:selectedId,k:null});
  return licOk(v.id,v.k)?null:licFor(v.id,v.k); }
function hdrLock(){ const b=$('btnPlay'), L=hdrLic(); if(!b) return; if(!L||typeof LIC2==='undefined'||!LIC2[L]){ b.classList.remove('licgo'); return; }
  b.classList.add('locked','licgo'); b.innerHTML='🔒 Belgeyi al<small>'+LIC2[L].n+'</small>'; }
(function(){ const d=document.querySelector('#hangarUI .dock2'); if(!d||!d.addEventListener) return;   /* üst öğede yakalama: başlat düğmesinin kendi dinleyicilerinden önce */
  d.addEventListener('click',function(e){ if(!e.target||!e.target.closest||!e.target.closest('#btnPlay')) return; const L=hdrLic(); if(!L||typeof licOpen!=='function') return; e.stopImmediatePropagation(); e.preventDefault(); licOpen(L); },true); })();
refreshHangarUI=HOOK.wrap('refreshHangarUI','ekran/hangar-dugmeleri#_hdrRef',function(next){ return function(){ const r=next.apply(this,arguments); try{ hdrSync(); }catch(e){ console.warn('hangar düğmeleri: '+e.message); } return r; }; },refreshHangarUI);
