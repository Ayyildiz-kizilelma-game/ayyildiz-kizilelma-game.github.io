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
/* V3.51: gürültü artık hazır dokudan okunur. Eskiden her piksel onlarca kez sinüsle rastgele sayı üretiyordu; telefonda kare süresinin
   yarısından fazlası buydu ve oyun çözünürlüğü düşürüyordu. Doku 64 hücrelik döşeme: R tek katman (gvn), G üç katmanlı toplam (gfbm), B ve A onun eğimi (kabartma tek okumayla çıkar).
   Yarım hassasiyetli ve kendi küçültme kademeleri var: kabartmada basamak, uzakta titreme olmaz. */
const GV_NT={value:null}; (function(){ if(!THREE.DataTexture||!THREE.DataUtils||typeof THREE.DataUtils.toHalfFloat!=="function"||!THREE.HalfFloatType||!THREE.DataUtils.toHalfFloat(1)) return; const S=512, C=64, k=S/C; let sd=90127; const rnd=function(){ sd=(sd*16807)%2147483647; return sd/2147483647; };
  const L=new Float32Array(256*256); for(let i=0;i<L.length;i++) L[i]=rnd(); const val=function(x,y,per){ let i=Math.floor(x), j=Math.floor(y), f=x-i, g=y-j; f=f*f*(3-2*f); g=g*g*(3-2*g); const a=((i%per)+per)%per, b=(a+1)%per, c=((j%per)+per)%per*256, d=(((j%per)+per+1)%per)*256; return (L[c+a]*(1-f)+L[c+b]*f)*(1-g)+(L[d+a]*(1-f)+L[d+b]*f)*g; };
  let R=new Float32Array(S*S), G=new Float32Array(S*S); for(let y=0;y<S;y++) for(let x=0;x<S;x++){ const u=(x+0.5)/k, v=(y+0.5)/k; R[y*S+x]=val(u,v,C); G[y*S+x]=1.107*(0.5*R[y*S+x]+0.25*val(u*2+17,v*2+9,C*2)+0.125*val(u*4+5,v*4+27,C*4)); }
  let X=new Float32Array(S*S), Y=new Float32Array(S*S); for(let y=0;y<S;y++) for(let x=0;x<S;x++){ X[y*S+x]=(G[y*S+(x+1)%S]-G[y*S+(x+S-1)%S])*k/2; Y[y*S+x]=(G[((y+1)%S)*S+x]-G[((y+S-1)%S)*S+x])*k/2; }
  const mips=[]; let n=S; for(;;){ const d=new Uint16Array(n*n*4); for(let i=0;i<n*n;i++){ d[i*4]=THREE.DataUtils.toHalfFloat(R[i]); d[i*4+1]=THREE.DataUtils.toHalfFloat(G[i]); d[i*4+2]=THREE.DataUtils.toHalfFloat(X[i]); d[i*4+3]=THREE.DataUtils.toHalfFloat(Y[i]); } mips.push({data:d,width:n,height:n}); if(n===1) break; const m=n/2, r2=new Float32Array(m*m), g2=new Float32Array(m*m), x2=new Float32Array(m*m), y2=new Float32Array(m*m); for(let y=0;y<m;y++) for(let x=0;x<m;x++){ const a=2*y*n+2*x; r2[y*m+x]=(R[a]+R[a+1]+R[a+n]+R[a+n+1])/4; g2[y*m+x]=(G[a]+G[a+1]+G[a+n]+G[a+n+1])/4; x2[y*m+x]=(X[a]+X[a+1]+X[a+n]+X[a+n+1])/4; y2[y*m+x]=(Y[a]+Y[a+1]+Y[a+n]+Y[a+n+1])/4; } R=r2; G=g2; X=x2; Y=y2; n=m; }
  const t=new THREE.DataTexture(mips[0].data,S,S,THREE.RGBAFormat,THREE.HalfFloatType); t.mipmaps=mips; t.generateMipmaps=false; t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=DEV.mobile?2:8;   /* V3.52: eğik bakışta çizgi çizgi bulanıklık olmasın */ t.needsUpdate=true; GV_NT.value=t; })();
