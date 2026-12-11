/* ------------------------------------------------------------------ V3.42: Üs düzenleme
   Komutan ya da yardımcı apronda "✏ Düzenle" der: zemine 5 metrelik ızgara çizilir, altta nesne listesi açılır.
   • Nesneye dokun: seçilir (sarı halka). Seçili nesneyi parmakla/fareyle sürükle: ızgaraya oturarak taşınır.
   • ⟳ 45° döndürür, 🗑 kaldırır. Listeden bir türe dokun: kameranın baktığı yere yeni nesne gelir.
   • "Kaydet" yerleşimi filoya yazar (supabase/us-duzen.sql → filo_duzen), bütün filo aynısını görür; "Vazgeç" geri alır.
   En çok 60 nesne. Nesneler düşük poligonlu; telefonda düşük grafik ayarında da görünür.
   Türler: yer aracı, römork, bayrak direği, bank, çiçeklik, radar, SİHA çadırı, tanıtım panosu, ışıklı tabela, koni grubu,
   uçak merdiveni, itfaiye aracı. V3.43'te mağazadan alınan aksesuarlar bu listeye eklenecek. */
const UD_MAX=60, UD_IZ=5;
const UD_TUR={arac:['🚜','Yer aracı'],romork:['🛒','Römork'],bayrak:['🚩','Bayrak direği'],bank:['🪑','Bank'],cicek:['🌷','Çiçeklik'],radar:['📡','Radar'],
  cadir:['⛺','SİHA çadırı'],pano:['🪧','Tanıtım panosu'],tabela:['💡','Işıklı tabela'],koni:['🔶','Koni grubu'],merdiven:['🪜','Uçak merdiveni'],itfaiye:['🚒','İtfaiye aracı']};
