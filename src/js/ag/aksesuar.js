/* ------------------------------------------------------------------ V3.43: Aksesuar mağazası (Müze Mağaza → 🏗 Üs)
   Müze Mağaza'ya dördüncü sekme: Üs. Aksesuarlar ortadaki döner platformda denenir.
   • KİŞİSEL (yalnız senin apron platformun; bütün filo görür): kaide (altın, gümüş, mermer, karbon), hale rengi
     (altın, turkuaz, mor, yeşil), levha çerçevesi (altın, gümüş). Alınan aksesuar "Kullan" ile takılır, "Çıkar" ile çıkar.
   • ÜS (filoya bağış): çay ocağı, şadırvan, personel otobüsü, saat kulesi, fener sırası, dev bayrak direği. Alan pilot
     aksesuarı filosuna bağışlar; komutan ve yardımcı onu Üs düzenlemede (V3.42) yerleştirebilir.
   Satış Akçe ile; Google Play açılınca (V3.46) gerçek parayla da. Sunucu eki: supabase/us-aksesuar.sql. */
const AKS_K=[
  {id:'kaide_altin',tur:'kaide',ad:'Altın kaide',renk:'#d4a017',m:0.85,fiyat:600},{id:'kaide_gumus',tur:'kaide',ad:'Gümüş kaide',renk:'#c3c9cf',m:0.9,fiyat:400},
  {id:'kaide_mermer',tur:'kaide',ad:'Mermer kaide',renk:'#e8e4dc',m:0.05,fiyat:400},{id:'kaide_karbon',tur:'kaide',ad:'Karbon kaide',renk:'#1c1f24',m:0.6,fiyat:400},
  {id:'hale_altin',tur:'hale',ad:'Altın hale',renk:'#ffd27a',fiyat:300},{id:'hale_turkuaz',tur:'hale',ad:'Turkuaz hale',renk:'#2de0d0',fiyat:300},
  {id:'hale_mor',tur:'hale',ad:'Mor hale',renk:'#b46bff',fiyat:300},{id:'hale_yesil',tur:'hale',ad:'Yeşil hale',renk:'#5dff8a',fiyat:300},
  {id:'cerceve_altin',tur:'cerceve',ad:'Altın levha çerçevesi',renk:'#ffd27a',fiyat:250},{id:'cerceve_gumus',tur:'cerceve',ad:'Gümüş levha çerçevesi',renk:'#d8dee4',fiyat:200}];
const AKS_TUR_AD={kaide:'Kaide',hale:'Hale rengi',cerceve:'Levha çerçevesi'};
const AKS_US=[
  {id:'cayocagi',ad:'Çay ocağı',ne:'Pilotların mola yeri: küçük kulübe, semaver tezgâhı, tabureler.',fiyat:1200,ic:'🫖'},
  {id:'sadirvan',ad:'Şadırvan',ne:'Apronun kenarına sekizgen, kubbeli bir şadırvan.',fiyat:1500,ic:'⛲'},
  {id:'otobus',ad:'Personel otobüsü',ne:'Pilotları apronla hangar arasında taşıyan lacivert otobüs.',fiyat:1000,ic:'🚌'},
  {id:'saat',ad:'Saat kulesi',ne:'Dört yüzlü, taş kaideli saat kulesi.',fiyat:2000,ic:'🕰'},
  {id:'fener',ad:'Fener sırası',ne:'Beş eski usul apron feneri; gece sıcak ışık yanar.',fiyat:800,ic:'🏮'},
  {id:'devbayrak',ad:'Dev bayrak direği',ne:'30 metrelik direkte dalgalanan büyük Türk bayrağı.',fiyat:1800,ic:'🇹🇷'}];
