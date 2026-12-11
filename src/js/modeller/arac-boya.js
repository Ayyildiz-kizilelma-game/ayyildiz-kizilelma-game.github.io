/* ------------------------------------------------------------------ gemi ve kara aracı boyaları (V3.47, Mağaza M2)
   Uçak boyasıyla aynı boya ve kamuflaj gölgelendiricisi (modeller/kutuphane-boya.js → applyLivery) gemilere ve kara
   araçlarına da sürülür. Boyalar veriden gelir (veri/urunler-veri.js, sınıf 'deniz' ya da 'kara' → VSCHEMES).
   • Seçili boya araç başına: VPAINT[araç] = boya id ('ayy-vpaint'). Sahip olunmayan boya (paket alınmamış, tek boya
     alınmamış, deneme bitmiş) uygulanmaz.
   • Sürülen araç kurulurken boyanır (CAR_KINDS / BOAT_KINDS build sarılır); boya, araç birleştirilmeden (bakeGroup)
     önce sürüldüğü için oyunda ek yük yoktur.
   • Gemilerin borda numarası, bayrak ve yazıları (resimli düz malzemeler) boyalı gemide de kalır. */
const VB_ARACLAR={
  kara:[['altay','ALTAY'],['firtina','T-155 FIRTINA'],['pars','PARS'],['kirpi','KİRPİ'],['korkut','KORKUT'],['hisar','HİSAR']],
  deniz:[['istif','İSTİF SINIFI'],['anadolu','TCG ANADOLU'],['hucumbot','HÜCUMBOT'],['denizalti','DENİZALTI']]};
/* oyunda sürülen gemi türü → mağazadaki araç (Ada sınıfı korvet İstif sınıfının boyasını taşır) */
const VB_TEKNE={patrol:'hucumbot', frigate:'istif', anadolu:'anadolu'};
const VPAINT={}; try{ Object.assign(VPAINT,JSON.parse(stGet('ayy-vpaint')||'{}')||{}); }catch(e){}
function vbSinif(vid){ return VB_ARACLAR.kara.some(function(x){ return x[0]===vid; })?'kara':VB_ARACLAR.deniz.some(function(x){ return x[0]===vid; })?'deniz':null; }
function vbBoyalar(vid){ const c=vbSinif(vid); return VSCHEMES.filter(function(P){ return P.cls===c&&(P.araclar==='hepsi'||(P.araclar||[]).indexOf(vid)>=0); }); }
function vbSahip(P){ return !!P&&(entOwns(P.p)||(typeof akOwnsPaint==='function'&&akOwnsPaint(P.id))); }
function vbSecili(vid){ const P=VSCHEMES.find(function(s){ return s.id===VPAINT[vid]; }); return P&&vbSahip(P)&&vbBoyalar(vid).indexOf(P)>=0?P:null; }
/* bir araç grubunu boya: sid verilirse önizleme (mağaza), verilmezse oyuncunun seçtiği boya */
function vbBoya(g,vid,sid){ if(!g||!g.isObject3D||!vid) return g; const on=sid!==undefined, P=on?(sid?VSCHEMES.find(function(s){ return s.id===sid; }):null):vbSecili(vid);
  if(!P&&!on) return g; const key=(on?'vp_':'v_')+vid; LIV.data[key]=P?P.liv:null;
  try{ vbUygula(g,key,P); }catch(e){ console.warn('[AyYildiz] araç boyası',vid,e&&e.message); }
  return g; }
/* Hangi parça boyanır:
   • kara araçlarının fabrika kamuflaj dokusu (küçük kare doku, gövdenin büyük kısmı) → doku kalkar, yerine boya;
   • geminin borda dokusu (uzun şerit: gri gövde, su hattı, borda numarası) → doku kalır, gri kısım boya rengine döner
     (borda numarası okunur kalır);
   • dokusuz parçalar: en geniş alanı kaplayan gövde rengi, ona yakın tonlar ve gövdenin en az beşte birini kaplayan açık
     renkler (geminin üst yapısı). Paletler, tekerlekler, camlar, ışıklar, koyu ayrıntılar fabrika renginde kalır. */
