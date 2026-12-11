/* ------------------------------------------------------------------ V3.41: Üs Geliştirme
   Filonun üssü 10 seviyedir. Geliştirmek için iki şey gerekir:
     • Filo kasası: pilotların bağışladığı Akçe (oyunda kazanılan da, satın alınan da bağışlanabilir; Burak'ın kararı).
     • Filo TP'si: filonun bütün haftalarda topladığı toplam TP.
   Bağışı her üye yapar; geliştirmeyi komutan ya da yardımcı başlatır. Her seviye apronda yeni bir şey açar ve bütün filo
   aynısını görür. Sunucu: supabase/us-gelistirme.sql (filolar.us_seviye, filolar.kasa, filo_bagis, filo_gelistir,
   filo_bagislar). Bağış Akçesi sunucuda oyuncunun bakiyesinden düşülür; oyun da aynı miktarı cihazda düşer.
   Sunucu eki çalıştırılmamışsa panel bunu söyler; üs 1. seviyede kalır. */
const US_SEV=[
  /* [bedel Akçe, gereken toplam filo TP'si, ad, ne açar] — seviye 2'den 10'a; sunucudaki dizilerle aynı */
  [500,20000,'Pist ışıkları','Apronun iki yanında yanıp sönen taksi yolu ışıkları'],
  [1000,50000,'Radar','Kulenin yanında dönen arama radarı'],
  [2000,100000,'Yakıt tankları','Kırmızı bantlı üç yakıt tankı ve boru hattı'],
  [3500,180000,'Çevre düzenlemesi','Çim alanlar ve ağaç sıraları'],
  [5000,300000,'Rüzgâr tulumu ve bayraklar','Rüzgârla salınan tulum, apron girişinde bayrak sırası'],
  [7500,450000,'SİHA çadırı','İnsansız hava aracı sığınağı ve yer kontrol istasyonu'],
  [10000,650000,'Işıklı kemer','Hangar kapısını çerçeveleyen, filo renginde ışıklı kemer'],
  [14000,900000,'Anıt','Kaidede KAAN anıtı'],
  [20000,1200000,'Altın üs','Hangarda altın şeritler ve altın arma halkası']];
const USG={kayit:null, yuk:false, son:0};
function usSev(){ if(typeof FS!=='undefined'&&FS.usF) return FS.usF; const F=typeof FL!=='undefined'&&FL.fleet; return Math.max(1,Math.min(10,(F&&+F.us_seviye)||1)); }
function usKasa(){ const F=typeof FL!=='undefined'&&FL.fleet; return Math.max(0,(F&&+F.kasa)||0); }
function usTp(){ if(USG.kayit&&USG.kayit.length&&USG.kayit[0].tp_toplam!=null) return +USG.kayit[0].tp_toplam||0;
  const H=typeof FS!=='undefined'&&FS.hist; if(Array.isArray(H)&&H.length) return H.reduce(function(a,h){ return a+(+h.tp||0); },0); return typeof fsTot==='function'?fsTot():0; }