const AKS={pid:null, kat:'kisisel'};
/* ---- sahiplik */
function aksSende(id){ try{ return akOwns('aks_'+id); }catch(e){ return false; } }
function aksSecili(){ const w=akW(); if(!w.aks||typeof w.aks!=='object') w.aks={}; return w.aks; }
function aksFilo(){ const F=typeof FL!=='undefined'&&FL.fleet; if(!F) return []; let L=Array.isArray(F.aksesuar)?F.aksesuar.slice():[]; try{ (JSON.parse(stGet('ayy-fs-aks-'+F.id)||'[]')||[]).forEach(function(k){ if(L.indexOf(k)<0) L.push(k); }); }catch(e){} return L.filter(function(k){ return AKS_US.some(function(u){ return u.id===k; }); }); }
/* apronda bir pilotun kişisel aksesuarı (kendininki cihazdan, başkalarınınki sunucudan) */
function fsAksPaket(){ const s=aksSecili(), o={}; ['kaide','hale','cerceve'].forEach(function(t){ if(s[t]&&aksSende(s[t])) o[t]=s[t]; }); return Object.keys(o).length?o:null; }
function fsAksOf(m){ const p=fsMe(m)?fsAksPaket():(m&&m.aks&&typeof m.aks==='object'?m.aks:null); if(!p) return null; const r={};
  ['kaide','hale','cerceve'].forEach(function(t){ const A=AKS_K.find(function(a){ return a.id===p[t]&&a.tur===t; }); if(!A) return; if(t==='kaide'){ r.kaide=A.renk; r.kaideM=A.m; } else r[t]=A.renk; });
  return Object.keys(r).length?r:null; }
