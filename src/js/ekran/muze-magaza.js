/* ------------------------------------------------------------------ Müze Mağaza: the store as a museum hall (V3.23)
   Player's design (10 Dec, MZ1–MZ6): the store is no longer a pop-up window but a place of its own.
   • A round hall: glass vitrines along the wall hold small models — Hava on the right, Deniz at the back, Kara on the left —
     and in the middle a turning platform with a red ring. Tap a vitrine and that vehicle comes onto the platform, full
     size (ships on cradles, scaled down so they fit).
   • The products are tried on the platform vehicle: tapping a paint shows it on the aircraft at once (as a preview — the
     player's own hangar paint does not change until they buy or apply).
   • Buying uses what exists: Akçe for packs and single paints (V2.83), the 24-hour trial after a rewarded ad (V2.62),
     Google Play for Reklamsız / Destekçi (still "Yakında"). Ship and land-vehicle products come in M2.
   • Phones: the 20 vitrine models are merged into one vertex-coloured mesh each (a few draw calls instead of thousands),
     two spot lights only; while the hall is open the world is not drawn at all.
   • SETTINGS.mzOff=true brings back the old window. */
const MZ={on:false, S:null, cam:null, P:null, cur:null, m:null, kind:'air', id:'kaan', sid:null, pid:null, cat:'pk',
  yaw:-0.47, pitch:0.22, dist:30, ty:3.4, tgt:{yaw:-0.47, pitch:0.22, dist:30, ty:3.4}, vit:[], drag:null, pts:new Map(), built:false, ui:null};
const MZ_AIR=['kaan','hurjet','hurkus','anka3','anka','aksungur','kizilelma','tb2','tb3','akinci'];
const MZ_LAND=[['altay','ALTAY',function(){ return buildAltay(); }],['firtina','T-155 FIRTINA',function(){ return buildFirtina(); }],['pars','PARS',function(){ return buildPars(); }],['kirpi','KİRPİ',function(){ return buildKirpi(); }],['korkut','KORKUT',function(){ return buildKorkut(); }],['hisar','HİSAR',function(){ return buildHisar(); }]];
const MZ_SEA=[['istif','İSTİF SINIFI',function(){ return buildFrigate('istif',515); }],['anadolu','TCG ANADOLU',function(){ return buildAnadolu(); }],['hucumbot','HÜCUMBOT',function(){ return buildPatrol(1205); }],['denizalti','DENİZALTI',function(){ return buildSub(); }]];
const MZ_VIEW={air:{dist:30,ty:3.4}, land:{dist:19,ty:2.2}, sea:{dist:33,ty:4}, hall:{dist:52,ty:4,pitch:0.3}};
function mzOff(){ return SETTINGS.mzOff===true||typeof THREE==='undefined'||typeof renderer==='undefined'; }
function mzName(kind,id){ if(kind==='air') return (AIRCRAFT[id]&&AIRCRAFT[id].name)||id.toUpperCase(); const L=kind==='land'?MZ_LAND:MZ_SEA, it=L.find(function(x){ return x[0]===id; }); return it?it[1]:id; }
function mzGroupOf(r){ return r&&r.isObject3D?r:(r&&r.group&&r.group.isObject3D?r.group:null); }
function mzMake(kind,id){ if(kind==='air') return buildModel(id); const L=kind==='land'?MZ_LAND:MZ_SEA, it=L.find(function(x){ return x[0]===id; }); if(!it) return null;
  try{ return it[2](); }catch(e){ return null; } }
/* scale g so its largest side is `size`, and stand it on y=0 */
function mzFit(g,size){ const b=new THREE.Box3().setFromObject(g), s=b.getSize(new THREE.Vector3()), k=size?size/Math.max(s.x,s.y,s.z,0.01):1; g.scale.multiplyScalar(k);
  g.updateMatrixWorld(true); const b2=new THREE.Box3().setFromObject(g); g.position.y-=b2.min.y; return g; }
/* one vertex-coloured mesh for a small vitrine model (glass and transparent parts left out) */
let MZ_VMAT=null;
function mzMerge(g){ g.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(); const parts=[]; let n=0;
  g.traverse(function(o){ if(!o.isMesh||!o.geometry||!o.visible) return; const m=Array.isArray(o.material)?o.material[0]:o.material; if(!m||(m.transparent&&m.opacity<0.9)) return;
    let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(); if(!geo.attributes.position) return; geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    if(!geo.attributes.normal) geo.computeVertexNormals(); const c=(m.color&&m.color.clone())||new THREE.Color(0xcccccc); parts.push({g:geo,c:c}); n+=geo.attributes.position.count; });
  if(!n) return g;
  const P=new Float32Array(n*3), N=new Float32Array(n*3), C=new Float32Array(n*3); let o=0;
  parts.forEach(function(q){ const a=q.g.attributes; P.set(a.position.array,o*3); N.set(a.normal.array,o*3); for(let i=0;i<a.position.count;i++){ C[(o+i)*3]=q.c.r; C[(o+i)*3+1]=q.c.g; C[(o+i)*3+2]=q.c.b; } o+=a.position.count; q.g.dispose(); });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(P,3)); geo.setAttribute('normal',new THREE.BufferAttribute(N,3)); geo.setAttribute('color',new THREE.BufferAttribute(C,3)); geo.computeBoundingSphere();
  if(!MZ_VMAT) MZ_VMAT=new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.55, metalness:0.2});
  const mesh=new THREE.Mesh(geo,MZ_VMAT); mesh.matrixAutoUpdate=false; return mesh; }