const UD={L:[], on:false, sec:-1, yedek:null, G:null, iz:null, hal:null, kirli:false};
function udMat(c,o){ return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:.1},o||{})); }
/* her tür bir THREE.Group; ölçüler metre, taban y=0 */
function udYap(t){ const g=new THREE.Group(), add=function(geo,m,x,y,z){ const o=new THREE.Mesh(geo,m); o.position.set(x||0,y||0,z||0); g.add(o); return o; };
  const sari=udMat(0xf0c419), koyu=udMat(0x2c3238,{metalness:.4}), gri=udMat(0x9aa3ab,{metalness:.4}), kir=udMat(0xe30a17), bey=udMat(0xf2f4f6), yes=udMat(0x3f7a34), kah=udMat(0x6a4a30);
  if(t==='arac'){ add(new THREE.BoxGeometry(4.2,1.4,2.2),sari,0,1.1,0); add(new THREE.BoxGeometry(1.4,1.2,2),koyu,-1,2.4,0); [-1.4,1.4].forEach(function(x){ [-1.1,1.1].forEach(function(z){ const w=add(new THREE.CylinderGeometry(0.5,0.5,0.4,12),koyu,x,0.5,z); w.rotation.x=Math.PI/2; }); }); }
  else if(t==='romork'){ add(new THREE.BoxGeometry(5,0.5,2.2),gri,0,0.9,0); for(let i=0;i<3;i++) add(new THREE.BoxGeometry(1.2,1,1.4),udMat([0x5a6b3a,0x8a6a3a,0x4a5a6a][i]),-1.5+i*1.5,1.65,0); [-1.6,1.6].forEach(function(x){ const w=add(new THREE.CylinderGeometry(0.4,0.4,2.4,10),koyu,x,0.4,0); w.rotation.x=Math.PI/2; }); }
  else if(t==='bayrak'){ add(new THREE.CylinderGeometry(0.15,0.2,12,8),gri,0,6,0); const f=add(new THREE.PlaneGeometry(4,2.6),udMat(0xe30a17,{side:THREE.DoubleSide,emissive:0x220000}),2.1,10.6,0); f.userData.bayrak=true; add(new THREE.CylinderGeometry(0.8,1,0.4,12),koyu,0,0.2,0); }
  else if(t==='bank'){ add(new THREE.BoxGeometry(3,0.2,0.8),kah,0,0.9,0); add(new THREE.BoxGeometry(3,0.7,0.12),kah,0,1.4,-0.38); [-1.3,1.3].forEach(function(x){ add(new THREE.BoxGeometry(0.15,0.9,0.8),koyu,x,0.45,0); }); }
  else if(t==='cicek'){ add(new THREE.CylinderGeometry(1.1,0.9,0.9,12),udMat(0xb5a58c),0,0.45,0); add(new THREE.SphereGeometry(0.95,10,8),yes,0,1.2,0); for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; add(new THREE.SphereGeometry(0.22,6,5),udMat([0xe30a17,0xffffff,0xffd27a][i%3]),Math.cos(a)*0.7,1.6,Math.sin(a)*0.7); } }
  else if(t==='radar'){ add(new THREE.CylinderGeometry(0.4,0.6,7,8),gri,0,3.5,0); const d=new THREE.Group(); d.position.y=7.4; g.add(d); const k=new THREE.Mesh(new THREE.BoxGeometry(5,1.6,0.3),bey); d.add(k); g.userData.don=d; }
  else if(t==='cadir'){ const c=add(new THREE.CylinderGeometry(5,5,10,16,1,true,0,Math.PI),udMat(0x6b6a4a,{side:THREE.DoubleSide,roughness:.95}),0,0,0); c.rotation.z=Math.PI/2; c.rotation.y=Math.PI/2; }
  else if(t==='pano'){ add(new THREE.BoxGeometry(0.25,3.2,0.25),koyu,-1.8,1.6,0); add(new THREE.BoxGeometry(0.25,3.2,0.25),koyu,1.8,1.6,0); const p=add(new THREE.BoxGeometry(4.4,2.4,0.2),bey,0,3.6,0); add(new THREE.BoxGeometry(4,0.5,0.22),kir,0,4.3,0); add(new THREE.BoxGeometry(2.6,0.9,0.22),udMat(0x1f4fbf),-0.6,3.2,0); }
  else if(t==='tabela'){ const col=typeof fsRenk==='function'?fsRenk():'#e30a17'; add(new THREE.BoxGeometry(0.3,2.2,0.3),koyu,0,1.1,0); add(new THREE.BoxGeometry(5,1.6,0.4),udMat(0x111418),0,2.9,0); add(new THREE.BoxGeometry(4.6,1.1,0.42),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:1.6}),0,2.9,0); }
  else if(t==='koni'){ for(let i=0;i<4;i++){ add(new THREE.ConeGeometry(0.35,0.9,8),udMat(0xff6a1a,{emissive:0x331000}),(i%2)*1.2-0.6,0.45,Math.floor(i/2)*1.2-0.6); } }
  else if(t==='merdiven'){ add(new THREE.BoxGeometry(1.6,0.4,3.4),gri,0,0.6,0); for(let i=0;i<6;i++) add(new THREE.BoxGeometry(1.4,0.12,0.5),koyu,0,1+i*0.45,-0.9+i*0.35); add(new THREE.BoxGeometry(1.6,0.12,1),koyu,0,3.8,1.4); [-0.75,0.75].forEach(function(x){ const r=add(new THREE.BoxGeometry(0.08,3.2,0.08),sari,x,2.6,0.3); r.rotation.x=-0.6; }); }
  else if(t==='itfaiye'){ add(new THREE.BoxGeometry(7,2.4,2.6),kir,0,1.8,0); add(new THREE.BoxGeometry(2,1.4,2.5),kir,2.6,3.6,0); add(new THREE.BoxGeometry(5,0.3,0.3),bey,-0.8,3.2,1.31); add(new THREE.BoxGeometry(0.6,0.3,1.4),udMat(0x2a7bff,{emissive:0x2a7bff,emissiveIntensity:1.4}),2.6,4.45,0); [-2.4,0,2.4].forEach(function(x){ [-1.2,1.2].forEach(function(z){ const w=add(new THREE.CylinderGeometry(0.6,0.6,0.4,12),koyu,x,0.6,z); w.rotation.x=Math.PI/2; }); }); }
  g.scale.setScalar(1.6);   /* apron ölçeğinde okunur olsun (uçak platformları 28 m) */
  g.userData.t=t; return g; }
