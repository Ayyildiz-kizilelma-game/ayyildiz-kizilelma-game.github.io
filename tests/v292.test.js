let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.92 — telefonda deniz: Lambert suda gelişmiş görsel bozulmaz, su süzülmüş çevreyi yansıtır */
const mob=DEV.mobile, g0=SETTINGS.gp;
GVP.env={isTexture:true,id:'pm'}; GVP.cube={texture:{isTexture:true,id:'cube'}};
DEV.mobile=true; T_('telefonda su süzülmüş çevreyi kullanır',gvWaterEnv()===GVP.env);
DEV.mobile=false; T_('bilgisayarda keskin küp',gvWaterEnv()===GVP.cube.texture);
DEV.mobile=mob;
let err=null; try{ const L={opacity:0.84,envMap:null,needsUpdate:false,userData:{gp2:true}}; const W=GFX.water, M0=W.material, w0=GVP.water, k0=GVP.wKeep;
  W.material=L; GVP.water=null; gvPatchWater();
  GVP.water=L; GVP.wKeep={specular:null,opacity:0.84}; gvWaterLook(true); gvWaterLook(false); T_('parlama rengi olmayan su açılıp kapanır',L.opacity===0.84);
  W.material=M0; GVP.water=w0; GVP.wKeep=k0; }catch(e){ err=e; }
T_('Lambert suda hata yok',!err,err&&err.message);
GVP.env=null; GVP.cube=null; SETTINGS.gp=g0;
console.log('v292: pass '+ok+' fail '+bad);
