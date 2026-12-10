let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.27: Rekorlar → İstatistik · En iyiler; Sezon sayfası */
T_('best-times block',typeof pcBest==='function'&&/En iyiler/.test(pcBest()));
const keep=RECORDS; RECORDS={kaan:{best:84.2,score:1200}}; T_('best times show a row',/KAAN|kaan/i.test(pcBest())&&/01:24/.test(pcBest()),pcBest().slice(0,200)); RECORDS=keep;
T_('season page wraps szOpen',HOOK.fns.szOpen.layers.some(function(L){ return L.id==='ekran/sezon-sayfasi#_szp'; }));
const S1=SEZONLAR.find(function(s){ return s.id==='s1'; }), D=szpDiff(S1); T_('premium adds paints and emblems',/kaplama/.test(D.pre)&&/amblem/.test(D.pre),D);
const S0=SEZONLAR.find(function(s){ return s.hazirlik; }); T_('preparation season: premium comes later',/İlk sezonla/.test(szpDiff(S0).pre));
T_('reward cell text',/TP/.test(szpRw({tp:50}))&&/Amblem/.test(szpRw({emb:S1.emb[0][0]}))&&/szp-sw/.test(szpRw({boya:S1.boya[0].id})));
console.log('v327: pass '+ok+' fail '+bad);