function usSonraki(){ const s=usSev(); return s>=10?null:US_SEV[s-1]; }
function usHazir(){ const n=usSonraki(); return !!n&&usKasa()>=n[0]&&usTp()>=n[1]; }
/* ---- apron nesneleri: E.back grubuna (hangarla birlikte taşınır), seviyeye göre */
function usKur(){ const E=FS.env; if(!E||!E.back) return; const B=E.back, sv=usSev();
  if(E.us){ B.remove(E.us); E.us.traverse(function(o){ if(o.geometry) o.geometry.dispose(); if(o.material&&o.material.dispose) o.material.dispose(); }); }
  const G=E.us=new THREE.Group(); B.add(G); E.usRadar=null; E.usTulum=null; E.usIsik=[]; if(sv<2) return;
  const M=function(c,o){ return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:.1},o||{})); };
  const add=function(g,m,x,y,z,p){ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); (p||G).add(o); return o; };
  const low=typeof fsLow==='function'&&fsLow(), fz=20-B.position.z;   /* fz: apronun ön kenarı (ilk sıranın önü), grubun yerel z'sinde */
  /* 2: taksi yolu ışıkları */
  const lg=new THREE.SphereGeometry(0.55,8,6), la=new THREE.MeshBasicMaterial({color:0xffb347}), lb=new THREE.MeshBasicMaterial({color:0x6fb6ff});
  [-1,1].forEach(function(sd){ for(let z=60;z<=fz;z+=low?24:12){ const o=add(lg,(z/12)%2?la:lb,sd*232,0.5,z); E.usIsik.push(o); } });
  /* 3: radar */
  if(sv>=3){ const r=new THREE.Group(); r.position.set(-300,0,40); G.add(r); add(new THREE.CylinderGeometry(1.2,1.8,26,10),M(0x9aa3ab,{metalness:.5}),0,13,0,r);
    const d=new THREE.Group(); d.position.y=27; r.add(d); add(new THREE.BoxGeometry(16,5,0.8),M(0xe8edf2,{metalness:.3}),0,0,0,d); add(new THREE.BoxGeometry(1,1,3),M(0x30363d),0,0,1.6,d); E.usRadar=d; }
  /* 4: yakıt tankları */
  if(sv>=4){ const tm=M(0xf2f4f6,{metalness:.35,roughness:.4}), rm=M(0xc8102e); for(let i=0;i<3;i++){ const x=300+i*22;
      add(new THREE.CylinderGeometry(8,8,16,24),tm,x,8,20); add(new THREE.CylinderGeometry(8.05,8.05,2.2,24),rm,x,11,20); }
    const pipe=add(new THREE.CylinderGeometry(0.6,0.6,56,8),M(0x8a8f96,{metalness:.6}),322,1.2,33); pipe.rotation.z=Math.PI/2; }
  /* 5: çim ve ağaçlar */
  if(sv>=5){ const gm=M(0x4f7a3a,{roughness:.95}), tr=M(0x2f5a2a), tk=M(0x5a4030); [-1,1].forEach(function(sd){ const gp=add(new THREE.PlaneGeometry(60,fz+20),gm,sd*292,0.06,fz/2); gp.rotation.x=-Math.PI/2;
      for(let z=10;z<=fz;z+=low?40:22){ const x=sd*(285+((z*7)%20)); add(new THREE.CylinderGeometry(0.7,0.9,4,6),tk,x,2,z); const c=add(new THREE.ConeGeometry(4.5,12,8),tr,x,10,z); c.scale.setScalar(0.85+((z*13)%10)/30); } }); }
  /* 6: rüzgâr tulumu, bayrak sırası */
  if(sv>=6){ add(new THREE.CylinderGeometry(0.4,0.5,16,8),M(0xd0d4d8,{metalness:.5}),252,8,fz-60); const t=new THREE.Group(); t.position.set(252,15.5,fz-60); G.add(t);
    const tc=add(new THREE.CylinderGeometry(1.4,0.6,9,12,1,true),M(0xff6a1a,{side:THREE.DoubleSide,emissive:0x331000}),0,0,-4.5,t); tc.rotation.x=Math.PI/2; E.usTulum=t;
    const fm=M(0xe30a17,{side:THREE.DoubleSide,emissive:0x220000}), pm=M(0xcfd4d9,{metalness:.5}); for(let i=0;i<5;i++){ const x=-60+i*30; const sd=i%2?-1:1, fzz=fz-10-i*28; add(new THREE.CylinderGeometry(0.3,0.35,20,8),pm,sd*250,10,fzz); add(new THREE.PlaneGeometry(7,4.5),fm,sd*250+3.6*sd,17.6,fzz); } }
  /* 7: SİHA çadırı ve yer istasyonu */
  if(sv>=7){ const te=add(new THREE.CylinderGeometry(14,14,30,20,1,true,0,Math.PI),M(0x6b6a4a,{side:THREE.DoubleSide,roughness:.95}),-300,0,70); te.rotation.z=Math.PI/2; te.rotation.y=Math.PI/2;
    add(new THREE.BoxGeometry(7,4,5),M(0xc9ccd0),-272,2,100); add(new THREE.CylinderGeometry(0.15,0.15,6,6),M(0x8a8f96),-272,7,100); const dish=add(new THREE.SphereGeometry(1.8,12,8,0,Math.PI*2,0,Math.PI/2),M(0xffffff,{side:THREE.DoubleSide}),-272,10,100); dish.rotation.x=-0.8; }
  /* 8: ışıklı kemer (filo renginde) */
  if(sv>=8){ const col=typeof fsRenk==='function'?fsRenk():'#e30a17', km=new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:1.8,roughness:.4});
    add(new THREE.TorusGeometry(50,1.1,8,48,Math.PI),km,0,0,60);   /* hangar kapısını çerçeveler */ E.usKemer=km; }
  /* 9: KAAN anıtı */
  if(sv>=9){ add(new THREE.BoxGeometry(12,9,12),M(0xbfb8ab,{roughness:.8}),-262,4.5,fz-30); add(new THREE.BoxGeometry(14,1,14),M(0x8f887c),-262,9.4,fz-30);
    try{ const mo=buildModel('kaan'), g=mo.group; const b=new THREE.Box3().setFromObject(g), s=new THREE.Vector3(); b.getSize(s); const k=18/Math.max(s.x,s.z); g.scale.multiplyScalar(k);
      const b2=new THREE.Box3().setFromObject(g); g.position.set(-262-(b2.min.x+b2.max.x)/2,10-b2.min.y+3,fz-30-(b2.min.z+b2.max.z)/2); g.rotation.x=-0.35; G.add(g); }catch(e){} }
  /* 10: altın şeritler */
  if(sv>=10){ const au=new THREE.MeshStandardMaterial({color:0xd4a017,emissive:0x6a4a00,metalness:.9,roughness:.25});
    const r=add(new THREE.TorusGeometry(46.4,0.8,8,64,Math.PI),au,-115.5,0,0); r.rotation.y=Math.PI/2; const r2=add(new THREE.TorusGeometry(46.4,0.8,8,64,Math.PI),au,115.5,0,0); r2.rotation.y=Math.PI/2;
    add(new THREE.BoxGeometry(232,1.4,1.4),au,0,46.6,0); add(new THREE.TorusGeometry(9.5,0.7,10,48),au,0,25,40.6); } }
