/* ------------------------------------------------------------------ Görsel Paket 2 (V2.90)
   Gelişmiş görsel: Yüksek ve Ultra kalitede kendiliğinden açılır (Ayarlar → Grafik → Gelişmiş görsel: Otomatik / Kapalı / Açık).
   • Oyuncunun uçağı: metal, boya ve cam malzemesi; panel çizgileri, perçin sıraları, panelden panele ton farkı, kir ve akıntı
     izleri; çevreden alınan gökyüzü yansıması. Boya sistemiyle (kütüphane) uyumlu: boya değişince yeniden kaplanır.
   • Arazi: çim tonları, orman ve kuru ot lekeleri, katmanlı kaya, kumsal, zirvede kar, kabartma gölgesi.
   • Deniz: hareketli dalgalar, güneş parıltısı, gökyüzü yansıması, açığa doğru koyulaşan renk (gün saatinin rengiyle).
   • Bulutlar: tek çizimde yüzlerce yumuşak parça; güneş tarafı parlak, altı gölgeli, uzakta sise karışır.
   • Görüntü: güneş huzmesi, filmik renk eğrisi, hafif renk sapması, film greni, kenar kararması (efektler açıkken).
   Kapatılınca her şey eski hâline döner (malzemeler, su, bulutlar, renk ayarı). Orta ve Düşük kalite bugünkü gibidir. */
const GVP={on:false, t:{value:0}, uOn:{value:0}, inv:{value:new THREE.Matrix4()}, sun:{value:new THREE.Vector3(0,1,0)},
  env:null, cube:null, cc:null, pm:null, envT:0, envH:-1, envAt:null, scanT:0, mats:new WeakMap(), cloud:null, pass:null, keep:null,
  water:null, ter:null};
const GV_N3='float gh21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }\n'+
  'float gvn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(gh21(i),gh21(i+vec2(1,0)),f.x),mix(gh21(i+vec2(0,1)),gh21(i+vec2(1,1)),f.x),f.y); }\n'+
  'float gfbm(vec2 p){ float a=0.5,s=0.0; for(int i=0;i<5;i++){ s+=a*gvn(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return s; }\n';
function gvWarn(what,e){ try{ console.warn('Gelişmiş görsel: '+what+' atlandı ('+String(e&&e.message||e).slice(0,120)+')'); }catch(x){} }
function gvWanted(){ const m=SETTINGS.gp||'auto'; if(m==='off') return false; if(m==='on') return true;
  return (SETTINGS.quality|0)>=2&&!(typeof DEV!=='undefined'&&DEV.safe); }
function gvApply(){ const w=gvWanted(); if(w&&!GVP.on) gvEnable(); else if(!w&&GVP.on) gvDisable(); }

/* ---- çevre yansıması: kameranın olduğu yerden 6 yönlü çekim (uçak gizli) */
function gvCapture(){ try{
  const sz=DEV.mobile?128:256;
  if(!GVP.cube){ GVP.cube=new THREE.WebGLCubeRenderTarget(sz,{type:THREE.HalfFloatType}); GVP.cc=new THREE.CubeCamera(2,90000,GVP.cube); }
  if(!GVP.pm) GVP.pm=new THREE.PMREMGenerator(renderer);
  const pv=planeGroup?planeGroup.visible:true; if(planeGroup) planeGroup.visible=false; const cv=GVP.cloud?GVP.cloud.visible:false; if(GVP.cloud) GVP.cloud.visible=false;
  /* V2.94: çekim sırasında su kendi çekilen görüntüsünü yansıtmasın (ekran kartı "feedback loop" hatası, atlanan çizimler) */
  const wm=GVP.water, we=wm?wm.envMap:null; if(wm) wm.envMap=null;
  try{ GVP.cc.position.copy(camera.position); GVP.cc.update(renderer,scene); } finally { if(wm) wm.envMap=we; }
  if(planeGroup) planeGroup.visible=pv; if(GVP.cloud) GVP.cloud.visible=cv;
  const old=GVP.envRT; GVP.envRT=GVP.pm.fromCubemap(GVP.cube.texture); GVP.env=GVP.envRT.texture; if(old) old.dispose();
  GVP.envAt=camera.position.clone(); GVP.envT=0; GVP.envH=(typeof TOD!=='undefined'?TOD.h:0);
  if(planeGroup) planeGroup.traverse(function(o){ if(o.isMesh&&o.userData.gp0){ (Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){ if(m&&m.userData.gp2) m.envMap=GVP.env; }); } });
  if(GVP.water&&GVP.on){ GVP.water.envMap=gvWaterEnv(); GVP.water.needsUpdate=true; }
}catch(e){ gvWarn('yansıma',e); } }