function mzTxt(t,w,h,fs,col,bg){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); if(bg){ x.fillStyle=bg; x.fillRect(0,0,w,h); }
  x.fillStyle=col||'#fff'; x.font='700 '+fs+'px Inter, Arial, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(t,w/2,h/2,w-16); return new THREE.CanvasTexture(c); }
function mzFlagTex(){ const c=document.createElement('canvas'); c.width=600; c.height=400; const x=c.getContext('2d'); x.fillStyle='#e30a17'; x.fillRect(0,0,600,400);
  x.fillStyle='#fff'; x.beginPath(); x.arc(220,200,100,0,7); x.fill(); x.fillStyle='#e30a17'; x.beginPath(); x.arc(245,200,80,0,7); x.fill();
  x.fillStyle='#fff'; x.save(); x.translate(345,200); x.beginPath(); for(let i=0;i<10;i++){ const r=i%2?21:53, a=-Math.PI/2+i*Math.PI/5; x.lineTo(Math.cos(a)*r,Math.sin(a)*r); } x.fill(); x.restore(); return new THREE.CanvasTexture(c); }
function mzBuild(){ if(MZ.built) return; const S=new THREE.Scene(); S.background=new THREE.Color(0x0c1119); S.fog=new THREE.Fog(0x0c1119,70,140);
  const M=function(c,o){ return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.1},o||{})); };
  const add=function(g,m,x,y,z){ const o=new THREE.Mesh(g,m); o.position.set(x||0,y||0,z||0); S.add(o); return o; };
  const R=48, H=22;
  add(new THREE.CircleGeometry(R,96),M(0x222a36,{roughness:.3,metalness:.25})).rotation.x=-Math.PI/2;
  [20,30].forEach(function(r){ const t=add(new THREE.RingGeometry(r-0.08,r+0.08,128),M(0x3a4658,{emissive:0x26303e})); t.rotation.x=-Math.PI/2; t.position.y=0.01; });
  const wall=add(new THREE.CylinderGeometry(R,R,H,96,1,true),M(0x161d28,{side:THREE.BackSide,roughness:.8})); wall.position.y=H/2;
  const stripG=new THREE.BoxGeometry(0.25,H-4,0.25), stripM=M(0x000000,{emissive:0x8fb6ff,emissiveIntensity:.55});
  for(let i=0;i<48;i++){ const a=i/48*Math.PI*2; add(stripG,stripM,Math.sin(a)*(R-0.3),H/2,Math.cos(a)*(R-0.3)); }
  const ceil=add(new THREE.CircleGeometry(R,96),M(0x10151d,{side:THREE.DoubleSide})); ceil.rotation.x=Math.PI/2; ceil.position.y=H;
  [10,22].forEach(function(r){ const t=add(new THREE.TorusGeometry(r,0.22,8,160),M(0x000000,{emissive:0xfff3dd,emissiveIntensity:.55})); t.rotation.x=Math.PI/2; t.position.y=H-0.4; });
  /* platform */
  const P=new THREE.Group(); S.add(P);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(15,15.6,0.9,96),M(0x232b38,{roughness:.35,metalness:.5})); base.position.y=0.45; P.add(base);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(14.4,14.4,0.12,96),M(0x2c3646,{roughness:.55,metalness:.3})); top.position.y=0.96; P.add(top);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(15.05,0.12,8,160),M(0x000000,{emissive:0xe30a17,emissiveIntensity:2.2})); ring.rotation.x=Math.PI/2; ring.position.y=0.92; S.add(ring);
  const ring2=new THREE.Mesh(new THREE.TorusGeometry(13.6,0.05,8,160),M(0x000000,{emissive:0xffffff,emissiveIntensity:1.2})); ring2.rotation.x=Math.PI/2; ring2.position.y=1.03; P.add(ring2);
  /* light: hemisphere + ambient + one sun + two spots (phones: no spot per vitrine) */
  S.add(new THREE.HemisphereLight(0xcfdcff,0x1a1f28,0.62)); S.add(new THREE.AmbientLight(0xffffff,0.2));
  const d=new THREE.DirectionalLight(0xffffff,0.6); d.position.set(-20,40,25); S.add(d);
  [0.6,3.7].forEach(function(a){ const sp=new THREE.SpotLight(0xfff1dc,1.3,90,0.45,0.7,1); sp.position.set(Math.sin(a)*22,H-1,Math.cos(a)*22); sp.target.position.set(0,1.5,0); S.add(sp); S.add(sp.target); });
  /* vitrines */
  const pedG=new THREE.BoxGeometry(4.2,1.3,3.2), pedM=M(0x202835,{roughness:.4,metalness:.4}), glassG=new THREE.BoxGeometry(4,3,3),
    glassM=new THREE.MeshStandardMaterial({color:0xbfd6ff,transparent:true,opacity:.1,roughness:.05,metalness:.2,depthWrite:false}), edgeG=new THREE.EdgesGeometry(glassG), edgeM=new THREE.LineBasicMaterial({color:0x9fb6d6,transparent:true,opacity:.45});
  const stripMat={}; const zone={air:0x8fb6ff, land:0x7dd88a, sea:0x4fc3ff};
  function vitrine(kind,id,a){ const r=38, v=new THREE.Group(); v.position.set(Math.sin(a)*r,0,Math.cos(a)*r); v.rotation.y=a+Math.PI; S.add(v);
    const ped=new THREE.Mesh(pedG,pedM); ped.position.y=0.65; v.add(ped);
    const sm=stripMat[kind]||(stripMat[kind]=M(0x000000,{emissive:zone[kind],emissiveIntensity:1.4})); const strip=new THREE.Mesh(new THREE.BoxGeometry(4.22,0.06,3.22),sm); strip.position.y=1.32; v.add(strip);
    const glass=new THREE.Mesh(glassG,glassM); glass.position.y=2.85; v.add(glass); const ed=new THREE.LineSegments(edgeG,edgeM); ed.position.copy(glass.position); v.add(ed);
    try{ const g=mzGroupOf(mzMake(kind,id)); if(g){ mzFit(g,3.1); const mm=mzMerge(g); if(mm!==g){ mm.position.copy(g.position); mm.scale.copy(g.scale); mm.quaternion.copy(g.quaternion); } mm.position.y+=1.45; mm.rotation.y=0.6; mm.updateMatrix(); v.add(mm); } }catch(e){ console.warn('müze vitrin',id,e&&e.message); }
    const lb=new THREE.Mesh(new THREE.PlaneGeometry(3.4,0.55),new THREE.MeshBasicMaterial({map:mzTxt(mzName(kind,id),512,84,40,'#e8eef5','#0f141c')})); lb.position.set(0,0.75,1.61); v.add(lb);
    ped.userData.mz=glass.userData.mz={kind:kind,id:id}; MZ.vit.push({kind:kind,id:id,hit:[ped,glass],v:v}); }
  const span=function(n,a0,a1){ return Array.from({length:n},function(_,i){ return a0+(a1-a0)*(n===1?0.5:i/(n-1)); }); };
  const air=MZ_AIR.filter(function(id){ return AIRCRAFT[id]; }), Aa=span(air.length,0.62,2.2), As=span(MZ_SEA.length,2.55,3.73), Al=span(MZ_LAND.length,4.08,5.66);
  air.forEach(function(id,i){ vitrine('air',id,Aa[i]); }); MZ_SEA.forEach(function(it,i){ vitrine('sea',it[0],As[i]); }); MZ_LAND.forEach(function(it,i){ vitrine('land',it[0],Al[i]); });
  function sign(t,a,col){ const p=new THREE.Mesh(new THREE.PlaneGeometry(14,2.6),new THREE.MeshBasicMaterial({map:mzTxt(t,1024,190,120,col),transparent:true})); const r=R-3.2; p.position.set(Math.sin(a)*r,15,Math.cos(a)*r); p.lookAt(0,15,0); S.add(p); }
  const mid=function(A){ return (A[0]+A[A.length-1])/2; }; sign('HAVA',mid(Aa),'#cfe0ff'); sign('DENİZ',mid(As),'#bfe9ff'); sign('KARA',mid(Al),'#c9f2cf');
  const title=new THREE.Mesh(new THREE.PlaneGeometry(30,2.6),new THREE.MeshBasicMaterial({map:mzTxt('AY YILDIZ · MÜZE MAĞAZA',2048,180,96,'#ffffff'),transparent:true})); title.position.set(0,18.6,-(R-3.4)); S.add(title);
  const flag=new THREE.Mesh(new THREE.PlaneGeometry(9,6),new THREE.MeshBasicMaterial({map:mzFlagTex()})); flag.position.set(0,9,-(R-0.9)); S.add(flag);
  MZ.S=S; MZ.P=P; MZ.cam=new THREE.PerspectiveCamera(45,1,0.5,400); MZ.built=true; }
