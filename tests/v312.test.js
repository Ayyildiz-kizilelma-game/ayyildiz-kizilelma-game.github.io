let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.12: kara üssünde Kara Araçları Sergi Hangarı; hangarda seçilen kara aracı oradaki döner platforma gelir */
T_('showroom inside the land base fence',KS.x0>LAND.x0&&KS.x1<LAND.x1&&KS.z0>LAND.z0&&KS.z1<LAND.z1,[KS,LAND.x0,LAND.x1]);
T_('builds with the land base',HOOK.fns.buildLand&&HOOK.fns.buildLand.layers.some(function(L){ return L.id==='dunya/kara-sergi#_ksBuild'; }));
T_('menu puts land vehicles on the turntable',/KS\.ok/.test(String(hvShow))&&/KS\.pos/.test(String(hvShow)));
T_('walls block walking, door stays open',/navObst\(X0-2,X1\+2,Z1,Z1\+2/.test(String(buildLandShowroom)));
console.log('v312: pass '+ok+' fail '+bad);
