let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.10: simgeler gövdeye işlenir (kırpma), kanatlarda ayna görüntüsü */
const tri=[[-2,0,0],[2,0,0],[0,2,0]];
let p=dsClip(tri,0,1,1); p=dsClip(p,0,1,-1);
T_('clip keeps the polygon inside the box',p.length>=3&&p.every(function(v){ return v[0]<=1.0001&&v[0]>=-1.0001; }),p);
T_('triangle fully outside is dropped',dsClip([[3,0,0],[4,0,0],[3,1,0]],0,1,1).length===0);
const full={userData:{xy:[0,0,1,0,1,1, 0,0,1,1,0,1]}}, half={userData:{xy:[0,0,0.5,0,0.5,1, 0,0,0.5,1,0,1]}};
const cf=dsCover(full), ch=dsCover(half);
T_('full cover',cf.c>0.99,cf); T_('half cover, centre on the left',Math.abs(ch.c-0.5)<0.05&&ch.x<0.3,ch);
T_('projection used by placement',/dsDecalGeo\(A,p,xa,ya,n,w\*k,h\*k,flip\)/.test(String(dsPlace)));
T_('wings mirror, text never flips',/kind==='icon'/.test(String(dsPlace))&&/'text','no'/.test(String((HOOK.fns.dsApply&&HOOK.fns.dsApply.base)||dsApply)));
console.log('v310: pass '+ok+' fail '+bad);
/* V3.11: çıkartma dünya matrisini kendisi güncellemeli (matrixAutoUpdate kapalı olunca hangar kutusu bozuluyordu) */
(function(){ const ok=!/matrixAutoUpdate=false/.test(String(dsPlace)); console.log('v311: pass '+(ok?1:0)+' fail '+(ok?0:1)); if(!ok) console.log('FAIL decal matrixAutoUpdate'); })();
