let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.43: aksesuar mağazası */
T_('ten personal, six base accessories',AKS_K.length===10&&AKS_US.length===6);
T_('base accessories join the editor list',AKS_US.every(function(u){ return !!UD_TUR[u.id]; }));
T_('server knows the same base accessories',['cayocagi','sadirvan','otobus','saat','fener','devbayrak'].every(function(k){ return AKS_US.some(function(u){ return u.id===k; }); }));
AKS_US.forEach(function(u){ let g=null; try{ g=udYap(u.id); }catch(e){} T_('builds '+u.id,g&&g.children.length>0); });
const w=akW(), keep=JSON.stringify({b:w.b,al:w.al.slice(),aks:w.aks});
w.b=1000; const A=AKS_K.find(function(a){ return a.id==='kaide_altin'; });
T_('buy personal',aksAlK(A)&&aksSende('kaide_altin')&&w.b===400,w.b);
T_('no double charge',aksAlK(A)&&w.b===400);
aksTak(A,true); T_('equipped',aksSecili().kaide==='kaide_altin'&&fsAksPaket().kaide==='kaide_altin');
const me={me:true}; T_('my platform shows gold',fsAksOf(me)&&fsAksOf(me).kaide==='#d4a017');
T_('others from server data',fsAksOf({aks:{hale:'hale_mor'}}).hale==='#b46bff'&&fsAksOf({aks:{hale:'bilinmez'}})===null);
aksTak(A,false); T_('taken off',!aksSecili().kaide&&fsAksPaket()===null);
w.b=100; T_('not enough Akçe',!aksAlK(AKS_K.find(function(a){ return a.id==='hale_mor'; }))&&!aksSende('hale_mor'));
const kf=FL.fleet, km=FL.me; FL.fleet=null; FL.me=null; T_('base accessory needs a fleet',aksAlUs(AKS_US[0])===false);
FL.fleet={id:'q9'}; FL.me={rol:'pilot'}; w.b=5000; T_('donated to fleet',aksAlUs(AKS_US[0])===true&&aksFilo().indexOf('cayocagi')>=0&&w.b===3800,w.b);
T_('editor offers owned only',udVar('cayocagi')&&!udVar('saat')&&udVar('bank'));
T_('cleaning keeps accessory types',udTemiz([{t:'cayocagi',x:0,z:0}]).length===1);
FL.fleet=kf; FL.me=km; const K=JSON.parse(keep); w.b=K.b; w.al=K.al; w.aks=K.aks||{};
T_('store tab hooks',['mzName','mzMake','mzList','mzRender','mzUI'].every(function(n){ return HOOK.fns[n]&&HOOK.fns[n].layers.some(function(L){ return /aksesuar/.test(L.id); }); }));
console.log('v343: pass '+ok+' fail '+bad);