/* ---- uçak kaplaması */
function gvSkinMat(m,P,tex){
  if(!m||m.userData.gp2||m.isMeshBasicMaterial||m.isShaderMaterial||m.isPointsMaterial||m.isSpriteMaterial||m.isLineBasicMaterial) return null;
  if(m.userData.glow||m.blending===THREE.AdditiveBlending) return null;
  if(m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>0.3) return null;
  const LU=(typeof LIV!=='undefined'&&LIV.uni.get(m))||null;
  const c0=GVP.mats.get(m); if(c0){ if(LU&&m.color) c0.color.copy(m.color); if(LU&&c0.map!==(m.map||null)){ c0.map=m.map||null; c0.needsUpdate=true; } return c0; }
  /* V3.07: a part with its own texture set (an imported model's normal / roughness / metal maps) keeps it and its own surface;
     before, the skin dropped those maps and drew panel lines over the model's own texture */
  tex=tex||!!(m.normalMap||m.roughnessMap||m.metalnessMap||m.aoMap);
  const cam=(m.transparent&&m.opacity<0.95); const c=m.color?m.color.clone():new THREE.Color(1,1,1); const lum=c.r*0.3+c.g*0.55+c.b*0.15;
  const s=new THREE.MeshStandardMaterial({color:c,map:m.map||null,vertexColors:!!m.vertexColors,transparent:m.transparent,opacity:m.opacity,side:m.side,
    emissive:m.emissive?m.emissive.clone():new THREE.Color(0),emissiveMap:m.emissiveMap||null,emissiveIntensity:m.emissiveIntensity||1,alphaTest:m.alphaTest||0,
    polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits,depthWrite:m.depthWrite,flatShading:!!m.flatShading});
  s.envMap=GVP.env; s.userData.gp2=true; s.name=(m.name||'')+'·gp';
  ['normalMap','roughnessMap','metalnessMap','aoMap','bumpMap','alphaMap','lightMap'].forEach(function(k){ if(m[k]) s[k]=m[k]; });
  if(m.normalScale) s.normalScale.copy(m.normalScale); if(m.aoMapIntensity!=null) s.aoMapIntensity=m.aoMapIntensity; if(m.bumpScale!=null) s.bumpScale=m.bumpScale;
  if(tex&&!cam){ s.metalness=m.metalness!=null?m.metalness:0.3; s.roughness=m.roughness!=null?m.roughness:0.5; s.envMapIntensity=1.2;
    if(LU){ s.onBeforeCompile=function(sh){ livPatch(sh,LU); }; s.customProgramCacheKey=function(){ return 'gp2tex+liv'; }; }
    GVP.mats.set(m,s); return s; }
  if(cam){ s.metalness=0.2; s.roughness=0.03; s.envMapIntensity=2.6; s.color.setRGB(0.62,0.52,0.25); s.opacity=Math.max(0.55,m.opacity); }
  else { s.metalness=lum>0.7?0.25:0.38; s.roughness=0.4; s.envMapIntensity=1.7;
    s.onBeforeCompile=function(sh){ if(LU) livPatch(sh,LU); sh.uniforms.uInv=GVP.inv; sh.uniforms.uP={value:P};
      sh.vertexShader='uniform mat4 uInv; varying vec3 vOp; varying vec3 vOn;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vec4 gq=modelMatrix*vec4(transformed,1.0); vOp=(uInv*gq).xyz; vOn=normalize(mat3(uInv)*(mat3(modelMatrix)*objectNormal));');
      sh.fragmentShader='uniform float uP; varying vec3 vOp; varying vec3 vOn; float gMask; float gGrime;\n'+GV_N3+
        'vec2 glines(vec2 q, vec2 cell){ vec2 g=q/cell; float sh=0.5*step(0.5,fract(floor(g.y)*0.5)); vec2 f=abs(fract(g+vec2(sh,0.0))-0.5); vec2 w=fwidth(g)*1.2+0.004; vec2 l=vec2(1.0)-smoothstep(vec2(0.5)-w,vec2(0.5),f); return vec2(max(l.x,l.y), gh21(floor(g+vec2(sh,0.0)))); }\n'+
        'float grivets(vec2 q, vec2 cell){ vec2 g=q/cell; vec2 f=abs(fract(g)-0.5); float onL=step(0.44,max(f.x,f.y)); vec2 r=fract(q/(cell*0.085))-0.5; return onL*(1.0-smoothstep(0.12,0.22,length(r))); }\n'+
        sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n vec3 an=abs(normalize(vOn)); vec3 tw=pow(an,vec3(4.0)); tw/=dot(tw,vec3(1.0)); vec2 cl=vec2(uP*1.3,uP);\n vec2 lx=glines(vOp.zy,cl), ly=glines(vOp.xz,cl.yx), lz=glines(vOp.xy,cl);\n float ln=lx.x*tw.x+ly.x*tw.y+lz.x*tw.z; float pid=lx.y*tw.x+ly.y*tw.y+lz.y*tw.z;\n float rv=grivets(vOp.zy,cl)*tw.x+grivets(vOp.xz,cl.yx)*tw.y+grivets(vOp.xy,cl)*tw.z;\n float n1=gfbm(vOp.xz*0.9+vOp.y*0.3), n2=gfbm(vec2(vOp.x*2.5,vOp.z*0.18)), n3=gfbm(vOp.xz*6.0);\n float streak=smoothstep(0.55,0.85,n2)*0.55; float grime=smoothstep(0.45,0.9,n1)*0.5+streak*smoothstep(0.0,-1.0,vOn.y)*0.6+streak*0.35;\n gGrime=grime; gMask=ln;\n diffuseColor.rgb*=1.0+(pid-0.5)*0.09; diffuseColor.rgb*=1.0-ln*0.42-rv*0.18;\n diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.62,0.6,0.57),clamp(grime,0.0,1.0)*0.55); diffuseColor.rgb*=0.94+0.12*n3;')
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor*(0.75+gGrime*0.9)+gMask*0.25,0.08,1.0);')
        .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor*=1.0-gGrime*0.5;'); };
    s.customProgramCacheKey=function(){ return LU?'gp2skin+liv':'gp2skin'; }; }
  GVP.mats.set(m,s); return s; }
