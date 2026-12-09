let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.18: serbest simge */
const has=function(fn,id){ return !!(HOOK.fns[fn]&&HOOK.fns[fn].layers.some(function(L){ return L.id===id; })); };
T_('draws free icons',has('dsApply','modeller/serbest-simge#_dsfApply'));
T_('tap places in hangar',has('clickPick','modeller/serbest-simge#_dsfPick')&&has('paintUI','modeller/serbest-simge#_dsfUI'));
dsSet('kaan',function(d){ d.s={}; delete d.no; d.f=[{i:'yildiz',c:'#e30a17',k:1,a:0,p:[1,1,-4],n:[0,1,0]}]; });
T_('a design with only free icons is kept',DS.data.kaan.f&&DS.data.kaan.f.length===1);
T_('free icons travel to other players',lvPack('kaan').d.f[0].i==='yildiz');
const C=lvClean({p:'std',d:{s:{},f:[{i:'yildiz',p:[1,2,999],n:[0,1,0],k:9,a:400},{i:'<x>',p:[0,0,0],n:[0,1,0]},{i:'hilal',p:[1,2],n:[0,1,0]}].concat(Array(10).fill({i:'ok',p:[0,0,0],n:[0,1,0]}))}});
T_('foreign free icons are checked',C.d.f.length===6&&C.d.f[0].p[2]===80&&C.d.f[0].k===2.5&&C.d.f[0].a===180,C.d.f.slice(0,2));
T_('angle turns the icon',/applyAxisAngle\(n,rot\)/.test(String(dsPlace)));
dsSet('kaan',function(d){ delete d.f; });
console.log('v318: pass '+ok+' fail '+bad);
