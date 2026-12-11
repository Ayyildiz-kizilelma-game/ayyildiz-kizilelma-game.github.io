let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.31: telefon düğmeleri ve araç kamerası */
T_('helicopter phone buttons',typeof hoTouchUI==='function'&&typeof hoHookAct==='function');
let okh=true; try{ hoTouchUI(); }catch(e){ okh=false; } T_('helicopter buttons safe outside the helicopter',okh);
const m0=WALK.mode, p0=WALK.pitch, c0=WALK.cy; WALK.mode='car'; WALK.lookT=-99; walkLook(10,0); T_('looking around is remembered',WALK.lookT===T);
walkLook(0,-400); T_('car camera can swing high',WALK.pitch>=0.89,WALK.pitch); walkLook(0,800); T_('car camera can go low',WALK.pitch<=-1.19,WALK.pitch);
WALK.mode=m0; WALK.pitch=p0; WALK.cy=c0;
console.log('v331: pass '+ok+' fail '+bad);