function gvScanPlane(){ if(!planeGroup) return 0; let n=0;
  let P=1.5; try{ const sz=new THREE.Box3().setFromObject(planeGroup).getSize(new THREE.Vector3()); if(sz.x>0) P=Math.max(0.4,Math.max(sz.x,sz.z)/15); }catch(e){}
  let skin=null; try{ (MODELS.inst[selectedId]||[]).forEach(function(mm){ if(mm.group===planeGroup&&mm.skin) skin=mm.skin; }); }catch(e){}
  planeGroup.traverse(function(o){ if(!o.isMesh||!o.material||o.userData.gp0) return;
    const arr=Array.isArray(o.material)?o.material:[o.material]; let any=false, tex=!!skin&&isChildOf(o,skin);
    const yeni=arr.map(function(m){ const s=gvSkinMat(m,P,tex); if(s){ any=true; return s; } return m; });
    if(!any) return; o.userData.gp0=o.material; o.material=Array.isArray(o.material)?yeni:yeni[0]; n++; });
  return n; }
function gvRestorePlane(g){ g=g||planeGroup; if(!g) return; g.traverse(function(o){ if(o.isMesh&&o.userData.gp0){ o.material=o.userData.gp0; delete o.userData.gp0; } }); }

/* ---- arazi ve deniz: malzemeye bir kez eklenir, açma/kapama tek bir değerle */
function gvPatchTerrain(){ const ter=(typeof gtTerrain==='function')?gtTerrain():null; if(!ter||!ter.material||ter.material.userData.gp2) return; const tm=ter.material; tm.userData.gp2=true; GVP.ter=tm;
  tm.onBeforeCompile=function(sh){ sh.uniforms.uSun=GVP.sun; sh.uniforms.uGp=GVP.uOn;
    sh.vertexShader='varying vec3 vWp; varying vec3 vNw;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vWp=(modelMatrix*vec4(transformed,1.0)).xyz; vNw=normalize(mat3(modelMatrix)*objectNormal);');
    sh.fragmentShader='uniform vec3 uSun; uniform float uGp; varying vec3 vWp; varying vec3 vNw;\n'+GV_N3+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n if(uGp>0.5){ vec2 q=vWp.xz; float n1=gfbm(q*0.0022), n2=gfbm(q*0.018), n3=gfbm(q*0.15), n4=gvn(q*1.3);\n vec3 base=diffuseColor.rgb; float sl=1.0-clamp(vNw.y,0.0,1.0);\n vec3 grass=mix(vec3(0.27,0.40,0.14),vec3(0.42,0.50,0.20),n2); grass=mix(grass,vec3(0.16,0.27,0.10),smoothstep(0.55,0.72,n1)*0.85); grass=mix(grass,vec3(0.58,0.52,0.30),smoothstep(0.6,0.8,gfbm(q*0.006+7.0))*0.6); grass*=0.85+0.3*n3+0.1*(n4-0.5);\n float g=clamp((base.g-base.r*0.6)*3.0,0.0,1.0); vec3 col=mix(base*(0.8+0.4*n3),grass,g*0.85);\n float strata=0.5+0.5*sin(vWp.y*0.11+n2*6.0); vec3 rock=mix(vec3(0.36,0.34,0.31),vec3(0.55,0.51,0.45),strata)*(0.7+0.5*n3); col=mix(col,rock,smoothstep(0.2,0.45,sl+0.15*(n2-0.5)));\n col=mix(col,vec3(0.86,0.79,0.60)*(0.85+0.25*n3),smoothstep(9.0,2.0,vWp.y)*smoothstep(-3.0,0.5,vWp.y)*0.85);\n col=mix(col,vec3(0.93,0.95,0.98)*(0.9+0.1*n3),smoothstep(520.0,700.0,vWp.y+n2*120.0)*(1.0-smoothstep(0.55,0.8,sl)));\n float hx=gfbm((q+vec2(2.5,0.0))*0.018)-n2, hz=gfbm((q+vec2(0.0,2.5))*0.018)-n2; vec3 bn=normalize(vec3(-hx*9.0,1.0,-hz*9.0)); col*=0.82+0.32*clamp(dot(bn,normalize(uSun)),0.0,1.0);\n diffuseColor.rgb=col; }'); };
  tm.customProgramCacheKey=function(){ return 'gp2ter'; }; tm.needsUpdate=true; }
