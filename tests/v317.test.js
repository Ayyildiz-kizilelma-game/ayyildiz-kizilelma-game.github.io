let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.17: boya/tasarım kendi uçağına özel; çok oyunculuda öteki oyuncunun paketi */
SETTINGS.rankLocks=false; selectedId='kaan'; paintSet('kaan','gece'); dsSet('kaan',function(d){ d.s.kuyruk={i:'bayrak'}; d.no='07'; });
const P=lvPack('kaan'); T_('my package',P&&P.p==='gece'&&P.d.no==='07'&&P.d.s.kuyruk.i==='bayrak',P);
const C=lvClean({p:'yok',l:{color:'red',camo:99,gloss:5},d:{s:{govde:{i:'<b>x'},kuyruk:{i:'hilal',c:'#FF0000',k:9}},no:'123456',nc:'#fff'}});
T_('foreign package is checked',C.p==='std'&&!C.l.color&&C.l.camo===6&&C.l.gloss===1&&!C.d.s.govde&&C.d.s.kuyruk.k===2&&!C.d.no&&!C.d.nc,C);
T_('nothing → null',lvClean(null)===null&&lvClean('x')===null);
const has=function(fn,id){ return !!(HOOK.fns[fn]&&HOOK.fns[fn].layers.some(function(L){ return L.id===id; })); };
T_('livery is per model',has('applyLivery','ag/cok-oyunculu-tasarim#_mplLiv')&&has('makeActor','ag/cok-oyunculu-tasarim#_mplAct')&&has('netSend','ag/cok-oyunculu-tasarim#_mplSend'));
/* yabancı model uygulanınca oyuncunun kayıtları değişmez */
const m={acId:'kaan',group:new THREE.Group(),lv:lvClean({p:'kizil'})}; try{ applyLivery(m); }catch(e){}
T_('my records untouched',PAINT.kaan==='gece'&&DS.data.kaan&&DS.data.kaan.no==='07'&&LIV.vk==='' ,[PAINT.kaan,LIV.vk]);
T_('paint materials cached per owner',/LIV\.vk/.test(String(livMaterial)));
const msg={t:'hello',name:'A',ac:'kaan'}; try{ netSend(null,msg); }catch(e){} T_('hello carries my package',msg.lv&&msg.lv.p==='gece',msg);
paintSet('kaan','std'); dsSet('kaan',function(d){ d.s={}; delete d.no; });
console.log('v317: pass '+ok+' fail '+bad);