/* V3.25: one name line for what you are looking at — the vehicle on the platform, or the vitrine during the tour */
function mzPlaque(kind,id,vit){ const N=MZ.ui&&MZ.ui.querySelector('#mzName'); if(!N) return;
  N.innerHTML='<small>'+(vit?'Vitrin':(kind==='air'?'Hava':kind==='land'?'Kara':'Deniz')+' · platformda')+'</small><b>'+mzEsc(mzName(kind,id))+'</b>'; }
/* the vehicle on the platform; for aircraft `sid` is a paint preview (lv package, V3.17) */
function mzSet(kind,id,sid){ if(!MZ.built) return; if(MZ.cur){ MZ.P.remove(MZ.cur); MZ.cur=null; } MZ.kind=kind; MZ.id=id; MZ.m=null;
  let g=null; try{ if(kind==='air'){ const m=buildModel(id); m.lv=sid&&sid!=='std'?{p:sid}:null; try{ applyLivery(m); }catch(e){} MZ.m=m; g=m.group; } else { g=mzGroupOf(mzMake(kind,id)); if(g&&typeof vbBoya==='function'){ vbBoya(g,id,sid&&sid!=='std'?sid:(sid===undefined||sid===null?(vbSecili(id)||{}).id||null:null)); if(typeof bakeGroup==='function') try{ g=bakeGroup(g); }catch(e){} } }   /* V3.47: oyundaki gibi birleştirilir: kamuflaj deseni aracın bütününe yayılır */ }catch(e){ console.warn('müze platform',e&&e.message); }
  if(!g) return; const wrap=new THREE.Group();
  if(kind==='air'){ const s=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()), mx=Math.max(s.x,s.z); mzFit(g,mx>26?26:0); }
  else if(kind==='land') mzFit(g,0); else mzFit(g,26);
  g.position.y+=1.02; g.rotation.y=0.5; wrap.add(g);
  if(kind==='sea'){ g.position.y+=1.4; const cM=new THREE.MeshStandardMaterial({color:0x3a4352,roughness:.6}); [-6,0,6].forEach(function(z){ const c=new THREE.Mesh(new THREE.BoxGeometry(5,1.5,1.2),cM); c.position.set(z*Math.sin(0.5),1.75,z*Math.cos(0.5)); c.rotation.y=0.5+Math.PI/2; wrap.add(c); }); }
  MZ.P.add(wrap); MZ.cur=wrap; mzPlaque(kind,id); MZ.sid=sid||null; mzView(kind); }
