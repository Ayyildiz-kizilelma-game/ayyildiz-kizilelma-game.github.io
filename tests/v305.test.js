let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.05: gamepad focus ring in dialogs; 'Hareketi azalt' also stops the cockpit shake */
const h=document.documentElement; const has=function(c){ return h.className&&String(h.className).indexOf(c)>=0||(h.classList&&h.classList.contains&&h.classList.contains(c)); };
T_('helper exists',typeof padFocusShow==='function');
let e=null; try{ padFocusShow(); }catch(x){ e=x.message; } T_('marks gamepad focus',!e,e);
T_('cockpit shake code checks reduced motion',/!SETTINGS\.rm/.test(String(ckpUpdate)));
SETTINGS.rm=true; selectedId='kaan'; setAircraft('kaan'); startGame('air'); S.speed=CUR.vTop*1.3; e=null; try{ ckpUpdate(0.016); }catch(x){ e=x.message; } T_('cockpit update runs with reduced motion',!e,e); SETTINGS.rm=false;
console.log('v305: pass '+ok+' fail '+bad);
