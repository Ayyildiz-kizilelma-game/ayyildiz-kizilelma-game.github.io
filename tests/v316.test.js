let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.16: boya ve tasarımı kaldırmak buluttan geri gelmez (silinen anahtar yerine 'std' / boş tasarım) */
SETTINGS.rankLocks=false; selectedId='kaan';
paintSet('kaan','gece'); T_('paint set',PAINT.kaan==='gece');
paintSet('kaan','std'); T_('factory is written, not deleted',PAINT.kaan==='std'&&LIV.data.kaan===null,[PAINT.kaan,LIV.data.kaan]);
const cloud={ts:{'ls:ayy-paint':1000}, ls:{'ayy-paint':{kaan:'gece'}}}, local={ts:{'ls:ayy-paint':2000}, ls:{'ayy-paint':{kaan:'std'}}};
T_('newer factory choice wins the cloud merge',bbMerge(cloud,local).ls['ayy-paint'].kaan==='std');
T_('older device does not bring the old paint back',bbMerge({ts:{'ls:ayy-paint':3000},ls:{'ayy-paint':{kaan:'std'}}},{ts:{'ls:ayy-paint':1000},ls:{'ayy-paint':{kaan:'gece'}}}).ls['ayy-paint'].kaan==='std');
const m={acId:'kaan',group:new THREE.Group(),own:true}; LIV.data.kaan={color:'#ff0000'}; try{ applyLivery(m); }catch(e){} T_('factory clears a stale paint on apply',!LIV.data.kaan,LIV.data.kaan);
dsSet('kaan',function(d){ d.s.kuyruk={i:'bayrak'}; }); dsSet('kaan',function(d){ d.s={}; });
T_('emptied design stays as an empty entry',DS.data.kaan&&Object.keys(DS.data.kaan.s).length===0);
T_('emptied design wins the cloud merge',!Object.keys(bbMerge({ts:{'ls:ayy-tasarim':1},ls:{'ayy-tasarim':{kaan:{s:{kuyruk:{i:'bayrak'}}}}}},{ts:{'ls:ayy-tasarim':2},ls:{'ayy-tasarim':{kaan:{s:{}}}}}).ls['ayy-tasarim'].kaan.s).length);
console.log('v316: pass '+ok+' fail '+bad);
