let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.90 — Görsel Paket 2 (gelişmiş görsel) */
const q0=SETTINGS.quality, g0=SETTINGS.gp;
SETTINGS.gp='auto'; SETTINGS.quality=1; T_('auto: Orta kapalı',gvWanted()===false);
SETTINGS.quality=2; T_('auto: Yüksek açık',gvWanted()===true);
SETTINGS.gp='off'; T_('kapalı her kalitede kapalı',gvWanted()===false);
SETTINGS.gp='on'; SETTINGS.quality=0; T_('açık her kalitede açık',gvWanted()===true);
gvApply(); T_('açılınca durum açık',GVP.on===true&&GVP.uOn.value===1);
const n=gvScanPlane(); let sw=0; planeGroup.traverse(function(o){ if(o.isMesh&&o.userData.gp0) sw++; });
T_('uçak kaplanır (yedek tutulur)',sw===n,n+'/'+sw);
if(typeof planeGroup!=='undefined'&&planeGroup){ let skipped=true; planeGroup.traverse(function(o){ if(o.isMesh&&o.userData.gp0){ const m=Array.isArray(o.material)?o.material[0]:o.material; } }); T_('ikinci tarama yeniden kaplamaz',gvScanPlane()===0); }
SETTINGS.gp='off'; gvApply(); let left=0; planeGroup.traverse(function(o){ if(o.isMesh&&(o.userData.gp0||(o.material&&o.material.userData&&o.material.userData.gp2))) left++; });
T_('kapatınca bütün malzemeler eski hâline döner',GVP.on===false&&left===0,left);
T_('kapatınca bulut ve su eski hâlinde',(!GFX.clouds||GFX.clouds.visible!==false)&&GVP.uOn.value===0);
SETTINGS.gp='on'; gvApply(); gvScanPlane(); if(typeof applyLivery==='function'&&MODELS&&MODELS.inst){ const id=Object.keys(MODELS.inst)[0]; const m=id&&MODELS.inst[id][0]; if(m){ applyLivery(m); let st=0; m.group.traverse(function(o){ if(o.isMesh&&o.userData.gp0&&o.material&&!o.material.userData) st++; }); T_('boya yeniden uygulanınca kaplama bozulmaz',st===0); } }
let err=null; try{ for(let i=0;i<5;i++) renderFrame(0.016); }catch(e){ err=e; } T_('kare döngüsü hatasız',!err,err&&err.message);
T_('ayar satırı var',!!$('setGP'));
SETTINGS.gp=g0; SETTINGS.quality=q0; gvApply();
console.log('v290: pass '+ok+' fail '+bad);