function gvPatchWater(){ const W=GFX.water; if(!W||!W.material||W.material.userData.gp2) return; const wm=W.material; wm.userData.gp2=true; GVP.water=wm;
  GVP.wKeep={specular:wm.specular?wm.specular.clone():null,shininess:wm.shininess,reflectivity:wm.reflectivity,combine:wm.combine,opacity:wm.opacity};   /* telefonda su Lambert: parlama rengi yok */
  wm.onBeforeCompile=function(sh){ sh.uniforms.uT=GVP.t; sh.uniforms.uGp=GVP.uOn;
    sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vWp=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader='uniform float uT; uniform float uGp; varying vec3 vWp;\n'+GV_N3+sh.fragmentShader
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n vec3 gvN0=normal; if(uGp>0.5){ vec2 q=vWp.xz; float e=0.6, t=uT; float fw=length(fwidth(q));\n float w1=1.0-smoothstep(6.0,14.0,fw), w2=1.0-smoothstep(0.9,2.2,fw), w3=1.0-smoothstep(0.12,0.35,fw);\n #define GWH(p) (gfbm((p)*0.045+vec2(t*0.05,t*0.03))*w1+gfbm((p)*0.25-vec2(t*0.12,-t*0.07))*0.35*w2+gvn((p)*1.4+t*0.4)*0.08*w3)\n float h0=GWH(q), hx=GWH(q+vec2(e,0.0))-h0, hz=GWH(q+vec2(0.0,e))-h0; float dd=1.0-smoothstep(300.0,5000.0,length(vWp.xz-cameraPosition.xz)); float k=1.5/e*(0.3+0.7*dd);\n vec3 wn=normalize(vec3(-hx*k,1.0,-hz*k)); normal=normalize((viewMatrix*vec4(wn,0.0)).xyz); }')
      .replace('#include <envmap_fragment>',(function(){ const c=THREE.ShaderChunk&&THREE.ShaderChunk.envmap_fragment; if(!c) return '#include <envmap_fragment>';
        return '#ifdef USE_ENVMAP\n float gvRefl=reflectivity; if(uGp>0.5){ vec3 gvV=normalize(vViewPosition); float gvC=clamp(dot(normalize(mix(gvN0,normal,0.45)),gvV),0.0,1.0); gvRefl=0.04+0.86*pow(1.0-gvC,4.0); }\n#endif\n'+c.replace(/\breflectivity\b/g,'gvRefl'); })())
      .replace('#include <color_fragment>','#include <color_fragment>\n if(uGp>0.5){ float far=smoothstep(800.0,12000.0,length(vWp.xz-cameraPosition.xz)); diffuseColor.rgb*=mix(vec3(0.35,0.72,0.7),vec3(0.55,0.62,0.76),far)*(0.9+0.2*gfbm(vWp.xz*0.004)); }'); };
  wm.customProgramCacheKey=function(){ return 'gp2water'; }; wm.needsUpdate=true; }
/* V2.92: telefonda su süzülmüş (PMREM) çevreyi yansıtır: 128 piksellik ham küp düz suda kare kare, basamaklı lekeler yapıyordu.
   Bilgisayarda 256 piksellik ham küp keskin kalır (akşam ayna gibi yansıma). */
function gvWaterEnv(){ return DEV.mobile?(GVP.env||null):(GVP.cube?GVP.cube.texture:null); }
function gvWaterLook(on){ const wm=GVP.water; if(!wm) return; const k=GVP.wKeep;
  if(on){ if(wm.specular) wm.specular.setHex(0xfff2d8); if('shininess' in wm) wm.shininess=420; wm.envMap=gvWaterEnv(); wm.reflectivity=0.46; wm.combine=THREE.MixOperation; wm.opacity=Math.max(k.opacity,0.9); }
  else { if(wm.specular&&k.specular) wm.specular.copy(k.specular); wm.shininess=k.shininess; wm.envMap=null; wm.reflectivity=k.reflectivity; wm.combine=k.combine; wm.opacity=k.opacity; }
  wm.needsUpdate=true; }

/* ---- bulutlar: mevcut bulutların yerinde, tek çizimde yumuşak kümeler */
function gvBuildClouds(){ const C=GFX.clouds; if(!C||GVP.cloud) return;
  const cv=document.createElement('canvas'); cv.width=cv.height=128; const x=cv.getContext('2d'); if(!x) return;
  let sd=1234567; const rnd=function(){ sd=(sd*16807)%2147483647; return sd/2147483647; };
  for(let i=0;i<26;i++){ const r=22+rnd()*30, px=64+(rnd()-0.5)*50, py=64+(rnd()-0.5)*44; const gr=x.createRadialGradient(px,py,0,px,py,r); gr.addColorStop(0,'rgba(255,255,255,0.26)'); gr.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=gr; x.beginPath(); x.arc(px,py,r,0,7); x.fill(); }
  const img=x.getImageData&&x.getImageData(0,0,128,128); if(img&&img.data){ for(let k=0;k<img.data.length;k+=4){ const dx=(k/4)%128-64, dy=Math.floor(k/4/128)-64; img.data[k+3]*=Math.max(0,1-Math.sqrt(dx*dx+dy*dy)/64); } x.putImageData(img,0,0); }
  const tex=new THREE.CanvasTexture(cv); const M=new THREE.Matrix4(), p=new THREE.Vector3(), q=new THREE.Quaternion(), s=new THREE.Vector3();
  const n=GFX.cloudN||C.count, per=DEV.mobile?9:15, geo=new THREE.PlaneGeometry(1,1); const inst=new THREE.InstancedMesh(geo,null,n*per);
  const shA=new Float32Array(n*per), rA=new Float32Array(n*per); let j=0;
  for(let a=0;a<n;a++){ C.getMatrixAt(a,M); M.decompose(p,q,s); const R=Math.max(s.x,s.z)*1.15, Hh=s.y*1.1;
    for(let b=0;b<per;b++){ const u=rnd()*6.283, v=Math.pow(rnd(),0.7), y=(rnd()*0.9-0.25); const o=new THREE.Vector3(Math.cos(u)*v*R,y*Hh*1.4,Math.sin(u)*v*R*0.8);
      const sc=R*(0.8+rnd()*0.7)*(1.0-v*0.3); M.compose(p.clone().add(o),new THREE.Quaternion(),new THREE.Vector3(sc,sc*0.8,sc)); inst.setMatrixAt(j,M); shA[j]=Math.min(1,Math.max(0,0.5+y)); rA[j]=rnd(); j++; } }
  geo.setAttribute('aShade',new THREE.InstancedBufferAttribute(shA,1)); geo.setAttribute('aRnd',new THREE.InstancedBufferAttribute(rA,1));
  inst.material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,
    uniforms:{map:{value:tex},uLit:{value:new THREE.Color(1,1,1)},uSky:{value:new THREE.Color(0.7,0.8,0.9)},uFogN:{value:3800},uFogF:{value:26000}},
    vertexShader:'attribute float aShade; attribute float aRnd; varying vec2 vUv; varying float vSh; varying float vR; varying float vD; varying float vS; void main(){ vUv=uv; vS=length(instanceMatrix[0].xyz); vSh=aShade; vR=aRnd; vec4 c=modelViewMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0); c.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz)); vD=-c.z; gl_Position=projectionMatrix*c; }',
    fragmentShader:'uniform sampler2D map; uniform vec3 uLit; uniform vec3 uSky; uniform float uFogN; uniform float uFogF; varying vec2 vUv; varying float vSh; varying float vR; varying float vD; varying float vS; void main(){ if(vD<1.0) discard; vec4 t=texture2D(map,vUv); float lit=0.35+0.65*vSh; vec3 shadow=mix(uSky*0.6,uLit*vec3(0.55,0.6,0.7),0.5); vec3 c=mix(shadow,uLit*1.12,lit); float f=smoothstep(uFogN,uFogF*1.15,vD); c=mix(c,uSky,f*0.85); float a=t.a*(0.55+0.45*vR)*(1.0-smoothstep(uFogF*0.9,uFogF*1.4,vD))*smoothstep(vS*0.6,vS*2.2,vD); if(a<0.01) discard; gl_FragColor=vec4(c,a); }'});
  inst.frustumCulled=false; inst.renderOrder=5; inst.visible=false; inst.userData.per=per; inst.name='gp2-bulut'; scene.add(inst); GVP.cloud=inst; }