/* üs düzenlemede: temel 12 tür hep, aksesuarlar filoda varsa */
function udVar(t){ return !AKS_US.some(function(u){ return u.id===t; })||aksFilo().indexOf(t)>=0; }
AKS_US.forEach(function(u){ UD_TUR[u.id]=[u.ic,u.ad]; });
/* ---- üs aksesuarlarının modelleri (udYap'a eklenir) */
udYap=HOOK.wrap('udYap','ag/aksesuar#_aksYap',function(next){ return function(t){ if(!AKS_US.some(function(u){ return u.id===t; })) return next.apply(this,arguments);
  const g=new THREE.Group(), add=function(geo,m,x,y,z){ const o=new THREE.Mesh(geo,m); o.position.set(x||0,y||0,z||0); g.add(o); return o; };
  const ta=udMat(0xd8cfbd,{roughness:.9}), ko=udMat(0x2c3238,{metalness:.4}), kir=udMat(0xe30a17), bey=udMat(0xf2f4f6), ah=udMat(0x8a5a2a), lac=udMat(0x1f3f8f), cam=udMat(0x9fd0ff,{metalness:.3,roughness:.1}), al=new THREE.MeshStandardMaterial({color:0xffd27a,emissive:0xffb347,emissiveIntensity:1.4});
  if(t==='cayocagi'){ add(new THREE.BoxGeometry(5,3,4),ah,0,1.5,0); const c=add(new THREE.ConeGeometry(4.2,1.6,4),kir,0,3.8,0); c.rotation.y=Math.PI/4; add(new THREE.BoxGeometry(4,1,1.2),bey,0,0.9,2.6);
    add(new THREE.CylinderGeometry(0.35,0.45,0.9,10),udMat(0xc0c6cc,{metalness:.9,roughness:.2}),0.8,1.85,2.6); for(let i=-1;i<=1;i++) add(new THREE.CylinderGeometry(0.35,0.35,0.6,8),kir,i*1.4,0.3,4.2); }
  else if(t==='sadirvan'){ add(new THREE.CylinderGeometry(3.4,3.6,0.8,8),ta,0,0.4,0); add(new THREE.CylinderGeometry(2.8,2.8,0.3,8),udMat(0x2d7fbf,{metalness:.2,roughness:.15}),0,0.75,0);
    for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; add(new THREE.CylinderGeometry(0.18,0.18,3,6),ta,Math.cos(a)*2.9,2.2,Math.sin(a)*2.9); }
    add(new THREE.CylinderGeometry(3.5,3.5,0.3,8),ta,0,3.8,0); add(new THREE.SphereGeometry(2.6,12,8,0,Math.PI*2,0,Math.PI/2),udMat(0x4a8a6a,{metalness:.3}),0,3.9,0); add(new THREE.CylinderGeometry(0.08,0.08,1.2,6),al,0,7,0); }
  else if(t==='otobus'){ add(new THREE.BoxGeometry(10,3,2.6),lac,0,2,0); add(new THREE.BoxGeometry(9.4,1,2.66),cam,0,2.7,0); add(new THREE.BoxGeometry(10.05,0.25,2.65),kir,0,1.2,0);
    [-3.4,3.4].forEach(function(x){ [-1.2,1.2].forEach(function(z){ const w=add(new THREE.CylinderGeometry(0.55,0.55,0.4,12),ko,x,0.55,z); w.rotation.x=Math.PI/2; }); }); }
  else if(t==='saat'){ add(new THREE.BoxGeometry(4,2,4),ta,0,1,0); add(new THREE.BoxGeometry(3,10,3),udMat(0xe8e0cf),0,7,0); add(new THREE.BoxGeometry(3.4,3.4,3.4),ta,0,13.5,0);
    [[0,1.71],[0,-1.71],[1.71,0],[-1.71,0]].forEach(function(p){ const f=add(new THREE.CircleGeometry(1.2,24),bey,p[0],13.5,p[1]); f.rotation.y=Math.atan2(p[0],p[1]); const k=add(new THREE.BoxGeometry(0.12,0.9,0.05),ko,p[0]*1.02,13.7,p[1]*1.02); k.rotation.y=f.rotation.y; });
    const c=add(new THREE.ConeGeometry(2.6,3.2,4),kir,0,16.8,0); c.rotation.y=Math.PI/4; add(new THREE.SphereGeometry(0.35,8,6),al,0,18.6,0); }
  else if(t==='fener'){ for(let i=0;i<5;i++){ const x=(i-2)*4; add(new THREE.CylinderGeometry(0.15,0.25,5,8),ko,x,2.5,0); add(new THREE.BoxGeometry(0.9,1.1,0.9),ko,x,5.4,0); add(new THREE.BoxGeometry(0.7,0.9,0.7),al,x,5.4,0); g.userData.fener=true; } }
  else if(t==='devbayrak'){ add(new THREE.CylinderGeometry(0.35,0.55,30,10),udMat(0xd0d5da,{metalness:.7,roughness:.3}),0,15,0); add(new THREE.SphereGeometry(0.6,10,8),al,0,30.4,0); add(new THREE.CylinderGeometry(2,2.4,0.8,16),ta,0,0.4,0);
    const c=document.createElement('canvas'); c.width=300; c.height=200; const x=c.getContext('2d'); x.fillStyle='#e30a17'; x.fillRect(0,0,300,200); x.fillStyle='#fff'; x.beginPath(); x.arc(110,100,50,0,Math.PI*2); x.fill(); x.fillStyle='#e30a17'; x.beginPath(); x.arc(123,100,40,0,Math.PI*2); x.fill();
    x.fillStyle='#fff'; x.beginPath(); for(let i=0;i<10;i++){ const r=i%2?9:22, a=-Math.PI/2+i*Math.PI/5; x.lineTo(175+Math.cos(a)*r,100+Math.sin(a)*r); } x.fill();
    const tx=new THREE.CanvasTexture(c); const f=add(new THREE.PlaneGeometry(12,8,12,1),new THREE.MeshStandardMaterial({map:tx,side:THREE.DoubleSide,roughness:.7}),6.2,25.5,0); f.userData.dalga=true; g.userData.bayrakF=f; }
  g.scale.setScalar(1.6); g.userData.t=t; return g; }; },udYap);
/* ---- satın alma, takma */
function aksAlK(A){ if(aksSende(A.id)) return true; if(!akSpend(A.fiyat,A.ad)) return false; const w=akW(); w.al.push('aks_'+A.id); akSave(); toast('✓ '+A.ad+' senin · Kullan ile tak','#7dffb0'); return true; }
function aksTak(A,on){ const s=aksSecili(); if(on){ if(!aksSende(A.id)) return; s[A.tur]=A.id; } else if(s[A.tur]===A.id) delete s[A.tur]; akSave(); try{ if(typeof FS!=='undefined'){ FS.sig=''; FS.beatT=0; } }catch(e){}
  toast(on?'✓ '+A.ad+' apron platformunda':A.ad+' çıkarıldı','#7dffb0'); }
