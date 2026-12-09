let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.19: düzenleme modu ve Boya alt sekmeleri */
const has=function(fn,id){ return !!(HOOK.fns[fn]&&HOOK.fns[fn].layers.some(function(L){ return L.id===id; })); };
T_('edit mode follows the open tab',has('hdrOpen','ekran/hangar-c#_hcEdit'));
T_('paint sub-tabs',has('paintUI','ekran/hangar-c#_hcSub')&&HC_SUBS.map(function(x){ return x[1]; }).join()==='Boya,Tasarım,Serbest');
HC.sub='yok'; try{ hcSub('yok'); }catch(e){} T_('unknown sub-tab falls back to Boya',HC.sub==='boya');
try{ hcSub('ser'); }catch(e){} T_('sub-tab remembered',stGet('ayy-hc-sub')==='ser'); hcSub('boya');
const f=hcFree(); T_('vehicle centred below the top buttons',f.ny<=1&&f.ny>=-1,f);
console.log('v319: pass '+ok+' fail '+bad);