function mzPreview(sid){ if(MZ.kind!=='air'||!MZ.m){ const k=MZ.kind; if(k==='sea'||k==='land'){ const yaw=MZ.tgt.yaw, d=MZ.tgt.dist, pt=MZ.tgt.pitch; mzSet(k,MZ.id,sid); MZ.tgt.yaw=yaw; MZ.tgt.dist=d; MZ.tgt.pitch=pt; return; } return mzSet('air',MZ.id,sid); } MZ.m.lv=sid&&sid!=='std'?{p:sid}:null; try{ applyLivery(MZ.m); }catch(e){} MZ.sid=sid||null; }
function mzView(k){ MZ.kartK=1; const v=MZ_VIEW[k]||MZ_VIEW.air, small=(window.innerHeight||800)<560&&k!=='hall'?1.3:1; MZ.tgt.dist=v.dist*small;   /* phones in landscape: a step back so the vehicle fits between the panels */ MZ.tgt.ty=v.ty; MZ.tgt.pitch=v.pitch!=null?v.pitch:0.22; }
/* V3.24: vehicle strip along the bottom + camera tour: picking a vehicle flies the camera to its vitrine,
   then back to the platform where the full-size vehicle has appeared */
function mzList(k){ return k==='air'?MZ_AIR.filter(function(id){ return typeof AIRCRAFT==='undefined'||AIRCRAFT[id]; }).map(function(id){ return [id,mzName('air',id)]; }):(k==='land'?MZ_LAND:MZ_SEA); }
function mzStrip(){ const S=MZ.ui&&MZ.ui.querySelector('#mzStrip'); if(!S) return; const ic=MZ.kind==='air'?'✈':MZ.kind==='land'?'▣':'⚓', cur=MZ.fly?MZ.fly.id:MZ.id;
  S.innerHTML=mzList(MZ.kind).map(function(x){ return '<button type="button" role="option" data-vid="'+x[0]+'" class="'+(x[0]===cur?'on':'')+'" aria-selected="'+(x[0]===cur)+'"><i>'+ic+'</i>'+mzEsc(x[1])+'</button>'; }).join('');
  const on=S.querySelector('button.on'); if(on&&on.scrollIntoView) try{ on.scrollIntoView({block:'nearest',inline:'center'}); }catch(e){} }
function mzCalm(){ try{ return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; } }
function mzGo(kind,id,sid){ if(!MZ.built) return; if(MZ.fly) return; if(kind===MZ.kind&&id===MZ.id){ mzView(kind); return; } MZ.pid=null;
  const v=MZ.vit.find(function(x){ return x.kind===kind&&x.id===id; });
  if(!v||mzCalm()){ mzSet(kind,id,sid||null); mzRender(); return; }
  const p=new THREE.Vector3(); v.v.getWorldPosition(p); const h=Math.hypot(p.x,p.z)||1, nx=p.x/h, nz=p.z/h;
  MZ.ui&&MZ.ui.classList.add('mzfly'); mzPlaque(kind,id,true); MZ.fly={t:0, t0:(typeof performance!=='undefined'?performance.now():Date.now()), kind:kind, id:id, sid:sid||null, set:false, cam:new THREE.Vector3(nx*(h-5.6),3.4,nz*(h-5.6)), look:new THREE.Vector3(p.x-nx*1.5,2.35,p.z-nz*1.5)}; mzStrip(); }