function aksAlUs(U){ const F=FL&&FL.fleet; if(!F||!FL.me) return toast('Üs aksesuarı filona bağışlanır: önce bir filoya katıl (Kariyer → Filo)','#ffc24a'), false;
  if(aksFilo().indexOf(U.id)>=0) return toast(U.ad+' filonda zaten var','#9fd0ff'), false; if(!akSpend(U.fiyat,U.ad)) return false;
  const L=aksFilo().concat([U.id]); F.aksesuar=L; try{ stSet('ayy-fs-aks-'+F.id,JSON.stringify(L)); }catch(e){}
  if(typeof flRpc==='function'&&typeof flOn==='function'&&flOn()) flRpc('filo_aksesuar',{k:U.id}).then(function(x){ if(Array.isArray(x)) F.aksesuar=x; }).catch(function(e){ console.warn('[AyYildiz] aksesuar sunucuya yazılamadı',e&&e.message); });
  toast('🏗 '+U.ad+' filona bağışlandı · komutan ya da yardımcı Üs düzenlemede yerleştirebilir','#7dffb0'); return true; }
/* ---- Müze Mağaza: 🏗 Üs sekmesi */
MZ_VIEW.us={dist:46,ty:9};
function aksOnizleme(){ const g=new THREE.Group(), A=AKS_K.find(function(a){ return a.id===AKS.pid; }), s=aksSecili();
  const kId=A&&A.tur==='kaide'?A.id:s.kaide, hId=A&&A.tur==='hale'?A.id:s.hale, K=AKS_K.find(function(a){ return a.id===kId; }), Hh=AKS_K.find(function(a){ return a.id===hId; });
  const pm=new THREE.MeshStandardMaterial({color:K?K.renk:0x30363d,metalness:K?K.m:0.65,roughness:.3});
  const p1=new THREE.Mesh(new THREE.CylinderGeometry(6.2,6.8,1,40),pm); p1.position.y=0.5; g.add(p1); const p2=new THREE.Mesh(new THREE.CylinderGeometry(5.6,5.8,0.9,40),pm); p2.position.y=1.4; g.add(p2);
  const hc=Hh?Hh.renk:'#fff1dc', h=new THREE.Mesh(new THREE.TorusGeometry(3.6,0.12,8,64),new THREE.MeshStandardMaterial({color:0x000000,emissive:new THREE.Color(hc),emissiveIntensity:2.4})); h.rotation.x=Math.PI/2; h.position.y=11; g.add(h);
  try{ const mo=buildModel(typeof selectedId!=='undefined'?selectedId:'kaan'); if(mo.own!==undefined||true){ mo.own=true; try{ applyLivery(mo); }catch(e){} } const m=mo.group, b=new THREE.Box3().setFromObject(m), sz=b.getSize(new THREE.Vector3()), k=10/Math.max(sz.x,sz.z); m.scale.multiplyScalar(k);
    const b2=new THREE.Box3().setFromObject(m); m.position.set(-(b2.min.x+b2.max.x)/2,1.85-b2.min.y,-(b2.min.z+b2.max.z)/2); g.add(m); }catch(e){}
  return g; }
