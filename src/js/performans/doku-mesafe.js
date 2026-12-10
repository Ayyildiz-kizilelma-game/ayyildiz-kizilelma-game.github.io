/* ------------------------------------------------------------------ texture resolution by distance (V3.21)
   Measured before (V3.20, browser check): 114 MB of textures. The biggest groups were ship hull sides (12 × 2048×256 =
   32 MB), signs (~29 MB) and aircraft paints (~27 MB). Most of them are far from the camera almost all the time, where the
   GPU only ever samples their small mip levels — but the full picture still sits in GPU memory.
   • Every big canvas texture (≥ 128 K pixels) gets smaller copies (½ and ¼ per side) drawn once, in menus.
   • For each texture the distance from the camera to the nearest mesh that uses it decides the level:
       ships  — full under ~150 m, ½ to ~450 m, ¼ beyond;   others — full under ~40 m, ½ to ~200 m, ¼ beyond.
     Going back up needs 15 % closer than the step down (no flicker at the border).
   • A texture used by the player's own aircraft is always near, so it stays at full size; parked and AI aircraft drop.
   • Swapping a picture means one upload to the GPU; in flight at most one swap every 0.15 s, ½ and ¼ copies are only
     drawn in menus (small ones, ≤ 600 K pixels, also in play: one every 3rd frame) — the V2.33 phone report showed big redraws
     in flight cause stutter.
   • A texture the game redraws itself (a screen, a score board) gets its full picture back and is left alone.
   Kill switch: SETTINGS.texLod=false. */
const TXL={list:[], i:0, k:0, last:0, swaps:0, scanAt:0, prep:[], on:true};
const TXL_TH={ship:[150,450], def:[40,200]};
const TXL_LV=[1,0.5,0.25];
function txlOff(){ return SETTINGS.texLod===false; }
/* collect big canvas textures and the meshes that use them */
function txlScan(){ if(txlOff()) return 0; const by=new Map();
  scene.traverse(function(o){ if(!o.isMesh||!o.material) return; const ms=Array.isArray(o.material)?o.material:[o.material];
    ms.forEach(function(m){ if(!m) return; ['map','emissiveMap'].forEach(function(k){ const t=m[k]; if(!t||!t.isTexture||t.isCubeTexture||t.isVideoTexture) return; const im=t.image;
      if(!im||!im.getContext||(t.userData&&t.userData.txlNo)) return; if(!t.userData.txl&&(im.width||0)*(im.height||0)<131072) return;   /* managed ones stay in, even while small */
      let L=by.get(t); if(!L){ L=[]; by.set(t,L); } if(L.indexOf(o)<0) L.push(o); }); }); });
  let n=0; by.forEach(function(L,t){ const e=TXL.list.find(function(x){ return x.t===t; }); if(e){ e.users=L; return; }
    t.userData.txl=true; TXL.list.push({t:t, users:L, full:t.image, c:{}, lv:1, v:t.version, miss:0, cls:(t.userData&&t.userData.lod)||'def'}); n++; });
  /* textures not in the scene now (the world is hidden in some menus): no users, so they count as far away; after three
     scans in a row without users they get the full picture back and are forgotten (a rebuilt world makes new ones) */
  for(let i=TXL.list.length-1;i>=0;i--){ const e=TXL.list[i]; if(by.has(e.t)){ e.miss=0; continue; } e.users=[]; if(++e.miss>=3){ txlSet(e,1,true); delete e.t.userData.txl; TXL.list.splice(i,1); } }
  return n; }
/* a smaller copy of the full picture */
function txlPrep(e,f){ if(e.c[f]) return e.c[f]; if(!e.sig) e.sig=txlSig(e.full); const im=e.full, c=document.createElement('canvas'); c.width=Math.max(1,Math.round(im.width*f)); c.height=Math.max(1,Math.round(im.height*f));
  const x=c.getContext('2d'); x.imageSmoothingEnabled=true; try{ x.imageSmoothingQuality='high'; }catch(err){} x.drawImage(im,0,0,c.width,c.height); e.c[f]=c; return c; }
/* show level f; keeps the V2.18 sharing watchdog in step so it does not read our swap as a redraw */
function txlSet(e,f,force){ const t=e.t, im=f===1?e.full:e.c[f]; if(!im||(t.image===im&&!force)) return false;
  t.image=im; t.needsUpdate=true; e.lv=f; e.v=t.version;
  if(typeof TXS!=='undefined'){ TXS.links.forEach(function(l){ if(l.canon===t) l.cv=t.version; }); TXS.shrunk.forEach(function(s){ if(s.t===t) s.v=t.version; }); }
  return true; }