const MZ_FLY={go:1.2, hold:3.6, end:4.7};   /* V3.25: approach 1.2 s, look at the model until 3.6 s, back to the platform by 4.7 s */
function mzFlyW(t){ const s=function(x){ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); }; return t<MZ_FLY.go?s(t/MZ_FLY.go):t<MZ_FLY.hold?1:1-s((t-MZ_FLY.hold)/(MZ_FLY.end-MZ_FLY.hold)); }
/* frame: ease the camera, turn the platform, draw the hall instead of the world */
function mzFrame(dt){ const k=Math.min(1,(dt||0.016)*4);
  ['yaw','pitch','dist','ty'].forEach(function(n){ if(MZ.tgt[n]!=null) MZ[n]+=(MZ.tgt[n]-MZ[n])*k; });
  if(!MZ.drag&&MZ.pts.size===0) MZ.P.rotation.y+=(dt||0.016)*0.18;
  const sz=new THREE.Vector2(); renderer.getSize(sz); const cam=MZ.cam; cam.aspect=Math.max(0.3,sz.x/Math.max(1,sz.y)); cam.fov=cam.aspect<1.2?58:45; cam.updateProjectionMatrix();
  /* the vehicle sits in the free area right of the product list (like the hangar's C layout, V3.13) */
  const L=MZ.ui&&MZ.ui.querySelector('#mzLeft'), lw=L&&L.getBoundingClientRect?L.getBoundingClientRect().right:0, iw=window.innerWidth||sz.x, Cr=MZ.ui&&MZ.ui.querySelector('#mzCard'), cw=Cr&&!Cr.classList.contains('mzic')&&!Cr.classList.contains('hidden')&&Cr.getBoundingClientRect?Math.max(0,iw-Cr.getBoundingClientRect().left):0, shift=lw>0||cw>0?Math.max(-iw*0.22,Math.min(iw*0.22,(lw-cw)/2)):0;   /* V3.47: sağdaki ürün kartı açıkken araç liste ile kart arasında ortalanır */
  const Cc=MZ.ui&&MZ.ui.querySelector('#mzCard'), ch=Cc&&!Cc.classList.contains('mzic')&&Cc.getBoundingClientRect?Cc.getBoundingClientRect().height:0, ih=window.innerHeight||sz.y, up=Math.min(ih*0.09,ch*0.2);   /* and above the product card */
  const fw=MZ.fly?mzFlyW(MZ.fly.t):0, ko=1-fw;   /* at a vitrine the model sits in the middle of the screen */
  if((Math.abs(shift)>1||up>1)&&ko>0.01) cam.setViewOffset(sz.x,sz.y,-shift*ko*sz.x/iw,up*ko*sz.y/ih,sz.x,sz.y); else cam.clearViewOffset();
  const cp=Math.cos(MZ.pitch), sp=Math.sin(MZ.pitch);
  /* V3.24: the camera stays inside the hall — under the ceiling lights (y ≤ 17) and inside the wall (r ≤ 43); looking from above brings it closer instead of through the ceiling */
  const d=Math.min(MZ.dist, sp>0.01?(17-MZ.ty)/sp:1e9, cp>0.01?43/cp:1e9);
  cam.position.set(Math.sin(MZ.yaw)*cp*d, MZ.ty+sp*d, Math.cos(MZ.yaw)*cp*d);
  const F=MZ.fly; if(F){ F.t=Math.max(F.t+Math.min(0.05,dt||0.016),((typeof performance!=='undefined'?performance.now():Date.now())-F.t0)/1000);   /* by the clock: the tour takes 2.5 s even when frames are slow */ const w=mzFlyW(F.t);
    if(F.skip&&F.t<MZ_FLY.hold){ F.t0-=(MZ_FLY.hold-F.t)*1000; F.t=MZ_FLY.hold; } F.skip=false;
    if(!F.set&&F.t>=MZ_FLY.hold){ F.set=true; mzSet(F.kind,F.id,F.sid); mzRender(); MZ.ui&&MZ.ui.classList.remove('mzfly'); }
    cam.position.lerp(F.cam,w); const lk=new THREE.Vector3(0,MZ.ty,0).lerp(F.look,w); cam.lookAt(lk); if(F.t>=MZ_FLY.end){ MZ.fly=null; mzStrip(); } }
  else cam.lookAt(0,MZ.ty,0);
  renderer.setRenderTarget(null); renderer.render(MZ.S,cam); }
renderFrame=HOOK.wrap('renderFrame','ekran/muze-magaza#_mzRF',function(next){ return function(dt){ if(MZ.on&&MZ.built){ try{ mzFrame(dt); return; }catch(e){ console.warn('müze çizim',e&&e.message); } } return next(dt); }; },renderFrame);
/* ---------- products ---------- */
/* V3.47 (M2): Deniz ve Kara sekmeleri de ürün listeler: o sınıfın kaplama paketleri ve tek boyaları */
function mzCls(kind){ return kind==='sea'?'deniz':kind==='land'?'kara':'hava'; }
function mzVSch(kind,id){ return VSCHEMES.filter(function(P){ return P.cls===mzCls(kind)&&(!id||P.araclar==='hepsi'||(P.araclar||[]).indexOf(id)>=0); }); }
function mzSchOf(pid){ return PSCHEMES.filter(function(P){ return P.p===pid; }).concat(VSCHEMES.filter(function(P){ return P.p===pid; })); }
function mzProducts(kind,cat){ if(kind==='sea'||kind==='land'){ const c=mzCls(kind);
    if(cat==='tb') return mzVSch(kind).map(function(P){ return {t:'tb', id:P.id, P:P}; });
    return STORE.filter(function(s){ return s.sinif===c&&s.kategori==='kaplama'; }).map(function(s){ return {t:'pk', id:s.id, s:s}; }); }
  if(kind!=='air') return [];
  if(cat==='pk') return STORE.filter(function(s){ return PSCHEMES.some(function(P){ return P.p===s.id; }); }).map(function(s){ return {t:'pk', id:s.id, s:s}; });
  if(cat==='tb') return PSCHEMES.filter(function(P){ return P.p; }).map(function(P){ return {t:'tb', id:P.id, P:P}; });
  return STORE.filter(function(s){ return !PSCHEMES.some(function(P){ return P.p===s.id; })&&s.sinif!=='deniz'&&s.sinif!=='kara'; }).map(function(s){ return {t:'ot', id:s.id, s:s}; }); }
