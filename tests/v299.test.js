let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V2.99: licences — a licence that waited for its prerequisite follows it; licence TP counts after quick play */
const P=accProfile(); P.stats=P.stats||{}; P.lic2={}; P.stats.lic2={}; P.stats.licp={}; P.xp=0; P.rank=0; playMode('career');
const fakeLesson=function(id){ SCH.cur=LESSONS.find(function(L){return L.id===id;})||{id:id,veh:'air',xp:0,lic:'pilot'}; SCH.on=true; try{ schEnd(true); }catch(e){ console.log('schEnd err',id,e.message); } SCH.on=false; };
const reset=function(keys){ const p=licProfile(), l=Object.assign({},p.lic2), pr=Object.assign({},licProg()); keys.forEach(function(k){ delete l[k]; delete pr[k]; }); P.lic2=l; accSetProfile({lic2:l,stats:Object.assign({},p.stats,{lic2:l,licp:pr})}); };
T_('kaan locked',rankLocked('kaan'));
['x_jet_kalkis','silah','ruzgar'].forEach(fakeLesson); T_('jet not without pilot',!licProfile().lic2.jet);
['kalkis','tur','inis'].forEach(fakeLesson); T_('pilot granted',!!licProfile().lic2.pilot);
T_('jet follows pilot (lessons)',!!licProfile().lic2.jet,licProfile().lic2);
/* the same through the pilot exam */
reset(['pilot','jet']); ['x_jet_kalkis','silah','ruzgar'].forEach(fakeLesson); T_('jet waits again',!licProfile().lic2.jet);
const pp=licProfile().stats.licp; delete pp.pilot; EXAM.on=true; EXAM.id='pilot'; EXAM.i=0; examPass(); T_('pilot by exam',!!licProfile().lic2.pilot); T_('jet follows pilot (exam)',!!licProfile().lic2.jet,licProfile().lic2);
/* quick play */
reset(['heli']); playMode('quick'); const x1=accProfile().xp; ['hover','sapan','gemi'].forEach(fakeLesson); T_('heli granted in quick',!!licProfile().lic2.heli); T_('quick: licence TP kept',accProfile().xp-x1>=LIC2.heli.xp,accProfile().xp-x1); T_('mode back to quick',PLAY.mode==='quick'); playMode('career');
/* exam licence TP given once (lessons also count as missions) */
reset(['iha']); let lic=0; const _ca=careerAdd; careerAdd=function(a,b,c){ if(c===LIC2.iha.n) lic++; return _ca.apply(this,arguments); };
EXAM.on=true; EXAM.id='iha'; EXAM.i=0; fakeLesson('x_iha_kalkis'); EXAM.i=1; EXAM.on=true; fakeLesson('x_iha_inis'); careerAdd=_ca;
T_('iha granted by exam',!!licProfile().lic2.iha); T_('licence TP once',lic===1,lic);
console.log('v299',ok,'ok',bad,'bad'); if(bad) process.exitCode=1;
