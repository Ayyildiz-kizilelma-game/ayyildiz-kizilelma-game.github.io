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
  const y0=Math.min(90,Hh*0.16);   /* sol üst düğmeler ve başlık: araç onların altında ortalansın */
  return {nx:((x0+W)/2)/W*2-1, ny:1-((y0+y1)/2)/Hh*2}; }
menuCam=HOOK.wrap('menuCam','ekran/hangar-c#_hcCam',function(next){ return function(dt){ const r=next.apply(this,arguments);
  if(!HC.built||state!=='menu'||menuMode!=='hangar') return r;
  try{ const f=hcFree(), t=Math.tan(camera.fov*D2R/2); camera.rotateY(Math.atan(f.nx*t*camera.aspect)); camera.rotateX(-Math.atan(f.ny*t)); camera.updateMatrixWorld(); }catch(e){}
  return r; }; },menuCam);
/* V3.14 — alt şeritte simge yerine aracın kendi görseli (oyuncu isteği). Model oyunun kendi çizicisiyle bir kez,
   sırayla (her adımda bir araç) çizilir; siyah ve beyaz zeminde iki kez çizilip farkından şeffaf zemin çıkarılır.
   Uçaklarda boya ve tasarım değişince görsel yenilenir. */
const HCT={cache:{}, q:[], busy:false, W:240, H:120, scene:null};
function hctKey(c){ if(c.dataset.id) return 'ac:'+c.dataset.id; if(c.dataset.heli) return 'heli:'+c.dataset.heli; if(c.dataset.v) return pickGrp+':'+c.dataset.v; return null; }
function hctSig(key){ const p=key.split(':'); if(p[0]!=='ac') return ''; try{ return JSON.stringify([(typeof LIV!=='undefined'&&LIV.data[p[1]])||0,(typeof DS!=='undefined'&&DS.data[p[1]])||0]); }catch(e){ return ''; } }
function hctBuild(key){ const p=key.split(':'), id=p[1];
  if(p[0]==='ac'){ const m=mplOwn(buildModel(id)); return {g:m.group, done:function(){ try{ untrackModel(m); }catch(e){} }}; }
  if(p[0]==='heli'){ const m=heliBuild(id); return {g:m.g}; }
  if(p[0]==='kara'){ const m=carBuild(id); return {g:m.g}; }
  if(p[0]==='deniz'){ const sh=BOAT_KINDS[id].build(); return {g:sh.group, clip:true}; }
  return null; }
function hctScene(){ if(HCT.scene) return HCT.scene; const s=new THREE.Scene(); s.add(new THREE.HemisphereLight(0xe4edf5,0x3b3428,1.25)); const d=new THREE.DirectionalLight(0xffffff,1.7); d.position.set(-0.6,1,-0.8); s.add(d);
  HCT.scene=s; return s; }