function mzOwnsPaint(P){ return entOwns(P.p)||(typeof akOwnsPaint==='function'&&akOwnsPaint(P.id)); }
function mzPrice(it){ if(it.t==='tb') return typeof AK_BOYA!=='undefined'?AK_BOYA:0; return typeof akPrice==='function'?akPrice(it.id):0; }
function mzOwns(it){ return it.t==='tb'?mzOwnsPaint(it.P):entOwns(it.id); }
function mzSw(P){ return '<i style="background:'+P.sw+(P.liv&&P.liv.camo2?';box-shadow:inset -8px -8px 0 '+P.liv.camo2:'')+'"></i>'; }
function mzThumb(it){ if(it.t==='tb') return mzSw(it.P); const ps=mzSchOf(it.id); if(ps.length) return mzSw(ps[0]);
  return '<i class="ot">'+(it.id==='gece'?'☾':it.id==='reklamsiz'?'⊘':it.id==='destekci'?'★':'◆')+'</i>'; }
function mzPriceHtml(it){ if(mzOwns(it)) return '<span class="mzown">Sende</span>'; const p=mzPrice(it); return p?'<span class="mzak">'+akIcon()+akFmt(p)+'</span>':'<span class="mzgp">Google Play</span>'; }
/* ---------- UI ---------- */
function mzEsc(t){ return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
function mzUI(){ let el=$('mzUI'); if(el) return el; el=document.createElement('div'); el.id='mzUI'; el.className='hidden'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Müze Mağaza');
  el.innerHTML='<div class="mzdrag" id="mzDrag"></div>'+
    '<div class="mztop"><button type="button" class="mzb" id="mzX" aria-label="Mağazadan çık">‹</button><h2>MAĞAZA</h2><div class="mzseg" id="mzSeg" role="tablist">'+
    '<button type="button" data-k="air" role="tab">✈ Hava</button><button type="button" data-k="sea" role="tab">⚓ Deniz</button><button type="button" data-k="land" role="tab">▣ Kara</button></div>'+
    '<button type="button" class="mzb sm" id="mzHall">Salon</button><span class="mzsp"></span><div class="mzbal" id="mzBal"></div></div>'+
    '<div class="mzname" id="mzName" aria-live="polite"></div><div class="mzleft" id="mzLeft"></div><div class="mzcard" id="mzCard"></div><div class="mzstrip" id="mzStrip" role="listbox" aria-label="Araçlar"></div>';
  document.body.appendChild(el);
  el.querySelector('#mzX').addEventListener('click',mzClose);
  el.querySelector('#mzHall').addEventListener('click',function(){ mzView('hall'); });
  el.querySelector('#mzSeg').addEventListener('click',function(e){ const b=e.target.closest('button[data-k]'); if(!b) return; const k=b.dataset.k;
    if(k!==MZ.kind){ const id=k==='air'?(MZ_AIR.indexOf(selectedId)>=0?selectedId:'kaan'):(k==='land'?MZ_LAND:MZ_SEA)[0][0]; MZ.pid=null; mzGo(k,id); } mzRender(); });
  el.querySelector('#mzLeft').addEventListener('click',function(e){ const c=e.target.closest('button[data-cat]'); if(c){ MZ.cat=c.dataset.cat; MZ.pid=null; mzRender(); return; }
    const r=e.target.closest('button[data-it]'); if(r){ mzPick(r.dataset.it); return; } const v=e.target.closest('button[data-vk]'); if(v){ mzSet(v.dataset.vk,v.dataset.vid,null); mzRender(); } });
  el.querySelector('#mzStrip').addEventListener('click',function(e){ const b=e.target.closest('button[data-vid]'); if(b) mzGo(MZ.kind,b.dataset.vid); });
  el.querySelector('#mzCard').addEventListener('click',mzCardClick);
  el.querySelector('#mzCard').addEventListener('change',function(e){ if(e.target&&e.target.id==='mzAc'){ mzGo(MZ.kind,e.target.value,MZ.sid); } });
  mzInput(el.querySelector('#mzDrag')); MZ.ui=el; return el; }
function mzPick(key){ MZ.pid=key; const it=mzItems().find(function(x){ return x.id===key; });
  if(it&&it.t==='tb') mzPreview(it.id); else if(it&&it.t==='pk'){ const ps=mzSchOf(it.id); if(ps.length) mzPreview(ps[0].id); }
  mzRender(); }
function mzItems(){ return mzProducts(MZ.kind,MZ.cat); }
function mzRender(){ const el=MZ.ui; if(!el) return;
  Array.prototype.forEach.call(el.querySelectorAll('#mzSeg button'),function(b){ const on=b.dataset.k===MZ.kind; b.classList.toggle('on',on); b.setAttribute('aria-selected',on?'true':'false'); });
  const bal=el.querySelector('#mzBal'); if(bal) bal.innerHTML=(typeof akIcon==='function'?akIcon():'◐')+'<b>'+(typeof akFmt==='function'?akFmt(akBal()):'')+'</b>';
  const L=el.querySelector('#mzLeft'), C=el.querySelector('#mzCard');
  const urunlu=MZ.kind==='air'||MZ.kind==='sea'||MZ.kind==='land';
  mzStrip(); L.classList.toggle('hidden',!urunlu); el.classList.toggle('mzair',urunlu); C.classList.remove('hidden');
  if(!urunlu){ L.innerHTML=''; C.innerHTML=''; C.classList.add('hidden'); return; }
  const cats=MZ.kind==='air'?[['pk','Paketler'],['tb','Tek boya'],['ot','Diğer']]:[['pk','Paketler'],['tb','Tek boya']]; if(MZ.kind!=='air'&&MZ.cat==='ot') MZ.cat='pk';
  L.innerHTML='<div class="mzcats">'+cats.map(function(c){ return '<button type="button" data-cat="'+c[0]+'" class="'+(MZ.cat===c[0]?'on':'')+'">'+c[1]+'</button>'; }).join('')+'</div>'+
    mzItems().map(function(it){ const n=it.t==='tb'?it.P.n:it.s.ad, sub=it.t==='tb'?((typeof urunBul==='function'?urunBul(it.P.p):STORE.find(function(s){ return s.id===it.P.p; }))||{}).ad||'Tek boya':it.s.tur;
      return '<button type="button" class="mzrow'+(MZ.pid===it.id?' on':'')+'" data-it="'+mzEsc(it.id)+'">'+mzThumb(it)+'<span><b>'+mzEsc(n)+'</b><small>'+mzEsc(sub)+'</small></span>'+mzPriceHtml(it)+'</button>'; }).join('');
  const it=mzItems().find(function(x){ return x.id===MZ.pid; });
  if(!it){ C.innerHTML=''; C.classList.add('hidden'); mzKartGeri(false); return; }   /* the vehicle's name is on the platform plaque; the card is for a chosen product */
  C.innerHTML=mzCardHtml(it); mzKartGeri(true); }
/* V3.47: kart açıkken kara aracı ve gemi biraz geriden gösterilir (liste ile kart arasına sığsın); kart kapanınca yerine döner */
function mzKartGeri(acik){ if(MZ.kind!=='land'&&MZ.kind!=='sea') return; const v=MZ_VIEW[MZ.kind]; if(!v||MZ.fly) return; const k=1, small=(window.innerHeight||800)<560?1.3:1; if(MZ.kartK!==k){ MZ.kartK=k; MZ.tgt.dist=v.dist*small*k; } }
function mzAcSel(){ const L=MZ.kind==='air'?MZ_AIR.filter(function(id){ return AIRCRAFT[id]; }).map(function(id){ return [id,AIRCRAFT[id].name]; }):mzList(MZ.kind);
  return '<label class="mzac">Denenen <select id="mzAc">'+L.map(function(x){ return '<option value="'+x[0]+'"'+(x[0]===MZ.id?' selected':'')+'>'+mzEsc(x[1])+'</option>'; }).join('')+'</select></label>'; }
function mzCardHtml(it){ const own=mzOwns(it), price=mzPrice(it), bal=akBal();
  const name=it.t==='tb'?it.P.n:it.s.ad, kind=it.t==='tb'?'Tek boya':it.s.tur, ps=it.t==='pk'?mzSchOf(it.id):it.t==='tb'?[it.P]:[];
  let h='<div class="mzk">'+mzEsc(kind)+'</div><h3>'+mzEsc(name)+'</h3>';
  if(ps.length) h+='<div class="mzvar">'+ps.map(function(P){ return '<button type="button" data-pv="'+P.id+'" class="'+(MZ.sid===P.id?'on':'')+'"><span style="background:'+P.sw+(P.liv&&P.liv.camo2?';box-shadow:inset -12px -6px 0 '+P.liv.camo2:'')+'"></span>'+mzEsc(P.n)+'</button>'; }).join('')+'</div>'+mzAcSel();
  else h+='<p>'+mzEsc(it.s.ne)+'</p>';
  h+='<div class="mzact">';
  if(own) h+='<span class="mzown big">✓ Sende</span>'+(ps.length?'<button type="button" class="btn primary" data-apply="1">'+(MZ.kind==='air'?'Hangarda uygula':'Araca uygula')+'</button>':'');
  else if(price) h+='<button type="button" class="btn primary" data-buy="1"'+(bal<price?' disabled':'')+'>'+akIcon()+akFmt(price)+' Akçe ile al</button>'+(bal<price?'<span class="mzeks">'+akFmt(price-bal)+' Akçe eksik</span>':'');
  else h+='<button type="button" class="btn" disabled>Yakında · Google Play</button>';
  if(!own&&it.t==='pk'&&typeof adsOfferable==='function'&&adsOfferable()) h+='<button type="button" class="btn ghost" data-trial="1" title="Tanıtım izle, 24 saat dene">24 sa dene</button>';
  h+='</div>'; if(!own&&price&&bal<price) h+='<p class="mzneed">'+akFmt(price-bal)+' Akçe eksik: görev, günlük ödül ve İkmal sandığı Akçe verir.</p>'; return h; }
function mzCardClick(e){ const it=mzItems().find(function(x){ return x.id===MZ.pid; });
  const pv=e.target.closest('button[data-pv]'); if(pv){ mzPreview(pv.dataset.pv); mzRender(); return; }
  if(!it) return;
  if(e.target.closest('button[data-buy]')){ const ok=it.t==='tb'?akBuyPaint(it.id):akBuy(it.id); if(ok){ toast('✓ '+(it.t==='tb'?it.P.n:it.s.ad)+' senin. '+(MZ.kind==='air'?'Hangarda uygula ile uçağına geçir.':'Araca uygula ile aracına geçir.'),'#7dffb0'); } mzRender(); return; }
  if(e.target.closest('button[data-trial]')&&typeof adsReward==='function'){ adsReward('kaplama').then(function(ok){ if(ok) entTrial(it.id); mzRender(); }); return; }
  if(e.target.closest('button[data-apply]')){ const sid=MZ.sid||(it.t==='tb'?it.id:null); if(sid&&MZ.kind!=='air'){ if(vbSet(MZ.id,sid)) toast('🎨 '+((VSCHEMES.find(function(P){ return P.id===sid; })||{}).n||'Boya')+' → '+mzName(MZ.kind,MZ.id)+(MZ.id==='denizalti'?' (denizaltı oyunda sürülmez; boya kayıtlı)':' · bir sonraki binişte'),'#7dffb0'); return; } if(sid){ paintSet(MZ.id,sid); toast('🎨 '+((PSCHEMES.find(function(P){ return P.id===sid; })||{}).n||'Boya')+' → '+mzName('air',MZ.id),'#7dffb0'); } return; } }
/* camera input: drag turns, pinch / wheel zooms, a tap on a vitrine brings its vehicle */
function mzInput(el){ const ray=new THREE.Raycaster(), v=new THREE.Vector2();
  el.addEventListener('pointerdown',function(e){ MZ.pts.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY}); try{ el.setPointerCapture(e.pointerId); }catch(err){} MZ.pinch=null; });
  el.addEventListener('pointermove',function(e){ const p=MZ.pts.get(e.pointerId); if(!p) return; const dx=e.clientX-p.x, dy=e.clientY-p.y; p.x=e.clientX; p.y=e.clientY;
    if(MZ.pts.size>=2){ const a=Array.from(MZ.pts.values()), d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y); if(MZ.pinch) MZ.tgt.dist=Math.max(12,Math.min(60,MZ.tgt.dist*MZ.pinch/Math.max(1,d))); MZ.pinch=d; return; }
    MZ.drag=true; MZ.tgt.yaw-=dx*0.006; MZ.tgt.pitch=Math.max(0.04,Math.min(0.95,MZ.tgt.pitch+dy*0.004)); });
  const up=function(e){ const p=MZ.pts.get(e.pointerId); MZ.pts.delete(e.pointerId); if(!MZ.pts.size){ MZ.drag=false; MZ.pinch=null; }
    if(MZ.fly&&p&&Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<7){ MZ.fly.skip=true; return; }
    if(p&&Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<7&&MZ.pts.size===0){ const r=el.getBoundingClientRect(); v.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1); ray.setFromCamera(v,MZ.cam);
      const hits=ray.intersectObjects([].concat.apply([],MZ.vit.map(function(x){ return x.hit; })),false); const h=hits.find(function(x){ return x.object.userData.mz; });
      if(h){ const z=h.object.userData.mz; mzGo(z.kind,z.id); } } };
  el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',function(e){ e.preventDefault(); MZ.tgt.dist=Math.max(12,Math.min(60,MZ.tgt.dist*(e.deltaY>0?1.1:0.9))); },{passive:false}); }
