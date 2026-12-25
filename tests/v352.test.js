let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.52: dolu haritalar, kol uçuşu, Vecihi K-VI, müze */
playMode('quick');
['canakkale','ankara','kapadokya'].forEach(function(id){ const B=hmKur(id); T_(id+' dolgusu hatasız',!B.dolguHata,B.dolguHata&&B.dolguHata.message); T_(id+' köyleri',B.koyler.length>=6,B.koyler.length); T_(id+' trafiği',B.araba&&B.araba.length>10&&B.yolQ.length>1); });
T_('26 mayın feneri',HARITA.B.canakkale.fener&&HARITA.B.canakkale.nusret);
T_('tren',HARITA.B.ankara.tren&&HARITA.B.ankara.tren.q.L>9000,HARITA.B.ankara.tren&&HARITA.B.ankara.tren.q.L);
T_('atlar',HARITA.B.kapadokya.at&&HARITA.B.kapadokya.at.L.length>=26);
(function(){ const P=ANK.rw; let m=0; for(let z=P.z0-2200;z<P.z0;z+=50) m=Math.max(m,terrainH(P.x,z)-P.y); hmGit('ankara'); T_('pistin önü açık',m<70,m); T_('müze düz',Math.abs(terrainH(MUZE.x-30,MUZE.z)-terrainH(MUZE.x+30,MUZE.z))<0.6); GOST.L.vecihi.D.forEach(function(d){ if(d.p) T_('durak yerden yüksek '+d.ad,d.p[1]-terrainH(-52000+d.p[0],d.p[2])>45,d.p[1]-terrainH(-52000+d.p[0],d.p[2])); }); })();
T_('Vecihi listelerde yok',AC_ORDER.indexOf('vecihi')<0&&Object.keys(AIRCRAFT).indexOf('vecihi')<0&&!!AIRCRAFT.vecihi);
selectedId='kaan'; missionId='vecihi'; startGame('runway'); T_('Vecihi ile başlar',activeId==='vecihi'&&selectedId==='kaan'&&S.onGround,[activeId,selectedId]); T_('silah kapalı',silahKapali()); const f0=score; fireWeapon(); T_('kolsuz',GOST.on&&GOST.on.kolsuz&&!GOST.kol.some(function(k){ return k.g.visible; }));
enterHangar(); enterTitle(); T_('uçağına döner',activeId==='kaan',activeId);
missionId='gos_ankara'; startGame('air'); T_('serbest gösteri',GOST.on&&GOST.on.serbest&&GOST.kol.length>=4); const step=function(n){ for(let i=0;i<n;i++){ T+=0.05; gosAdim(0.05); } }; step(20);
T_('düzen değişir',kolKomut('elmas')&&KOL.duz==='elmas'&&KOL.coskun>0); step(120); T_('kanat yerine oturur',Math.abs(GOST.kol[2].o.x)<0.6&&GOST.kol[2].o.z>25,GOST.kol[2].o); T_('ay yıldız başlar',kolKomut('ayyildiz')&&KOL.fig.yol.length===3); T_('figür sürerken ikinci figür olmaz',!kolKomut('kalp')); step(Math.ceil((KOL.fig.s+0.2)/0.05)); T_('figür biter',!KOL.fig); T_('çizim dumanı',GOST.dum.ci>150,GOST.dum.ci); KOL.coskun=KOL_HEDEF; step(90); T_('coşku dolunca biter',M.done);
missionId='free'; HARITA.sec='ada'; enterHangar(); enterTitle(); startGame('air'); T_('adada silah açık',!silahKapali());
console.log('v352: pass '+ok+' fail '+bad);
