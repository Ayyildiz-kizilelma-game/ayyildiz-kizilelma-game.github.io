let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.34: üs görünümü */
T_('three look groups with eight choices',['hangar','isik','platform'].every(function(k){ return FS_GOR[k].length===8; }));
const kf=FL.fleet; FL.fleet={id:'g1',gorunum:{hangar:'#c9ccd0',isik:'filo',platform:'#zzz'},renk:'#1d8a4a'};
T_('hangar colour from the fleet',fsGor('hangar')==='#c9ccd0');
T_('light can follow the fleet colour',fsIsik()==='#1d8a4a');
T_('bad platform colour falls back',fsGor('platform')==='#1d2228');
FL.fleet={id:'g2'}; T_('defaults',fsGor('hangar')==='#4a5058'&&fsIsik()==='#fff2d6');
FL.fleet=kf;
console.log('v334: pass '+ok+' fail '+bad);