function hctRender(key){ const B=hctBuild(key); if(!B||!B.g) return null; const s=hctScene(), g=B.g, W=HCT.W, H=HCT.H;
  try{ s.environment=scene.environment||null; }catch(e){}
  s.add(g); g.position.set(0,0,0); g.rotation.set(0,0,0); g.updateMatrixWorld(true);
  g.traverse(function(o){ if(o.isSprite||(o.userData&&o.userData.keep)) o.visible=false; o.frustumCulled=false; });
  const bx=new THREE.Box3().setFromObject(g), c=bx.getCenter(new THREE.Vector3()), r=Math.max(0.5,bx.getSize(new THREE.Vector3()).length()*0.5);
  const cam=new THREE.PerspectiveCamera(30,W/H,0.05,r*20), dv=new THREE.Vector3(1,0.42,-1).normalize(); cam.position.copy(c).addScaledVector(dv,r*2.05); cam.lookAt(c); cam.updateMatrixWorld(true);
  const pr=renderer.getPixelRatio(), dc=renderer.domElement, cc=new THREE.Color(), ca=renderer.getClearAlpha(); renderer.getClearColor(cc);
  const vp=new THREE.Vector4(); renderer.getViewport(vp); const sc=new THREE.Vector4(); renderer.getScissor(sc); const st=renderer.getScissorTest();
  const clip=renderer.clippingPlanes; if(B.clip) renderer.clippingPlanes=[new THREE.Plane(new THREE.Vector3(0,1,0),0.02)];
  const shots=[]; [0x000000,0xffffff].forEach(function(bg){ renderer.setViewport(0,0,W/pr,H/pr); renderer.setScissor(0,0,W/pr,H/pr); renderer.setScissorTest(true);
    renderer.setClearColor(bg,1); renderer.clear(); renderer.render(s,cam);
    const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const x=cv.getContext('2d'); x.drawImage(dc,0,dc.height-H,W,H,0,0,W,H); shots.push(x.getImageData(0,0,W,H)); });
  renderer.clippingPlanes=clip; renderer.setScissorTest(st); renderer.setScissor(sc); renderer.setViewport(vp); renderer.setClearColor(cc,ca);
  try{ renderer.render(scene,camera); }catch(e){}   /* ana görüntüyü hemen geri çiz: ara kare görünmez */
  s.remove(g); g.traverse(function(o){ if(o.isMesh&&o.geometry) o.geometry.dispose(); }); if(B.done) B.done();
  const k=shots[0].data, w=shots[1].data, out=document.createElement('canvas'); out.width=W; out.height=H; const ox=out.getContext('2d'), im=ox.createImageData(W,H), d=im.data;
  for(let i=0;i<d.length;i+=4){ const a=1-((w[i]-k[i])+(w[i+1]-k[i+1])+(w[i+2]-k[i+2]))/765; if(a<=0.01) continue; d[i]=Math.min(255,k[i]/a); d[i+1]=Math.min(255,k[i+1]/a); d[i+2]=Math.min(255,k[i+2]/a); d[i+3]=Math.round(a*255); }
  ox.putImageData(im,0,0);
  /* boş kenarları kırp: şeritte araç olabildiğince büyük görünsün */
  let x0=W,y0=H,x1=-1,y1=-1; for(let y=0;y<H;y++) for(let x=0;x<W;x++){ if(d[(y*W+x)*4+3]>8){ if(x<x0) x0=x; if(x>x1) x1=x; if(y<y0) y0=y; if(y>y1) y1=y; } }
  if(x1<0) return null; x0=Math.max(0,x0-2); y0=Math.max(0,y0-2); x1=Math.min(W-1,x1+2); y1=Math.min(H-1,y1+2);
  const cr=document.createElement('canvas'); cr.width=x1-x0+1; cr.height=y1-y0+1; cr.getContext('2d').drawImage(out,x0,y0,cr.width,cr.height,0,0,cr.width,cr.height); return cr.toDataURL('image/png'); }
function hctApply(){ const box=$('acChips'); if(!box||!box.children) return;
  Array.prototype.forEach.call(box.children,function(c){ if(!c.dataset) return; const key=hctKey(c); if(!key) return; const sig=hctSig(key), e=HCT.cache[key];
    if(e&&e.sig===sig&&e.url){ let im=c.querySelector('img.hcth'); if(!im){ im=document.createElement('img'); im.className='hcth'; im.alt=''; im.setAttribute('aria-hidden','true'); c.insertBefore(im,c.firstChild); } if(im.src!==e.url) im.src=e.url; c.classList.add('hcimg'); }
    else if(HCT.q.indexOf(key)<0&&!(e&&e.fail&&e.sig===sig)) HCT.q.push(key); });
  hctPump(); }
function hctPump(){ if(HCT.busy||!HCT.q.length) return; HCT.busy=true;
  setTimeout(function(){ HCT.busy=false; if(state!=='menu'||menuMode!=='hangar'){ HCT.q.length=0; return; } const key=HCT.q.shift(), sig=hctSig(key);
    try{ const url=hctRender(key); HCT.cache[key]=url?{sig:sig,url:url}:{sig:sig,fail:true}; }catch(e){ HCT.cache[key]={sig:sig,fail:true}; console.warn('araç görseli '+key+': '+e.message); }
    hctApply(); },70); }