mzName=HOOK.wrap('mzName','ag/aksesuar#_aksName',function(next){ return function(kind,id){ if(kind!=='us') return next.apply(this,arguments); if(id==='platform') return 'Kişisel platform'; const U=AKS_US.find(function(u){ return u.id===id; }); return U?U.ad:id; }; },mzName);
mzMake=HOOK.wrap('mzMake','ag/aksesuar#_aksMake',function(next){ return function(kind,id){ if(kind!=='us') return next.apply(this,arguments); return id==='platform'?aksOnizleme():udYap(id); }; },mzMake);
mzList=HOOK.wrap('mzList','ag/aksesuar#_aksList',function(next){ return function(k){ if(k!=='us') return next.apply(this,arguments); return [['platform','Kişisel platform']].concat(AKS_US.map(function(u){ return [u.id,u.ad]; })); }; },mzList);
mzStrip=HOOK.wrap('mzStrip','ag/aksesuar#_aksStrip',function(next){ return function(){ next.apply(this,arguments); if(MZ.kind!=='us') return; const S=MZ.ui&&MZ.ui.querySelector('#mzStrip'); if(S) S.innerHTML=S.innerHTML.replace(/<i>⚓<\/i>/g,'<i>🏗</i>'); }; },mzStrip);
mzUI=HOOK.wrap('mzUI','ag/aksesuar#_aksUI',function(next){ return function(){ const yeni=!$('mzUI'); const el=next.apply(this,arguments); if(!yeni||!el) return el;
  const seg=el.querySelector('#mzSeg'); if(seg){ seg.insertAdjacentHTML('beforeend','<button type="button" data-k="us" role="tab">🏗 Üs</button>');
    seg.addEventListener('click',function(e){ const b=e.target.closest('button[data-k="us"]'); if(!b) return; e.stopImmediatePropagation(); AKS.pid=null; if(MZ.kind!=='us') mzGo('us','platform'); mzRender(); },true); }
  el.querySelector('#mzLeft').addEventListener('click',function(e){ if(MZ.kind!=='us') return; const c=e.target.closest('button[data-akat]'); if(c){ e.stopImmediatePropagation(); AKS.kat=c.dataset.akat; AKS.pid=null; mzRender(); return; }
    const r=e.target.closest('button[data-aks]'); if(!r) return; e.stopImmediatePropagation(); AKS.pid=r.dataset.aks; const U=AKS_US.find(function(u){ return u.id===AKS.pid; });
    if(U) mzGo('us',U.id); else { if(MZ.kind==='us'&&MZ.id==='platform') mzSet('us','platform',null); else mzGo('us','platform'); } mzRender(); },true);
  el.querySelector('#mzCard').addEventListener('click',function(e){ if(MZ.kind!=='us') return; const b=e.target.closest('button[data-aksact]'); if(!b) return; e.stopImmediatePropagation(); const a=b.dataset.aksact;
    const A=AKS_K.find(function(x){ return x.id===AKS.pid; }), U=AKS_US.find(function(x){ return x.id===AKS.pid; });
    if(A&&a==='al'){ if(aksAlK(A)) aksTak(A,true); } else if(A&&a==='tak') aksTak(A,true); else if(A&&a==='cikar') aksTak(A,false); else if(U&&a==='al') aksAlUs(U);
    if(A&&MZ.id==='platform') mzSet('us','platform',null); mzRender(); },true);
  return el; }; },mzUI);