function usAdim(dt){ const E=FS.env; if(!E||!E.us) return; if(E.usRadar) E.usRadar.rotation.y+=dt*1.6;
  if(E.usTulum) E.usTulum.rotation.y=0.6+Math.sin(FS.t*0.7)*0.35;
  if(E.usIsik&&E.usIsik.length){ const on=(FS.t%1.6)<0.8; E.usIsik.forEach(function(o,i){ o.visible=(i%2===0)?on:!on; }); } }
/* ---- panel */
function usBar(v,m){ return '<span class="usbar"><i style="width:'+Math.min(100,m?v/m*100:100).toFixed(1)+'%"></i></span>'; }
function usPanel(){ const P=FS.ui&&FS.ui.querySelector('#fsPan'); if(!P) return; if(FS.pan==='us'&&!P.classList.contains('hidden')&&!USG.yeniden){ P.classList.add('hidden'); FS.pan=null; return; } USG.yeniden=false;
  fsCard(null); FS.pan='us'; const sv=usSev(), n=usSonraki(), ks=usKasa(), tp=usTp(), bak=typeof akBal==='function'?akBal():0, yon=fsCanColor();
  let h='<button type="button" class="fscx" data-pc="x" aria-label="Kapat">✕</button><div class="fsch"><div><small>Filo üssü</small><b>Üs Geliştirme · Seviye '+sv+' / 10</b></div></div>';
  if(n){ h+='<div class="usnx"><small>Sıradaki: Seviye '+(sv+1)+'</small><b>'+n[2]+'</b><p>'+n[3]+'</p>'+
      '<div class="usrow"><span>🪙 Kasa</span><b>'+akFmt(ks)+' / '+akFmt(n[0])+'</b></div>'+usBar(ks,n[0])+
      '<div class="usrow"><span>⭐ Filo TP\'si</span><b>'+akFmt(tp)+' / '+akFmt(n[1])+'</b></div>'+usBar(tp,n[1])+
      (yon?'<button type="button" class="btn primary wide" data-us="gelistir"'+(usHazir()?'':' disabled')+'>'+(usHazir()?'🏗 Seviye '+(sv+1)+'\'e geliştir':(function(){ const e=[]; if(ks<n[0]) e.push(akFmt(n[0]-ks)+' Akçe'); if(tp<n[1]) e.push(akFmt(n[1]-tp)+' TP'); return e.join(' ve ')+' daha gerekli'; })())+'</button>':'<p class="fsnot">Geliştirmeyi komutan ya da yardımcı başlatır.</p>')+'</div>'; }
  else h+='<p class="usfin">🏆 Üs en üst seviyede.</p>';
  h+='<div class="usbag"><small>Kasaya bağış · sende '+akFmt(bak)+' Akçe</small><div class="usbq">'+[50,100,500,1000].map(function(v){ return '<button type="button" data-usb="'+v+'"'+(bak<v?' disabled':'')+'>'+v+'</button>'; }).join('')+
    '<input type="number" id="usMik" min="1" max="100000" step="10" placeholder="Başka" inputmode="numeric"><button type="button" class="btn primary" data-us="bagis">Bağışla</button></div></div>';
  h+='<details class="usdet"><summary>Bütün seviyeler ('+(sv-1)+' / 9 açık)</summary><ol class="uslist">'+US_SEV.map(function(q,i){ const lv=i+2, ok=sv>=lv; return '<li class="'+(ok?'ok':lv===sv+1?'nx':'')+'"><i>'+(ok?'✓':lv)+'</i><span><b>'+q[2]+'</b><small>'+akFmt(q[0])+' Akçe · '+akFmt(q[1])+' TP</small></span></li>'; }).join('')+'</ol></details>';
  if(USG.kayit&&USG.kayit.length) h+='<div class="uskay"><small>Son bağışlar</small>'+USG.kayit.slice(0,8).map(function(r){ return '<p>'+(r.tur==='gelistirme'?'🏗 '+fsEsc(r.callsign)+' üssü '+r.seviye+'. seviyeye çıkardı':'🪙 '+fsEsc(r.callsign)+' · '+akFmt(r.miktar)+' Akçe')+'</p>'; }).join('')+'</div>';
  else if(USG.hata) h+='<p class="fsnot">'+fsEsc(USG.hata)+'</p>';
  P.innerHTML=h; P.classList.remove('hidden'); if(!USG.yuk) usKayitYukle(); }
