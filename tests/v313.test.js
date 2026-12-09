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
/* V3.14: şeritte araç görseli */
(function(){ let ok2=0,bad2=0; const T2=function(n,c,i){ if(c) ok2++; else { bad2++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i)); } };
  T2('chip keys',hctKey({dataset:{id:'kaan'}})==='ac:kaan'&&hctKey({dataset:{heli:'t129'}})==='heli:t129');
  const s0=hctSig('ac:hurjet'); LIV.data.hurjet=Object.assign({},LIV.data.hurjet||{},{color:'#123456'}); T2('repaint renews the picture',hctSig('ac:hurjet')!==s0); delete LIV.data.hurjet;
  T2('vehicles have a fixed picture',hctSig('kara:altay')==='');
  T2('strip hook',!!(HOOK.fns.buildPicker&&HOOK.fns.buildPicker.layers.some(function(L){ return L.id==='ekran/hangar-c#_hctPick'; })));
  console.log('v314: pass '+ok2+' fail '+bad2); })();
