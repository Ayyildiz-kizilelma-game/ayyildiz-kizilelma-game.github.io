let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.25: Müze Mağaza — tek isim satırı, maket turunda ortalı ve uzun bakış */
T_('tour holds at the vitrine at least 2 s',MZ_FLY.hold-MZ_FLY.go>=2);
T_('tour order',MZ_FLY.go<MZ_FLY.hold&&MZ_FLY.hold<MZ_FLY.end);
T_('full look at the model while holding',mzFlyW((MZ_FLY.go+MZ_FLY.hold)/2)===1);
T_('name line writer exists',typeof mzPlaque==='function');
T_('name line without UI is safe',(function(){ const u=MZ.ui; MZ.ui=null; try{ mzPlaque('air','kaan',true); return true; }catch(e){ return false; } finally{ MZ.ui=u; } })());
console.log('v325: pass '+ok+' fail '+bad);
