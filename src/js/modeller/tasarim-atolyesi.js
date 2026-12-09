/* ------------------------------------------------------------------ V3.08: Uçak Tasarım Atölyesi — simgeler, numara, alt yüz rengi
   Hangar → Boya'nın altında. Her uçağa ayrı tasarım:
   • hazır yerler: kuyruk, gövde, burun, kanat üstü, kanat altı (iki yanda birden) ve burundaki numara
   • hazır simgeler (kendi resmi yok: oyuncu kararı, 9 Aralık). Bayrak, ay yıldız, rozet, yıldız, ok, şimşek ve numara bedava;
     kurt, kartal, kalkan, köpekbalığı ağzı Akçe ile; sahip olunan sezon amblemleri de simge olur
   • simge rengi ve üç boy; alt yüz rengi (boyanan ana renk parçalarında, aşağı bakan yüzler)
   Yerler her modelde ışın atılarak bulunur (modelin yanından, üstünden, altından gövdeye doğru), böylece bütün kod modellerinde
   ayrı ayar gerekmeden çalışır. İçe aktarılan (.glb) modellere simge konmaz.
   Veri: 'ayy-tasarim' = { uçakId: { s:{ yer:{i:simge,c:renk,k:boy} }, no:'07', nc:renk, alt:renk } } — Unity sürümü de aynı biçimi okuyabilir.
   Sonraki adım (V3.10): dokunup serbest yerleştirme. */