mzRender=HOOK.wrap('mzRender','ag/aksesuar#_aksRender',function(next){ return function(){ next.apply(this,arguments); const el=MZ.ui; if(!el||MZ.kind!=='us') return;
  const L=el.querySelector('#mzLeft'), C=el.querySelector('#mzCard'); L.classList.remove('hidden'); el.classList.add('mzair'); const s=aksSecili(), bal=akBal();
  const satir=function(id,ic,ad,alt,durum){ return '<button type="button" class="mzrow'+(AKS.pid===id?' on':'')+'" data-aks="'+id+'">'+ic+'<span><b>'+mzEsc(ad)+'</b><small>'+mzEsc(alt)+'</small></span>'+durum+'</button>'; };
  const fiy=function(n){ return '<span class="mzak">'+akIcon()+akFmt(n)+'</span>'; };
  let h='<div class="mzcats"><button type="button" data-akat="kisisel" class="'+(AKS.kat==='kisisel'?'on':'')+'">Kişisel</button><button type="button" data-akat="us" class="'+(AKS.kat==='us'?'on':'')+'">Üs (filoya)</button></div>';
  if(AKS.kat==='kisisel') h+=AKS_K.map(function(A){ const tak=s[A.tur]===A.id; return satir(A.id,'<i style="background:'+A.renk+'"></i>',A.ad,AKS_TUR_AD[A.tur],tak?'<span class="mzown">Takılı</span>':aksSende(A.id)?'<span class="mzown">Sende</span>':fiy(A.fiyat)); }).join('');
  else { const FL2=aksFilo(); h+=AKS_US.map(function(U){ return satir(U.id,'<i class="ot">'+U.ic+'</i>',U.ad,'Filoya bağış',FL2.indexOf(U.id)>=0?'<span class="mzown">Filonda</span>':fiy(U.fiyat)); }).join(''); }
  L.innerHTML=h;
  const A=AKS_K.find(function(x){ return x.id===AKS.pid; }), U=AKS_US.find(function(x){ return x.id===AKS.pid; });
  if(!A&&!U){ C.innerHTML='<div class="mzk">Üs aksesuarları</div><h3>Apronunu süsle</h3><p>Kişisel aksesuarlar yalnız senin platformunda görünür, bütün filo görür. Üs aksesuarları filona bağışlanır; komutan ve yardımcı onları Üs düzenlemede yerleştirir.</p>'; C.classList.remove('hidden'); return; }
  let c='<div class="mzk">'+(A?AKS_TUR_AD[A.tur]+' · kişisel':'Üs aksesuarı · filoya bağış')+'</div><h3>'+mzEsc((A||U).ad)+'</h3><p>'+mzEsc(A?'Apronda senin platformunda görünür; bütün filo görür. Platformda deniyorsun.':U.ne)+'</p><div class="mzact">';
  if(A){ const sen=aksSende(A.id), tak=s[A.tur]===A.id; if(tak) c+='<span class="mzown big">✓ Takılı</span><button type="button" class="btn" data-aksact="cikar">Çıkar</button>'; else if(sen) c+='<button type="button" class="btn primary" data-aksact="tak">Kullan</button>';
    else c+='<button type="button" class="btn primary" data-aksact="al"'+(bal<A.fiyat?' disabled':'')+'>'+akIcon()+akFmt(A.fiyat)+' Akçe ile al</button>'+(bal<A.fiyat?'<span class="mzeks">'+akFmt(A.fiyat-bal)+' Akçe eksik</span>':''); }
  else { const var_=aksFilo().indexOf(U.id)>=0; if(var_) c+='<span class="mzown big">✓ Filonda</span>'; else if(!(FL&&FL.fleet&&FL.me)) c+='<button type="button" class="btn" disabled>Önce bir filoya katıl</button>';
    else c+='<button type="button" class="btn primary" data-aksact="al"'+(bal<U.fiyat?' disabled':'')+'>'+akIcon()+akFmt(U.fiyat)+' Akçe · filoya bağışla</button>'+(bal<U.fiyat?'<span class="mzeks">'+akFmt(U.fiyat-bal)+' Akçe eksik</span>':''); }
  C.innerHTML=c+'</div>'; C.classList.remove('hidden'); }; },mzRender);
/* üs aksesuarlarının küçük hareketleri (apronda ve mağazada) */
fsLife=HOOK.wrap('fsLife','ag/aksesuar#_aksLife',function(next){ return function(dt){ const r=next.apply(this,arguments); try{ if(typeof UD!=='undefined'&&UD.G) UD.G.children.forEach(function(g){ const f=g.userData.bayrakF; if(f) f.rotation.y=Math.sin(FS.t*1.3)*0.18; }); }catch(e){} return r; }; },fsLife);
mzPlaque=HOOK.wrap('mzPlaque','ag/aksesuar#_aksPlaque',function(next){ return function(kind,id){ const r=next.apply(this,arguments); if(kind==='us'){ const N=MZ.ui&&MZ.ui.querySelector('#mzName small'); if(N) N.textContent='Üs · platformda'; } return r; }; },mzPlaque);
