let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.44: apronda insanlar */
['teknisyen','isaretci','pilot'].forEach(function(t){ const f=aiFigur(t); T_('figure '+t,f&&f.userData.kL&&f.userData.bR&&f.userData.ust&&f.userData.tur===t); });
T_('shared geometry',aiFigur('pilot').userData.ust.children[0].geometry===aiFigur('teknisyen').userData.ust.children[0].geometry);
T_('marshaller holds wands',aiFigur('isaretci').userData.kL.children.length===2&&aiFigur('pilot').userData.kL.children.length===1);
/* layout with a fake apron */
const kS=FS.S, kP=FS.pos, kF=FL.fleet, kL=SETTINGS.quality; FS.S=new THREE.Scene(); FL.fleet={id:'q'};
FS.pos=[]; for(let i=0;i<8;i++) FS.pos.push({x:i*30,z:-i*20,top:8,m:{user_id:'u'+i,son:i<3?new Date().toISOString():null,callsign:'P'+i}});
aiKur(); const n=function(k){ return AI.L.filter(function(q){ return q.is===k; }).length; };
T_('one marshaller',n('isaret')===1);
T_('technicians work and walk',n('calis')>0&&n('yuru')>0,[n('calis'),n('yuru')]);
T_('online pilots stand by their aircraft',n('pilot')===3,n('pilot'));
const before=AI.L.filter(function(q){ return q.is==='yuru'; }).map(function(q){ return q.f.position.x+','+q.f.position.z; }).join('|'); FS.t=1; aiAdim(0.5);
T_('walkers move',AI.L.filter(function(q){ return q.is==='yuru'; }).map(function(q){ return q.f.position.x+','+q.f.position.z; }).join('|')!==before);
aiTemizle(); T_('cleared',AI.L.length===0&&AI.G===null);
FS.S=kS; FS.pos=kP; FL.fleet=kF;
console.log('v344: pass '+ok+' fail '+bad);
