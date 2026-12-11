/* ------------------------------------------------------------------ V3.40: Apronda hava durumu + kalkış gösterisi
   HAVA: her gün filoya göre bir hava seçilir (bütün filo aynı günü aynı görür):
     • açık (çoğu gün) • yağmur: yağmur çizgileri, ıslak ve parlak beton, daha yakın sis • sis: sis çöker, uzak dağlar kaybolur
     • kar (Aralık–Şubat): yavaş düşen kar, beton beyazlar.
   Düşük grafik ayarında parçacık sayısı azalır (SETTINGS.fsHava=false ise hep açık hava).
   KALKIŞ GÖSTERİSİ: haftalık filo hedefine ulaşılınca (V3.28 kutlaması) uçaklar sırayla motor çalıştırır (kuyrukta turuncu
   alev), ardından haftanın birincisinin uçağı platformdan kalkar, pistte hızlanır ve göğe tırmanır; 25 saniye sonra yerine döner. */
const FH={tur:'acik', parc:null, n:0, kalk:null};
const FH_AD={acik:'Açık',yagmur:'🌧 Yağmurlu',sis:'🌫 Sisli',kar:'❄ Karlı'};
function fhHash(s){ let h=2166136261; s=String(s); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h; }
/* günün havası: filo + tarih; ay kışsa kar olabilir */
function fhGun(fid,d){ d=d||new Date(); const r=fhHash((fid||'')+'|'+d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate())%100, m=d.getMonth(), kis=m===11||m<=1;
  if(kis) return r<30?'kar':r<42?'sis':r<50?'yagmur':'acik'; return r<18?'yagmur':r<28?'sis':'acik'; }
function fhSec(){ if(typeof SETTINGS!=='undefined'&&SETTINGS.fsHava===false) return 'acik'; if(FS.havaF) return FS.havaF; const F=typeof FL!=='undefined'&&FL.fleet; return fhGun(F&&F.id); }
/* parçacıklar: yağmur çizgi, kar nokta; kameranın çevresindeki 260 m'lik kutuda döner */
function fhParc(tur){ const E=FS.env, S=FS.S; if(FH.parc){ S.remove(FH.parc); FH.parc.geometry.dispose(); FH.parc.material.dispose(); FH.parc=null; } if(tur!=='yagmur'&&tur!=='kar') return;
  const low=fsLow(), n=tur==='yagmur'?(low?900:2600):(low?700:1800), B=260, g=new THREE.BufferGeometry(); FH.n=n;
  if(tur==='yagmur'){ const p=new Float32Array(n*6); for(let i=0;i<n;i++){ const x=(Math.random()-.5)*B, y=Math.random()*90, z=(Math.random()-.5)*B; p.set([x,y,z,x+0.25,y+2.6,z],i*6); }
    g.setAttribute('position',new THREE.BufferAttribute(p,3)); FH.parc=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xb8c8dc,transparent:true,opacity:.38,depthWrite:false})); }
  else { const p=new Float32Array(n*3); for(let i=0;i<n;i++) p.set([(Math.random()-.5)*B,Math.random()*90,(Math.random()-.5)*B],i*3);
    g.setAttribute('position',new THREE.BufferAttribute(p,3)); FH.parc=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:low?0.55:0.42,transparent:true,opacity:.9,depthWrite:false})); }
  FH.parc.frustumCulled=false; FH.parc.userData.fh=true; S.add(FH.parc); }
