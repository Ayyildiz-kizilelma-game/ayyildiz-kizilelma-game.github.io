/* ------------------------------------------------------------------ V3.44: Apronda insanlar
   Düşük poligonlu figürler (gövde, baş, kask, kollar, bacaklar; ortak geometri ve malzeme):
   • Teknisyenler (turuncu yelek): uçakların yanında çalışır (eğilir, kolunu oynatır) ya da iki platform arasında yürür.
   • İşaretçi (sarı yelek, turuncu çubuklar): lider platformun önünde iki kolunu sallar.
   • Pilotlar (yeşil uçuş tulumu, beyaz kask): çevrimiçi olan pilot kendi uçağının yanında durur, ara sıra uçağına bakar.
   Telefonda (düşük grafik) sayı azalır: 4 teknisyen, işaretçi, en çok 4 pilot; yüksek ayarda 12 teknisyen ve 10 pilot. */
const AI={G:null, L:[], geo:null, mat:null};
function aiHazir(){ if(AI.geo) return;
  AI.geo={g:new THREE.CylinderGeometry(0.42,0.36,1.2,8), b:new THREE.SphereGeometry(0.3,10,8), k:new THREE.SphereGeometry(0.34,10,8,0,Math.PI*2,0,Math.PI*0.55),
    kol:new THREE.CylinderGeometry(0.11,0.1,0.85,6), bac:new THREE.CylinderGeometry(0.14,0.12,0.95,6), cub:new THREE.CylinderGeometry(0.05,0.05,0.7,6)};
  const M=function(c,o){ return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o||{})); };
  AI.mat={ten:M(0xd9a27a), tek:M(0xff7a1a,{emissive:0x331400}), tekA:M(0x2c3a4a), isa:M(0xf0d020,{emissive:0x302800}), pil:M(0x4a5a3a), kask:M(0xf2f4f6,{roughness:.4}), kaskT:M(0xf0c419,{roughness:.5}),
    cub:new THREE.MeshStandardMaterial({color:0xff5a1a,emissive:0xff5a1a,emissiveIntensity:1.6})}; }
/* bir figür: kökü ayakların arası (y=0), yüzü +z */
function aiFigur(tur){ aiHazir(); const G=AI.geo, Mt=AI.mat, f=new THREE.Group(), gm=tur==='pilot'?Mt.pil:tur==='isaretci'?Mt.isa:Mt.tek, alt=tur==='pilot'?Mt.pil:Mt.tekA;
  const m=function(geo,mat,x,y,z){ const o=new THREE.Mesh(geo,mat); o.position.set(x,y,z); f.add(o); return o; };
  const ust=new THREE.Group(); ust.position.y=0.95; f.add(ust);
  const g=new THREE.Mesh(G.g,gm); g.position.y=0.6; ust.add(g);
  const b=new THREE.Mesh(G.b,Mt.ten); b.position.y=1.5; ust.add(b); const k=new THREE.Mesh(G.k,tur==='pilot'?Mt.kask:Mt.kaskT); k.position.y=1.55; ust.add(k);
  const kol=function(sd){ const p=new THREE.Group(); p.position.set(sd*0.55,1.1,0); ust.add(p); const a=new THREE.Mesh(G.kol,gm); a.position.y=-0.42; p.add(a);
    if(tur==='isaretci'){ const c=new THREE.Mesh(G.cub,Mt.cub); c.position.y=-0.95; p.add(c); } return p; };
  const bac=function(sd){ const p=new THREE.Group(); p.position.set(sd*0.2,0.95,0); f.add(p); const l=new THREE.Mesh(G.bac,alt); l.position.y=-0.47; p.add(l); return p; };
  f.userData={tur:tur, ust:ust, kL:kol(-1), kR:kol(1), bL:bac(-1), bR:bac(1)}; f.scale.setScalar(1.7);   /* apron ölçeğinde (uçaklar ~1/1.4 küçük) okunur kalsın */
  return f; }
