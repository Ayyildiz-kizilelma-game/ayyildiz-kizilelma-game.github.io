let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.45: filo ortamı mağazası */
T_('four environments',ORT.length===4&&ORT.every(function(o){ return o.id&&o.ad&&o.fiyat>0; }));
const kF=FL.fleet, kM=FL.me, kA=akW().b, kS=FS.S, kE=FS.env;
FL.fleet={id:'ortq',ortamlar:[],ortam:'apron'}; FL.me={user_id:'u1',rol:'komutan'};
T_('nothing owned',orFilo().length===0&&orSecili()==='apron');
FL.fleet.ortamlar=['hangar','yok']; T_('unknown ids dropped',orFilo().join()==='hangar');
FL.fleet.ortam='deniz'; T_('unowned selection falls back',orSecili()==='apron');
FL.fleet.ortam='hangar'; T_('owned selection used',orSecili()==='hangar');
FS.ortF='anadolu'; T_('preview override',orSecili()==='anadolu'); FS.ortF=null;
akW().b=100; T_('too poor',orAl(ORT[3])===false&&orFilo().indexOf('anadolu')<0);
akW().b=20000; T_('donation buys',orAl(ORT[3])===true&&orFilo().indexOf('anadolu')>=0&&akW().b===12000,akW().b);
T_('no double buy',orAl(ORT[3])===false&&akW().b===12000);
/* build each environment on a fake scene */
FS.S=new THREE.Scene(); FS.env={sky:new THREE.Object3D(),sun:new THREE.Object3D()}; FS.S.add(FS.env.sky); const zemin=new THREE.Mesh(); FS.S.add(zemin); OR.dis=null;
['hangar','iha','deniz','anadolu'].forEach(function(k){ FS.ortF=k; try{ orKur(); }catch(e){ console.log('ERR',k,e.message); } T_('build '+k,OR.k===k&&OR.G&&OR.G.children.length>5&&(k==='iha'||k==='deniz'||zemin.visible===false),[OR.k,OR.G&&OR.G.children.length]); });
FS.ortF='apron'; orKur(); T_('back to apron',OR.k==='apron'&&zemin.visible===true&&FS.env.sky.visible!==false);
FS.ortF=null; FS.S=kS; FS.env=kE; OR.dis=null; OR.G=null; OR.k='apron';
FL.fleet=kF; FL.me=kM; akW().b=kA;
console.log('v345: pass '+ok+' fail '+bad);