/* sis, zemin, ışık: günün saatine (fsApplyTod) göre ayarlandıktan sonra hava üstüne eklenir */
function fhUygula(){ const E=FS.env, S=FS.S; if(!E||!S||!E.groundM) return; const t=FH.tur=fhSec();
  if(!E.gm0) E.gm0={c:E.groundM.color.getHex(),r:E.groundM.roughness,m:E.groundM.metalness};
  E.groundM.color.setHex(E.gm0.c); E.groundM.roughness=E.gm0.r; E.groundM.metalness=E.gm0.m;
  S.fog.near=230; S.fog.far=620;
  if(t==='yagmur'){ S.fog.near=120; S.fog.far=430; S.fog.color.lerp(new THREE.Color(0x6c7684),0.55); E.groundM.color.multiplyScalar(0.62); E.groundM.roughness=0.55; E.groundM.metalness=0.06; E.key.intensity*=0.55; E.sun.material.opacity*=0.25; }
  else if(t==='sis'){ S.fog.near=40; S.fog.far=240; S.fog.color.lerp(new THREE.Color(0xb9c0c7),0.7); E.key.intensity*=0.6; E.sun.material.opacity*=0.3; }
  else if(t==='kar'){ S.fog.near=110; S.fog.far=480; S.fog.color.lerp(new THREE.Color(0xdfe6ee),0.6); E.groundM.color.lerp(new THREE.Color(0xf2f6fa),0.55); E.groundM.roughness=0.75; }
  fhParc(t); }
function fhAdim(dt){ const P=FH.parc; if(!P||!FS.cur) return; const a=P.geometry.attributes.position, A=a.array, cx=FS.cur.lx, cz=FS.cur.lz, B=260, yag=FH.tur==='yagmur';
  const vy=yag?-62*dt:-3.2*dt, vx=yag?-2.5*dt:Math.sin(FS.t*0.7)*0.8*dt, st=yag?6:3;
  for(let i=0;i<A.length;i+=st){ for(let k=0;k<st;k+=3){ A[i+k]+=vx; A[i+k+1]+=vy; if(!yag) A[i+k+2]+=Math.cos(FS.t*0.9+i)*0.4*dt; }
    if(A[i+1]<0){ const nx=cx+(Math.random()-.5)*B, nz=cz+(Math.random()-.5)*B, ny=80+Math.random()*12; A[i]=nx; A[i+1]=ny; A[i+2]=nz; if(yag){ A[i+3]=nx+0.25; A[i+4]=ny+2.6; A[i+5]=nz; } }
    else if(Math.abs(A[i]-cx)>B/2||Math.abs(A[i+2]-cz)>B/2){ const dx=A[i]-cx>0?-B:B, dz=A[i+2]-cz>0?-B:B; if(Math.abs(A[i]-cx)>B/2){ A[i]+=dx; if(yag) A[i+3]+=dx; } if(Math.abs(A[i+2]-cz)>B/2){ A[i+2]+=dz; if(yag) A[i+5]+=dz; } } }
  a.needsUpdate=true; }
/* ---- kalkış gösterisi */
function fhKalkisBasla(){ if(!FS.built||!FS.turn||!FS.turn.length) return; fhKalkisBitir(); const K=FH.kalk={t:0,alev:[],ilk:FS.turn[0],m0:null};
  FS.turn.slice(0,fsLow()?6:12).forEach(function(tt,i){ const g=tt.children.find(function(c){ return c.type==='Group'||c.isGroup; }); if(!g) return;
    const r0=tt.rotation.y; tt.rotation.y=0; tt.updateMatrixWorld(true); const b=new THREE.Box3().setFromObject(g); tt.rotation.y=r0; tt.updateMatrixWorld(true);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:fsGlowTex(),color:0xff7a1a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
    sp.position.set((b.min.x+b.max.x)/2-tt.position.x,(b.max.y-b.min.y)*0.32+(b.min.y-tt.position.y),b.max.z-tt.position.z+0.4); sp.scale.set(3,3,1); sp.userData.on=1.2+i*0.45; tt.add(sp); K.alev.push(sp); });
  K.m0={x:K.ilk.position.x,y:K.ilk.position.y,z:K.ilk.position.z,ry:K.ilk.rotation.y,rx:K.ilk.rotation.x}; K.ilk.userData.sabit=true;
  setTimeout(function(){ if(FS.on) toast('🛫 Motorlar çalışıyor · haftanın birincisi kalkışta: '+((FS.pos[0]&&FS.pos[0].m.callsign)||'lider'),'#ffd27a'); },1200); }
