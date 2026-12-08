let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.00: mission editor — code split over lines, empty missions, deleting own missions, deletions survive the cloud merge */
try{ stDel('ayy-cmis'); }catch(e){} CUS.local=[]; enterHangar&&0;
const mk=function(id,n,items){ return {v:1,id:id,n:n,d:'d',ac:'any',lim:600,wx:'clear',tod:'day',items:items}; };
const m=mk('cA','Çığ Şahin görevi',[{id:1,t:'st',x:0,z:2500,h:0,alt:600},{id:2,t:'gt',type:'sam',x:3000,z:-2000,stage:1},{id:3,t:'en',x:100,z:-500,alt:900,stage:2},{id:4,t:'sc',x:-2000,z:-1500,r:500,stage:3}]);
const code=cusEncode(m); const split=code.slice(0,20)+'\n'+code.slice(20,50)+' \r\n '+code.slice(50);
const back=cusDecode(split); T_('code split over lines opens',back&&back.items.length===4&&back.n==='Çığ Şahin görevi',back&&back.n);
T_('stages kept',back&&back.items.map(function(i){ return i.stage; }).join()==='1,1,2,3');
/* empty mission */
const empty=mk('cE','Boş',[{id:1,t:'st',x:0,z:2500,h:0,alt:600}]); const mid=M&&M.id; T_('empty mission refused',cusPlay(empty)===false&&(M&&M.id)===mid);
/* delete own mission */
CUS.local=[JSON.parse(JSON.stringify(m)),mk('cB','İkinci',m.items)]; cusSave(); BF.cat='ozel';
const idx=function(id){ return boardList().findIndex(function(e){ return e.id===id; }); };
misSel=idx('cA'); renderMissions(); T_('delete control exists',typeof cusDelBtn==='function'&&!!$('btnMisDel'));
T_('delete',cusDelete('cA')===true&&idx('cA')<0&&idx('cB')>=0);
T_('marker kept in storage',JSON.parse(stGet('ayy-cmis')).some(function(x){ return x.id==='cA'&&x.del; }));
/* cloud merge: deletion wins either way */
const cloud={v:2,ts:{'ls:ayy-cmis':Date.now()+5000},ls:{'ayy-cmis':[m]}}, dev={v:2,ts:{'ls:ayy-cmis':Date.now()},ls:{'ayy-cmis':[{id:'cA',del:true,t:1}]}};
let r=bbMerge(cloud,dev); T_('device deletion beats newer cloud copy',r.ls['ayy-cmis'].find(function(x){ return x.id==='cA'; }).del===true);
r=bbMerge({v:2,ts:{'ls:ayy-cmis':1},ls:{'ayy-cmis':[{id:'cA',del:true,t:1}]}},{v:2,ts:{'ls:ayy-cmis':Date.now()},ls:{'ayy-cmis':[m]}}); T_('cloud deletion beats newer device copy',r.ls['ayy-cmis'].find(function(x){ return x.id==='cA'; }).del===true);
/* published missions cannot be deleted */
CUS.pub=[Object.assign(mk('mP','Yayın',m.items),{pub:true})]; T_('published not deletable',cusDelete('mP')===false&&idx('mP')>=0); CUS.pub=[];
console.log('v300: pass '+ok+' fail '+bad);