function aiTemizle(){ if(AI.G&&AI.G.parent) AI.G.parent.remove(AI.G); AI.G=null; AI.L=[]; }
function aiKur(){ aiTemizle(); if(!FS.S||!FS.pos||!FS.pos.length) return; const low=typeof fsLow==='function'&&fsLow(), S=FS.S; AI.G=new THREE.Group(); S.add(AI.G);
  const P=FS.pos, nT=low?4:12, nP=low?4:10, rnd=(function(){ let s=fsHash((FL.fleet&&FL.fleet.id)||'x'); return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; })();
  /* işaretçi: lider platformun önünde */
  const p0=P[0]; if(p0){ const f=aiFigur('isaretci'); f.position.set(p0.x+7,0,p0.z+27); f.rotation.y=Math.PI; AI.G.add(f); AI.L.push({f:f,is:'isaret',ph:0}); }
  /* teknisyenler: yarısı uçak yanında çalışır, yarısı iki platform arasında yürür */
  for(let i=0;i<nT&&i<P.length*2;i++){ const a=P[i%P.length], f=aiFigur('teknisyen'), sd=rnd()<0.5?-1:1;
    if(i%2===0||P.length<2){ const ang=rnd()*Math.PI*2, r=13.5+rnd()*2; f.position.set(a.x+Math.cos(ang)*r,0,a.z+Math.sin(ang)*r); f.rotation.y=Math.atan2(a.x-f.position.x,a.z-f.position.z); AI.G.add(f); AI.L.push({f:f,is:'calis',ph:rnd()*6}); }
    else { const b=P[(i+1)%P.length], o=16; const A={x:a.x+sd*o,z:a.z+8}, B={x:b.x+sd*o,z:b.z+8}; f.position.set(A.x,0,A.z); AI.G.add(f); AI.L.push({f:f,is:'yuru',A:A,B:B,u:rnd(),hiz:0.035+rnd()*0.02,ph:rnd()*6}); } }
  /* çevrimiçi pilotlar kendi uçaklarının yanında */
  let k=0; P.forEach(function(p,i){ if(k>=nP) return; const m=p.m; if(!(typeof fsOnline==='function'&&fsOnline(m))) return; k++;
    const f=aiFigur('pilot'), R=i===0?12.5:10.5; f.position.set(p.x-R-3.2,0,p.z+R*0.45); f.rotation.y=Math.atan2(p.x-f.position.x,p.z-f.position.z)+0.6; AI.G.add(f); AI.L.push({f:f,is:'pilot',ph:rnd()*6,r0:f.rotation.y}); }); }
function aiAdim(dt){ if(!AI.G) return; const t=FS.t||0;
  AI.L.forEach(function(q){ const d=q.f.userData;
    if(q.is==='isaret'){ const s=Math.sin(t*3+q.ph); d.kL.rotation.z=-2.2+s*0.6; d.kR.rotation.z=2.2+s*0.6; }
    else if(q.is==='calis'){ const s=Math.sin(t*1.6+q.ph); d.ust.rotation.x=0.35+s*0.18; d.kR.rotation.x=-1.1+Math.sin(t*4+q.ph)*0.5; d.kL.rotation.x=-0.6; }
    else if(q.is==='yuru'){ q.u+=q.hiz*dt*(q.ters?-1:1); if(q.u>1){ q.u=1; q.ters=true; } if(q.u<0){ q.u=0; q.ters=false; }
      const x=q.A.x+(q.B.x-q.A.x)*q.u, z=q.A.z+(q.B.z-q.A.z)*q.u; const dx=(q.B.x-q.A.x)*(q.ters?-1:1), dz=(q.B.z-q.A.z)*(q.ters?-1:1);
      q.f.position.set(x,0,z); q.f.rotation.y=Math.atan2(dx,dz); const w=Math.sin(t*7+q.ph)*0.55; d.bL.rotation.x=w; d.bR.rotation.x=-w; d.kL.rotation.x=-w*0.8; d.kR.rotation.x=w*0.8; }
    else if(q.is==='pilot'){ q.f.rotation.y=q.r0+Math.sin(t*0.4+q.ph)*0.5; d.kR.rotation.x=Math.max(0,Math.sin(t*0.5+q.ph))*-0.4; } }); }
fsBuildPilots=HOOK.wrap('fsBuildPilots','ag/apron-insanlar#_aiKur',function(next){ return function(){ const r=next.apply(this,arguments); try{ if(SETTINGS.fsInsan!==false) aiKur(); else aiTemizle(); }catch(e){ console.warn('apron insanları',e); } return r; }; },fsBuildPilots);
fsLife=HOOK.wrap('fsLife','ag/apron-insanlar#_aiLife',function(next){ return function(dt){ const r=next.apply(this,arguments); try{ aiAdim(dt); }catch(e){} return r; }; },fsLife);
