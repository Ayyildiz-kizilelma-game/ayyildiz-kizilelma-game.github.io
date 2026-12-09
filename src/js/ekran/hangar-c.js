/* V3.13 — hangar C yerleşimi (oyuncu seçimi, 9 Aralık): tam ekran inceleme.
   Araç ekranın sağında büyük; solda açılıp kapanan bilgi paneli (Ayrıntı · Boya · Silah · Görev sekmeleri);
   sol üstte Ana menü, panel düğmesi ve Hava / Deniz / Kara geçişi; sağ üstte araç adı; sağda yakınlaştırma;
   altta araç şeridi ve başlat düğmesi. Var olan öğeler (id'leri aynı) yalnız yer değiştirir; onları dolduran modüller
   değişmeden çalışır. Kamera, aracı panelin ve alt şeridin dışında kalan boş alanın ortasına çevirir. */
const HC={on:false, open:true, built:false, zoom0:0.62};
try{ const s=stGet('ayy-hc-panel'); if(s==='0') HC.open=false; }catch(e){}
const HC_ICON={hava:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h20M12 12l-4 8M12 12l-4-8M18 12l2 3M18 12l2-3"/></svg>',
  deniz:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15h18l-3 4H6zM9 15V9h6v6M12 9V5"/></svg>',
  kara:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="12" width="18" height="6" rx="3"/><path d="M8 12V9h7v3M15 10h6"/></svg>'};
const HC_NAME={hava:'Hava',deniz:'Deniz',kara:'Kara'};
function hcBuild(){ if(HC.built) return true; const H=$('hangarUI'), info=H&&H.querySelector&&H.querySelector('.hinfo');
  if(!H||!info||typeof document.createElement!=='function'||!H.classList||typeof info.insertBefore!=='function'||typeof H.appendChild!=='function') return false;
  if(typeof hdrBuild==='function') hdrBuild();
  H.classList.add('hc');
  /* sol üst: Ana menü, panel düğmesi, Hava/Deniz/Kara */
  const top=document.createElement('div'); top.className='hctop ui'; top.id='hcTop';
  const tog=document.createElement('button'); tog.type='button'; tog.id='hcTog'; tog.className='hcb';
  tog.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg><span></span>';
  const back=$('btnBack'); if(back){ back.classList.add('hcb','hcback'); back.setAttribute('aria-label','Ana menü'); top.appendChild(back); }
  top.appendChild(tog); if($('grpTabs')) top.appendChild($('grpTabs')); H.appendChild(top);
  /* sağ üst: tür ve ad */
  const ttl=document.createElement('div'); ttl.className='hctitle'; ttl.id='hcTitle'; ['hKind','hName'].forEach(function(id){ if($(id)) ttl.appendChild($(id)); }); H.appendChild(ttl);
  /* sağ: yakınlaştırma */
  const zm=document.createElement('div'); zm.className='hczoom ui'; zm.id='hcZoom';
  zm.innerHTML='<button type="button" class="hcb" data-z="in" aria-label="Yakınlaştır">+</button><button type="button" class="hcb" data-z="out" aria-label="Uzaklaştır">−</button>';
  zm.addEventListener('click',function(e){ const b=e.target.closest('button[data-z]'); if(!b) return; MENUV.zoom=clamp(MENUV.zoom*(b.dataset.z==='in'?0.85:1/0.85),0.3,2.4); MENUV.idle=0; });
  H.appendChild(zm);
  /* sol panel: sınıf filtresi, sekmeler, içerik; değerler Ayrıntı sekmesinde */
  info.classList.add('hcpanel'); info.id='hcPanel'; const cls=H.querySelector('.clsrow'); if(cls) info.insertBefore(cls,info.firstChild);
  const det=$('hDrawer')&&$('hDrawer').querySelector('.hdp[data-p="det"]'); if(det&&$('hStats')) det.insertBefore($('hStats'),det.firstChild);
  const extra=document.createElement('div'); extra.className='hcextra'; ['btnCmp','btnFold'].forEach(function(id){ const e=$(id); if(e){ e.classList.remove('hb'); e.classList.add('hcsmall'); extra.appendChild(e); } }); info.appendChild(extra);
  H.appendChild(info);
  /* sekmeler: aynı sekmeye basınca kapanmaz (panel düğmesi kapatır) */
  if($('hBtns')){ $('hBtns').setAttribute('role','tablist'); $('hBtns').addEventListener('click',function(e){ const b=e.target.closest('button[data-d]'); if(!b) return; e.stopImmediatePropagation(); hdrOpen(b.dataset.d); },true);
    Array.prototype.forEach.call($('hBtns').querySelectorAll('button[data-d]'),function(b){ b.setAttribute('role','tab'); b.textContent={det:'Ayrıntı',paint:'Boya',wpn:'Silah',mis:'Görev'}[b.dataset.d]||b.textContent; }); }
  tog.addEventListener('click',function(){ hcSetOpen(!HC.open); });
  HC.built=true; hcSetOpen(HC.open); return true; }
function hcSetOpen(o){ HC.open=!!o; try{ stSet('ayy-hc-panel',HC.open?'1':'0'); }catch(e){} const H=$('hangarUI'); if(H&&H.classList) H.classList.toggle('hcclosed',!HC.open);
  const t=$('hcTog'); if(t){ t.setAttribute('aria-expanded',HC.open?'true':'false'); const s=t.querySelector('span'); if(s) s.textContent=HC.open?'Bilgiyi gizle':'Bilgi'; }
  if(HC.open&&typeof HDR!=='undefined'&&!HDR.open&&typeof hdrOpen==='function') hdrOpen('det'); }
/* Hava / Deniz / Kara: takım adları başlıkta kalır */
function hcGroups(){ const g=$('grpTabs'); if(!HC.built||!g) return; Array.prototype.forEach.call(g.querySelectorAll('button[data-g]'),function(b){ const id=b.dataset.g, G=GROUPS.find(function(x){ return x.id===id; });
  b.title=G?G.name:''; b.innerHTML=(HC_ICON[id]||'')+'<span>'+(HC_NAME[id]||b.textContent)+'</span>'; }); }
buildGroups=HOOK.wrap('buildGroups','ekran/hangar-c#_hcGrp',function(next){ return function(){ const r=next.apply(this,arguments); try{ hcGroups(); }catch(e){} return r; }; },buildGroups);
refreshHangarUI=HOOK.wrap('refreshHangarUI','ekran/hangar-c#_hcRef',function(next){ return function(){ const r=next.apply(this,arguments);
  try{ if(hcBuild()){ hcGroups(); if(HC.open&&typeof HDR!=='undefined'&&!HDR.open) hdrOpen('det');
    /* uçakta biraz yakın başla; kara ve deniz araçlarının kendi uzaklığı zaten yakın */
    const k=(typeof VSEL!=='undefined'&&VSEL)?'v':'a'; if(k!==HC.kind){ HC.kind=k; MENUV.zoom=k==='a'?HC.zoom0:1; } } }catch(e){ console.warn('hangar C: '+e.message); } return r; }; },refreshHangarUI);
enterHangar=HOOK.wrap('enterHangar','ekran/hangar-c#_hcEnter',function(next){ return function(){ const r=next.apply(this,arguments); HC.kind=(typeof VSEL!=='undefined'&&VSEL)?'v':'a'; MENUV.zoom=HC.kind==='a'?HC.zoom0:1; return r; }; },enterHangar);
/* kamera: aracı boş alanın ortasına çevir (sol panel ve alt şerit dışında) */
function hcFree(){ const W=window.innerWidth||1, Hh=window.innerHeight||1; let x0=0, y1=Hh;
  const p=HC.open&&$('hcPanel'), bar=document.querySelector&&document.querySelector('#hangarUI .dock2');
  if(p&&p.getBoundingClientRect){ const r=p.getBoundingClientRect(); if(r.width>0&&r.right<W*0.6) x0=r.right; }
  if(bar&&bar.getBoundingClientRect){ const r=bar.getBoundingClientRect(); if(r.height>0&&r.top>Hh*0.4) y1=r.top; }
  return {nx:((x0+W)/2)/W*2-1, ny:1-(y1/2)/Hh*2}; }
menuCam=HOOK.wrap('menuCam','ekran/hangar-c#_hcCam',function(next){ return function(dt){ const r=next.apply(this,arguments);
  if(!HC.built||state!=='menu'||menuMode!=='hangar') return r;
  try{ const f=hcFree(), t=Math.tan(camera.fov*D2R/2); camera.rotateY(Math.atan(f.nx*t*camera.aspect)); camera.rotateX(-Math.atan(f.ny*t)); camera.updateMatrixWorld(); }catch(e){}
  return r; }; },menuCam);
