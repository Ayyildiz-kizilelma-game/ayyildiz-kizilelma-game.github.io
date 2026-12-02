let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.88: crossfade between pieces */
SETTINGS.musFade=undefined; T_('default 4 s',mgLen()===4); SETTINGS.musFade='kisa'; T_('short 1.5 s',mgLen()===1.5); SETTINGS.musFade='uzun'; T_('long 8 s',mgLen()===8); SETTINGS.musFade='normal';
const c=mgCurve(0,1,64), d=mgCurve(1,0,64); T_('rise from silence',c[0]<0.01&&Math.abs(c[63]-1)<1e-6); T_('fall to silence',Math.abs(d[0]-1)<1e-6&&d[63]<0.01);
let pw=0; for(let i=0;i<64;i++) pw=Math.max(pw,Math.abs(c[i]*c[i]+d[i]*d[i]-1)); T_('equal power',pw<0.01,pw);
T_('setting row',!!$('setMusFade'));
let er=null; try{ syncSettingsUI(); }catch(x){ er=x.stack; } T_('settings sync',!er,er);
console.log('v288: pass '+ok+' fail '+bad);
