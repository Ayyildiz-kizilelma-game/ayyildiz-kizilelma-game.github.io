let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.13: hangar C yerleşimi */
const has=function(fn,id){ return !!(HOOK.fns[fn]&&HOOK.fns[fn].layers.some(function(L){ return L.id===id; })); };
T_('layout hooks into the hangar screen',has('refreshHangarUI','ekran/hangar-c#_hcRef')&&has('buildGroups','ekran/hangar-c#_hcGrp'));
T_('camera turns the vehicle into the free area',has('menuCam','ekran/hangar-c#_hcCam'));
T_('Hava / Deniz / Kara names',HC_NAME.hava==='Hava'&&HC_NAME.deniz==='Deniz'&&HC_NAME.kara==='Kara');
T_('aircraft start closer, vehicles keep their distance',HC.zoom0>0.4&&HC.zoom0<1);
const f=hcFree(); T_('free-area centre is on screen',isFinite(f.nx)&&isFinite(f.ny)&&Math.abs(f.nx)<=1&&Math.abs(f.ny)<=1,f);
const o=HC.open; hcSetOpen(false); T_('panel state remembered',stGet('ayy-hc-panel')==='0'); hcSetOpen(o);
console.log('v313: pass '+ok+' fail '+bad);
