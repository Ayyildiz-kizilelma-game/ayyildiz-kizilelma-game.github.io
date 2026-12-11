/* ------------------------------------------------------------------ V3.45: Ortam mağazası
   Filo apronunun yerine başka bir ortam: üyeler mağazadan (Mağaza → 🏗 Üs → Ortam) alıp filoya bağışlar, komutan ya da
   yardımcı apronda "🌍 Ortam" ile seçer; bütün filo aynısını görür. Uçak platformları, pilotlar, insanlar ve yerleştirilen
   nesneler her ortamda yerinde kalır; yalnız çevre değişir.
     • hangar  — Hangar içi: kapalı dev hangar, parlak epoksi zemin, tavanda ışık panelleri, arka duvarda filo tabelası
     • iha     — İHA üssü: kum rengi zemin, SİHA çadırları, yer kontrol konteynerleri, antenler, kısa pist
     • deniz   — Deniz üssü: rıhtım (apron bir iskele olur), deniz, vinçler, babalar, rıhtıma yanaşmış fırkateyn
     • anadolu — TCG Anadolu güvertesi: açık denizin ortasında uçuş güvertesi, sarı çizgiler, sağda ada (köprüüstü)
   Sunucu: supabase/us-ortam.sql (filolar.ortamlar, filolar.ortam, filo_ortam_al, filo_ortam). Ek yoksa seçim cihazda kalır. */
const ORT=[
  {id:'hangar',ad:'Hangar içi',ne:'Kapalı dev hangar: parlak zemin, tavanda ışık panelleri, arka duvarda filo tabelası.',fiyat:4000,ic:'🏭'},
  {id:'iha',ad:'İHA üssü',ne:'Kum rengi üs: SİHA çadırları, yer kontrol konteynerleri, antenler ve kısa pist.',fiyat:5000,ic:'🛩'},
  {id:'deniz',ad:'Deniz üssü',ne:'Apron bir rıhtım olur: çevrede deniz, vinçler ve rıhtıma yanaşmış bir fırkateyn.',fiyat:6000,ic:'⚓'},
  {id:'anadolu',ad:'TCG Anadolu güvertesi',ne:'Açık denizde uçuş güvertesi: sarı çizgiler, sağda ada ve direk.',fiyat:8000,ic:'🚢'}];
const OR={G:null, k:'apron', dis:null};
function orFilo(){ const F=typeof FL!=='undefined'&&FL.fleet; if(!F) return []; let L=Array.isArray(F.ortamlar)?F.ortamlar.slice():[]; try{ (JSON.parse(stGet('ayy-fs-ort-'+F.id)||'[]')||[]).forEach(function(k){ if(L.indexOf(k)<0) L.push(k); }); }catch(e){} return L.filter(function(k){ return ORT.some(function(o){ return o.id===k; }); }); }
function orSecili(){ if(typeof FS!=='undefined'&&FS.ortF) return FS.ortF; const F=typeof FL!=='undefined'&&FL.fleet; if(!F) return 'apron'; let k=F.ortam; try{ const l=stGet('ayy-fs-orts-'+F.id); if(l&&(!k||k==='apron')) k=l; }catch(e){} return k&&(k==='apron'||orFilo().indexOf(k)>=0)?k:'apron'; }
/* varsayılan apronun çevresi (gökyüzü, ışıklar, gösteri kolu, parçacıklar ve platformlar hariç) */
function orDis(){ if(OR.dis) return OR.dis; const E=FS.env, S=FS.S, keep=[E.sky,E.sun,E.stars,FS.jets,FS.G];
  OR.dis=S.children.filter(function(o){ return keep.indexOf(o)<0&&!o.isLight&&!o.isPoints&&!(o.type==='Object3D'); }); return OR.dis; }