function mzKey(e){ if(MZ.on&&e.key==='Escape'){ e.preventDefault(); mzClose(); } }
function mzOpen(focus){ if(mzOff()||state!=='menu') return false; try{ closeModals(); }catch(e){} const el=mzUI(); document.body.classList.add('mzon'); el.classList.remove('hidden');
  const go=function(){ try{ mzBuild(); }catch(e){ console.warn('müze kurulamadı',e&&e.message); MZ.on=false; document.body.classList.remove('mzon'); el.classList.add('hidden'); SETTINGS.mzOff=true; magOpen(focus); return; }
    const P=focus&&PSCHEMES.find(function(x){ return x.p===focus; }); MZ.cat=focus&&STORE.some(function(s){ return s.id===focus; })&&!P?'ot':'pk'; MZ.pid=focus||null;
    const ac=MZ_AIR.indexOf(selectedId)>=0&&AIRCRAFT[selectedId]?selectedId:'kaan'; MZ.yaw=MZ.tgt.yaw=-0.47; MZ.dist=60; mzSet('air',ac,P?P.id:null); MZ.on=true; mzRender(); };
  if(MZ.built) go(); else { const c=el.querySelector('#mzCard'); if(c) c.innerHTML='<p>Salon hazırlanıyor…</p>'; setTimeout(go,30); }
  document.addEventListener('keydown',mzKey); return true; }
function mzClose(){ MZ.ui&&MZ.ui.classList.remove('mzfly'); if(MZ.fly){ if(!MZ.fly.set) try{ mzSet(MZ.fly.kind,MZ.fly.id,MZ.fly.sid); }catch(e){} MZ.fly=null; } MZ.on=false; document.body.classList.remove('mzon'); if(MZ.ui) MZ.ui.classList.add('hidden'); document.removeEventListener('keydown',mzKey); MZ.pts.clear(); MZ.drag=false;
  if(typeof paintUI==='function') try{ paintUI(); }catch(e){} }
/* the menu's Mağaza and every "open the store" (hangar cart chips, Akçe) go to the hall while in menus */
magOpen=HOOK.wrap('magOpen','ekran/muze-magaza#_mzMag',function(next){ return function(focus){ if(!mzOff()&&state==='menu'&&!MZ.on&&mzOpen(focus)) return; return next(focus); }; },magOpen);