function vbLum(h){ return ((h>>16&255)*0.3+(h>>8&255)*0.59+(h&255)*0.11)/255; }
function vbDuz(mt){ return mt&&!Array.isArray(mt)&&mt.color&&!mt.transparent&&!mt.isMeshBasicMaterial&&!(mt.emissive&&mt.emissive.getHex()!==0); }
function vbDoku(mt){ const im=vbDuz(mt)&&mt.map&&mt.map.image; if(!im||!im.width) return null; if(im.width>=im.height*4) return 'borda'; if(im.width===im.height&&im.width<=256) return 'kamuflaj'; return null; }
function vbBordaTon(mt){ if(mt.userData.vbTon) return mt.userData.vbTon; let t=0.5; try{ const d=mt.map.image.getContext('2d').getImageData(2,2,1,1).data; t=Math.max(0.15,(d[0]*0.3+d[1]*0.59+d[2]*0.11)/255); }catch(e){} return (mt.userData.vbTon=t); }
function vbDokuOrt(mt){ if(mt.userData.vbOrt) return mt.userData.vbOrt; let t=0.6; try{ const im=mt.map.image, d=im.getContext('2d').getImageData(0,0,im.width,im.height).data; let s2=0,n=0; for(let i=0;i<d.length;i+=16){ s2+=(d[i]*0.3+d[i+1]*0.59+d[i+2]*0.11)/255; n++; }
    const c=mt.color, cl=c.r*0.3+c.g*0.59+c.b*0.11; if(n) t=Math.max(0.3,Math.min(1,(s2/n)*cl/0.45)); }catch(e){} return (mt.userData.vbOrt=t); }   /* dokunun ortalama parlaklığı, orta tonlu (0,45) bir boyaya göre */
function vbUygula(g,key,P){ const area={}, kam={}; let top=0, kTop=0;
  g.traverse(function(o){ if(!o.isMesh||!o.geometry) return; const mt=o.userData.vb0||o.material; if(!vbDuz(mt)) return; const a=meshArea(o.geometry)*Math.abs(o.scale.x*o.scale.z||1); top+=a;
    const t=vbDoku(mt); if(t==='kamuflaj'){ kam[mt.map.uuid]=(kam[mt.map.uuid]||0)+a; kTop+=a; return; } if(mt.map) return;
    const k=mt.color.getHex(); if(vbLum(k)>0.16) area[k]=(area[k]||0)+a; });
  let base=null, bv=0; for(const k in area) if(area[k]>bv){ bv=area[k]; base=+k; }
  const boya=function(h){ if(base==null||vbLum(h)<=0.16) return false; if(h===base) return true; const d=Math.max(Math.abs((h>>16&255)-(base>>16&255)),Math.abs((h>>8&255)-(base>>8&255)),Math.abs((h&255)-(base&255))); return d<=40||(area[h]||0)>=top*0.2; };
  const L=P&&P.liv?new THREE.Color(P.liv.color):null;
  g.traverse(function(o){ if(!o.isMesh) return; const orig=o.userData.vb0||o.material; let yeni=null;
    if(P&&vbDuz(orig)){ const t=vbDoku(orig);
      if(t==='kamuflaj'&&(kam[orig.map.uuid]||0)>=top*0.2){ livBaseHex.last=orig.color.getHex(); yeni=livMaterial(key,orig); yeni.color.copy(L).multiplyScalar(vbDokuOrt(orig)); }   /* fabrika dokusunun parlaklığında: ışık altında açık kalmasın */
      else if(t==='borda'){ livBaseHex.last=orig.color.getHex(); yeni=livMaterial(key,orig); if(yeni.map!==orig.map){ yeni.map=orig.map; yeni.needsUpdate=true; }
        const ton=vbBordaTon(orig);   /* oyun ekran renklerinde çizilir (renk yönetimi yok): doku değeri doğrudan çarpan */ yeni.color.copy(L).multiplyScalar(1/Math.max(0.05,ton)); }
      else if(!orig.map&&boya(orig.color.getHex())){ livBaseHex.last=base; yeni=livMaterial(key+(o.userData.vbK||''),orig); } }
    if(yeni){ o.userData.vb0=orig; o.material=yeni; } else if(o.userData.vb0){ o.material=o.userData.vb0; delete o.userData.vb0; } }); }
function vbSet(vid,sid){ const P=sid&&sid!=='std'?VSCHEMES.find(function(s){ return s.id===sid; }):null;
  if(P&&!vbSahip(P)){ toast('Bu boya sende yok · Mağaza → '+(P.cls==='kara'?'Kara':'Deniz'),'#ffc24a'); return false; }
  if(P) VPAINT[vid]=P.id; else delete VPAINT[vid]; try{ stSet('ayy-vpaint',JSON.stringify(VPAINT)); }catch(e){} return true; }
/* sürülen araçlar: kurulurken boyanır (eski kurulmuş araç değişmez; yeniden binince ya da çağırınca yeni boyada gelir) */
(function(){
  if(typeof CAR_KINDS!=='undefined') CAR_KINDS.forEach(function(K){ if(!vbSinif(K.id)||K.vbSarili) return; const b=K.build; K.vbSarili=true;
    K.build=function(){ const r=b.apply(this,arguments); vbBoya(r&&(r.group||r),K.id); return r; }; });
  if(typeof BOAT_KINDS!=='undefined') Object.keys(VB_TEKNE).forEach(function(k){ const K=BOAT_KINDS[k]; if(!K||K.vbSarili) return; const b=K.build; K.vbSarili=true;
    K.build=function(){ const r=b.apply(this,arguments); vbBoya(r&&(r.group||r),VB_TEKNE[k]); return r; }; });
})();
