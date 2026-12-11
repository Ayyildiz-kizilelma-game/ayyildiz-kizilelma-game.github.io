let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.33: filo rengi ve kupalar */
T_('eight colours',FS_RENK.length===8&&FS_RENK.every(function(q){ return /^#[0-9a-f]{6}$/.test(q[0]); }));
const kf=FL.fleet; FL.fleet={id:'t1',renk:'#1f4fbf'}; T_('fleet colour from the server',fsRenk()==='#1f4fbf');
FL.fleet={id:'t1',renk:'#123456'}; T_('unknown colour falls back to red',fsRenk()==='#e30a17');
T_('trophy tiers',fsTier(9999)===null&&fsTier(10000)==='bronz'&&fsTier(25000)==='gumus'&&fsTier(50000)==='altin');
FL.fleet={id:'t2'}; FS.hist=[{hafta:'2026-11-23',tp:52000},{hafta:'2026-11-16',tp:8000},{hafta:lbWeekId(),tp:60000}];
const K=fsKupalar(); T_('trophies skip weak weeks and the running week',K.length===1&&K[0].t==='altin',K);
FS.hist=null; FL.fleet=kf;
T_('shade keeps a colour',/^#[0-9a-f]{6}$/.test(fsShade('#1f4fbf',0.5)));
console.log('v333: pass '+ok+' fail '+bad);
