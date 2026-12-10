let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.28: Filo sahnesi (apron) */
const v=fsSlots(30,'v'); T_('30 slots in V',v.length===30);
T_('V: leader in front',v.every(function(s,i){ return i===0||s.z<v[0].z; }));
T_('V: second row nests behind the leader',v[15].z<v[0].z-40,[v[0],v[15]]);
['v','cizgi','blok'].forEach(function(k){ const L=fsSlots(30,k); let md=1e9; L.forEach(function(a,i){ L.forEach(function(b,j){ if(j>i) md=Math.min(md,Math.hypot(a.x-b.x,a.z-b.z)); }); }); T_('platforms do not touch ('+k+')',md>=25,md); });
const seen={}; let dup=false; ['v','cizgi','blok'].forEach(function(k){ fsSlots(30,k).forEach(function(s){ const key=k+s.x+':'+s.z; if(seen[key]) dup=true; seen[key]=1; }); }); T_('no two platforms on one spot',!dup);
T_('formations listed',FS_DIZ.map(function(d){ return d[0]; }).join()==='v,cizgi,blok');
T_('time of day',fsTodNow(new Date(2026,0,1,13).getTime())==='gunduz'&&fsTodNow(new Date(2026,0,1,18).getTime())==='aksam'&&fsTodNow(new Date(2026,0,1,23).getTime())==='gece');
T_('palettes for every time',['gunduz','aksam','gece'].every(function(k){ return FS_TOD[k]&&FS_TOD[k].sky.length>3; }));
T_('aircraft from the server when known',fsAcOf({user_id:'x',ac:'hurjet',rank:3})==='hurjet');
const a1=fsAcOf({user_id:'abc',rank:2}), a2=fsAcOf({user_id:'abc',rank:2}); T_('fallback aircraft is stable',a1===a2&&!!AIRCRAFT[a1],a1);
T_('unknown paint ignored',fsPaintOf({boya:'yok_boyle'},'kaan')===null);
T_('online: seen 1 min ago',fsOnline({son:new Date(Date.now()-60e3).toISOString()}));
T_('offline: seen 1 h ago',!fsOnline({son:new Date(Date.now()-3600e3).toISOString()}));
T_('apron hooks',HOOK.fns.flRender.layers.some(function(L){ return L.id==='ekran/filo-sahnesi#_fsRender'; })&&HOOK.fns.renderFrame.layers.some(function(L){ return L.id==='ekran/filo-sahnesi#_fsRF'; }));
T_('apron is not a cover',HOOK.fns.menuCovered.layers.some(function(L){ return L.id==='ekran/filo-sahnesi#_fsCov'; }));
const keep=SETTINGS.fsOff; SETTINGS.fsOff=true; T_('switch-off keeps the old window',fsOff()===true); SETTINGS.fsOff=keep;
console.log('v328: pass '+ok+' fail '+bad);