/* ---- sinematik geçiş (efektler açıkken: güneş huzmesi, filmik renk, renk sapması, gren, kenar kararması) */
function gvPassShader(){ const RS=DEV.mobile?24:48;
  return {uniforms:{tDiffuse:{value:null},uSun:{value:new THREE.Vector2(0.5,0.8)},uVis:{value:0},uT:GVP.t,uWarm:{value:0}},
    vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:'uniform sampler2D tDiffuse; uniform vec2 uSun; uniform float uVis; uniform float uT; uniform float uWarm; varying vec2 vUv;\n vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }\n float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n'+
      'void main(){ vec2 d=vUv-0.5; float r=length(d); vec3 c; c.r=texture2D(tDiffuse,vUv+d*0.0022).r; c.g=texture2D(tDiffuse,vUv).g; c.b=texture2D(tDiffuse,vUv-d*0.0022).b;\n vec3 rays=vec3(0.0); if(uVis>0.001){ vec2 st=(vUv-uSun)/'+RS+'.0; vec2 p=vUv; float w=1.0; for(int i=0;i<'+RS+';i++){ p-=st; vec3 s=texture2D(tDiffuse,p).rgb; float b=max(0.0,dot(s,vec3(0.3,0.59,0.11))-0.78); rays+=s*b*w; w*=0.955; } rays*=0.065*uVis*'+(48/RS).toFixed(2)+'; }\n c+=rays*vec3(1.0,0.86,0.66);\n c=clamp(c,0.0,1.0); c=mix(c,smoothstep(0.0,1.0,c),0.28); float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,1.08);\n c=mix(c,c*vec3(1.05,0.98,0.9),uWarm); c+=vec3(0.0,0.012,0.03)*(1.0-smoothstep(0.0,0.35,l));\n c*=1.0-smoothstep(0.45,0.95,r)*0.42; c+=(h(vUv*1000.0+uT)-0.5)*0.03; gl_FragColor=vec4(c,1.0); }'}; }
