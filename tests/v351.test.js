let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.51: ayarların kalıcılığı, telefon netliği, duraklatma ekranı, motor sesi, yer müzikleri */
T_('kayıt açıldıktan sonra yazılır',AYAR.hazir===true);
(function(){ const k=stGet('kaan-sim-settings'); AYAR.hazir=false; SETTINGS.deneme=1; saveSettings(); T_('loadStore öncesi kayıt bozulmaz',stGet('kaan-sim-settings')===k); AYAR.hazir=true; saveSettings(); T_('sonra yazılır',/deneme/.test(stGet('kaan-sim-settings')||'')); delete SETTINGS.deneme; saveSettings(); })();
T_('gürültü işlevleri tam',['gvn','gfbm','geg','gh21'].every(function(n){ return new RegExp(n+'\\(vec2 p\\)').test(GV_N3); }));
T_('gvNu',gvNu({}).gvNt===GV_NT);
T_('jet sesi yumuşak',SND_JET.type==='triangle'&&SND_JET.lp0+SND_JET.lpK<600&&SND_PROP.type==='triangle');
(function(){ const t0=MOTS.thr; S.throttle=0.6; S.ab=false; MOTS.thr=0.6; MOTS.t=12; MOTS.k=1; for(let i=0;i<200;i++){ MOTS.now=(performance.now()/1000)-0.1; motAdim(); } T_('sabit gazda ses çekilir',MOTS.k<0.7,MOTS.k); S.throttle=1; for(let i=0;i<20;i++){ MOTS.now=(performance.now()/1000)-0.1; motAdim(); } T_('gaz artınca geri gelir',MOTS.k>0.85,MOTS.k); MOTS.thr=t0; })();
T_('yer müzikleri',['saygi','baskent','anadolu'].every(function(n){ return MUS_T[n]&&M2[n].length===2&&SNDI['mus_'+n+'_1']; }));
missionId='free'; HARITA.sec='ada'; startGame('air'); pauseGame(); T_('duraklatıldı',state==='paused'); T_('yer adı',/Ay Yıldız Adası/.test(pzYerAd())); wxSet('fog'); T_('hava seçimi',SETTINGS.wx==='fog'); wxSet('clear'); pzTekrar(); T_('baştan başla',state==='play'&&score===0); enterHangar();
console.log('v351: pass '+ok+' fail '+bad);
