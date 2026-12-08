let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.03: ship landing lesson — a helicopter coming down over a moving deck keeps pace with the ship and lands; the target ship is marked; the wrong ship is named */
playMode('quick'); AC_ORDER.forEach(function(id){ displays[id].ox=0; displays[id].oz=0; displays[id].len=12; }); enterHangar(); startWalk(); buildHelis();
const pos={x:-2600,z:-3700}, md={x:0,z:0,y:6,r:7.5,local:new THREE.Vector3(0,6,0),g:{updateMatrixWorld:function(){},localToWorld:function(v){ v.x+=pos.x; v.z+=pos.z; return v; }},mover:{}, name:'Devriye korveti'}; SHIPDECKS.push(md);
decksStep(); decksStep();
const H=HELI.list[0]; heliBoard(H); H.rpm=1; H.ground=false; H.x=md.x+3; H.z=md.z; H.y=md.y+12; H.vx=H.vz=0; H.vy=0;
keys.KeyF=true; let i=0; for(;i<400&&!H.ground&&H.crashT<=0;i++){ pos.x+=0.3; decksStep(); walkUpdate(0.05); } keys.KeyF=false;
T_('lands on the moving deck while the ship sails 6 m/s',H.ground&&H.crashT<=0&&Math.hypot(H.x-md.x,H.z-md.z)<md.r&&Math.abs(H.y-md.y)<0.5,{g:H.ground,c:H.crashT,d:Math.hypot(H.x-md.x,H.z-md.z),y:H.y,steps:i});
/* far away from the ship: no pull */
H.ground=false; H.x=md.x+200; H.y=md.y+10; const x0=H.x; pos.x+=0; decksStep(); pos.x+=5; decksStep(); heliStep(0.05); T_('no pull far from the ship',Math.abs(H.x-x0)<1,H.x-x0);
/* lesson helpers */
const L=LESSONS.find(function(l){ return l.id==='gemi'; });
T_('target deck: the patrol corvette',L.steps[2].deck(H)===md);
let msg=''; const _t=toast; toast=function(m){ msg=m; return _t.apply(this,arguments); }; SCH.wrongT=null;
schWrongDeck({mover:{K:{n:'Ada sınıfı korvet'}}},function(d){ return d.mover&&!d.mover.K; },'yanlış gemi'); T_('wrong ship is named',msg==='yanlış gemi',msg); toast=_t;
console.log('v303: pass '+ok+' fail '+bad);
