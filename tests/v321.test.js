let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.21: gece görüşü kamera bölmesinde; termal gece de görünür; mesafeye göre doku çözünürlüğü */
TOD.nightK=1;
const visFilter_=HOOK.fns.visFilter?HOOK.fns.visFilter.base:visFilter, eoirFilter_=HOOK.fns.eoirFilter?HOOK.fns.eoirFilter.base:eoirFilter;   /* V3.22: CSS path kept under the shader pass */
const br=function(f){ const m=/brightness\(([\d.]+)\)/.exec(f); return m?+m[1]:0; };
T_('thermal brightens at night',br(visFilter_('flir'))>2&&br(visFilter_('flirb'))>2,[visFilter_('flir'),visFilter_('flirb')]);
TOD.nightK=0; T_('thermal by day as before',br(visFilter_('flir'))<=1.01,visFilter_('flir'));
T_('pod camera keeps night vision',/visFilter\(v\)/.test(String(eoirFilter_))&&/visFilter\(v==='flirb'/.test(String(eoirFilter_)));
T_('visApply leaves the pod camera filter alone',/eoirOn\(\)/.test(String(visApply)));
/* level choice with hysteresis */
const e={cls:'def',lv:1};
T_('near stays full',txlWant(e,20)===1);
T_('mid distance → half',txlWant(e,100)===0.5);
T_('far → quarter',txlWant(e,500)===0.25);
e.lv=0.5; T_('just inside the border does not flip back',txlWant(e,38)===0.5);
T_('clearly closer goes back to full',txlWant(e,30)===1);
const s={cls:'ship',lv:1}; T_('ships keep full longer',txlWant(s,120)===1&&txlWant(s,300)===0.5&&txlWant(s,600)===0.25);
/* a swap keeps the sharing watchdog in step */
const t={version:3, image:{width:2048,height:256}, userData:{}, set needsUpdate(v){ if(v) this.version++; }};
const small={width:512,height:64}, en={t:t, full:t.image, c:{0.25:small}, lv:1, v:3};
const link={canon:t, cv:3}; TXS.links.push(link);
txlSet(en,0.25); T_('swap shows the small copy',t.image===small&&en.lv===0.25&&en.v===t.version);
T_('watchdog link updated',link.cv===t.version); TXS.links.splice(TXS.links.indexOf(link),1);
T_('kill switch exists',/texLod===false/.test(String(txlOff)));
T_('cullStep runs the job',HOOK.fns.cullStep.layers.some(function(L){ return L.id==='performans/doku-mesafe#_txlCull'; }));
console.log('v321: pass '+ok+' fail '+bad);
