let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.37: Kızıl Elma ve Gece harekât motorunda (H2) */
T_('both in the motor',!!hrmGet('kizilelma')&&!!hrmGet('gece')&&HRM.red.length===0,HRM.red);
T_('order: Kızıl Elma first',HRM.L.indexOf(hrmGet('kizilelma'))<HRM.L.indexOf(hrmGet('gece')));
T_('medals once each',MEDALS.filter(function(m){ return m[0]==='kizilelma'; }).length===1&&MEDALS.filter(function(m){ return m[0]==='gecekartali'; }).length===1);
/* old saves read as they are */
const p=accProfile(), keep=JSON.stringify(p.stats||{});
accSetProfile({stats:Object.assign({},p.stats,{camp:{k1:3,k2:2},gece:{g1:1}})});
T_('old Kızıl Elma stars kept',campStars('k1')===3&&hrmStars(hrmGet('kizilelma'),'k2')===2&&campDoneN()===2);
T_('old Gece stars kept',gpProg().g1===1&&hrmDoneN(hrmGet('gece'))===1);
T_('chapter 3 open after 2',campOpenIx(2)&&!campOpenIx(3));
T_('medal rule reads same keys',!MEDALS.find(function(m){ return m[0]==='kizilelma'; })[3](accProfile().stats));
const all={}; CAMP_CH.forEach(function(c){ all[c.id]=1; }); T_('medal rule passes when all done',MEDALS.find(function(m){ return m[0]==='kizilelma'; })[3]({camp:all}));
/* same mission ids as before (records, continue button) */
playMode('quick'); campStart(0); T_('mission id kept',DYN.cur&&DYN.cur.id==='camp_k1'&&/^Kızıl Elma 1: /.test(DYN.cur.name),DYN.cur&&DYN.cur.id);
T_('run bridge',CAMP.run===CAMP_CH[0]&&HRM.run.H===hrmGet('kizilelma'));
misGo(); T_('run cleared by other play',CAMP.run===null&&HRM.run===null);
/* ekran ve renk sınıfı tarayıcı denemesinde (sahte DOM'da sınıflar tutulmaz) */
T_('screen functions bridged',typeof gpOpen==='function'&&typeof campOpen==='function'&&typeof hrmAc==='function');
/* admin check */
T_('admin check: both in motor, clean',hrmDenetim().filter(function(r){ return r.motor&&!r.hatalar.length; }).length===2,hrmDenetim());
accSetProfile({stats:JSON.parse(keep)});
console.log('v337: pass '+ok+' fail '+bad);