function gvPassAdd(){ if(!GVP.on||!FX.composer||GVP.pass&&FX.composer.passes.indexOf(GVP.pass)>=0||!THREE.ShaderPass) return; try{
  GVP.pass=new THREE.ShaderPass(gvPassShader()); const P=FX.composer.passes; const gi=P.indexOf(FX.grade); FX.composer.insertPass(GVP.pass,gi<0?Math.max(1,P.length-1):gi);
  const u=FX.grade&&FX.grade.uniforms; if(u&&u.uSat&&u.uCon&&u.uVig){ if(!GVP.keep) GVP.keep={s:u.uSat.value,c:u.uCon.value,v:u.uVig.value}; u.uVig.value=0; }
}catch(e){ gvWarn('sinematik geçiş',e); GVP.pass=null; } }
function gvPassRemove(){ if(FX.composer&&GVP.pass){ const i=FX.composer.passes.indexOf(GVP.pass); if(i>=0) FX.composer.passes.splice(i,1); }
  GVP.pass=null; const u=FX.grade&&FX.grade.uniforms; if(GVP.keep&&u&&u.uSat){ u.uSat.value=GVP.keep.s; u.uCon.value=GVP.keep.c; u.uVig.value=GVP.keep.v; } GVP.keep=null; }

/* ---- aç / kapat */
function gvEnable(){ GVP.on=true; GVP.uOn.value=1;
  try{ gvPatchTerrain(); }catch(e){ gvWarn('arazi',e); }
  try{ gvPatchWater(); }catch(e){ gvWarn('su',e); }
  try{ gvBuildClouds(); }catch(e){ gvWarn('bulut',e); }
  gvCapture(); gvWaterLook(true); GVP.scanT=0; gvPassAdd(); }