function gvNu(u){ u.gvNt=GV_NT; return u; }   /* GV_N3 kullanan her malzemenin uniform'larına eklenir */
const GV_N3='float gh21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }\n'+(GV_NT.value?
  'uniform sampler2D gvNt;\n float gvn(vec2 p){ return texture2D(gvNt,p*0.015625).r; }\n float gfbm(vec2 p){ return texture2D(gvNt,p*0.015625).g; }\n vec2 geg(vec2 p){ return texture2D(gvNt,p*0.015625).ba; }\n':
  'float gvn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(gh21(i),gh21(i+vec2(1,0)),f.x),mix(gh21(i+vec2(0,1)),gh21(i+vec2(1,1)),f.x),f.y); }\n float gfbm(vec2 p){ return 1.107*(0.5*gvn(p)+0.25*gvn(p*2.03+vec2(1.7,9.2))+0.125*gvn(p*4.12+vec2(5.2,27.9))); }\n vec2 geg(vec2 p){ float a=gfbm(p); return vec2(gfbm(p+vec2(0.1,0.0))-a,gfbm(p+vec2(0.0,0.1))-a)*10.0; }\n');
function gvWarn(what,e){ try{ console.warn('Gelişmiş görsel: '+what+' atlandı ('+String(e&&e.message||e).slice(0,120)+')'); }catch(x){} }
function gvWanted(){ const m=SETTINGS.gp||'auto'; if(m==='off') return false; if(m==='on') return true;
  return (SETTINGS.quality|0)>=2&&!(typeof DEV!=='undefined'&&DEV.safe); }
function gvApply(){ const w=gvWanted(); if(w&&!GVP.on) gvEnable(); else if(!w&&GVP.on) gvDisable(); }


/* ---- çevre yansıması: kameranın olduğu yerden 6 yönlü çekim (uçak gizli) */
/* V3.51: ilk çekim tek seferde; oyun sırasında karede bir yüz çizilir (altı çizim bir kareye binince ekran takılıyordu) */
function gvYuz(i){ const sz=DEV.mobile?128:256;
  if(!GVP.cube){ GVP.cube=new THREE.WebGLCubeRenderTarget(sz,{type:THREE.HalfFloatType}); GVP.cc=new THREE.CubeCamera(2,90000,GVP.cube); }
  const pv=planeGroup?planeGroup.visible:true; if(planeGroup) planeGroup.visible=false; const cv=GVP.cloud?GVP.cloud.visible:false; if(GVP.cloud) GVP.cloud.visible=false;
  const hb=typeof hmB==='function'?hmB():null, hr=hb&&hb.root; if(hr) hr.visible=false;   /* V3.50: yakındaki köprü ve yapılar suda yanlış yerde yansımasın */
  /* V2.94: çekim sırasında su kendi çekilen görüntüsünü yansıtmasın (ekran kartı "feedback loop" hatası, atlanan çizimler) */
  const wm=GVP.water, we=wm?wm.envMap:null; if(wm) wm.envMap=null; const sh=renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate=false;
  try{ if(i<0||!GVP.cc.children||GVP.cc.children.length<6||!renderer.setRenderTarget){ GVP.cc.position.copy(camera.position); GVP.cc.update(renderer,scene); }
    else { const c=GVP.cc; if(i===0) c.position.copy(camera.position); if(c.coordinateSystem!==renderer.coordinateSystem){ c.coordinateSystem=renderer.coordinateSystem; c.updateCoordinateSystem(); } c.updateMatrixWorld(); const old=renderer.getRenderTarget(), gm=GVP.cube.texture.generateMipmaps; GVP.cube.texture.generateMipmaps=gm&&i===5; renderer.setRenderTarget(GVP.cube,i); renderer.render(scene,c.children[i]); renderer.setRenderTarget(old); GVP.cube.texture.generateMipmaps=gm; } }
  finally { renderer.shadowMap.autoUpdate=sh; if(wm) wm.envMap=we; if(hr) hr.visible=true; if(planeGroup) planeGroup.visible=pv; if(GVP.cloud) GVP.cloud.visible=cv; } }