function orM(c,o){ return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:.1},o||{})); }
function orKur(){ const E=FS.env, S=FS.S; if(!E||!S) return; const k=OR.k=orSecili(), dis=orDis();
  if(OR.G){ S.remove(OR.G); OR.G.traverse(function(o){ if(o.geometry) o.geometry.dispose(); if(o.material&&o.material.dispose&&o.material!==E.signM) o.material.dispose(); }); OR.G=null; }
  const gr=dis.find(function(o){ return o.material===E.groundM; });
  dis.forEach(function(o){ o.visible=true; }); OR.su=null; OR.radar=null;
  if(k==='apron') return;
  const G=OR.G=new THREE.Group(); S.add(G); const add=function(geo,m,x,y,z,p){ const o=new THREE.Mesh(geo,m); o.position.set(x||0,y||0,z||0); (p||G).add(o); return o; };
  const bz=E.back?E.back.position.z:-200, low=typeof fsLow==='function'&&fsLow();
  const tabela=function(x,y,z,w){ if(!E.signM) return; const t=add(new THREE.PlaneGeometry(w,w*9/112),E.signM,x,y,z); return t; };
  if(k==='hangar'){ dis.forEach(function(o){ o.visible=false; });
    const W=760, D=Math.max(560,-bz+360), H=110, zc=bz/2+40;
    const fl=add(new THREE.PlaneGeometry(W,D),orM(0x4c535b,{roughness:.22,metalness:.25}),0,0.01,zc); fl.rotation.x=-Math.PI/2;
    const box=add(new THREE.BoxGeometry(W,H,D),orM(0x5d646c,{side:THREE.BackSide,roughness:.85,metalness:.2}),0,H/2,zc);
    for(let x=-W/2+40;x<W/2;x+=low?120:60) add(new THREE.BoxGeometry(2.2,H,2.2),orM(0x3a4048,{metalness:.5}),x,H/2,zc-D/2+2);
    const pm=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff4e0,emissiveIntensity:1.6}); for(let x=-W/2+60;x<W/2;x+=low?140:70) for(let z=zc-D/2+50;z<zc+D/2;z+=low?140:70) add(new THREE.BoxGeometry(22,0.6,6),pm,x,H-1,z);
    tabela(0,62,zc-D/2+3,150); add(new THREE.BoxGeometry(W*0.6,0.5,0.5),orM(0xf0c419),0,2,zc-D/2+40); }
  else if(k==='iha'){ if(E.back) E.back.visible=false; dis.forEach(function(o){ if(o.isGroup&&o!==E.back&&o.position.x===-205) o.visible=false; });
    for(let i=0;i<(low?3:5);i++){ const t=udYap('cadir'); t.scale.setScalar(4.2); t.position.set(-180+i*90,0,bz-10); t.rotation.y=Math.PI/2; G.add(t); }
    for(let i=0;i<4;i++){ add(new THREE.BoxGeometry(12,5,5),orM(0xd8d4c8),220+(i%2)*16,2.5,bz+40+Math.floor(i/2)*12); }
    for(let i=0;i<3;i++){ add(new THREE.CylinderGeometry(0.4,0.6,26,8),orM(0xb0b6bc,{metalness:.6}),250+i*14,13,bz+5); add(new THREE.SphereGeometry(2.2,12,8,0,Math.PI*2,0,Math.PI/2),orM(0xffffff,{side:THREE.DoubleSide}),250+i*14,26,bz+5).rotation.x=-0.7; }
    const pist=add(new THREE.PlaneGeometry(700,40),orM(0x3a3a3c,{roughness:.9}),0,0.03,bz-70); pist.rotation.x=-Math.PI/2;
    for(let x=-330;x<340;x+=40){ const c=add(new THREE.PlaneGeometry(18,1.4),orM(0xffffff,{emissive:0x333333}),x,0.05,bz-70); c.rotation.x=-Math.PI/2; }
    const fr=new THREE.Group(); fr.position.set(0,0,bz+8); G.add(fr); add(new THREE.BoxGeometry(2,30,2),orM(0x30363d),-58,15,0,fr); add(new THREE.BoxGeometry(2,30,2),orM(0x30363d),58,15,0,fr); const t=tabela(0,26,0.2,112); if(t){ G.remove(t); fr.add(t); } }
  else if(k==='deniz'){ if(gr) gr.visible=false; dis.forEach(function(o){ if(o.isGroup&&o!==E.back&&o.position.x===-205) o.visible=false; });
    const su=add(new THREE.PlaneGeometry(4000,4000),orM(0x1d4f7a,{roughness:.18,metalness:.35}),0,-1.2,0); su.rotation.x=-Math.PI/2; OR.su=su;
    const rz0=bz-60, rz1=110, rih=add(new THREE.BoxGeometry(560,3,rz1-rz0),orM(0x8a8683,{roughness:.9}),0,-1.48,(rz0+rz1)/2); rih.position.y=-1.5;
    const kenar=orM(0xf0c419); add(new THREE.BoxGeometry(560,0.4,1.2),kenar,0,0.05,rz1-0.6); [-1,1].forEach(function(sd){ add(new THREE.BoxGeometry(1.2,0.4,rz1-rz0),kenar,sd*279.4,0.05,(rz0+rz1)/2); });
    for(let x=-260;x<=260;x+=low?52:26) add(new THREE.CylinderGeometry(0.9,1.1,1.6,10),orM(0x2c3238,{metalness:.5}),x,0.8,rz1-3);
    [-1,1].forEach(function(sd){ const v=new THREE.Group(); v.position.set(sd*300,0,rz0+60); G.add(v); const sar=orM(0xf0c419,{metalness:.3});
      [-6,6].forEach(function(z){ add(new THREE.BoxGeometry(2,46,2),sar,-6,23,z,v); add(new THREE.BoxGeometry(2,46,2),sar,6,23,z,v); }); add(new THREE.BoxGeometry(16,6,16),orM(0x2c3238),0,48,0,v); const bom=add(new THREE.BoxGeometry(70,2.5,2.5),sar,-sd*28,52,0,v); });
    try{ const fg=buildFrigate('istif',515), g=fg&&(fg.isObject3D?fg:fg.group); if(g){ const b=new THREE.Box3().setFromObject(g), s=b.getSize(new THREE.Vector3()), kk=130/Math.max(s.x,s.z); g.scale.multiplyScalar(kk); const b2=new THREE.Box3().setFromObject(g);
      g.position.set(-(b2.min.x+b2.max.x)/2,-b2.min.y-4,rz1+40-(b2.min.z+b2.max.z)/2); if(s.z>s.x) g.rotation.y=Math.PI/2; G.add(g); } }catch(e){} }
  else if(k==='anadolu'){ dis.forEach(function(o){ o.visible=false; });
    const su=add(new THREE.PlaneGeometry(4000,4000),orM(0x17456e,{roughness:.2,metalness:.35}),0,-14,0); su.rotation.x=-Math.PI/2; OR.su=su;
    const z0=bz-80, z1=130, gv=add(new THREE.BoxGeometry(540,14,z1-z0),orM(0x50565c,{roughness:.85}),0,-7,(z0+z1)/2);
    const sari=orM(0xf0c419,{emissive:0x302800}), bey=orM(0xffffff,{emissive:0x333333});
    const cizgi=add(new THREE.PlaneGeometry(4,z1-z0-20),sari,-240,0.04,(z0+z1)/2); cizgi.rotation.x=-Math.PI/2;
    for(let z=z0+30;z<z1;z+=50){ const c=add(new THREE.PlaneGeometry(500,1.2),bey,0,0.04,z); c.rotation.x=-Math.PI/2; }
    const ada=new THREE.Group(); ada.position.set(258,0,(z0+z1)/2-20); G.add(ada); const gri=orM(0x6c737a,{metalness:.3});
    add(new THREE.BoxGeometry(18,34,70),gri,0,17,0,ada); add(new THREE.BoxGeometry(16,12,40),gri,0,40,-6,ada); add(new THREE.BoxGeometry(16.2,3,40.2),orM(0x1a2430,{roughness:.1,metalness:.6}),0,42,-6,ada);
    add(new THREE.CylinderGeometry(0.8,1.2,26,8),gri,0,59,-6,ada); const rd=add(new THREE.BoxGeometry(10,1.2,2.2),orM(0xdfe3e7),0,66,-6,ada); OR.radar=rd;
    const kenar=orM(0x3a4046); [-1,1].forEach(function(sd){ add(new THREE.BoxGeometry(2,2,z1-z0),kenar,sd*270,1,(z0+z1)/2); }); add(new THREE.BoxGeometry(540,2,2),kenar,0,1,z1);
    const no=add(new THREE.PlaneGeometry(60,40),new THREE.MeshStandardMaterial({map:(function(){ const c=document.createElement('canvas'); c.width=192; c.height=128; const x=c.getContext('2d'); x.fillStyle='#ffffff'; x.font='bold 110px Inter, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('L400',96,68); return new THREE.CanvasTexture(c); })(),transparent:true}),-150,0.06,z1-30); no.rotation.x=-Math.PI/2; } }
function orAdim(dt){ if(OR.radar) OR.radar.rotation.y+=dt*1.5; if(OR.su&&OR.su.material) OR.su.material.color.offsetHSL(0,0,Math.sin((FS.t||0)*0.8)*0.0004); }
/* hava ve gün ışığı ortama göre: içeride yağmur/kar ve güneş yok */
function orIsik(){ const E=FS.env, S=FS.S, k=OR.k; if(!E||!S) return;
  if(k==='hangar'){ S.fog.near=260; S.fog.far=900; S.fog.color.setHex(0x3a3f46); E.hemi.intensity=1.0; E.key.intensity=0.5; if(typeof FH!=='undefined'&&FH.parc) FH.parc.visible=false; }
  else if(k==='iha'){ if(E.groundM) E.groundM.color.setHex(FH&&FH.tur==='kar'?0xe8e2d6:0xc9a874); if(E.mtnM) E.mtnM.color.lerp(new THREE.Color(0x8a6a48),0.7); if(typeof FH!=='undefined'&&FH.parc) FH.parc.visible=true; }
  else if(typeof FH!=='undefined'&&FH.parc) FH.parc.visible=true; }
/* ---- seçim paneli (komutan/yardımcı) */
function orYetki(){ return typeof fsCanColor==='function'&&fsCanColor(); }
function orPanel(){ const P=FS.ui&&FS.ui.querySelector('#fsPan'); if(!P) return; if(FS.pan==='ortam'&&!P.classList.contains('hidden')&&!OR.yeniden){ P.classList.add('hidden'); FS.pan=null; return; } OR.yeniden=false;
  fsCard(null); FS.pan='ortam'; const L=orFilo(), cur=orSecili();
  P.innerHTML='<button type="button" class="fscx" data-pc="x" aria-label="Kapat">✕</button><div class="fsch"><div><small>Komutan · Yardımcı</small><b>Filo ortamı</b></div></div><div class="orlist">'+
    [{id:'apron',ad:'Apron',ne:'Varsayılan açık hava apronu.',ic:'🛫'}].concat(ORT).map(function(o){ const var_=o.id==='apron'||L.indexOf(o.id)>=0, on=o.id===cur;
      return '<button type="button" data-or="'+o.id+'" class="'+(on?'on':'')+(var_?'':' lock')+'" aria-pressed="'+on+'"><i>'+o.ic+'</i><span><b>'+o.ad+'</b><small>'+(var_?o.ne:'Filoda yok · Mağaza → Üs → Ortam ('+akFmt(o.fiyat)+' Akçe)')+'</small></span></button>'; }).join('')+'</div>'+
    '<p class="fsnot">Bütün filo seçilen ortamı görür. Ortamları üyeler mağazadan alıp filoya bağışlar.</p>'; P.classList.remove('hidden'); }
function orSec(k){ const F=FL.fleet; if(!F||!orYetki()) return; if(k!=='apron'&&orFilo().indexOf(k)<0){ toast('Bu ortam filoda yok · Mağaza → 🏗 Üs → Ortam','#ffc24a'); return; }
  F.ortam=k; try{ stSet('ayy-fs-orts-'+F.id,k); }catch(e){} orKur(); try{ fsApplyTod(); }catch(e){} OR.yeniden=true; orPanel(); toast('🌍 Filo ortamı: '+(k==='apron'?'Apron':ORT.find(function(o){ return o.id===k; }).ad),'#7dffb0');
  if(typeof flRpc==='function'&&typeof flOn==='function'&&flOn()) flRpc('filo_ortam',{k:k}).catch(function(e){ console.warn('[AyYildiz] ortam sunucuya yazılamadı',e&&e.message); }); }
function orAl(O){ const F=FL&&FL.fleet; if(!F||!FL.me) return toast('Ortam filona bağışlanır: önce bir filoya katıl','#ffc24a'), false; if(orFilo().indexOf(O.id)>=0) return toast(O.ad+' filonda zaten var','#9fd0ff'), false;
  if(!akSpend(O.fiyat,O.ad)) return false; const L=orFilo().concat([O.id]); F.ortamlar=L; try{ stSet('ayy-fs-ort-'+F.id,JSON.stringify(L)); }catch(e){}
  if(typeof flRpc==='function'&&typeof flOn==='function'&&flOn()) flRpc('filo_ortam_al',{k:O.id}).then(function(x){ if(Array.isArray(x)) F.ortamlar=x; }).catch(function(e){ console.warn('[AyYildiz] ortam sunucuya yazılamadı',e&&e.message); });
  toast('🌍 '+O.ad+' filona bağışlandı · komutan ya da yardımcı apronda "Ortam" ile seçer','#7dffb0'); return true; }
/* ---- kancalar: sahne */
fsBuildEnv=HOOK.wrap('fsBuildEnv','ag/filo-ortam#_orEnv',function(next){ return function(){ const r=next.apply(this,arguments); OR.dis=null; OR.G=null; OR.k='apron'; try{ orDis(); }catch(e){} return r; }; },fsBuildEnv);   /* çevre listesi hemen alınır: sonra eklenen platformlar, nesneler ve insanlar ortamla gizlenmez */
fsApplyTod=HOOK.wrap('fsApplyTod','ag/filo-ortam#_orTod',function(next){ return function(){ const r=next.apply(this,arguments); try{ orIsik(); }catch(e){} return r; }; },fsApplyTod);
fsBuildPilots=HOOK.wrap('fsBuildPilots','ag/filo-ortam#_orPil',function(next){ return function(){ const r=next.apply(this,arguments); try{ if(orSecili()!==OR.k||(OR.k!=='apron'&&!OR.G)){ orKur(); orIsik(); } }catch(e){ console.warn('filo ortamı',e); } return r; }; },fsBuildPilots);
fsShow=HOOK.wrap('fsShow','ag/filo-ortam#_orShow',function(next){ return function(){ const r=next.apply(this,arguments); try{ if(r!==false&&FS.built&&orSecili()!==OR.k){ orKur(); fsApplyTod(); } }catch(e){} return r; }; },fsShow);
fsLife=HOOK.wrap('fsLife','ag/filo-ortam#_orLife',function(next){ return function(dt){ const r=next.apply(this,arguments); try{ orAdim(dt); }catch(e){} return r; }; },fsLife);
fsStrip=HOOK.wrap('fsStrip','ag/filo-ortam#_orStrip',function(next){ return function(){ next.apply(this,arguments); const el=FS.ui&&FS.ui.querySelector('#fsSt'); if(!el||!orYetki()||el.querySelector('[data-or="ac"]')) return;
  const b=el.querySelector('[data-ud="ac"]'), x='<button type="button" data-or="ac">🌍 Ortam</button>'; if(b) b.insertAdjacentHTML('afterend',x); else el.insertAdjacentHTML('beforeend',x);
  if(!OR.dinle&&FS.ui){ OR.dinle=true; FS.ui.addEventListener('click',function(e){ const q=e.target.closest('[data-or]'); if(!q) return; if(q.dataset.or==='ac') orPanel(); else orSec(q.dataset.or); }); } }; },fsStrip);
/* ---- mağaza: Üs sekmesinde üçüncü bölüm "Ortam" (aksesuar.js'in listesine eklenir) */
mzRender=HOOK.wrap('mzRender','ag/filo-ortam#_orMz',function(next){ return function(){ next.apply(this,arguments); const el=MZ.ui; if(!el||MZ.kind!=='us'||typeof AKS==='undefined') return; const L=el.querySelector('#mzLeft'), C=el.querySelector('#mzCard'); if(!L) return;
  const cats=L.querySelector('.mzcats'); if(cats&&!cats.querySelector('[data-akat="ortam"]')) cats.insertAdjacentHTML('beforeend','<button type="button" data-akat="ortam" class="'+(AKS.kat==='ortam'?'on':'')+'">Ortam</button>');
  if(AKS.kat!=='ortam') return; const FL2=orFilo(), bal=akBal();
  Array.prototype.forEach.call(L.querySelectorAll('.mzrow'),function(r){ r.remove(); });
  L.insertAdjacentHTML('beforeend',ORT.map(function(o){ return '<button type="button" class="mzrow'+(AKS.pid==='ort_'+o.id?' on':'')+'" data-aks="ort_'+o.id+'"><i class="ot">'+o.ic+'</i><span><b>'+mzEsc(o.ad)+'</b><small>Filo ortamı</small></span>'+(FL2.indexOf(o.id)>=0?'<span class="mzown">Filonda</span>':'<span class="mzak">'+akIcon()+akFmt(o.fiyat)+'</span>')+'</button>'; }).join(''));
  const O=ORT.find(function(o){ return 'ort_'+o.id===AKS.pid; }); if(!O){ C.innerHTML='<div class="mzk">Filo ortamları</div><h3>Apronu değiştir</h3><p>Hangar içi, İHA üssü, deniz üssü ya da TCG Anadolu güvertesi. Alınan ortam filoya bağışlanır; komutan ya da yardımcı apronda "Ortam" ile seçer, bütün filo görür.</p>'; C.classList.remove('hidden'); return; }
  let c='<div class="mzk">Filo ortamı · filoya bağış</div><h3>'+mzEsc(O.ad)+'</h3><p>'+mzEsc(O.ne)+'</p><div class="mzact">';
  if(FL2.indexOf(O.id)>=0) c+='<span class="mzown big">✓ Filonda</span>'; else if(!(FL&&FL.fleet&&FL.me)) c+='<button type="button" class="btn" disabled>Önce bir filoya katıl</button>';
  else c+='<button type="button" class="btn primary" data-orbuy="'+O.id+'"'+(bal<O.fiyat?' disabled':'')+'>'+akIcon()+akFmt(O.fiyat)+' Akçe · filoya bağışla</button>'+(bal<O.fiyat?'<span class="mzeks">'+akFmt(O.fiyat-bal)+' Akçe eksik</span>':'');
  C.innerHTML=c+'</div>'; C.classList.remove('hidden'); }; },mzRender);
mzUI=HOOK.wrap('mzUI','ag/filo-ortam#_orMzUI',function(next){ return function(){ const yeni=!$('mzUI'); const el=next.apply(this,arguments); if(!yeni||!el) return el;
  el.querySelector('#mzLeft').addEventListener('click',function(e){ if(MZ.kind!=='us') return; const r=e.target.closest('button[data-aks^="ort_"]'); if(!r) return; e.stopImmediatePropagation(); AKS.pid=r.dataset.aks; mzRender(); },true);
  el.querySelector('#mzCard').addEventListener('click',function(e){ const b=e.target.closest('button[data-orbuy]'); if(!b) return; e.stopImmediatePropagation(); const O=ORT.find(function(o){ return o.id===b.dataset.orbuy; }); if(O) orAl(O); mzRender(); },true);
  return el; }; },mzUI);
