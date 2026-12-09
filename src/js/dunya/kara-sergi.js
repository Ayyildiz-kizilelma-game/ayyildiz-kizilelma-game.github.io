/* ------------------------------------------------------------------ land base: vehicle display hangar (V3.11)
   A showroom hangar on the east side of the Bozkurtlar garrison, door facing the inner road (north, −z).
   Centre turntable for the vehicle picked in the hangar menu (hvShow puts it on KS.pos), side plinths with
   fixed display vehicles behind rope barriers, flag wall, banners, trusses and lamps; indoor flat light like hangar 1. */
const KS={x0:1754, x1:1826, z0:-7374, z1:-7330, H:14, ok:false, pos:null, rot:0.5};
function ksPlinth(g,M,x,y,z,w,d,h){ apBox(g,M.dark,x,y,z,w,h,d); apBox(g,M.yel,x,y+h,z-d/2+0.06,w,0.03,0.12); apBox(g,M.yel,x,y+h,z+d/2-0.06,w,0.03,0.12);
  apBox(g,M.yel,x-w/2+0.06,y+h,z,0.12,0.03,d); apBox(g,M.yel,x+w/2-0.06,y+h,z,0.12,0.03,d); }
function ksRope(g,M,pts,y){ const red=M.red;
  pts.forEach(function(p){ apCyl(g,M.metal,p[0],y,p[1],0.05,0.16,1.0,8); apCyl(g,M.metal,p[0],y+1.0,p[1],0.07,0.07,0.08,8); });
  for(let i=0;i<pts.length-1;i++){ const a=pts[i], b=pts[i+1], L=Math.hypot(b[0]-a[0],b[1]-a[1]); const r=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.05,L),red);
    r.position.set((a[0]+b[0])/2,y+0.86,(a[1]+b[1])/2); r.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]); g.add(r); } }
function ksInfo(g,M,text,x,y,z,rot){ const s=new THREE.Group(); apBox(s,M.metal,0,0,0,0.08,1.0,0.08); const p=new THREE.Mesh(new THREE.PlaneGeometry(1.6,0.5),new THREE.MeshLambertMaterial({map:signTex(text,'#10161f','#ffffff',256,80)}));
  p.position.set(0,1.15,-0.05); p.rotation.x=-0.5; s.add(p); apBox(s,M.dark,0,0.92,0,1.7,0.04,0.6); s.position.set(x,y,z); s.rotation.y=rot||0; g.add(s); }
