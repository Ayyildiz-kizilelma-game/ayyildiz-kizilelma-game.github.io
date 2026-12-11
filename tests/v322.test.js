let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.22: kilit nedeni kartta, menü bildirimi, gece görüşü gölgelendiricide, müzik tamponu, kısa kart */
const heli=CAMP_CH.find(function(c){ return c.heli; });
const keepMode=PLAY.mode, keepRL=SETTINGS.rankLocks; PLAY.mode='career'; SETTINGS.rankLocks=true;
const w=hrkWhy(heli); T_('heli chapter without licence says why',!!w&&/Helikopter/.test(w.t)&&w.lic==='heli',w);
SETTINGS.rankLocks=false; T_('no reason when locks are off',hrkWhy(heli)===null); PLAY.mode=keepMode; SETTINGS.rankLocks=keepRL;
/* V3.37: kilit kartı harekât motorunda */
PLAY.mode='career'; SETTINGS.rankLocks=true; const hw=hrmNeden(Object.assign({},hrmGet('kizilelma'),{sira:false}),heli.ix); T_('lock UI on Kızıl Elma (motor)',!!hw&&hw.tur==='belge'&&/Helikopter/.test(hw.t)&&hw.lic==='heli',hw); PLAY.mode=keepMode; SETTINGS.rankLocks=keepRL;
const ks=state; state='menu'; const n=msgs.length; toast('deneme menü'); T_('menu toast not left for the flight HUD',msgs.length===n); state=ks;
T_('menu toast bar function',typeof mtoastShow==='function');
WX.vis='nvg'; WX.visOn='nvg'; TOD.nightK=1; let p=vissParams(); T_('nvg in shader',p.mode===1&&p.gain>3,p);
WX.visOn='flir'; p=vissParams(); T_('thermal at night lifts dark ground',p.mode===2&&p.gam<0.6&&p.gain>3,p);
WX.visOn='off'; WX.vis='off'; p=vissParams(); T_('no pass when vision is off',p.mode===0);
T_('no CSS filter while the shader path works',vissOn()===false||visFilter('nvg')==='');
T_('render pass is outermost-ish',HOOK.fns.renderFrame.layers.some(function(L){ return L.id==='performans/gorus-gecisi#_vsRF'; }));
const mob=DEV.mobile; DEV.mobile=true; T_('phones write music further ahead',musAhead()>=0.5); DEV.mobile=false; T_('desktop lead',musAhead()<=0.3); DEV.mobile=mob;
T_('short line for Filo',/30 kişiye/.test(kkShort('c_filo','x')));
const sh=kkShort('zz','Bu uzun bir açıklama cümlesidir ve kart için biraz fazla uzun kalır, kesilmesi gerekir. İkinci cümle.');
T_('fallback short line is one line long',sh.length<=60,sh);
console.log('v322: pass '+ok+' fail '+bad);