function gvCapture(){ GVP.sira=null; try{ gvYuz(-1); gvCevre(); }catch(e){ gvWarn('yansıma',e); GVP.envAt=camera.position.clone(); } }
function gvCaptureSira(){ if(GVP.sira==null) return; try{ if(GVP.sira<6) gvYuz(GVP.sira); else { GVP.sira=null; gvCevre(); return; } GVP.sira++; }catch(e){ GVP.sira=null; gvWarn('yansıma',e); } }
function gvCevre(){ try{
  if(!GVP.pm) GVP.pm=new THREE.PMREMGenerator(renderer);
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
    s.onBeforeCompile=function(sh){ if(LU) livPatch(sh,LU); gvNu(sh.uniforms); sh.uniforms.uInv=GVP.inv; sh.uniforms.uP={value:P};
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
/* V3.49 (Paket 3): doğal çim tonları, tarla parselleri, orman lekeleri, ışıkla çalışan kabartma, kayan bulut gölgesi */
const GV_CS='float gCs(vec2 q){ vec2 p=q*0.00030+vec2(g3K.z*0.0035,g3K.z*0.0012); float a=gfbm(p)*1.033; return smoothstep(0.50,0.66,a)*g3K.w; }\n';
function gvPatchTerrain(){ const ter=(typeof gtTerrain==='function')?gtTerrain():null; if(!ter||!ter.material||ter.material.userData.gp2) return; const tm=ter.material; tm.userData.gp2=true; GVP.ter=tm;
  tm.onBeforeCompile=function(sh){ gvNu(sh.uniforms); sh.uniforms.uTar=HARITA.uTar; sh.uniforms.uBoz=HARITA.uBoz; sh.uniforms.uSun=GVP.sun; sh.uniforms.uGp=GVP.uOn;
    sh.vertexShader='varying vec3 vWp; varying vec3 vNw;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vWp=(modelMatrix*vec4(transformed,1.0)).xyz; vNw=normalize(mat3(modelMatrix)*objectNormal);');
    sh.fragmentShader='uniform float uTar; uniform float uBoz; uniform vec3 uSun; uniform float uGp; varying vec3 vWp; varying vec3 vNw; float gRk=0.0;\n'+GV_N3+sh.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+GV_CS).replace('#include <color_fragment>','#include <color_fragment>\n'+
    ' if(uGp>0.5){ vec2 q=vWp.xz; float D=length(vWp-cameraPosition); float n1=gfbm(q*0.0022), n2=gfbm(q*0.018), n3=gfbm(q*0.15), n4=gvn(q*1.3); vec3 base=diffuseColor.rgb; float sl=1.0-clamp(vNw.y,0.0,1.0);\n'+
    ' vec3 grass=mix(vec3(0.215,0.262,0.118),vec3(0.340,0.352,0.180),n2); grass=mix(grass,vec3(0.47,0.42,0.255),smoothstep(0.52,0.80,gfbm(q*0.006+7.0))*0.75); grass=mix(grass,mix(vec3(0.44,0.385,0.225),vec3(0.36,0.345,0.185),n2),uBoz*0.72); float fo=smoothstep(0.52,0.66,n1+0.10*(n2-0.5))*(1.0-uBoz*0.7); grass=mix(grass,vec3(0.085,0.140,0.060)*(0.65+0.8*n3),fo*0.82); grass*=0.80+0.42*n3+0.14*(n4-0.5); float yk=1.0-smoothstep(40.0,260.0,D); if(yk>0.0) grass*=1.0+yk*((gvn(q*vec2(9.0,3.1))-0.5)*0.42+(gvn(q*vec2(2.3,7.0)+4.0)-0.5)*0.40);\n'+
    /* tarlalar: düz ve alçak yerde, döndürülmüş parseller */
    ' float ta=smoothstep(0.050,0.018,sl)*smoothstep(10.0,16.0,vWp.y)*(1.0-smoothstep(150.0,230.0,vWp.y))*smoothstep(0.50-uTar,0.56-uTar,gfbm(q*0.0011+21.0))*(1.0-fo)*(1.0-smoothstep(0.50,0.56,base.b/max(base.g,0.01))); if(ta>0.01){ vec2 r=mat2(0.891,-0.454,0.454,0.891)*(q+gvn(q*0.002)*120.0); vec2 cs=vec2(260.0,150.0); r.x+=floor(r.y/cs.y)*97.0; vec2 id=floor(r/cs), f=fract(r/cs); float hh=gh21(id), h2=gh21(id+9.3); vec3 ek=hh<0.28?vec3(0.56,0.46,0.22):hh<0.48?vec3(0.30,0.36,0.13):hh<0.66?vec3(0.40,0.29,0.18):hh<0.84?vec3(0.20,0.28,0.10):vec3(0.62,0.55,0.30);\n'+
    '  float sr=sin((h2<0.5?r.x:r.y)*0.55)*0.5+0.5; ek*=0.88+0.20*sr*(1.0-smoothstep(500.0,2600.0,D))+0.18*(n3-0.5); vec2 ed=min(f,1.0-f)*cs; float hd=1.0-smoothstep(1.5,5.0+D*0.0012,min(ed.x,ed.y)); ek=mix(ek,vec3(0.10,0.15,0.06),hd*0.75); grass=mix(grass,ek,ta*0.88); }\n'+
    ' float g=clamp((base.g-base.r*0.6)*3.0,0.0,1.0); vec3 col=mix(base*(0.62+0.42*n3),grass,g*0.94);\n'+
    ' float strata=0.5+0.5*sin(vWp.y*0.10+n2*7.0+n1*5.0); vec3 rock=mix(vec3(0.275,0.255,0.235),vec3(0.46,0.42,0.37),strata*0.55+n3*0.45)*(0.55+0.75*n3); gRk=smoothstep(0.17,0.40,sl+0.16*(n2-0.5)+0.06*(n3-0.5)); col=mix(col,rock,gRk);\n'+
    ' float kum=smoothstep(8.5,3.0,vWp.y+n2*3.0)*smoothstep(-3.0,0.5,vWp.y)*(1.0-gRk); col=mix(col,mix(vec3(0.47,0.40,0.28),vec3(0.80,0.71,0.53),smoothstep(0.4,2.6,vWp.y+n4*0.8))*(0.88+0.22*n3),kum*0.92);\n'+
    ' float kar=smoothstep(560.0,820.0,vWp.y+n2*190.0-sl*420.0)*(1.0-smoothstep(0.42,0.66,sl+0.12*(n3-0.5))); col=mix(col,vec3(0.86,0.90,0.96)*(0.88+0.14*n3),kar); gRk*=1.0-kar*0.55;\n'+
    ' col*=1.0-0.46*gCs(q); diffuseColor.rgb=col; }')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n if(uGp>0.5){ float D=length(vWp-cameraPosition); vec2 q=vWp.xz+vWp.y*vec2(0.37,0.53); float k1=1.0-smoothstep(1500.0,9000.0,D), k2=1.0-smoothstep(250.0,1400.0,D); float A1=mix(5.0,24.0,gRk);\n'+
    '  vec2 e1=geg(q*0.031); vec3 bn=vec3(-e1.x,0.0,-e1.y)*0.056*A1*k1;\n'+
    '  if(k2>0.01){ vec2 e2=geg(q*0.42); bn+=vec3(-e2.x,0.0,-e2.y)*0.34*mix(0.5,1.7,gRk)*k2; } normal=normalize((viewMatrix*vec4(normalize(vNw+bn),0.0)).xyz); }'); };
  tm.customProgramCacheKey=function(){ return 'gp4ter'; }; tm.needsUpdate=true; }
/* deniz tabanının derinliği (arazi ızgarasından): sığ yerde turkuaz su ve kıyıya vuran köpük */
function gvDepthTex(H,GS,H0,CELL){ const d=new Uint8Array(GS*GS*4); for(let i=0;i<GS*GS;i++){ const v=H[i]; d[i*4]=Math.max(0,Math.min(255,Math.round(127.5-v*6))); d[i*4+1]=Math.max(0,Math.min(255,Math.round(-v*5.6))); d[i*4+3]=255; }
  const t=new THREE.DataTexture(d,GS,GS,THREE.RGBAFormat); t.minFilter=t.magFilter=THREE.LinearFilter; t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping; t.needsUpdate=true; return {t:t,r:new THREE.Vector4(H0-CELL/2,H0-CELL/2,1/(GS*CELL),1/(GS*CELL))}; }
function gvPatchWater(){ const W=GFX.water; if(!W||!W.material||W.material.userData.gp2) return; const wm=W.material; wm.userData.gp2=true; GVP.water=wm;
  GVP.wKeep={specular:wm.specular?wm.specular.clone():null,shininess:wm.shininess,reflectivity:wm.reflectivity,combine:wm.combine,opacity:wm.opacity};   /* telefonda su Lambert: parlama rengi yok */
  const dt0=(typeof TERH_G!=='undefined'&&TERH_G)?gvDepthTex(TERH_G.H,TERH_G.GS,TERH_G.H0,TERH_G.CELL):null; HARITA.uH1={value:null}; HARITA.uR1={value:new THREE.Vector4()}; hmSuDip(hmB());
  wm.onBeforeCompile=function(sh){ gvNu(sh.uniforms); sh.uniforms.uT=GVP.t; sh.uniforms.uGp=GVP.uOn; sh.uniforms.uH0={value:dt0?dt0.t:null}; sh.uniforms.uR0={value:dt0?dt0.r:new THREE.Vector4()}; sh.uniforms.uH1=HARITA.uH1; sh.uniforms.uR1=HARITA.uR1;
    sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vWp=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader='uniform float uT; uniform float uGp; uniform sampler2D uH0; uniform sampler2D uH1; uniform vec4 uR0; uniform vec4 uR1; varying vec3 vWp; float gFoam=0.0;\n vec2 gDep(vec2 q){ vec2 a=(q-uR0.xy)*uR0.zw; vec2 r=vec2(1.0); if(uR0.z>0.0&&a.x>0.0&&a.y>0.0&&a.x<1.0&&a.y<1.0) r=texture2D(uH0,a).rg; else if(uR1.z>0.0){ a=(q-uR1.xy)*uR1.zw; if(a.x>0.0&&a.y>0.0&&a.x<1.0&&a.y<1.0) r=texture2D(uH1,a).rg; } return r; }\n'+GV_N3+sh.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+GV_CS)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n vec3 gvN0=normal; if(uGp>0.5){ vec2 q=vWp.xz; float e=0.6, t=uT; float fw=length(fwidth(q));\n float w1=1.0-smoothstep(6.0,14.0,fw), w2=1.0-smoothstep(0.9,2.2,fw), w3=1.0-smoothstep(0.12,0.35,fw);\n vec2 eg=geg(q*0.045+vec2(t*0.05,t*0.03))*0.045*w1; if(w2>0.01) eg+=geg(q*0.25-vec2(t*0.12,-t*0.07))*0.0875*w2; if(w3>0.01) eg+=geg(q*1.4+t*0.4)*0.20*w3; float dd=1.0-smoothstep(300.0,5000.0,length(vWp.xz-cameraPosition.xz)); float k=1.5*(0.3+0.7*dd);\n vec3 wn=normalize(vec3(-eg.x*k,1.0,-eg.y*k)); normal=normalize((viewMatrix*vec4(wn,0.0)).xyz); }')
      .replace('#include <envmap_fragment>',(function(){ const c=THREE.ShaderChunk&&THREE.ShaderChunk.envmap_fragment; if(!c) return '#include <envmap_fragment>';
        return '#ifdef USE_ENVMAP\n float gvRefl=reflectivity; if(uGp>0.5){ vec3 gvV=normalize(vViewPosition); float gvC=clamp(dot(normalize(mix(gvN0,normal,0.45)),gvV),0.0,1.0); gvRefl=(0.035+0.80*pow(1.0-gvC,4.2))*(1.0-gFoam); }\n#endif\n'+c.replace(/\breflectivity\b/g,'gvRefl'); })())
      .replace('#include <color_fragment>','#include <color_fragment>\n if(uGp>0.5){ vec2 q=vWp.xz; float D=length(q-cameraPosition.xz); float far=smoothstep(800.0,12000.0,D); vec2 dp=gDep(q); float m=(dp.x*255.0-127.5)/6.0; float sig=1.0-smoothstep(0.02,0.62,dp.y); float n=gfbm(q*0.004);\n vec3 derin=diffuseColor.rgb*mix(vec3(0.20,0.40,0.44),vec3(0.34,0.46,0.54),far)*(0.85+0.3*n); vec3 sigr=mix(diffuseColor.rgb*vec3(0.55,1.05,0.92),vec3(0.36,0.72,0.66)*(diffuseColor.b+0.25),0.6); vec3 c=mix(derin,sigr,sig*sig*0.85);\n'+
        ' float nf=gfbm(q*0.05+uT*0.05), nn=gvn(q*0.9+uT*0.6); float dalga=0.5+0.5*sin(m*2.6-uT*0.85+nf*7.0); float kopuk=smoothstep(3.6,0.0,m)*step(-1.5,m)*(smoothstep(0.72,0.98,dalga)*0.75+smoothstep(1.1,0.0,m)*0.8)*smoothstep(0.25,0.62,nn*0.5+nf*0.6)*(1.0-smoothstep(1500.0,7000.0,D)); float beyaz=smoothstep(0.66,0.80,gfbm(q*vec2(0.055,0.12)+vec2(uT*0.05,uT*0.11)))*smoothstep(0.45,0.7,gvn(q*0.006+uT*0.01))*(1.0-smoothstep(500.0,2600.0,D))*0.5*(1.0-sig); gFoam=clamp(kopuk+beyaz,0.0,1.0);\n c*=1.0-0.30*gCs(q); c=mix(c,vec3(0.93,0.96,0.97)*(0.35+0.65*diffuseColor.b/0.66),gFoam); diffuseColor.rgb=c; diffuseColor.a=mix(mix(0.97,0.52,sig*sig),0.95,gFoam); }'); };
  wm.customProgramCacheKey=function(){ return 'gp3water'; }; wm.needsUpdate=true; }
