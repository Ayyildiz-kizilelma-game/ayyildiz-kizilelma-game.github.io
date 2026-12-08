let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.94 — canlı deneme düzeltmeleri */
/* 1) hangardan art arda kara aracı başlatınca araçlar birikmez */
let err=null, n0=0, n2=0;
try{ vehStart({g:'kara',id:'altay'}); n0=VEHS.length; vehStart({g:'kara',id:'pars'}); vehStart({g:'kara',id:'kirpi'}); n2=VEHS.length; }catch(e){ err=e; }
T_('kara aracı başlatma hatasız',!err,err&&err.message);
if(!err) T_('önceki hangar aracı silinir (araç sayısı sabit)',n2===n0,n0+' → '+n2);
/* 2) "Yakıt dolu" bir kez: depo %97'nin üstündeyken ikmal başlamaz */
const msgs=[]; const t0=toast; toast=function(m){ msgs.push(m); };
const keep={g:S.onGround,sp:S.speed,th:S.throttle,f:S.fuel,p:S.pos.clone()}, lz=landZone; landZone=function(){ return true; };
const st0=state; state='play'; S.crashed=false; S.onGround=true; S.speed=0; S.throttle=0; DMG.refuelMsg=false;
S.fuel=0.99; for(let i=0;i<20;i++) update(0.05);
T_('depo %99 iken ikmal mesajı yok',msgs.filter(function(m){ return /ikmal|dolu/.test(m); }).length===0,msgs.join(' | '));
S.fuel=0.5; for(let i=0;i<600&&S.fuel<1;i++){ S.onGround=true; S.speed=0; S.throttle=0; update(0.05); }
for(let k=0;k<3;k++){ S.fuel=0.995; for(let i=0;i<20;i++){ S.onGround=true; S.speed=0; S.throttle=0; update(0.05); } }
const dolu=msgs.filter(function(m){ return /Yakıt dolu/.test(m); }).length;
T_('"Yakıt dolu" tek kez',dolu===1,'kez: '+dolu+' · '+msgs.join(' | '));
toast=t0; landZone=lz; state=st0; S.onGround=keep.g; S.speed=keep.sp; S.throttle=keep.th; S.fuel=keep.f; S.pos.copy(keep.p);
/* 3) çevre çekiminde su kendi çekilen görüntüsünü yansıtmaz */
T_('çekimden sonra suyun yansıması geri konur',(function(){ if(!GVP.water) return true; const e=GVP.water.envMap; try{ gvCapture(); }catch(x){} return GVP.water.envMap===e||GVP.water.envMap===gvWaterEnv(); })());
console.log('v294: pass '+ok+' fail '+bad);
