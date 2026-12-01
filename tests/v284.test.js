let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.84: base screen buttons go to different places; UÇ flies or starts the first lesson; hangar arrows; Ses 2.0 */
const P=accProfile(); P.lic2={}; P.rank=0; playMode('career'); try{ stSet('ayy-school','{}'); }catch(e){}
NAV.level='root'; navRender();
let pl=usFlyPlan(); T_('no licence: UÇ starts the first lesson',!!pl.lesson&&pl.lesson.id==='kalkis',pl);
T_('label says lesson',/EĞİTİM/.test($('usFly').innerHTML)&&/Kalkış/.test($('usFly').innerHTML));
P.lic2={pilot:Date.now()}; selectedId='kaan'; pl=usFlyPlan(); T_('locked choice: flies the best open aircraft',pl.id==='hurkus',pl);
P.lic2={pilot:1,jet:1,savas:1}; P.rank=9; pl=usFlyPlan(); T_('open choice: flies it',pl.id==='kaan',pl);
const h=$('usSide').innerHTML; T_('İkmal has its own action',/data-us="us_ikmal"/.test(h)&&/data-us="us_daily"/.test(h)); T_('tasks go to the career page',/data-us="career"/.test(h));
let er=null; try{ titleAct('us_ikmal'); }catch(x){ er=x.stack; } T_('İkmal window: only the crate',!er&&/İkmal sandığı/.test($('odBody').innerHTML)&&!/Hafta/.test($('odBody').innerHTML),er);
try{ odOpen(); }catch(x){ er=x.stack; } T_('both when asked',!er&&/Hafta/.test($('odBody').innerHTML)&&/İkmal sandığı/.test($('odBody').innerHTML),er);
T_('hangar arrows on the strip',!!$('acStripW'));
['ui_coin','ui_reward','ui_open'].forEach(function(id){ T_('new sound '+id,!!SNDI[id]&&typeof SNDI[id].gen==='function'); });
T_('three or more arrangements per theme (V2.85: menu has 7)',['menu','calm','combat'].every(function(n){ return M2[n].length>=3&&M2[n].every(function(v){ return v&&v.bpm>0&&typeof v.tick==='function'; }); }));
T_('themes are 8 bars',MUS_T.menu.bars===8&&MUS_T.calm.bars===8&&MUS_T.combat.bars===8);
const seen={}; for(let i=0;i<40;i++){ m2Pick('calm'); seen[MUS.v2.calm]=1; } T_('arrangements change',Object.keys(seen).length===M2.calm.length,seen);
let last=-1, same=0; for(let i=0;i<20;i++){ m2Pick('calm'); if(MUS.v2.calm===last) same++; last=MUS.v2.calm; } T_('never the same twice in a row',same===0);
T_('bus defaults',busVol('ui')===0.6&&busVol('sfx')===0.85||(SETTINGS.vol&&Object.keys(SETTINGS.vol).length>0));
console.log('v284: pass '+ok+' fail '+bad);