/* ---- veri: filoda ya da cihazda */
function udOku(){ const F=typeof FL!=='undefined'&&FL.fleet; if(!F) return []; let d=F.duzen; if(!Array.isArray(d)||!d.length){ try{ const l=JSON.parse(stGet('ayy-fs-duzen-'+F.id)||'null'); if(Array.isArray(l)) d=l; }catch(e){} }
  return udTemiz(d||[]); }
function udTemiz(d){ return (Array.isArray(d)?d:[]).filter(function(e){ return e&&UD_TUR[e.t]&&isFinite(e.x)&&isFinite(e.z)&&Math.abs(e.x)<=340&&e.z>=-460&&e.z<=140; }).slice(0,UD_MAX)
  .map(function(e){ return {t:e.t,x:Math.round(e.x*10)/10,z:Math.round(e.z*10)/10,r:((Math.round((+e.r||0)/45)*45)%360+360)%360}; }); }
/* ---- sahne */
function udKur(){ const S=FS.S; if(!S) return; if(UD.G){ S.remove(UD.G); UD.G.traverse(function(o){ if(o.geometry) o.geometry.dispose(); if(o.material&&o.material.dispose) o.material.dispose(); }); }
  UD.G=new THREE.Group(); S.add(UD.G); UD.L.forEach(function(e,i){ const g=udYap(e.t); g.position.set(e.x,0,e.z); g.rotation.y=e.r*Math.PI/180; g.userData.i=i; UD.G.add(g); }); udHale(); }
function udHale(){ if(UD.hal){ UD.hal.parent&&UD.hal.parent.remove(UD.hal); UD.hal.geometry.dispose(); UD.hal.material.dispose(); UD.hal=null; } if(!UD.on||UD.sec<0||!UD.G) return; const g=UD.G.children[UD.sec]; if(!g) return;
  const b=new THREE.Box3().setFromObject(g), s=b.getSize(new THREE.Vector3()), r=Math.max(s.x,s.z)*0.62+1;
  UD.hal=new THREE.Mesh(new THREE.RingGeometry(r,r+0.5,40),new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.95,depthWrite:false})); UD.hal.rotation.x=-Math.PI/2; UD.hal.position.set(g.position.x,0.12,g.position.z); FS.S.add(UD.hal); }
function udIzgara(on){ if(UD.iz){ FS.S.remove(UD.iz); UD.iz.geometry.dispose(); UD.iz.material.dispose(); UD.iz=null; } if(!on) return;
  UD.iz=new THREE.GridHelper(700,140,0xffd27a,0x8fb0d8); UD.iz.material.transparent=true; UD.iz.material.opacity=0.28; UD.iz.material.depthWrite=false; UD.iz.position.set(0,0.08,-160); FS.S.add(UD.iz); }
function udAdim(dt){ if(!UD.G) return; UD.G.children.forEach(function(g){ if(g.userData.don) g.userData.don.rotation.y+=dt*1.4; }); if(UD.hal) UD.hal.material.opacity=0.6+Math.sin(FS.t*5)*0.35; }
function udYer(cx,cy){ const ray=new THREE.Raycaster(), v=new THREE.Vector2((cx/window.innerWidth)*2-1,-(cy/window.innerHeight)*2+1); ray.setFromCamera(v,FS.cam);
  const p=new THREE.Vector3(); return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),p)?p:null; }
function udSec(cx,cy){ if(!UD.G||!FS.cam) return -1; const ray=new THREE.Raycaster(), v=new THREE.Vector2((cx/window.innerWidth)*2-1,-(cy/window.innerHeight)*2+1); ray.setFromCamera(v,FS.cam);
  const H=ray.intersectObjects(UD.G.children,true); if(!H.length) return -1; let o=H[0].object; while(o&&o.parent!==UD.G) o=o.parent; return o?UD.G.children.indexOf(o):-1; }
