let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.42: üs düzenleme */
T_('twelve base object types',Object.keys(UD_TUR).filter(function(t){ return typeof AKS_US==='undefined'||!AKS_US.some(function(u){ return u.id===t; }); }).length===12);   /* V3.43: aksesuarlar da listede */
T_('server knows the same types',['arac','romork','bayrak','bank','cicek','radar','cadir','pano','tabela','koni','merdiven','itfaiye'].every(function(t){ return !!UD_TUR[t]; }));
const d=udTemiz([{t:'bank',x:12.34,z:-5,r:100},{t:'yok',x:0,z:0},{t:'koni',x:999,z:0},{t:'radar',x:0,z:-500},{t:'cicek',x:1,z:1,r:-45},null]);
T_('cleaning keeps good ones',d.length===2&&d[0].t==='bank'&&d[0].x===12.3&&d[0].r===90,d);
T_('rotation wraps to 0..315',d[1].r===315,d[1]);
const many=[]; for(let i=0;i<80;i++) many.push({t:'koni',x:i,z:0}); T_('at most 60',udTemiz(many).length===60);
T_('grid snap',udOtur(12.4)===10&&udOtur(13)===15&&udOtur(-7.6)===-10);
T_('bounds',(function(){ const e=udSinir({x:500,z:-900}); return e.x===340&&e.z===-460; })());
const kf=FL.fleet; FL.fleet={id:'q',duzen:[{t:'bank',x:5,z:5,r:0}]}; T_('reads fleet layout',udOku().length===1);
FL.fleet={id:'q2'}; stSet('ayy-fs-duzen-q2',JSON.stringify([{t:'pano',x:0,z:0,r:45}])); T_('falls back to this device',udOku().length===1&&udOku()[0].t==='pano'); FL.fleet=kf;
Object.keys(UD_TUR).forEach(function(t){ let g=null; try{ g=udYap(t); }catch(e){} T_('builds '+t,g&&g.children.length>0); });
console.log('v342: pass '+ok+' fail '+bad);
