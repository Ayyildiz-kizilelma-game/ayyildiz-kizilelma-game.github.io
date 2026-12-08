let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.01: phone held upright — the weapon bar sits above the stick and fire buttons; performance steps say one line */
INV.gp=4; INV.bzd=4;
TLAY.ok=false; TLAY.L=430; TLAY.R=230; TLAY.top=600; TLAY.W=412;
let e=null; try{ hudWeapons(206,915,true); }catch(x){ e=x.message; } T_('draws',!e,e);
T_('panel above the controls',WPANEL&&WPANEL.y+WPANEL.h<=600,WPANEL);
T_('panel inside the screen',WPANEL&&WPANEL.x>=0&&WPANEL.x+WPANEL.w<=412,WPANEL);
TLAY.ok=true; TLAY.L=180; TLAY.R=700; TLAY.top=250; hudWeapons(450,416,true); T_('landscape: bar at the bottom between',WPANEL&&WPANEL.y>300&&WPANEL.x>=176,WPANEL);
/* performance steps */
let n=0; const _t=toast; toast=function(m){ if(/Akıcılık|ısındığı/.test(m)) n++; return _t.apply(this,arguments); };
PERF2.lvl=0; PERF2.told=0; PERF2.toldT=undefined; SETTINGS.autoPerf=true; state='play'; SETTINGS.res='low';
for(let i=0;i<3;i++){ PERF.fps=10; PERF2.bad=3; try{ perfLadder(); }catch(x){ console.log('ladder',x.message); } }
T_('three steps taken',PERF2.lvl===3,PERF2.lvl);
T_('one message for quick steps',n===1,n); toast=_t;
console.log('v301: pass '+ok+' fail '+bad);
