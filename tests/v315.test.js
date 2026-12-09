let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.15: Hava/Deniz/Kara geçişinde kamera atlar; Fabrika eski kütüphane boyasını da siler; şerit görseli boyayla yenilenir */
const has=function(fn,id){ return !!(HOOK.fns[fn]&&HOOK.fns[fn].layers.some(function(L){ return L.id===id; })); };
T_('camera jumps between bases',has('menuCam','ekran/hangar-c#_hcJump'));
T_('strip picture follows the paint',has('liveryRefresh','ekran/hangar-c#_hctLiv'));
LIV.data.hurjet={color:'#c8102e'}; livSave(); selectedId='hurjet';
try{ paintSet('hurjet','std'); }catch(e){}
T_('Fabrika clears the old library paint',!LIV.data.hurjet&&!(JSON.parse(stGet('ayy-livery')||'{}').hurjet),[LIV.data.hurjet,stGet('ayy-livery')]);
selectedId='kaan';
console.log('v315: pass '+ok+' fail '+bad);
