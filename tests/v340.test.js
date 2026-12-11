let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.40: apronda hava durumu + kalkış gösterisi */
const d=new Date(2026,11,11); T_('same day, same fleet, same weather',fhGun('f1',d)===fhGun('f1',new Date(2026,11,11,23,0)));
const say=function(ay,fid){ const c={acik:0,yagmur:0,sis:0,kar:0}; for(let g=1;g<=28;g++) for(let k=0;k<10;k++) c[fhGun(fid+k,new Date(2026,ay,g))]++; return c; };
const kis=say(0,'f'), yaz=say(6,'f');
T_('snow only in winter',kis.kar>0&&yaz.kar===0,[kis,yaz]);
T_('mostly clear in summer',yaz.acik>yaz.yagmur+yaz.sis,yaz);
T_('rain and fog happen',yaz.yagmur>0&&yaz.sis>0);
FS.havaF='sis'; T_('forced weather (test)',fhSec()==='sis'); FS.havaF=null;
const k=SETTINGS.fsHava; SETTINGS.fsHava=false; T_('off means clear',fhSec()==='acik'); SETTINGS.fsHava=k;
T_('names',FH_AD.yagmur&&FH_AD.kar&&FH_AD.sis);
['fsApplyTod','fsLife','fsCelebrate','fsShow','fsHide'].forEach(function(n){ T_('hook '+n,HOOK.fns[n]&&HOOK.fns[n].layers.some(function(L){ return /filo-hava/.test(L.id); })); });
T_('takeoff stop is safe when idle',(fhKalkisBitir(),FH.kalk===null));
console.log('v340: pass '+ok+' fail '+bad);
