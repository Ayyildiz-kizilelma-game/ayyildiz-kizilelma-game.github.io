let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.50: ayrı ve seçilebilir haritalar, gösteri uçuşları, filo sekmeleri, mağaza akordeonu, klasik sürüm */
T_('dört harita',HARITA.L.join()==='ada,kapadokya,canakkale,ankara',HARITA.L);
T_('başlangıçta ada',HARITA.id==='ada'&&hmB()===null);
HARITA.L.slice(1).forEach(function(id){ const B=hmKur(id); T_(id+' kuruldu',B.built&&B.root&&B.tiles.length>20,B.tiles.length); T_(id+' yükseklik',Array.prototype.every.call(B.H,isFinite)); T_(id+' haritalar uzak',HARITA.L.slice(1).every(function(o){ const A=HARITA.B[o]; return o===id||Math.hypot(A.cx-B.cx,A.cz-B.cz)>45000; })&&Math.hypot(B.cx,B.cz)>45000);
  hmGit(id); T_(id+' tek görünen',HARITA.L.slice(1).every(function(o){ return !HARITA.B[o].built||HARITA.B[o].root.visible===(o===id); }));
  const P=B.rw; let duz=true; for(let z=P.z0;z<=P.z1;z+=40) [-15,0,15].forEach(function(dx){ if(Math.abs(terrainH(P.x+dx,z)-P.y)>0.05) duz=false; }); T_(id+' pist düz',duz); T_(id+' iniş alanı',(landZone(P.x,(P.z0+P.z1)/2)||{}).id===id);
  T_(id+' havada başlangıç güvenli',B.bas[1]>terrainH(B.bas[0],B.bas[2])+120); T_(id+' yürüyüş yeri karada',terrainH(B.yuru[0],B.yuru[1])>2&&!disAlan(B.yuru[0],B.yuru[1],14500));
  T_(id+' yerler',hmYerler().length>=4&&hmYerler().every(function(p){ return p.h===id&&hmIc(B,p.x,p.z); })); T_(id+' sınır',hmSinir({x:B.cx,z:B.cz})===0&&hmSinir({x:B.cx+B.R+800,z:B.cz})===1&&hmSinir({x:B.cx,z:B.cz+B.R+3000})===2); });
hmGit('ada'); T_('adada başka haritanın yeri yok',hmYerler().every(function(p){ return !p.h; })&&hmYerler().length>25); T_('ada sınırı eskisi gibi',hmSinir({x:0,z:-14000})===1&&hmSinir({x:0,z:-17000})===2);
/* görev kendi haritasını açar, saati geri gelir */
const km=missionId, kt=SETTINGS.tod; SETTINGS.tod='night'; HARITA.sec='ankara'; missionId='free'; T_('serbest uçuş seçili haritada',hmGorevHaritasi('free')==='ankara'); T_('savaş görevi adada',hmGorevHaritasi('strike')==='ada'); T_('balon Kapadokya',hmGorevHaritasi('balon')==='kapadokya');
missionId='abide'; startGame('air'); T_('abide Çanakkale\'de',HARITA.id==='canakkale'&&state==='play'&&Math.abs(S.pos.x-51600)<5,[HARITA.id,S.pos.x]); T_('şafak',SETTINGS.tod==='dawn'); T_('halka ve düşman yok',!MS.rings&&!MS.air&&!MS.ground&&ACT.length===0);
enterHangar(); T_('hangarda ada ve eski saat',HARITA.id==='ada'&&SETTINGS.tod==='night',[HARITA.id,SETTINGS.tod]);
/* gösteri: iki etkinlik baştan sona uçulur */
['abide','baskent'].forEach(function(id){ missionId=id; startGame('air'); HARITA.giris=null; const g=GOST.L[id]; T_(id+' başladı',GOST.on===g&&GOST.i===0); let son=-1, adim=0; while(GOST.on&&adim++<4000){ const d=g.D[GOST.i], p=gosHedef(); T+=0.05; state='play'; S.crashed=false; S.onGround=false;
    if(p){ if(son!==GOST.i){ son=GOST.i; S.pos.copy(p); S.pos.z-=d.r*1.6; GOST.bek=0; } S.pos.z+=8; S.q.setFromAxisAngle(d.t==='ters'?new THREE.Vector3(0,0,1):d.t==='yan'?new THREE.Vector3(0,0,1):UP,d.t==='ters'?Math.PI:d.t==='yan'?Math.PI/2:0); } else if(d.t==='dik') S.q.setFromAxisAngle(new THREE.Vector3(1,0,0),1.4); else { acroScore('loop',1); continue; } gosAdim(0.05); }
  T_(id+' bitti',!GOST.on&&M.done&&M.gosPuan>0.8,[GOST.i,M.gosPuan]); T_(id+' yıldız',bStarsFor(true)>=2); });
T_('köprü altından geçilebilir',CNK.engel.filter(function(o){ return o[5]==='Köprüye çarptın'; }).every(function(o){ return o[4]>=70; })); T_('duraklar yerin üstünde',Object.keys(GOST.L).every(function(k){ const g=GOST.L[k], B=HARITA.B[g.harita]; hmGit(g.harita); return g.D.every(function(d){ return !d.p||d.p[1]>terrainH(B.cx+d.p[0],B.cz+d.p[2])+35; }); }));
enterHangar(); missionId=km; SETTINGS.tod=kt; HARITA.sec='ada';
/* seçim ekranı, filo sekmeleri, mağaza */
T_('fotoğraflar',HARITA.L.every(function(id){ return /harita-/.test(hsFoto(id)); })); T_('sekme gruplama',fskGrup({dataset:{i:'0'},classList:{contains:function(){ return false; }}})==='pilot'&&fskGrup({dataset:{or:'ac'},classList:{contains:function(){ return false; }}})==='us'&&fskGrup({dataset:{ou:'ayar'},classList:{contains:function(){ return false; }}})==='etkinlik'&&fskGrup({dataset:{fs:'davet'},classList:{contains:function(){ return false; }}})==='filo');
S.speed=340; S.pos.set(0,100,0); T_('Mach',Math.abs(sdvMach()-1)<0.01);
console.log('v350: pass '+ok+' fail '+bad);
