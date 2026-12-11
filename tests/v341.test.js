let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.41: üs geliştirme */
T_('nine steps to level 10',US_SEV.length===9&&US_SEV.every(function(q,i){ return i===0||q[0]>US_SEV[i-1][0]&&q[1]>US_SEV[i-1][1]; }));
/* sunucudaki diziler (supabase/us-gelistirme.sql) — biri değişirse bu test de değişmeli */
const bed=[500,1000,2000,3500,5000,7500,10000,14000,20000], ger=[20000,50000,100000,180000,300000,450000,650000,900000,1200000];
T_('server costs equal client',JSON.stringify(bed)===JSON.stringify(US_SEV.map(function(q){ return q[0]; })),bed);
T_('server TP equal client',JSON.stringify(ger)===JSON.stringify(US_SEV.map(function(q){ return q[1]; })),ger);
const kf=FL.fleet; FL.fleet={id:'q',us_seviye:3,kasa:1600}; FS.hist=[{tp:60000},{tp:54694}]; USG.kayit=null;
T_('level read',usSev()===3&&usKasa()===1600);
T_('fleet TP from history',usTp()===114694);
T_('next is fuel tanks',usSonraki()[2]==='Yakıt tankları');
T_('not ready without enough Akçe',!usHazir());
FL.fleet.kasa=2000; T_('ready when both met',usHazir());
FL.fleet.us_seviye=10; T_('top level has no next',usSonraki()===null&&!usHazir());
FL.fleet.us_seviye=99; T_('clamped',usSev()===10);
FL.fleet={id:'q'}; T_('defaults',usSev()===1&&usKasa()===0);
USG.kayit=[{tp_toplam:500000}]; T_('server total wins',usTp()===500000); USG.kayit=null;
FL.fleet=kf; FS.hist=null;
T_('no clash with Üs screen state',typeof US!=='undefined'&&US!==USG);
console.log('v341: pass '+ok+' fail '+bad);
