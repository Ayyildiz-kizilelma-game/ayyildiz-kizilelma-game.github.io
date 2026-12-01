let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.85: music library — every arrangement its own entry, playlist, four new menu themes */
const ids=SND_DEFS.filter(function(d){ return d.cat==='muzik'&&d.mk!=null; }).map(function(d){ return d.id; });
T_('13 arrangements in the library',ids.length===13,ids.length);
T_('new menu themes',[3,4,5,6].every(function(k){ return M2.menu[k]&&M2.menu[k].bpm>0&&!!SNDI['mus_menu_'+k]; }));
T_('names',SNDI.mus_menu_3.n.indexOf('Gök Vatan')===0&&SNDI.mus_menu_6.n.indexOf('Anadolu')===0);
SETTINGS.musList=undefined;
T_('default menu playlist: the new four',JSON.stringify(mkList('menu'))==='[3,4,5,6]',mkList('menu'));
T_('flight plays all three',mkList('calm').length===3);
const seen={}; for(let i=0;i<60;i++){ m2Pick('menu'); seen[MUS.v2.menu]=1; } T_('menu picks only from the playlist',Object.keys(seen).sort().join()==='3,4,5,6',Object.keys(seen));
mkToggle('menu',0); T_('add an old one',mkOn('menu',0)); mkToggle('menu',0); T_('take it out',!mkOn('menu',0));
SETTINGS.musList={menu:[5]}; mkToggle('menu',5); T_('last one stays',mkOn('menu',5)); SETTINGS.musList=undefined;
MUS.force={n:'menu',k:1}; m2Pick('menu'); T_('listening plays that exact one',MUS.v2.menu===1&&!MUS.force);
let er=null; try{ SND.cat='muzik'; syncSoundLib(); }catch(x){ er=x.stack; } T_('library renders',!er,er);
console.log('v285: pass '+ok+' fail '+bad);