function usKayitYukle(){ const F=FL.fleet; if(!F||typeof flRpc!=='function'||typeof flOn!=='function'||!flOn()) return; USG.yuk=true;
  flRpc('filo_bagislar',{f:F.id}).then(function(L){ USG.kayit=L||[]; USG.hata=null; if(FS.pan==='us'){ USG.yeniden=true; usPanel(); } }).catch(function(e){ USG.hata=/function|does not exist|schema/i.test(String(e&&e.message||e))?'Üs Geliştirme sunucuda henüz kurulmadı (supabase/us-gelistirme.sql).':null; if(FS.pan==='us'){ USG.yeniden=true; usPanel(); } }); }
function usHataMsg(e){ const m=String(e&&e.message||e); return /does not exist|function|schema/i.test(m)?'Üs Geliştirme sunucuda henüz kurulmadı (supabase/us-gelistirme.sql)':m; }
function usBagis(n){ n=Math.round(+n||0); if(!(n>=1&&n<=100000)) return toast('1 ile 100 000 arasında bir miktar yaz','#ffc24a'); const F=FL.fleet; if(!F) return;
  if(typeof akBal==='function'&&akBal()<n) return toast('🪙 Yetersiz Akçe','#ffc24a'); if(!(typeof flOn==='function'&&flOn())) return toast('Bağış için bağlantı gerekli','#ffc24a');
  if(USG.mesgul) return; USG.mesgul=true;
  /* önce cihazdaki son bakiye sunucuya yazılır, sonra bağış sunucuda düşülür; başarılıysa cihazda da düşülür */
  Promise.resolve(typeof careerSave==='function'?careerSave():null).catch(function(){}).then(function(){ return flRpc('filo_bagis',{miktar:n}); })
    .then(function(kasa){ const w=akW(); w.b-=n; try{ akSave(); }catch(e){} F.kasa=+kasa||(usKasa()+n); USG.kayit=null; USG.yuk=false; toast('🪙 Kasaya '+akFmt(n)+' Akçe bağışladın · kasa '+akFmt(F.kasa),'#7dffb0'); USG.yeniden=true; usPanel(); try{ fsRender(); }catch(e){} })
    .catch(function(e){ toast('Bağış yapılamadı: '+usHataMsg(e),'#ff8a5a'); }).then(function(){ USG.mesgul=false; }); }