function fhKalkisBitir(){ const K=FH.kalk; if(!K) return; K.alev.forEach(function(s){ if(s.parent) s.parent.remove(s); s.material.dispose(); });
  if(K.m0){ K.ilk.position.set(K.m0.x,K.m0.y,K.m0.z); K.ilk.rotation.set(0,K.m0.ry,0); K.ilk.visible=true; K.ilk.scale.setScalar(1); delete K.ilk.userData.sabit; } FH.kalk=null; }
function fhKalkisAdim(dt){ const K=FH.kalk; if(!K) return; K.t+=dt; const t=K.t;
  K.alev.forEach(function(s,i){ const on=t>s.userData.on&&t<22, f=on?Math.min(1,(t-s.userData.on)*2):0, fl=0.75+Math.sin(FS.t*31+i*1.7)*0.18+Math.random()*0.12; s.material.opacity=f*0.95; const k=(i===0&&t>7?5.5:3.2)*fl; s.scale.set(k,k*0.8,1); });
  const T=K.ilk, m=K.m0, kalk=7; if(t>kalk-1.5){ const a=-Math.PI/2; T.rotation.y+=(a-T.rotation.y)*Math.min(1,dt*2); }   /* burnu piste çevir (+x) */
  if(t>kalk){ const u=t-kalk, x=u<4?4*u*u:64+32*(u-4)+6*(u-4)*(u-4), y=u<4?0:Math.pow(u-4,1.7)*3.2;
    T.position.set(m.x+x,m.y+y,m.z-u*1.5); T.rotation.x=0; T.rotation.z=u>4?Math.min(0.32,(u-4)*0.12):0; if(T.position.y>180||Math.abs(T.position.x)>620) T.visible=false; }
  if(t>25) fhKalkisBitir(); }
/* ---- kancalar */
fsApplyTod=HOOK.wrap('fsApplyTod','ag/filo-hava#_fhTod',function(next){ return function(){ const r=next.apply(this,arguments); try{ fhUygula(); }catch(e){ console.warn('apron havası',e); } return r; }; },fsApplyTod);
fsLife=HOOK.wrap('fsLife','ag/filo-hava#_fhLife',function(next){ return function(dt){ const K=FH.kalk, spin=K&&K.ilk.rotation.y; const r=next.apply(this,arguments);
  if(K&&K.ilk.userData.sabit) K.ilk.rotation.y=spin;   /* kalkan uçağın döner tablası durur */
  try{ fhAdim(dt); fhKalkisAdim(dt); }catch(e){} return r; }; },fsLife);
fsCelebrate=HOOK.wrap('fsCelebrate','ag/filo-hava#_fhKut',function(next){ return function(){ const k0=FS.kut; const r=next.apply(this,arguments); if(FS.kut&&FS.kut!==k0) try{ fhKalkisBasla(); }catch(e){} return r; }; },fsCelebrate);
fsShow=HOOK.wrap('fsShow','ag/filo-hava#_fhShow',function(next){ return function(){ const r=next.apply(this,arguments); if(r!==false&&FS.built){ try{ if(fhSec()!==FH.tur) fhUygula(); }catch(e){}
  const key=(FL.fleet&&FL.fleet.id)+':'+new Date().toDateString(); if(FH.tur!=='acik'&&FH.not!==key){ FH.not=key; setTimeout(function(){ if(FS.on) toast('Apronda hava: '+FH_AD[FH.tur],'#b8ecff'); },2200); } } return r; }; },fsShow);
fsHide=HOOK.wrap('fsHide','ag/filo-hava#_fhHide',function(next){ return function(){ fhKalkisBitir(); return next.apply(this,arguments); }; },fsHide);
