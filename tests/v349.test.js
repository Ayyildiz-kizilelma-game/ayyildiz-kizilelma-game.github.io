let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.49: Görsel Paket 3 ve Kapadokya (V3.50'den beri ayrı harita: önce kurulur) */
hmGit('kapadokya');
T_('height grid',KAP.H&&KAP.H.length===KAP.GS*KAP.GS&&Array.prototype.every.call(KAP.H,isFinite));
let hi=-1e9; for(let i=0;i<KAP.H.length;i++) hi=Math.max(hi,KAP.H[i]);
T_('Erciyes is a real mountain',hi>1500&&hi<3000,hi);
T_('edge joins the plain',kapHA(KAP.x0+10,KAP.z0+10)===KAP.taban&&Math.abs(terrainH(KAP.x0+20,KAP.z0+20)-KAP.taban)<0.01);
T_('terrainH uses the region',terrainH(KAP.kale.x,KAP.kale.z)>100);
T_('main island unchanged at the base',Math.abs(terrainH(0,0)-AIRFIELD_Y)<0.01);
T_('plain outside the region',terrainH(0,-20000)===KAP.taban);
/* runway: flat and a landing zone */
let duz=true; for(let z=KAP.rw.z0;z<=KAP.rw.z1;z+=40) [-15,0,15].forEach(function(dx){ if(Math.abs(terrainH(KAP.rw.x+dx,z)-KAP.rw.y)>0.05) duz=false; });
T_('runway flat',duz);
T_('landing zone',(landZone(KAP.rw.x,(KAP.rw.z0+KAP.rw.z1)/2)||{}).id==='kapadokya');
initLandZones(); T_('landing zone once after reset',LZONES.filter(function(z){ return z.id==='kapadokya'; }).length===1);
T_('chimneys keep off the runway',KAP.kayalar.length>40&&KAP.kayalar.every(function(k){ return !(Math.abs(k[0]-KAP.rw.x)<60&&k[2]>KAP.rw.z0-60&&k[2]<KAP.rw.z1+60); }),KAP.kayalar.length);
T_('balloons',KAP.bal.length>=70&&KAP.gold.length===12);
T_('balloons above ground',KAP.bal.every(function(b){ return b.y>terrainH(b.x,b.z)+20; }));
T_('places',['kapadokya','erciyes','kappist'].every(function(k){ return !!placeById(k); }));
T_('walk limits',disAlan(0,-52000,14500)===false&&disAlan(0,0,14500)===true&&(hmGit('ada'),disAlan(20000,0,14500)===true&&disAlan(100,100,14500)===false&&disAlan(0,-31000,14500)===true));
/* mission */
const kt=SETTINGS.tod, km=missionId; SETTINGS.tod='day'; HARITA.tod=null; missionId='balon'; setupMission();
T_('mission starts at dawn',SETTINGS.tod==='dawn'&&M.id==='balon');
T_('objective',bObjective===undefined||MISSIONS.balon.limit===600);
missionId='free'; setupMission(); T_('time of day restored',SETTINGS.tod==='day'&&HARITA.tod===null);
T_('stars',(function(){ const m=M; M={id:'balon',t:100,done:false}; const a=bStarsFor(true); M.t=500; const b=bStarsFor(true), c=bStarsFor(false); M=m; return a===3&&b===1&&c===0; })());
missionId=km; SETTINGS.tod=kt;
/* pack 3 */
T_('fog chunk replaced once',!THREE.ShaderChunk||!THREE.ShaderChunk.fog_fragment||/g3Haze/.test(THREE.ShaderChunk.fog_fragment));
T_('tree cards are light',treeCardGeo&&/q<3/.test(String(treeCardGeo)));
T_('pack follows the setting',(function(){ G3.k.x=1; const o=GVP.on; GVP.on=false; g3Frame(0.016); const r=G3.k.x===0; GVP.on=o; return r; })());
console.log('v349: pass '+ok+' fail '+bad);