const DS={data:{}, anch:{}, tex:{}, sel:'kuyruk'};
try{ DS.data=JSON.parse(stGet('ayy-tasarim')||'{}')||{}; }catch(e){ DS.data={}; }
function dsSave(){ try{ stSet('ayy-tasarim',JSON.stringify(DS.data)); }catch(e){} }
const DS_SLOTS=[['kuyruk','Kuyruk'],['govde','Gövde'],['burun','Burun'],['kanatU','Kanat üstü'],['kanatA','Kanat altı']];
const DS_COLORS=['#ffffff','#e30a17','#111418','#ffcc00','#1f6fd1','#2f8f46'];
const DS_AK=150;   /* özel simge fiyatı (Akçe) */
/* simgeler: id, ad, fiyat (0 = bedava), renk alır mı, en-boy oranı, çizim */
function dsStar(x,cx,cy,r,ri,rot){ x.beginPath(); for(let i=0;i<10;i++){ const a=(rot||-Math.PI/2)+i*Math.PI/5, R=i%2?ri:r; x.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R); } x.closePath(); x.fill(); }
function dsCrescent(x,cx,cy,r,fg,bg){ x.fillStyle=fg; x.beginPath(); x.arc(cx,cy,r,0,7); x.fill(); x.fillStyle=bg; x.beginPath(); x.arc(cx+r*0.25,cy,r*0.8,0,7); x.fill(); }
function dsPoly(x,pts,S){ x.beginPath(); pts.forEach(function(p,i){ if(i) x.lineTo(p[0]*S,p[1]*S); else x.moveTo(p[0]*S,p[1]*S); }); x.closePath(); x.fill(); }
const DS_ICONS=[
  {id:'ad',n:'Uçağın adı',p:0,col:true,ar:2.4,text:true,draw:function(x,W,H,c){ x.fillStyle=c; x.font='900 '+Math.round(H*0.62)+'px "Arial Black",Arial,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('Aa',W/2,H*0.55); }},
  {id:'bayrak',n:'Türk bayrağı',p:0,col:false,ar:1.5,draw:function(x,W,H){ x.fillStyle='#e30a17'; x.fillRect(0,0,W,H); const c=W/2.4, r=H*0.25; x.save(); x.fillStyle='#fff'; x.beginPath(); x.arc(c,H/2,r,0,7); x.fill(); x.fillStyle='#e30a17'; x.beginPath(); x.arc(c+r*0.25,H/2,r*0.8,0,7); x.fill(); x.fillStyle='#fff'; dsStar(x,c+r*0.95,H/2,r*0.5,r*0.2,Math.PI); x.restore(); }},
  {id:'hilal',n:'Ay yıldız',p:0,col:true,ar:1,draw:function(x,W,H,c){ x.save(); x.fillStyle=c; x.beginPath(); x.arc(W*0.42,H/2,H*0.36,0,7); x.arc(W*0.51,H/2,H*0.29,0,7,true); x.fill('evenodd'); dsStar(x,W*0.74,H/2,H*0.16,H*0.065,Math.PI); x.restore(); }},
  {id:'rozet',n:'Hava Kuvvetleri rozeti',p:0,col:false,ar:1,draw:function(x,W,H){ [[0.48,'#e30a17'],[0.32,'#ffffff'],[0.17,'#e30a17']].forEach(function(r){ x.fillStyle=r[1]; x.beginPath(); x.arc(W/2,H/2,H*r[0],0,7); x.fill(); }); }},
  {id:'yildiz',n:'Yıldız',p:0,col:true,ar:1,draw:function(x,W,H,c){ x.fillStyle=c; dsStar(x,W/2,H*0.53,H*0.46,H*0.19); }},
  {id:'ok',n:'Ok başı',p:0,col:true,ar:1,draw:function(x,W,H,c){ x.fillStyle=c; const S=W/100; dsPoly(x,[[10,20],[50,55],[90,20],[90,42],[50,77],[10,42]],S); dsPoly(x,[[10,52],[50,87],[90,52],[90,66],[50,99],[10,66]],S); }},
  {id:'simsek',n:'Şimşek',p:0,col:true,ar:1,draw:function(x,W,H,c){ x.fillStyle=c; dsPoly(x,[[58,4],[22,54],[46,54],[34,96],[80,38],[55,38],[70,4]],W/100); }},
  {id:'kalkan',n:'Kalkan',p:DS_AK,col:true,ar:1,draw:function(x,W,H,c){ const S=W/100; x.fillStyle=c; x.beginPath(); x.moveTo(50*S,4*S); x.lineTo(90*S,18*S); x.quadraticCurveTo(90*S,70*S,50*S,97*S); x.quadraticCurveTo(10*S,70*S,10*S,18*S); x.closePath(); x.fill();
    const bg=c.toLowerCase()==='#ffffff'?'#e30a17':'#ffffff'; x.save(); x.fillStyle=bg; x.beginPath(); x.arc(46*S,48*S,20*S,0,7); x.arc(53*S,48*S,16*S,0,7,true); x.fill('evenodd'); dsStar(x,66*S,48*S,9*S,3.6*S,Math.PI); x.restore(); }},
  {id:'kurt',n:'Bozkurt',p:DS_AK,col:true,ar:1,draw:function(x,W,H,c){ x.fillStyle=c; dsPoly(x,[[30,8],[40,30],[52,26],[58,6],[66,30],[78,40],[96,58],[92,64],[74,62],[66,72],[70,94],[56,94],[50,78],[36,92],[22,90],[30,70],[18,56],[16,36]],W/100);
    x.fillStyle='rgba(0,0,0,.55)'; x.beginPath(); x.arc(W*0.62,H*0.44,W*0.03,0,7); x.fill(); }},
  {id:'kartal',n:'Kartal',p:DS_AK,col:true,ar:1.6,draw:function(x,W,H,c){ x.fillStyle=c; const S=W/160; dsPoly(x,[[80,40],[92,30],[104,34],[96,44],[150,18],[132,40],[154,40],[126,56],[140,62],[108,66],[92,62],[88,90],[80,98],[72,90],[68,62],[52,66],[20,62],[34,56],[6,40],[28,40],[10,18],[64,44],[72,34]],S); }},
  {id:'kopek',n:'Köpekbalığı ağzı',p:DS_AK*2,col:false,ar:2.2,yer:['burun'],dir:true,draw:function(x,W,H){ /* ağız solda (ileri) */
    x.fillStyle='#b5121b'; x.beginPath(); x.moveTo(W*0.02,H*0.52); x.quadraticCurveTo(W*0.45,H*0.05,W*0.98,H*0.35); x.quadraticCurveTo(W*0.6,H*0.55,W*0.98,H*0.62); x.quadraticCurveTo(W*0.45,H*0.98,W*0.02,H*0.52); x.fill();
    x.fillStyle='#fff'; for(let i=0;i<7;i++){ const t=0.12+i*0.12; x.beginPath(); x.moveTo(W*t,H*(0.36+0.04*i)); x.lineTo(W*(t+0.06),H*(0.34+0.04*i)); x.lineTo(W*(t+0.03),H*(0.47)); x.fill(); x.beginPath(); x.moveTo(W*t,H*(0.68-0.03*i)); x.lineTo(W*(t+0.06),H*(0.7-0.03*i)); x.lineTo(W*(t+0.03),H*0.56); x.fill(); }
    x.fillStyle='#111'; x.beginPath(); x.arc(W*0.78,H*0.2,H*0.07,0,7); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.arc(W*0.79,H*0.19,H*0.025,0,7); x.fill(); }}];
function dsEmb(){ return (typeof EMBLEMS!=='undefined'?EMBLEMS:[]).filter(function(e){ return e[2]&&typeof szOwns==='function'&&szOwns(e[0]); }).map(function(e){ return {id:'e:'+e[0],n:'Sezon amblemi',p:0,col:false,ar:1,glyph:e[1],draw:function(x,W,H){ x.font=Math.round(H*0.78)+'px system-ui,"Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(e[1],W/2,H*0.55); }}; }); }
/* uçağın kısa adı: 'TUSAŞ KAAN' → KAAN, 'Bayraktar TB2' → TB2 */
function dsName(id){ const A=AIRCRAFT[id]; return String((A&&(A.short||A.n))||id).trim().split(/\s+/).pop().toLocaleUpperCase('tr').slice(0,10); }
function dsIcons(){ return DS_ICONS.concat(dsEmb()); }
function dsIcon(id){ return dsIcons().find(function(i){ return i.id===id; })||null; }
function dsOwns(id){ const I=dsIcon(id); if(!I) return false; if(!I.p) return true; if(typeof accIsAdmin==='function'&&accIsAdmin()) return true; try{ return (akW().sim||[]).indexOf(id)>=0; }catch(e){ return false; } }
function dsBuy(id){ const I=dsIcon(id); if(!I||!I.p||dsOwns(id)) return false; if(typeof akSpend!=='function'||!akSpend(I.p,I.n+' simgesi')) return false;
  const w=akW(); (w.sim||(w.sim=[])).push(id); try{ akSave(); }catch(e){} toast('✓ '+I.n+' simgesi senin','#7dffb0'); return true; }
/* doku: simge + renk → bir kez çizilir */
function dsTexture(I,c,text){ const key=I?(I.id+'|'+(I.col?c:'')):('no|'+text+'|'+c); if(DS.tex[key]) return DS.tex[key];
  const ar=I?I.ar:Math.max(1,String(text).length*0.62), H=128, W=Math.round(H*ar), cv=document.createElement('canvas'); cv.width=W; cv.height=H; const x=cv.getContext('2d');
  if(I) I.draw(x,W,H,c||'#ffffff');
  else { x.font='700 '+Math.round(H*0.92)+'px "Chakra Petch","Arial Narrow",system-ui,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle=c||'#ffffff'; x.fillText(String(text),W/2,H*0.54); }
  const t=new THREE.CanvasTexture(cv); if('colorSpace' in t) t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; t.userData={ar:ar};
  return (DS.tex[key]=t); }
/* yerler: modelin kendi koordinatlarında ışın at (ileri −Z, yukarı +Y, kanat açıklığı X) */
function dsAnchors(m){ const id=m.acId; if(DS.anch[id]) return DS.anch[id];
  const g=m.group; g.updateMatrixWorld(true); const M=g.matrixWorld.clone(), Mi=M.clone().invert(), meshes=[], box=new THREE.Box3(), tb=new THREE.Box3(), mm=new THREE.Matrix4();
  g.traverse(function(o){ if(!o.isMesh||o.userData.dsDec||o.userData.baked) return; if(m.gear&&isChildOf(o,m.gear)) return;   /* pişirilmiş parça yerine pişirilmiş birleşik parça */ if(m.skin&&isChildOf(o,m.skin)) return;
    const mt=Array.isArray(o.material)?o.material[0]:o.material; if(!mt||mt.transparent||mt.isMeshBasicMaterial) return; let p=o, v=true; while(p&&p!==g){ if(!p.visible) v=false; p=p.parent; } if(!v) return;
    meshes.push(o); o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere();   /* eski sınır küresi ışını kaçırıyordu */ tb.copy(o.geometry.boundingBox).applyMatrix4(mm.multiplyMatrices(Mi,o.matrixWorld)); box.union(tb); });
  if(!meshes.length||box.isEmpty()) return (DS.anch[id]={});
  const rc=new THREE.Raycaster(); rc.layers.enableAll();   /* pişirilen parçalar 0. katmanda değil */
  const L=box.max.z-box.min.z, Wd=box.max.x-box.min.x, Hh=box.max.y-box.min.y, cx=(box.min.x+box.max.x)/2, nm=new THREE.Matrix3().getNormalMatrix(Mi);
  const zAt=function(f){ return box.min.z+L*f; };   /* f: burundan kuyruğa 0..1 */
  const cast=function(o,d){ const wo=new THREE.Vector3(o[0],o[1],o[2]).applyMatrix4(M), wd=new THREE.Vector3(d[0],d[1],d[2]).transformDirection(M); rc.set(wo,wd); rc.far=1e4;
    const hs=[]; meshes.forEach(function(o){ try{ o.raycast(rc,hs); }catch(e){} }); hs.sort(function(a,b){ return a.distance-b.distance; }); const h=hs[0];   /* katmanı kapalı (pişirilmiş, gizli vitrin) parçalar da sayılsın */ if(!h||!h.face) return null; const p=h.point.clone().applyMatrix4(Mi), n=h.face.normal.clone().transformDirection(h.object.matrixWorld).applyMatrix3(nm).normalize();
    if(n.dot(new THREE.Vector3(-d[0],-d[1],-d[2]))<0) n.negate(); return {p:p,n:n}; };
  const side1=function(f,yf,maxOff){ const out=[]; [-1,1].forEach(function(s){ for(let k=0;k<yf.length;k++){ const h=cast([cx+s*(Wd/2+2),box.min.y+Hh*yf[k],zAt(f)],[-s,0,0]); if(h&&Math.abs(h.p.x-cx)<maxOff&&Math.abs(h.n.y)<0.75&&Math.abs(h.n.z)<0.45){ out.push(h); break; }   /* hava alığı ağzı gibi öne bakan yüzleri atla */ } }); return out; };
  /* gövdede kanat ya da hava alığı yoksa en yakın boş yeri dene */
  const side=function(fs,maxOff){ for(let i=0;i<fs.length;i++){ const o=side1(fs[i],yf(fs[i]),maxOff); if(o.length===2) return o; } return []; };
  const fuseY=function(f){ const t=cast([cx,box.max.y+2,zAt(f)],[0,-1,0]), b=cast([cx,box.min.y-2,zAt(f)],[0,1,0]); return (t&&b)?{top:t.p.y,bot:b.p.y}:null; };
  const yf=function(f){ const F=fuseY(f); if(!F) return [0.5,0.4,0.6]; const a=(F.top+F.bot)/2; return [(a-box.min.y)/Hh,(a+(F.top-a)*0.3-box.min.y)/Hh,(a-(a-F.bot)*0.3-box.min.y)/Hh]; };
  const wing=function(up){ const out=[]; [-1,1].forEach(function(s){ const x=cx+s*Wd*0.3; const hits=[]; for(let f=0.25;f<=0.9;f+=0.025){ const h=cast([x,up?box.max.y+2:box.min.y-2,zAt(f)],[0,up?-1:1,0]); if(h&&Math.abs(h.n.y)>0.6) hits.push(h); }
    if(hits.length) out.push(hits[Math.floor(hits.length/2)]); }); return out; };
  const tail=function(){ for(const f of [0.9,0.86,0.82,0.93,0.78]){ for(const y of [0.82,0.72,0.62,0.9,0.52]){ const out=[]; [-1,1].forEach(function(s){ const h=cast([cx+s*(Wd/2+2),box.min.y+Hh*y,zAt(f)],[-s,0,0]); if(h&&Math.abs(h.n.y)<0.8&&Math.abs(h.p.x-cx)<Wd*0.3) out.push(h); }); if(out.length===2) return out; } } return []; };
  const A={L:L, W:Wd, cx:cx, M:meshes.map(function(o){ return {o:o, mm:new THREE.Matrix4().multiplyMatrices(Mi,o.matrixWorld)}; }), kuyruk:tail(), govde:side([0.4,0.34,0.46,0.3,0.55],Wd*0.2), burun:side([0.14,0.17,0.11],Wd*0.14), no:side([0.23,0.26,0.2],Wd*0.16), kanatU:wing(true), kanatA:wing(false)};
  return (DS.anch[id]=A); }
const DS_SIZE={kuyruk:0.07, govde:0.075, burun:0.07, no:0.04, kanatU:0.085, kanatA:0.085};
function dsClear(g){ const rm=[]; g.traverse(function(o){ if(o.userData.dsDec) rm.push(o); }); rm.forEach(function(o){ o.parent.remove(o); o.geometry.dispose(); if(o.material) o.material.dispose(); }); }
/* Çıkartmayı gövdeye işle: yüzeydeki üçgenleri çıkartma kutusuna kırp (DecalGeometry benzeri) */
function dsSurf(A){ if(A._s) return A._s; const v=new THREE.Vector3(); A._s=A.M.map(function(e){ const g=e.o.geometry, pa=g.attributes.position, pos=new Float32Array(pa.count*3);
    for(let i=0;i<pa.count;i++){ v.fromBufferAttribute(pa,i).applyMatrix4(e.mm); pos[i*3]=v.x; pos[i*3+1]=v.y; pos[i*3+2]=v.z; }
    const bb=new THREE.Box3(); bb.setFromArray(pos); return {pos:pos, idx:g.index?g.index.array:null, n:pa.count, bb:bb}; }); return A._s; }
function dsClip(poly,ax,lim,sg){ const out=[]; for(let i=0;i<poly.length;i++){ const a=poly[i], b=poly[(i+1)%poly.length], da=sg*a[ax]-lim, db=sg*b[ax]-lim;
    if(da<=0) out.push(a); if((da<=0)!==(db<=0)){ const t=da/(da-db); out.push([a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t]); } } return out; }
function dsDecalGeo(A,p,xa,ya,n,w,h,flip){ const S=dsSurf(A), dF=Math.max(w,h)*0.25+0.05, dB=Math.max(w,h)*0.6+0.1, R=Math.hypot(w,h)/2+dB;
  const box=new THREE.Box3(p.clone().subScalar(R),p.clone().addScalar(R)), P=[], N=[], U=[], XY=[], a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3(), fn=new THREE.Vector3(), t=new THREE.Vector3();
  const loc=function(q){ t.subVectors(q,p); return [t.dot(xa),t.dot(ya),t.dot(n)]; };
  S.forEach(function(s){ if(!s.bb.intersectsBox(box)) return; const tc=s.idx?s.idx.length:s.n, ps=s.pos;
    for(let k=0;k<tc;k+=3){ const i0=s.idx?s.idx[k]:k, i1=s.idx?s.idx[k+1]:k+1, i2=s.idx?s.idx[k+2]:k+2;
      a.fromArray(ps,i0*3); b.fromArray(ps,i1*3); c.fromArray(ps,i2*3);
      if(a.distanceTo(p)>R&&b.distanceTo(p)>R&&c.distanceTo(p)>R) continue;
      fn.subVectors(c,b).cross(t.subVectors(a,b)).normalize(); let d=fn.dot(n); if(d<0){ fn.negate(); d=-d; }   /* sarım yönü parçaya göre değişebilir */
      if(d<0.3) continue;   /* yan ya da arka yüzü boyama */
      let poly=[loc(a),loc(b),loc(c)];
      poly=dsClip(poly,0,w/2,1); if(poly.length) poly=dsClip(poly,0,w/2,-1); if(poly.length) poly=dsClip(poly,1,h/2,1); if(poly.length) poly=dsClip(poly,1,h/2,-1);
      if(poly.length) poly=dsClip(poly,2,dF,1); if(poly.length) poly=dsClip(poly,2,dB,-1); if(poly.length<3) continue;
      for(let q=1;q<poly.length-1;q++){ [poly[0],poly[q],poly[q+1]].forEach(function(v){ const z=v[2]+0.012;
        P.push(p.x+xa.x*v[0]+ya.x*v[1]+n.x*z, p.y+xa.y*v[0]+ya.y*v[1]+n.y*z, p.z+xa.z*v[0]+ya.z*v[1]+n.z*z); N.push(fn.x,fn.y,fn.z);
        const u=v[0]/w+0.5; U.push(flip?1-u:u, v[1]/h+0.5); XY.push(u, v[1]/h+0.5); }); } } });
  if(P.length<9) return null; const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.userData.xy=XY; return g; }
/* çıkartma kutusunun ne kadarı yüzeye oturdu (0..1) ve oturan kısmın ortası */
function dsCover(g){ const t=g.userData.xy, G=12; let n=0, sx=0, sy=0;
  for(let i=0;i<G;i++) for(let j=0;j<G;j++){ const x=(i+0.5)/G, y=(j+0.5)/G; let hit=false;
    for(let k=0;k<t.length&&!hit;k+=6){ const ax=t[k],ay=t[k+1],bx=t[k+2],by=t[k+3],cx=t[k+4],cy=t[k+5];
      const d1=(x-bx)*(ay-by)-(ax-bx)*(y-by), d2=(x-cx)*(by-cy)-(bx-cx)*(y-cy), d3=(x-ax)*(cy-ay)-(cx-ax)*(y-ay);
      hit=!(((d1<0)||(d2<0)||(d3<0))&&((d1>0)||(d2>0)||(d3>0))); }
    if(hit){ n++; sx+=x; sy+=y; } }
  return {c:n/(G*G), x:n?sx/n:0.5, y:n?sy/n:0.5}; }
/* kind: 'text' (yazı, hiç çevrilmez) | 'dir' (ağız: ileri baksın) | 'icon' (iki yan ayna simetrisi) */
function dsPlace(g,a,tex,size,kind,slot,A,rot){ const ar=(tex.userData&&tex.userData.ar)||1, h=size, w=size*ar, wingS=(slot==='kanatU'||slot==='kanatA');
  const n=a.n.clone().normalize(), up=wingS?new THREE.Vector3(0,0,-1):new THREE.Vector3(0,1,0);
  let xa=new THREE.Vector3().crossVectors(up,n); if(xa.lengthSq()<1e-4) xa.set(1,0,0); xa.normalize(); if(rot) xa.applyAxisAngle(n,rot).normalize(); const ya=new THREE.Vector3().crossVectors(n,xa).normalize();   /* V3.18: serbest simgede açı */
  let flip=false;
  if(kind==='dir') flip=xa.z<0;   /* ağız ileri (−Z) baksın */
  else if(kind==='icon') flip=wingS?(A&&a.p.x<A.cx):(xa.z>0);   /* kanatlar ayna görüntüsü; yanlarda simgenin sağı burna baksın */
  const mt=new THREE.MeshStandardMaterial({map:tex, transparent:true, alphaTest:0.04, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4, roughness:0.55, metalness:0.1, side:THREE.FrontSide});
  mt.userData.gp2=true; mt.userData.dsDec=true;
  /* yüzeye sığmazsa ortala ve küçült: simge gövdeden taşmasın, kesik de görünmesin */
  let geo=null; try{ if(A&&A.M){
    const fit=function(p){ let k=1, best=null; for(let it=0;it<7;it++){ const gg=dsDecalGeo(A,p,xa,ya,n,w*k,h*k,flip); if(!gg) break; const cv=dsCover(gg);
        if(best) best.g.dispose(); best={g:gg,k:k}; if(cv.c>=0.94) break;
        p.addScaledVector(xa,(cv.x-0.5)*w*k*0.8).addScaledVector(ya,(cv.y-0.5)*h*k*0.8); k*=cv.c<0.6?0.75:0.87; } return best; };
    let r=fit(a.p.clone());
    /* çok küçüldüyse (hava alığı, kanat kökü) biraz ileri/geri kaydırıp daha geniş yer ara */
    if(r&&r.k<0.6&&!wingS) [0.7,-0.7,1.4,-1.4].forEach(function(o){ if(r.k>=0.6) return; const q=fit(a.p.clone().addScaledVector(xa,o*w)); if(q&&q.k>r.k){ r.g.dispose(); r=q; } else if(q) q.g.dispose(); });
    geo=r?r.g:null; } }catch(e){ geo=null; }
  const me=new THREE.Mesh(geo||new THREE.PlaneGeometry(w,h),mt); me.userData.dsDec=true; me.userData.noBake=true; me.userData.dsProj=!!geo; me.renderOrder=2; me.castShadow=false; me.receiveShadow=true;
  /* V3.11: matrixAutoUpdate kapalıyken dünya matrisi güncellenmiyor, sınır kutusu dünya merkezine uzanıyordu (KAAN hangarda kayboluyordu) */
  if(!geo){ if(flip){ const uv=me.geometry.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,1-uv.getX(i)); }
    me.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xa,ya,n)); me.position.copy(a.p).addScaledVector(n,0.02); }
  g.add(me); }
function dsApply(m){ if(!m||!m.group||!m.acId) return; const g=m.group, id=m.acId; try{ dsClear(g); }catch(e){}
  const d=DS.data[id]; if(!d||MODELS.skins&&MODELS.skins[id]) return; let A; try{ A=dsAnchors(m); }catch(e){ return; } if(!A||!A.L) return;
  Object.keys(d.s||{}).forEach(function(slot){ const s=d.s[slot], I=s&&dsIcon(s.i); if(!I||!dsOwns(s.i)) return; const tex=I.text?dsTexture(null,s.c||'#111418',dsName(id)):dsTexture(I,s.c);
    const size=A.L*(DS_SIZE[slot]||0.08)*(s.k||1)*(I.id==='kopek'?1.3:1); (A[slot]||[]).forEach(function(a){ dsPlace(g,a,tex,size,I.text?'text':(I.dir?'dir':'icon'),slot,A); }); });
  if(d.no){ const tex=dsTexture(null,d.nc||'#ffffff',String(d.no).slice(0,4)); (A.no||[]).forEach(function(a){ dsPlace(g,a,tex,A.L*DS_SIZE.no,'text','no',A); }); } }
applyLivery=HOOK.wrap('applyLivery','modeller/tasarim-atolyesi#_dsLiv',function(next){ return function(m){ const id=m&&m.acId, d=id&&DS.data[id];
  if(d&&d.alt){ LIV.data[id]=Object.assign({},LIV.data[id]||{},{alt:d.alt}); } else if(id&&LIV.data[id]&&LIV.data[id].alt){ const c=Object.assign({},LIV.data[id]); delete c.alt; if(Object.keys(c).length) LIV.data[id]=c; else delete LIV.data[id]; }
  const r=next.apply(this,arguments); try{ dsApply(m); }catch(e){} return r; }; },applyLivery);
function dsSet(id,fn){ const d=DS.data[id]||(DS.data[id]={s:{}}); d.s=d.s||{}; fn(d); if(!Object.keys(d.s).length&&!d.no&&!d.alt&&!(d.f&&d.f.length)) DS.data[id]={s:{}};   /* V3.16: boş tasarım silinmez, boş kalır: bulut birleştirmesi eski simgeleri geri getiriyordu */ dsSave(); liveryRefresh(id); paintUI(); }
/* ---- arayüz: Boya bölmesinin altına "Tasarım" */
function dsUI(){ const el=$('hPaint'); if(!el||el.classList.contains('hidden')) return; const id=selectedId; if(!AIRCRAFT[id]) return;
  const skin=!!(MODELS.skins&&MODELS.skins[id]); let box=el.querySelector('.dsw'); if(!box){ box=document.createElement('div'); box.className='dsw'; el.appendChild(box); }
  if(skin){ box.innerHTML='<p class="hmh">TASARIM <small>(içe aktarılmış modelde simge yok)</small></p>'; return; }
  const d=DS.data[id]||{s:{}}, slot=DS.sel, cur=(d.s||{})[slot]||null, icons=dsIcons().filter(function(I){ return !I.yer||I.yer.indexOf(slot)>=0; });
  const chip=function(attr,on,inner,title,cls){ return '<button type="button" '+attr+' class="'+(on?'on ':'')+(cls||'')+'" title="'+title+'" aria-pressed="'+!!on+'">'+inner+'</button>'; };
  box.innerHTML='<p class="hmh">TASARIM <small>simge, numara, alt yüz</small></p>'+
    '<div class="dsrow" role="group" aria-label="Yer">'+DS_SLOTS.map(function(s){ const has=!!(d.s||{})[s[0]]; return chip('data-dsy="'+s[0]+'"',slot===s[0],s[1]+(has?' •':''),s[1]); }).join('')+'</div>'+
    '<div class="dsrow dsic" role="group" aria-label="Simge">'+chip('data-dsi=""',!cur,'<b>∅</b>','Simge yok')+icons.map(function(I){ const own=dsOwns(I.id);
      return chip('data-dsi="'+I.id+'"',cur&&cur.i===I.id,'<img alt="" src="'+dsThumb(I,(cur&&cur.i===I.id&&cur.c)||'#e9ecef')+'">'+(own?'':'<em>'+I.p+'</em>'),I.n+(own?'':' · '+I.p+' Akçe'),own?'':'buy'); }).join('')+'</div>'+
    (cur?'<div class="dsrow" role="group" aria-label="Renk ve boy">'+(dsIcon(cur.i)&&dsIcon(cur.i).col?DS_COLORS.map(function(c){ return chip('data-dsc2="'+c+'" style="background:'+c+'"',(cur.c||'#ffffff')===c,'',c,'sw'); }).join(''):'')+
      chip('data-dsk="-1"',false,'−','Küçült')+chip('data-dsk="1"',false,'+','Büyüt')+'</div>':'')+
    '<div class="dsrow"><label>Numara <input id="dsNo" maxlength="4" inputmode="text" value="'+String(d.no||'').replace(/[^0-9A-Za-zÇĞİÖŞÜçğıöşü-]/g,'')+'" placeholder="07"></label>'+DS_COLORS.slice(0,3).map(function(c){ return chip('data-dsnc="'+c+'" style="background:'+c+'"',(d.nc||'#ffffff')===c,'',c,'sw'); }).join('')+'</div>'+
    '<div class="dsrow" role="group" aria-label="Alt yüz rengi"><span>Alt yüz</span>'+chip('data-dsa=""',!d.alt,'∅','Yok')+['#c9d3dc','#8fb6d8','#2f363d','#e9ecef','#c8102e'].map(function(c){ return chip('data-dsa="'+c+'" style="background:'+c+'"',d.alt===c,'',c,'sw'); }).join('')+'</div>';
}
/* küçük resimler bir kez çizilir (oyunun genel canvas kuralı sayfadaki canvas'ları ekranın arkasına sabitliyor) */
function dsThumb(I,c){ const k=I.id+'|'+(I.col?c:''); DS.th=DS.th||{}; if(DS.th[k]) return DS.th[k];
  const cv=document.createElement('canvas'); cv.width=68; cv.height=68; const x=cv.getContext('2d'); const W=68, H=Math.round(68/Math.max(1,I.ar)); x.translate(0,(68-H)/2); I.draw(x,W,H,c);
  return (DS.th[k]=cv.toDataURL('image/png')); }
paintUI=HOOK.wrap('paintUI','modeller/tasarim-atolyesi#_dsUI',function(next){ return function(){ const r=next.apply(this,arguments); try{ dsUI(); }catch(e){ console.warn('tasarım',e); } return r; }; },paintUI);
(function(){ const el=$('hPaint'); if(!el||!el.addEventListener) return;
  el.addEventListener('click',function(e){ const b=e.target.closest&&e.target.closest('.dsw button'); if(!b) return; const id=selectedId;
    if(b.dataset.dsy!=null){ DS.sel=b.dataset.dsy; dsUI(); return; }
    if(b.dataset.dsi!=null){ const ic=b.dataset.dsi; if(ic&&!dsOwns(ic)){ if(!dsBuy(ic)) return; }
      dsSet(id,function(d){ if(!ic) delete d.s[DS.sel]; else d.s[DS.sel]=Object.assign({k:1,c:'#ffffff'},d.s[DS.sel]&&d.s[DS.sel].i===ic?d.s[DS.sel]:{},{i:ic}); }); return; }
    if(b.dataset.dsc2!=null){ dsSet(id,function(d){ if(d.s[DS.sel]) d.s[DS.sel].c=b.dataset.dsc2; }); return; }
    if(b.dataset.dsk!=null){ dsSet(id,function(d){ const s=d.s[DS.sel]; if(s) s.k=clamp(Math.round(((s.k||1)+0.25*(+b.dataset.dsk))*100)/100,0.5,1.75); }); return; }
    if(b.dataset.dsnc!=null){ dsSet(id,function(d){ d.nc=b.dataset.dsnc; }); return; }
    if(b.dataset.dsa!=null){ dsSet(id,function(d){ if(b.dataset.dsa) d.alt=b.dataset.dsa; else delete d.alt; }); return; } });
  el.addEventListener('change',function(e){ if(!e.target||e.target.id!=='dsNo') return; const v=String(e.target.value||'').replace(/[^0-9A-Za-zÇĞİÖŞÜçğıöşü-]/g,'').slice(0,4).toUpperCase();
    dsSet(selectedId,function(d){ if(v) d.no=v; else delete d.no; }); }); })();
/* tasarım hesapla birlikte bulutta (V2.97 birleştirmesi: bölüm bazında yeni olan kazanır) */
try{ if(typeof SYNC_KEYS!=='undefined'&&SYNC_KEYS.indexOf('ayy-tasarim')<0) SYNC_KEYS.push('ayy-tasarim'); }catch(e){}