function buildLandShowroom(){
  if(typeof LAND==='undefined'||!LAND.built) return;
  const gy=LAND.y, M=hgMats(), X0=KS.x0, X1=KS.x1, Z0=KS.z0, Z1=KS.z1, H=KS.H, cx=(X0+X1)/2, W=X1-X0, D=Z1-Z0;
  const inner=new THREE.Group(), top=new THREE.Group(), shell=new THREE.Group(), cars=new THREE.Group();
  /* apron from the road to the door */
  const asph=new THREE.MeshLambertMaterial({color:0x4d5156,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}); asph.userData.flat=true;
  apRect(shell,asph,X0+6,X1-6,-7415,Z0-0.5,gy+0.05);
  for(let x=X0+12;x<X1-8;x+=8) apBox(shell,M.mark,x,gy+0.06,Z0-14,4,0.02,0.25);
  /* floor, hazard strip at the door, walkway lines */
  apRect(inner,M.floor,X0,X1,Z0,Z1,gy+0.045);
  apRect(inner,M.hazard,X0,X1,Z0+0.3,Z0+1.4,gy+0.07);
  apRect(inner,M.redLine,X0+2,X1-2,Z1-6.2,Z1-5.9,gy+0.07);
  /* centre turntable for the selected vehicle */
  { const tt=new THREE.Mesh(new THREE.CylinderGeometry(7.2,7.4,0.35,48),M.dark); tt.position.set(cx,gy+0.2,-7354); inner.add(tt);
    const ring=new THREE.Mesh(new THREE.RingGeometry(6.6,7.1,48),M.red); ring.rotation.x=-Math.PI/2; ring.position.set(cx,gy+0.38,-7354); inner.add(ring);
    const ring2=new THREE.Mesh(new THREE.RingGeometry(4.2,4.35,48),M.metal); ring2.rotation.x=-Math.PI/2; ring2.position.set(cx,gy+0.385,-7354); inner.add(ring2);
    KS.pos=new THREE.Vector3(cx,gy+0.38,-7354); }
  /* side plinths with fixed display vehicles, rope barriers and info stands */
  const disp=[['pars',X0+11,-7361,'PARS 8×8'],['kirpi',X0+11,-7343,'KİRPİ'],['firtina',X1-12,-7361,'FIRTINA'],['korkut',X1-11,-7343,'KORKUT']];
  disp.forEach(function(d,i){ const left=d[1]<cx; ksPlinth(inner,M,d[1],gy+0.05,d[2],11,7.5,0.3);
    const ex=left?d[1]+6.2:d[1]-6.2; ksRope(inner,M,[[ex,d[2]-3.6],[ex,d[2]],[ex,d[2]+3.6]],gy+0.05);
    ksInfo(inner,M,d[3],ex+(left?0.9:-0.9),gy+0.05,d[2]-2.4,left?-Math.PI/2+0.4:Math.PI/2-0.4);
    try{ const v={pars:buildPars,kirpi:buildKirpi,firtina:buildFirtina,korkut:buildKorkut}[d[0]]();   /* motor parkıyla aynı malzemeler: yeni doku yok */
      v.group.position.set(d[1],gy+0.35,d[2]); v.group.rotation.y=left?-Math.PI/2+0.35:Math.PI/2-0.35; cars.add(v.group); }catch(e){} });
  /* back wall: flag in the middle, banners either side */
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(16,10),new THREE.MeshLambertMaterial({map:flagTexture()})); fl.rotation.y=Math.PI; fl.position.set(cx,gy+7.4,Z1-0.6); inner.add(fl);
  hgSign(inner,'BOZKURTLAR','#3b4a2a','#ffffff',16,2.6,cx-21,gy+9.4,Z1-0.6,Math.PI,512,84);
  hgSign(inner,'HEDEF KIZIL ELMA','#b3121c','#ffffff',16,2.6,cx+21,gy+9.4,Z1-0.6,Math.PI,512,84);
  hgSign(inner,'KARA ARAÇLARI SERGİSİ','#10161f','#ffffff',20,1.8,X0+0.15,gy+8.5,(Z0+Z1)/2,Math.PI/2,512,46);
  hgSign(inner,'BOZKURTLAR KOMUTANLIĞI','#10161f','#ffffff',20,1.8,X1-0.15,gy+8.5,(Z0+Z1)/2,-Math.PI/2,512,46);
  /* workshop corner: benches, chests and shelves along the back wall */
  [[X0+5,Z1-1.4,0],[X1-5,Z1-1.4,0]].forEach(function(p,i){ const b=prWorkbench(); b.position.set(p[0],gy+0.05,p[1]); b.rotation.y=Math.PI; inner.add(b);
    const t=prToolChest(); t.position.set(p[0]+(i?-4:4),gy+0.05,p[1]+0.3); t.rotation.y=Math.PI; inner.add(t);
    const s=prShelf(i+11); s.position.set(p[0]+(i?-8.5:8.5),gy+0.05,p[1]+0.4); s.rotation.y=Math.PI; inner.add(s); });
  [[X0+1.2,Z0+6],[X1-1.2,Z0+6]].forEach(function(p){ const e=prExt(); e.position.set(p[0],gy+0.05,p[1]); e.rotation.y=p[0]<cx?Math.PI/2:-Math.PI/2; inner.add(e); });
  /* walls inside (corrugated), trusses, lamps, ceiling */
  [[X0+0.02,(Z0+Z1)/2,D,Math.PI/2,M.corrSide],[X1-0.02,(Z0+Z1)/2,D,-Math.PI/2,M.corrSide],[cx,Z1-0.02,W,Math.PI,M.corrBack]].forEach(function(w){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w[2],H-1.6),w[4]); m.position.set(w[0],gy+(H-1.6)/2,w[1]); m.rotation.y=w[3]; inner.add(m); });
  for(let x=X0+9; x<X1; x+=18) hgTruss(top,M.truss,x,Z0+1,Z1,gy+H-3.4,2.2);
  [-7366,-7352,-7338].forEach(function(z){ for(let x=X0+9; x<X1-4; x+=18) hgLamp(top,null,x,gy+H-4.2,z); });
  { const cg=new THREE.PlaneGeometry(W,D); cg.rotateX(Math.PI/2); const cm=new THREE.Mesh(cg,M.ceil); cm.position.set(cx,gy+H-1.15,(Z0+Z1)/2); top.add(cm); }
  /* shell: walls, roof, door header with the sign, open door posts */
  apBox(shell,M.corrSide,X0-1,gy,(Z0+Z1+2)/2,2,H,D+2); apBox(shell,M.corrSide,X1+1,gy,(Z0+Z1+2)/2,2,H,D+2);
  apBox(shell,M.corrBack,cx,gy,Z1+1,W+4,H,2); apBox(shell,M.glass,cx,gy+H-3.2,Z1+1,W-8,1.6,2.2);
  apBox(shell,M.glass,X0-1,gy+H-3.2,(Z0+Z1)/2,2.2,1.6,D-8); apBox(shell,M.glass,X1+1,gy+H-3.2,(Z0+Z1)/2,2.2,1.6,D-8);
  apBox(shell,M.roof,cx,gy+H-0.6,(Z0+Z1+2)/2,W+4,0.8,D+4); apBox(shell,M.olive,cx,gy+H+0.2,Z0-1.5,W+4,0.6,0.6);
  apBox(shell,M.conc,cx,gy+H-3.6,Z0-0.8,W+4,3.6,1.6); apBox(shell,M.olive,cx,gy+H-3.8,Z0-1.65,W+4,0.4,0.1);
  hgSign(shell,'KARA ARAÇLARI SERGİ HANGARI','#2f3a22','#ffffff',44,2.6,cx,gy+H-1.8,Z0-1.65,Math.PI);
  [X0-1,X1+1].forEach(function(x){ apBox(shell,M.concD,x,gy,Z0-0.8,2.6,H-3.6,1.8); });
  /* lamps on the apron */
  [X0+4,X1-4].forEach(function(x){ lampPost(shell,M,x,gy,Z0-18,9); });
  /* walls block walking and the AI; the door stays open */
  navObst(X0-2,X0,Z0,Z1+2,gy+H); navObst(X1,X1+2,Z0,Z1+2,gy+H); navObst(X0-2,X1+2,Z1,Z1+2,gy+H);
  indoorize(bakeGroup(inner)).children.slice().forEach(function(m){ scene.add(m); }); inner.traverse(function(o){ if(o.isMesh) o.geometry.dispose(); });
  indoorize(bakeGroup(top)).children.slice().forEach(function(m){ m.userData.cs=false; scene.add(m); }); top.traverse(function(o){ if(o.isMesh) o.geometry.dispose(); });
  bakeInto(cars);
  bakeInto(shell);
  KS.ok=true;
}
buildLand=HOOK.wrap('buildLand','dunya/kara-sergi#_ksBuild',function(next){ return function(){ const r=next.apply(this,arguments); try{ buildLandShowroom(); }catch(e){ console.warn('sergi hangarı',e); } return r; }; },buildLand);