function udOtur(v){ return Math.round(v/UD_IZ)*UD_IZ; }
function udSinir(e){ e.x=Math.max(-340,Math.min(340,e.x)); e.z=Math.max(-460,Math.min(140,e.z)); return e; }
/* ---- düzenleme modu */
function udYetki(){ return typeof fsCanColor==='function'&&fsCanColor(); }
function udAc(){ if(!udYetki()||UD.on) return; UD.on=true; UD.yedek=JSON.stringify(UD.L); UD.sec=-1; UD.kirli=false; fsCard(null); udIzgara(true); udPanel(); toast('✏ Düzenleme: nesneye dokun, sürükle; listeden yeni nesne ekle','#b8ecff'); }
function udKapat(kaydet){ if(!UD.on) return; if(!kaydet){ try{ UD.L=JSON.parse(UD.yedek||'[]'); }catch(e){} } UD.on=false; UD.sec=-1; udIzgara(false); udKur(); const P=FS.ui&&FS.ui.querySelector('#fsPan'); if(P) P.classList.add('hidden'); FS.pan=null; if(kaydet) udKaydet(); }
function udEkle(t){ if(!UD_TUR[t]) return; if(UD.L.length>=UD_MAX) return toast('En çok '+UD_MAX+' nesne','#ffc24a'); const c=FS.cur||FS.home;
  const e=udSinir({t:t,x:udOtur(c.lx+(Math.random()-.5)*10),z:udOtur(c.lz+20),r:0}); UD.L.push(e); UD.sec=UD.L.length-1; UD.kirli=true; udKur(); udPanel(); }
function udDondur(){ const e=UD.L[UD.sec]; if(!e) return; e.r=(e.r+45)%360; UD.kirli=true; const g=UD.G.children[UD.sec]; if(g) g.rotation.y=e.r*Math.PI/180; }
function udSil(){ if(UD.sec<0) return; UD.L.splice(UD.sec,1); UD.sec=-1; UD.kirli=true; udKur(); udPanel(); }
function udKaydet(){ const F=FL.fleet; if(!F) return; const d=udTemiz(UD.L); F.duzen=d; try{ stSet('ayy-fs-duzen-'+F.id,JSON.stringify(d)); }catch(e){}
  if(typeof flRpc==='function'&&typeof flOn==='function'&&flOn()) flRpc('filo_duzen',{d:d}).then(function(n){ toast('✓ Üs yerleşimi kaydedildi ('+(+n||d.length)+' nesne) · bütün filo görür','#7dffb0'); })
    .catch(function(e){ const m=String(e&&e.message||e); toast(/function|does not exist|schema/i.test(m)?'Yerleşim bu cihazda kaydedildi; filoya yazmak için sunucuya supabase/us-duzen.sql eklenmeli':'Filoya yazılamadı: '+m,'#ffc24a'); });
  else toast('Yerleşim bu cihazda kaydedildi (bağlantı yok)','#ffc24a'); }
function udPanel(){ const P=FS.ui&&FS.ui.querySelector('#fsPan'); if(!P) return; FS.pan='duzen'; const e=UD.L[UD.sec];
  P.innerHTML='<div class="fsch"><div><small>Komutan · Yardımcı</small><b>Üs düzenleme · '+UD.L.length+' / '+UD_MAX+'</b></div></div>'+
    (e?'<div class="udsec"><span>'+UD_TUR[e.t][0]+' '+UD_TUR[e.t][1]+'</span><button type="button" data-ud="dondur" title="Döndür">⟳ 45°</button><button type="button" data-ud="sil" title="Kaldır">🗑 Kaldır</button></div>':'<p class="fsnot">Nesneye dokun ve sürükle. Ekleyince kameranın baktığı yere gelir.</p>')+
    '<div class="udlist">'+Object.keys(UD_TUR).filter(function(t){ return typeof udVar!=='function'||udVar(t); }).map(function(t){ return '<button type="button" data-udt="'+t+'"><i>'+UD_TUR[t][0]+'</i>'+UD_TUR[t][1]+'</button>'; }).join('')+'</div>'+
    '<div class="udbt"><button type="button" class="btn primary" data-ud="kaydet">Kaydet</button><button type="button" class="btn" data-ud="vazgec">Vazgeç</button></div>';
  P.classList.remove('hidden'); }