buildPicker=HOOK.wrap('buildPicker','ekran/hangar-c#_hctPick',function(next){ return function(){ const r=next.apply(this,arguments); try{ if(typeof document.createElement==='function'&&typeof renderer!=='undefined'&&renderer.domElement&&renderer.domElement.getContext) hctApply(); }catch(e){} return r; }; },buildPicker);
/* V3.15: boya ya da tasarım değişince şeritteki görsel de hemen yenilensin */
liveryRefresh=HOOK.wrap('liveryRefresh','ekran/hangar-c#_hctLiv',function(next){ return function(){ const r=next.apply(this,arguments); try{ if(state==='menu'&&menuMode==='hangar'&&typeof renderer!=='undefined'&&renderer.domElement&&renderer.domElement.getContext) setTimeout(hctApply,0); }catch(e){} return r; }; },liveryRefresh);
/* V3.15: Hava / Deniz / Kara arasında kamera binlerce metre uçmasın: kısa bir karartmayla doğrudan yeni yere geçer */
function hcFade(){ const H=$('hangarUI'); if(!H||typeof document.createElement!=='function'||typeof H.appendChild!=='function') return; let f=$('hcFade');
  if(!f){ f=document.createElement('div'); f.id='hcFade'; f.className='hcfade'; f.setAttribute('aria-hidden','true'); H.appendChild(f); }
  f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
menuCam=HOOK.wrap('menuCam','ekran/hangar-c#_hcJump',function(next){ return function(dt){
  if(state==='menu'&&menuMode==='hangar'){ const g=(typeof VSEL!=='undefined'&&VSEL)?VSEL.g:((typeof HSEL!=='undefined'&&HSEL)?'heli':'hava');
    if(HC.lastG&&g!==HC.lastG){ MENUV.init=false; try{ hcFade(); }catch(e){} } HC.lastG=g; } else HC.lastG=null;
  return next.apply(this,arguments); }; },menuCam);
/* V3.19 — düzenleme modu (P1, oyuncu seçimi): Boya ya da Silah açılınca alt şerit ve sınıf filtresi gizlenir, panel
   ekranın yarısına genişler ve tam boy olur; uçak sağ yarıda canlı görünür. "Bitti" Ayrıntı'ya döner.
   Boya sekmesinin içi üç alt sekme: Boya · Tasarım · Serbest. */
HC.sub=(function(){ try{ return stGet('ayy-hc-sub')||'boya'; }catch(e){ return 'boya'; } })();
function hcEdit(on){ const H=$('hangarUI'); if(!H||!H.classList) return; on=!!on&&HC.built; HC.edit=on; H.classList.toggle('hcedit',on);
  let d=$('hcDone'); if(on&&!d&&typeof document.createElement==='function'){ d=document.createElement('button'); d.type='button'; d.id='hcDone'; d.className='hcdone ui';
    d.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>Bitti';
    d.addEventListener('click',function(){ hdrOpen('det'); }); H.appendChild(d); } }
hdrOpen=HOOK.wrap('hdrOpen','ekran/hangar-c#_hcEdit',function(next){ return function(k){ const r=next.apply(this,arguments);
  try{ if(HC.built) hcEdit(HDR.open==='paint'||HDR.open==='wpn'); if(HDR.open==='paint') hcSub(HC.sub); }catch(e){} return r; }; },hdrOpen);
const HC_SUBS=[['boya','Boya'],['tas','Tasarım'],['ser','Serbest']];
function hcSub(s){ const el=$('hPaint'); if(!el||!el.classList) return; if(!HC_SUBS.some(function(x){ return x[0]===s; })) s='boya'; HC.sub=s; try{ stSet('ayy-hc-sub',s); }catch(e){}
  HC_SUBS.forEach(function(x){ el.classList.toggle('sub-'+x[0],x[0]===s); });
  Array.prototype.forEach.call(el.querySelectorAll('.hcsub button'),function(b){ const on=b.dataset.sub===s; b.classList.toggle('on',on); b.setAttribute('aria-selected',on?'true':'false'); }); }
function hcSubBar(){ const el=$('hPaint'); if(!el||!el.querySelector||typeof document.createElement!=='function') return; let bar=el.querySelector('.hcsub');
  const hasDs=!!el.querySelector('.dsw .dsrow'), hasF=!!el.querySelector('.dsf');
  if(!bar){ bar=document.createElement('div'); bar.className='hcsub'; bar.setAttribute('role','tablist'); bar.setAttribute('aria-label','Boya bölümü');
    bar.innerHTML=HC_SUBS.map(function(x){ return '<button type="button" role="tab" data-sub="'+x[0]+'">'+x[1]+'</button>'; }).join('');
    bar.addEventListener('click',function(e){ const b=e.target.closest('button[data-sub]'); if(b) hcSub(b.dataset.sub); }); }
  el.insertBefore(bar,el.firstChild);
  Array.prototype.forEach.call(bar.querySelectorAll('button'),function(b){ b.hidden=(b.dataset.sub==='tas'&&!hasDs)||(b.dataset.sub==='ser'&&!hasF); });
  if((HC.sub==='tas'&&!hasDs)||(HC.sub==='ser'&&!hasF)) HC.sub='boya'; hcSub(HC.sub); }
paintUI=HOOK.wrap('paintUI','ekran/hangar-c#_hcSub',function(next){ return function(){ const r=next.apply(this,arguments); try{ if(HC.built) hcSubBar(); }catch(e){ console.warn('boya alt sekme: '+(e&&e.message)); } return r; }; },paintUI);
/* V3.20 — tasarım atölyesi (P3, oyuncunun seçtiği birleşim): Boya sekmesinde Tasarım ya da Serbest açılınca hangar
   atölyeye döner: geniş koyu panel, üstte "Atölye · uçak adı", Geri al ve Bitti; hangarın düğmeleri gizlenir, uçak sağda
   biraz daha yakın ve kenarları kararmış zeminde. Boya alt sekmesine dönünce yeniden düzenleme moduna (P1) geçer. */
HC.undo={};
function hcAtelier(on){ const H=$('hangarUI'); if(!H||!H.classList||!HC.built) return; on=!!on; if(on===!!HC.atel) return; HC.atel=on; H.classList.toggle('hcatol',on);
  if(on){ HC.zBack=MENUV.zoom; MENUV.zoom=Math.max(0.3,MENUV.zoom*0.82); } else if(HC.zBack){ MENUV.zoom=HC.zBack; HC.zBack=0; }
  let hd=$('hcAtHead'); const panel=$('hcPanel');
  if(on&&!hd&&panel&&typeof document.createElement==='function'){ hd=document.createElement('div'); hd.id='hcAtHead'; hd.className='hcathead';
    hd.innerHTML='<button type="button" class="hcb hcatback" aria-label="Boyaya dön"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg></button>'+
      '<div class="hcatname"><small>ATÖLYE</small><b></b></div><button type="button" class="hcb hcundo">Geri al</button>';
    hd.querySelector('.hcatback').addEventListener('click',function(){ hcSub('boya'); });
    hd.querySelector('.hcundo').addEventListener('click',hcUndo);
    panel.insertBefore(hd,panel.firstChild); }
  if(on) hcAtName(); }
function hcAtName(){ const b=document.querySelector&&document.querySelector('#hcAtHead .hcatname b'); if(b){ const A=AIRCRAFT[selectedId]; b.textContent=(A&&(A.n||A.short))||selectedId; }
  const u=document.querySelector&&document.querySelector('#hcAtHead .hcundo'); if(u) u.disabled=!((HC.undo[selectedId]||[]).length); }
/* Geri al: tasarımın son hâli (simge, numara, alt yüz, serbest simge) */
dsSet=HOOK.wrap('dsSet','ekran/hangar-c#_hcUndo',function(next){ return function(id){ try{ const L=HC.undo[id]||(HC.undo[id]=[]); L.push(JSON.stringify(DS.data[id]||null)); if(L.length>30) L.shift(); }catch(e){}
  const r=next.apply(this,arguments); try{ hcAtName(); }catch(e){} return r; }; },dsSet);
function hcUndo(){ const id=selectedId, L=HC.undo[id]; if(!L||!L.length) return; let v=null; try{ v=JSON.parse(L.pop()); }catch(e){}
  DS.data[id]=v||{s:{}}; dsSave(); liveryRefresh(id); paintUI(); hcAtName(); toast('Geri alındı'); }
hcSub=HOOK.wrap('hcSub','ekran/hangar-c#_hcAtel',function(next){ return function(s){ const r=next.apply(this,arguments);
  try{ hcAtelier(HC.edit&&typeof HDR!=='undefined'&&HDR.open==='paint'&&(HC.sub==='tas'||HC.sub==='ser')); }catch(e){} return r; }; },hcSub);
hdrOpen=HOOK.wrap('hdrOpen','ekran/hangar-c#_hcAtel2',function(next){ return function(){ const r=next.apply(this,arguments);
  try{ hcAtelier(HC.edit&&HDR.open==='paint'&&(HC.sub==='tas'||HC.sub==='ser')); }catch(e){} return r; }; },hdrOpen);
refreshHangarUI=HOOK.wrap('refreshHangarUI','ekran/hangar-c#_hcAtel3',function(next){ return function(){ const r=next.apply(this,arguments); try{ if(HC.atel) hcAtName(); }catch(e){} return r; }; },refreshHangarUI);
