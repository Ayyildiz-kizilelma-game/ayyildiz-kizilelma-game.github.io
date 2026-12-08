let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.02: land and sea missions — vehicle guns reach their targets (range finder, swept hits), mission vehicles do not pile up, every mission can be won */
playMode('quick'); AC_ORDER.forEach(function(id){ displays[id].ox=0; displays[id].oz=0; displays[id].len=12; }); enterHangar();
const veh=function(){ return WALK.mode==='car'?WALK.car:WALK.mode==='boat'?BOAT.cur:null; };
/* real shots, aimed only by the direction the gun points */
const shoot=function(id,dist,off){ hmStart(id); const v=veh(), t=HTGT[0]; if(t.mv) t.mv=null; for(let i=0;i<4;i++) walkUpdate(0.05);
  const put=function(){ v.x=t.pos.x+off; v.z=t.pos.z+dist; v.h=0; v.v=0; WALK.cy=0; WALK.pitch=0; }; put(); for(let i=0;i<4;i++) walkUpdate(0.05); put(); let n=0;
  for(;n<40&&t.alive;n++){ if(v.cd!=null) v.cd=0; if(WALK.mode==='car') vehFire(); else boatFire(v); for(let s=0;s<40;s++){ vehWeaponsStep(0.05); if(!t.alive) break; } }
  const r=!t.alive; hmQuit(); return r; };
T_('Pars hits a range target at 150 m',shoot('g_poligon',150,0));
T_('Pars hits a range target at 500 m',shoot('g_poligon',500,0));
T_('Pars misses when pointed away (no auto-aim beyond 3°)',!shoot('g_poligon',300,60));
T_('corvet gun hits a raft at 300 m',shoot('s_korvet',300,0));
T_('corvet gun hits a raft at 900 m',shoot('s_korvet',900,0));
T_('patrol boat sinks the smuggler at 200 m',shoot('s_kacakci',200,0));
T_('Altay hits a convoy attacker',shoot('g_konvoy',200,0));
/* every mission to the end, twice: nothing piles up */
const run=function(id){ hmStart(id); let g=0;
  while(HM.on&&!HM.ended&&g++<20){ const o=hmCur(), v=veh(); if(!o) break; if(o.t==='cp'&&v){ v.x=o.x; v.z=o.z; if(v.v!=null) v.v=0; }
    if(o.t==='kill') HTGT.forEach(function(t){ if(t.alive) hoBlast(t.pos.clone(),14,3); });
    for(let k=0;k<3;k++){ walkUpdate(0.05); vehWeaponsStep(0.05); hmStep(0.05); } }
  const w=HM.ended&&$('hmEndT').textContent==='GÖREV TAMAMLANDI'; hmQuit(); return w; };
GVMIS.forEach(function(M){ T_(M.id+' can be won',run(M.id)); });
const c1=[VEHS.length,BOATS.length,SHIPDECKS.length,scene.children.length];
GVMIS.forEach(function(M){ run(M.id); });
const c2=[VEHS.length,BOATS.length,SHIPDECKS.length,scene.children.length];
T_('no vehicles or objects pile up',c1.join()===c2.join(),[c1,c2]);
console.log('v302: pass '+ok+' fail '+bad);