/* distance from the camera to the nearest user (surface of its bounding sphere); hidden users count as far away */
const _txlV=new THREE.Vector3();
function txlDist(e,cp){ let d=1e9; for(let i=0;i<e.users.length;i++){ const o=e.users[i]; if(!o.parent||!txlVisible(o)) continue; const g=o.geometry; if(!g) continue;
    if(!g.boundingSphere) try{ g.computeBoundingSphere(); }catch(err){ continue; } const s=g.boundingSphere; if(!s) continue;
    _txlV.copy(s.center).applyMatrix4(o.matrixWorld); const sc=o.matrixWorld.getMaxScaleOnAxis(); const v=Math.max(0,_txlV.distanceTo(cp)-s.radius*sc); if(v<d) d=v; }
  return d; }
function txlVisible(o){ for(let p=o;p;p=p.parent){ if(!p.visible) return false; } return true; }
function txlWant(e,d){ const th=TXL_TH[e.cls]||TXL_TH.def; const want=d<th[0]?1:d<th[1]?0.5:0.25;
  if(want>e.lv){ const lim=e.lv===0.25?th[1]:th[0]; if(d>lim*0.85) return e.lv; }   /* back up only when clearly closer */
  return want; }
/* something set needsUpdate (settings re-apply anisotropy, merging re-uploads): still the same picture? A 32×32 fingerprint
   of the full canvas (V2.26 txsSig) tells a real redraw from a re-upload */
function txlSig(im){ try{ return typeof txsSig==='function'?txsSig(im):null; }catch(err){ return null; } }
function txlSame(e){ const t=e.t; if(t.image!==e.full&&t.image!==e.c[0.5]&&t.image!==e.c[0.25]) return false;
  if(!e.sig) return t.image===e.full; return txlSig(e.full)===e.sig; }
/* the game redrew or replaced the picture: give it back in full and stop managing it */
function txlRelease(e){ const t=e.t; delete t.userData.txl; if(t.image!==e.full&&(t.image===e.c[0.5]||t.image===e.c[0.25])){ t.image=e.full; t.needsUpdate=true; }
  t.userData.txlNo=true; e.dead=true; }
function txlStep(dt){ if(txlOff()){ if(TXL.list.length){ TXL.list.forEach(function(e){ txlSet(e,1); }); TXL.list.length=0; } return; }
  if(typeof TXS!=='undefined'&&!TXS.done) return;   /* the first sharing and phone halving pass first (V2.18) */
  const menu=state==='menu'||state==='paused'||state==='map'||state==='library';
  const tn=performance.now();   /* wall-clock timers: cullStep's dt is not real time on slow devices */
  if(TXL.st!==state){ TXL.st=state; TXL.scanAt=Math.min(TXL.scanAt||0,tn+1500); }   /* a new screen or the world shown: look again soon */
  if(!TXL.scanAt||tn>=TXL.scanAt){ TXL.scanAt=tn+(menu?6000:20000); try{ txlScan(); }catch(err){ console.warn('doku mesafe',err); } }
  if(!TXL.list.length||typeof camera==='undefined') return;
  /* small copies: menus get a few ms, flight only small pictures every 12th frame */
  TXL.k++; const t0=performance.now();
  while(TXL.prep.length&&(menu?performance.now()-t0<6:TXL.k%3===0)){ const q=TXL.prep[0], px=q.e.full.width*q.e.full.height; if(!menu&&px>600000){ TXL.prep.push(TXL.prep.shift()); break; } TXL.prep.shift(); if(!q.e.dead) try{ txlPrep(q.e,q.f); }catch(err){} if(!menu) break; }
  const cp=camera.getWorldPosition(_txlCp), now=performance.now(); const N=Math.min(TXL.list.length,menu?24:8);
  for(let n=0;n<N;n++){ TXL.i=(TXL.i+1)%TXL.list.length; const e=TXL.list[TXL.i]; if(!e||e.dead) continue;
    if(e.t.version!==e.v){ if(!txlSame(e)){ txlRelease(e); continue; } e.v=e.t.version; }
    const f=txlWant(e,txlDist(e,cp)); if(f===e.lv) continue;
    if(f<1&&!e.c[f]){ if(!TXL.prep.some(function(q){ return q.e===e&&q.f===f; })) TXL.prep.push({e:e,f:f}); continue; }
    if(!menu&&now-TXL.last<150) continue;
    if(txlSet(e,f)){ TXL.last=now; TXL.swaps++; } }
  for(let i=TXL.list.length-1;i>=0;i--) if(TXL.list[i].dead) TXL.list.splice(i,1); }
const _txlCp=new THREE.Vector3();
/* memory the managed textures would take at full size and now (for the performance test and the graphics panel) */
function txlStats(){ let full=0, now=0; TXL.list.forEach(function(e){ full+=e.full.width*e.full.height; const im=e.t.image; now+=im.width*im.height; });
  return {n:TXL.list.length, fullMB:Math.round(full*4*1.33/1048576), nowMB:Math.round(now*4*1.33/1048576), swaps:TXL.swaps}; }
cullStep=HOOK.wrap('cullStep','performans/doku-mesafe#_txlCull',function(next){ return function(dt){ next(dt); try{ txlStep(dt); }catch(err){ console.warn('doku mesafe',err.message); } }; },cullStep);