/* ---- dokunma: düzenlemede nesneye basılırsa kamera dönmez, nesne taşınır */
function udDokunma(d){ let tut=null;
  d.addEventListener('pointerdown',function(e){ if(!UD.on) return; const i=udSec(e.clientX,e.clientY); if(i<0){ return; } e.stopImmediatePropagation(); UD.sec=i; udHale(); udPanel();
    const p=udYer(e.clientX,e.clientY), g=UD.G.children[i]; tut={id:e.pointerId,dx:p?g.position.x-p.x:0,dz:p?g.position.z-p.z:0}; try{ d.setPointerCapture(e.pointerId); }catch(x){} },true);
  d.addEventListener('pointermove',function(e){ if(!UD.on||!tut||e.pointerId!==tut.id) return; e.stopImmediatePropagation(); const p=udYer(e.clientX,e.clientY); if(!p) return; const E=UD.L[UD.sec], g=UD.G.children[UD.sec]; if(!E||!g) return;
    udSinir(Object.assign(E,{x:udOtur(p.x+tut.dx),z:udOtur(p.z+tut.dz)})); if(g.position.x!==E.x||g.position.z!==E.z){ g.position.set(E.x,0,E.z); UD.kirli=true; udHale(); } },true);
  const up=function(e){ if(tut&&e.pointerId===tut.id){ e.stopImmediatePropagation(); tut=null; } }; d.addEventListener('pointerup',up,true); d.addEventListener('pointercancel',up,true); }
/* ---- kancalar */
fsStrip=HOOK.wrap('fsStrip','ag/us-duzen#_udStrip',function(next){ return function(){ next.apply(this,arguments); const el=FS.ui&&FS.ui.querySelector('#fsSt'); if(!el||!udYetki()||el.querySelector('[data-ud="ac"]')) return;
  const b=el.querySelector('[data-us="ac"]'), x='<button type="button" data-ud="ac">✏ Düzenle</button>'; if(b) b.insertAdjacentHTML('afterend',x); else el.insertAdjacentHTML('beforeend',x);
  if(!UD.dinle&&FS.ui){ UD.dinle=true; udDokunma(FS.ui.querySelector('#fsDrag'));
    FS.ui.addEventListener('click',function(e){ const q=e.target.closest('[data-ud],[data-udt]'); if(!q) return; if(q.dataset.udt){ udEkle(q.dataset.udt); return; } const k=q.dataset.ud;
      if(k==='ac') udAc(); else if(k==='dondur') udDondur(); else if(k==='sil') udSil(); else if(k==='kaydet') udKapat(true); else if(k==='vazgec') udKapat(false); }); } }; },fsStrip);
fsShow=HOOK.wrap('fsShow','ag/us-duzen#_udShow',function(next){ return function(){ const r=next.apply(this,arguments); if(r!==false&&FS.built&&!UD.on){ UD.L=udOku(); try{ udKur(); }catch(e){ console.warn('üs düzeni',e); } } return r; }; },fsShow);
fsHide=HOOK.wrap('fsHide','ag/us-duzen#_udHide',function(next){ return function(){ if(UD.on) udKapat(false); return next.apply(this,arguments); }; },fsHide);
fsLife=HOOK.wrap('fsLife','ag/us-duzen#_udLife',function(next){ return function(dt){ const r=next.apply(this,arguments); try{ udAdim(dt); }catch(e){} return r; }; },fsLife);
/* düzenlemede kart ve panel kapanmasın: pilot kartı açılmaz */
fsFocus=HOOK.wrap('fsFocus','ag/us-duzen#_udFocus',function(next){ return function(i){ if(UD.on&&i!=null) return; return next.apply(this,arguments); }; },fsFocus);
