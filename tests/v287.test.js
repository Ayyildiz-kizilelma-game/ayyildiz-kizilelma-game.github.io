let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.87: odd meters (9/8, 7/8), kemençe, klarnet, tulum, bendir, kudüm; seven new pieces */
T_('menu 14, flight 7, combat 7',M2.menu.length===14&&M2.calm.length===7&&M2.combat.length===7,[M2.menu.length,M2.calm.length,M2.combat.length]);
T_('28 library entries',SND_DEFS.filter(function(d){ return d.cat==='muzik'&&d.mk!=null; }).length===28);
T_('zeybek 9 bars = 8 measures of 9/8',M2.menu[11].bars===9&&9*16===8*18);
T_('horon 7 bars = 16 measures of 7/8',M2.menu[12].bars===7&&7*16===16*7);
T_('roman 9 bars = 16 measures of 9/8',M2.menu[13].bars===9&&9*16===16*9);
MUS.force={n:'menu',k:12}; m2Pick('menu'); T_('loop length follows the piece',MUS_T.menu.bars===7);
MUS.force={n:'menu',k:5}; m2Pick('menu'); T_('back to 8 bars',MUS_T.menu.bars===8);
['iKemence','iKlarnet','iTulumDrone','iBendir','iKudum'].forEach(function(f){ T_('instrument '+f,typeof eval(f)==='function'); });
SETTINGS.musList=undefined; T_('new pieces in the default playlist',[11,12,13].every(function(k){ return mkOn('menu',k); })&&mkOn('calm',6)&&mkOn('combat',6));
T_('names',SNDI.mus_menu_11.n.indexOf('Zeybek')===0&&SNDI.mus_combat_6.n==='Mehter Savaş Marşı');
console.log('v287: pass '+ok+' fail '+bad);