function usGelistir(){ const F=FL.fleet; if(!F||!fsCanColor()||!usHazir()||USG.mesgul) return; USG.mesgul=true; const n=usSonraki();
  flRpc('filo_gelistir').then(function(sv){ F.us_seviye=+sv||usSev()+1; F.kasa=Math.max(0,usKasa()-n[0]); usKur(); USG.kayit=null; USG.yuk=false; toast('🏗 Üs seviye '+F.us_seviye+': '+n[2]+' açıldı!','#ffd27a'); FS.kut=6; FS.jetT=1.2; USG.yeniden=true; usPanel(); try{ fsRender(); }catch(e){} })
    .catch(function(e){ toast('Geliştirilemedi: '+usHataMsg(e),'#ff8a5a'); }).then(function(){ USG.mesgul=false; }); }
/* ---- kancalar */
fsStrip=HOOK.wrap('fsStrip','ag/us-gelistirme#_usStrip',function(next){ return function(){ next.apply(this,arguments); const el=FS.ui&&FS.ui.querySelector('#fsSt'); if(!el||!fsMine()||el.querySelector('[data-us="ac"]')) return;
  const b=el.querySelector('[data-fs="kupa"]'), x='<button type="button" data-us="ac" class="'+(usHazir()&&fsCanColor()?'usok':'')+'">🏗 Üs · Sv '+usSev()+'</button>'; if(b) b.insertAdjacentHTML('beforebegin',x); else el.insertAdjacentHTML('beforeend',x);
  if(!USG.dinle&&FS.ui){ USG.dinle=true; FS.ui.addEventListener('click',function(e){ const q=e.target.closest('[data-us],[data-usb]'); if(!q) return;
    if(q.dataset.usb){ usBagis(+q.dataset.usb); return; } const k=q.dataset.us; if(k==='ac') usPanel(); else if(k==='gelistir') usGelistir(); else if(k==='bagis') usBagis(($('usMik')||{}).value); }); } }; },fsStrip);
fsShow=HOOK.wrap('fsShow','ag/us-gelistirme#_usShow',function(next){ return function(){ const r=next.apply(this,arguments); if(r!==false&&FS.built){ const k=(FL.fleet&&FL.fleet.id)+':'+usSev(); if(USG.kur!==k){ USG.kur=k; try{ usKur(); }catch(e){ console.warn('üs',e); } } USG.kayit=null; USG.yuk=false; } return r; }; },fsShow);
fsLife=HOOK.wrap('fsLife','ag/us-gelistirme#_usLife',function(next){ return function(dt){ const r=next.apply(this,arguments); try{ usAdim(dt); }catch(e){} return r; }; },fsLife);