function gvDisable(){ GVP.on=false; GVP.uOn.value=0; gvRestorePlane(); gvWaterLook(false);
  if(GVP.cloud) GVP.cloud.visible=false; if(GFX.clouds) GFX.clouds.visible=true; gvPassRemove(); }
function gvFrame(dt){ if(!GVP.on) return; GVP.t.value+=dt||0.016; GVP.envT+=dt||0.016; GVP.scanT-=dt||0.016;
  if(typeof SUN!=='undefined') GVP.sun.value.copy(SUN);
  if(planeGroup){ planeGroup.updateMatrixWorld(); GVP.inv.value.copy(planeGroup.matrixWorld).invert(); }
  if(GVP.scanT<=0){ GVP.scanT=0.5; gvScanPlane(); if(!GVP.ter) gvPatchTerrain(); }
  const th=(typeof TOD!=='undefined'?TOD.h:0); const moved=GVP.envAt?GVP.envAt.distanceTo(camera.position):1e9;
  if(Math.abs(th-GVP.envH)>0.25||(GVP.envT>(SETTINGS.quality>=3&&!DEV.mobile?8:30)&&moved>2500)) gvCapture();
  if(GVP.cloud&&GFX.clouds){ GVP.cloud.visible=true; GFX.clouds.visible=false; GVP.cloud.count=Math.min(GVP.cloud.instanceMatrix.count,(GFX.clouds.count|0)*GVP.cloud.userData.per);
    const U=GVP.cloud.material.uniforms; U.uLit.value.copy(GFX.clouds.material.color).lerp(sunLight.color,0.25); U.uSky.value.copy(scene.fog.color); U.uFogN.value=scene.fog.near; U.uFogF.value=scene.fog.far; }
  if(GVP.pass){ const sp=camera.position.clone().add(GVP.sun.value.clone().multiplyScalar(20000)).project(camera);
    const vis=(sp.z<1&&Math.abs(sp.x)<1.4&&Math.abs(sp.y)<1.4)?1-Math.max(0,Math.max(Math.abs(sp.x),Math.abs(sp.y))-0.8)/0.6:0;
    const u=GVP.pass.uniforms; u.uSun.value.set(sp.x*0.5+0.5,sp.y*0.5+0.5); u.uVis.value=Math.max(0,Math.min(1,vis))*(GVP.sun.value.y>0?1:0); u.uWarm.value=GVP.sun.value.y<0.3?1:0.3; }
  else if(FX.on&&FX.composer) gvPassAdd(); }

