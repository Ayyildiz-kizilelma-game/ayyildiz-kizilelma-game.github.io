let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.95 — görev, iniş ve uzun oyun denemesinde bulunanlar */
/* 1) halka parkuru: bir önceki halkadan düz uçan oyuncu yere çarpmaz (en az ~80 m boşluk) */
let worst=1e9, at=-1;
rings.forEach(function(r,i){ const pv=rings[(i+rings.length-1)%rings.length].pos; for(let f=0.35;f<=1.0001;f+=0.025){ const x=pv.x+(r.pos.x-pv.x)*f, z=pv.z+(r.pos.z-pv.z)*f, y=pv.y+(r.pos.y-pv.y)*f, c=y-Math.max(0,terrainH(x,z)); if(c<worst){ worst=c; at=i; } } });
T_('halkalar arası düz yolda yerden boşluk ≥ 75 m',worst>=75,'en kötü '+Math.round(worst)+' m, halka '+at);
/* 2) kaldırılan nesnenin geometrisi ve çizilmiş dokusu serbest bırakılır */
let gd=0, td=0; const fake={traverse:function(f){ f({geometry:{dispose:function(){ gd++; }},material:{map:{isCanvasTexture:true,dispose:function(){ td++; }}}}); f({geometry:{dispose:function(){ gd++; }},material:[{map:null}]}); f({}); }};
freeGeo(fake); T_('geometriler serbest',gd===2,gd); T_('çizilmiş doku serbest',td===1,td);
/* 3) düşürülen düşman uçağı sonuç ekranında sayılır */
const d0=DF.downs; let err=null;
try{ actorDown({alive:true,hp:10,g:{visible:true},pos:new THREE.Vector3(0,500,0),team:'red',name:'Test',id:'t1',wing:false},NET.myId); }catch(e){ err=e; }
T_('düşman düşürme hatasız',!err,err&&err.message); T_('düşürülen sayılır',DF.downs===d0+1,DF.downs+' / '+d0);
console.log('v295: pass '+ok+' fail '+bad);
