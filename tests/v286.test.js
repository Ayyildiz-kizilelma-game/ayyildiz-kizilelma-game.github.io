let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.86: eight new pieces with keman, kanun, ud, gitar, elektro saz */
T_('menu has 11+',M2.menu.length>=11); T_('flight has 5+',M2.calm.length>=5); T_('combat has 5+',M2.combat.length>=5);
const ids=SND_DEFS.filter(function(d){ return d.cat==='muzik'&&d.mk!=null; }); T_('21+ library entries',ids.length>=21,ids.length);
T_('names',SNDI.mus_menu_7.n.indexOf('Kanun')===0&&SNDI.mus_menu_10.n.indexOf('Halay')===0&&SNDI.mus_combat_3.n==='Anadolu Rock');
['iKeman','iKanun','iUd','iGitar','iRock','iStrum'].forEach(function(f){ T_('instrument '+f,typeof eval(f)==='function'); });
SETTINGS.musList=undefined; T_('new menu pieces play by default',[7,8,9,10].every(function(k){ return mkOn('menu',k); })&&[3,4].every(function(k){ return mkOn('calm',k)&&mkOn('combat',k); }));
let er=null; try{ AC=null; ['menu','calm','combat'].forEach(function(n){ M2[n].forEach(function(V,k){ if(!V||!(V.bpm>40)||typeof V.tick!=='function') throw new Error(n+k); }); }); }catch(x){ er=x.message; } T_('every piece well formed',!er,er);
console.log('v286: pass '+ok+' fail '+bad);
