let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.91 — deniz: gölge su yüzeyine düşer, yansıma bakış açısına göre (Fresnel) */
T_('su gölge alır',!!(GFX.water&&GFX.water.receiveShadow&&GFX.water.userData.rs));
if(typeof applyShadows==='function'){ applyShadows(); T_('gölge ayarı yenilenince de su gölge alır',GFX.water.receiveShadow===true); }
const g0=SETTINGS.gp; SETTINGS.gp='on'; gvApply(); T_('gelişmiş görsel açıkken su gölge alır',GFX.water.receiveShadow===true);
SETTINGS.gp='off'; gvApply(); T_('kapatınca da su gölge alır',GFX.water.receiveShadow===true);
SETTINGS.gp=g0; gvApply();
console.log('v291: pass '+ok+' fail '+bad);