/* ---- bağlantılar */
applyQuality=HOOK.wrap('applyQuality','performans/gorsel-paket#_gpQ',function(next){ return function(){ const r=next.apply(this,arguments); gvApply(); return r; }; },applyQuality);
fxBuild=HOOK.wrap('fxBuild','performans/gorsel-paket#_gpFx',function(next){ return function(){ GVP.pass=null; GVP.keep=null; const r=next.apply(this,arguments); if(GVP.on) gvPassAdd(); return r; }; },fxBuild);
renderFrame=HOOK.wrap('renderFrame','performans/gorsel-paket#_gpRF',function(next){ return function(dt){ if(GVP.on){ try{ gvFrame(dt); }catch(e){ gvWarn('kare',e); gvDisable(); SETTINGS.gp='off'; } } return next(dt); }; },renderFrame);
applyLivery=HOOK.wrap('applyLivery','performans/gorsel-paket#_gpLiv',function(next){ return function(m){ if(m&&m.group) gvRestorePlane(m.group); const r=next(m); GVP.scanT=0; return r; }; },applyLivery);
setAircraft=HOOK.wrap('setAircraft','performans/gorsel-paket#_gpAc',function(next){ return function(id){ const r=next(id); GVP.scanT=0; return r; }; },setAircraft);
startGame=HOOK.wrap('startGame','performans/gorsel-paket#_gpStart',function(next){ return function(a,b,c,d){ const r=next(a,b,c,d); if(GVP.on){ GVP.scanT=0; GVP.envT=1e9; GVP.envAt=null; } return r; }; },startGame);
/* ayar satırı: Ayarlar → Grafik → Gelişmiş görsel */
(function(){ const c=typeof $==='function'&&$('setGP'); if(!c||!c.addEventListener) return;
  c.addEventListener('click',function(e){ const b=e.target.closest('button'); if(!b) return; SETTINGS.gp=b.dataset.g; saveSettings(); gvApply(); syncSettingsUI(); }); })();
syncSettingsUI=HOOK.wrap('syncSettingsUI','performans/gorsel-paket#_gpSync',function(next){ return function(){ next(); const c=typeof $==='function'&&$('setGP'); if(!c||!c.children) return;
  const m=SETTINGS.gp||'auto'; Array.prototype.forEach.call(c.children,function(b){ const on=b.dataset.g===m; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false'); });
  const i=$('setGPInfo'); if(i) i.textContent=GVP.on?'Şu an açık':'Şu an kapalı'; }; },syncSettingsUI);