/* V2.92: telefonda su süzülmüş (PMREM) çevreyi yansıtır: 128 piksellik ham küp düz suda kare kare, basamaklı lekeler yapıyordu.
   Bilgisayarda 256 piksellik ham küp keskin kalır (akşam ayna gibi yansıma). */
function gvWaterEnv(){ return DEV.mobile?(GVP.env||null):(GVP.cube?GVP.cube.texture:null); }
function gvWaterLook(on){ const wm=GVP.water; if(!wm) return; const k=GVP.wKeep;
  if(on){ if(wm.specular) wm.specular.setHex(0x0a0908); if('shininess' in wm) wm.shininess=170; wm.envMap=gvWaterEnv(); wm.reflectivity=0.46; wm.combine=THREE.MixOperation; wm.opacity=Math.max(k.opacity,0.9); }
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
    fragmentShader:'uniform sampler2D tDiffuse; uniform vec2 uSun; uniform float uVis; uniform float uT; uniform float uWarm; varying vec2 vUv;\n float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n float dsk(vec2 p,vec2 c,float r,float s){ vec2 d=(p-c)*vec2(1.9,1.0); return 1.0-smoothstep(r-s,r,length(d)); }\n'+
      'void main(){ vec2 d=vUv-0.5; float r=length(d); vec3 c; vec2 ca=d*r*0.0034; c.r=texture2D(tDiffuse,vUv+ca).r; c.g=texture2D(tDiffuse,vUv).g; c.b=texture2D(tDiffuse,vUv-ca).b;\n vec3 rays=vec3(0.0); float gor=0.0; if(uVis>0.001){ vec2 st=(vUv-uSun)/'+RS+'.0; float jt=h(gl_FragCoord.xy); vec2 p=vUv-st*jt; float w=1.0; for(int i=0;i<'+RS+';i++){ p-=st; vec2 e=(p-uSun)*vec2(1.9,1.0); float near=exp(-dot(e,e)*5.5); vec3 s=texture2D(tDiffuse,clamp(p,0.002,0.998)).rgb; float b=smoothstep(0.62,1.0,dot(s,vec3(0.3,0.59,0.11)))*near; rays+=s*b*w; w*=0.965; } rays*=mix(0.002,0.028,smoothstep(0.3,1.0,uWarm))*uVis*'+(48/RS).toFixed(2)+'; gor=smoothstep(0.80,0.98,dot(texture2D(tDiffuse,clamp(uSun,0.01,0.99)).rgb,vec3(0.333)))*uVis; }\n'+
      ' rays=min(rays,vec3(0.55)); c+=rays*mix(vec3(1.0,0.92,0.78),vec3(1.0,0.72,0.42),uWarm)*(1.0-c*0.75);\n'+
      /* mercek parlaması: güneş görünürken ekran ortasından geçen hafif halkalar */
      ' if(gor>0.01){ vec2 ax=0.5-uSun; vec3 fl=vec3(0.0); fl+=vec3(0.30,0.55,0.35)*dsk(vUv,uSun+ax*0.62,0.035,0.012); fl+=vec3(0.55,0.35,0.20)*dsk(vUv,uSun+ax*1.28,0.075,0.030)*0.55; fl+=vec3(0.25,0.35,0.65)*dsk(vUv,uSun+ax*1.72,0.050,0.016)*0.7; fl+=vec3(0.50,0.25,0.45)*dsk(vUv,uSun+ax*2.15,0.12,0.06)*0.35; vec2 sd=(vUv-uSun)*vec2(1.9,1.0); fl+=vec3(0.45,0.55,0.75)*exp(-abs(sd.y)*70.0)*exp(-abs(sd.x)*2.6)*0.55; c+=fl*0.11*gor; }\n'+
      ' c=clamp(c,0.0,1.4); c=c*(1.0+c*0.10)/(1.0+c*0.20)*1.075; float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,1.10); vec3 sc=c*c*(3.0-2.0*c); c=mix(c,sc,0.26);\n c=mix(c,c*vec3(1.045,0.985,0.92),uWarm); c+=vec3(-0.004,0.006,0.022)*(1.0-smoothstep(0.0,0.42,l)); c+=vec3(0.018,0.008,-0.010)*smoothstep(0.5,1.0,l);\n c*=1.0-smoothstep(0.42,1.0,r)*0.36; c+=(h(vUv*1000.0+uT)-0.5)*0.016; gl_FragColor=vec4(c,1.0); }'}; }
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
  if(Math.abs(th-GVP.envH)>0.25||(GVP.envT>(SETTINGS.quality>=3&&!DEV.mobile?8:30)&&moved>2500)){ if(!GVP.env||state==='menu') gvCapture(); else if(GVP.sira==null) GVP.sira=0; } gvCaptureSira();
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
