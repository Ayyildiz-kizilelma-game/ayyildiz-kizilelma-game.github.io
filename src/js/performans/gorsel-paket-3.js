/* ------------------------------------------------------------------ Görsel Paket 3 (V3.49)
   Paket 2'nin üstüne; aynı ayarla açılır/kapanır (Ayarlar → Grafik → Gelişmiş görsel), kapalıyken eski görünüm çizilir.
   • Atmosfer: bütün malzemelerin sisi yükseklikle seyrelir (alçakta pus, yukarıda berrak) ve güneşe bakarken güneş renginde
     parlar. three.js'in ortak sis parçası (ShaderChunk) bir kez değiştirilir; değerler G3 nesnelerinden, bütün malzemelerde ortak.
   • Gökyüzü: güneş küçük ve net, çevresinde yumuşak ışıma; ince sirrus bulutları; gece Samanyolu ve titreşen yıldızlar.
   • Bulutlar: 3B hacimden pişirilmiş 8 kümülüs (assets/gorsel/bulut-*.webp, tools/doku/bulut-pisir.c). Her pikselde altı yönden
     gelen ışık bilinir; güneşin yönüne göre karıştırılır, arkadan vuran güneşte kenarları parlar. Uzaktan yakına sıralı çizilir.
     Dosya gelmezse (çevrimdışı tek dosya) Paket 2'nin bulutları kalır.
   • Bulut gölgeleri arazide ve denizde kayar; art yakıcı alevi yumuşak, şok elmaslı. */
const G3={sun:{x:0,y:1,z:0}, col:{x:1,y:.9,z:.75}, k:{x:0,y:1,z:0,w:0}, t:{value:0}, cl:null, tex:null, sortT:0, day:1, sky:null};
const G3_GLSL='uniform vec3 g3Sun; uniform vec3 g3Col; uniform vec4 g3K;\nvec3 g3Haze(vec3 fc, vec3 d){ float s=max(dot(d,g3Sun),0.0); return mix(fc,g3Col,clamp((pow(s,5.0)*0.30+pow(s,40.0)*0.30)*g3K.y,0.0,0.85)); }\n';
(function g3Fog(){ const C=THREE.ShaderChunk, L=THREE.ShaderLib; if(!C||!L||!C.fog_fragment||C.g3) return;
  try{ C.g3='1';
    C.fog_pars_vertex='#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogW;\n#endif';
    C.fog_vertex='#ifdef USE_FOG\n vFogDepth=-mvPosition.z; vFogW=mvPosition.xyz*mat3(viewMatrix);\n#endif';
    C.fog_pars_fragment='#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogW;\n#ifdef FOG_EXP2\n uniform float fogDensity;\n#else\n uniform float fogNear; uniform float fogFar;\n#endif\n'+G3_GLSL+'#endif';
    C.fog_fragment='#ifdef USE_FOG\n#ifdef FOG_EXP2\n float fogFactor=1.0-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);\n#else\n float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);\n#endif\n vec3 g3Fc=fogColor;\n#ifndef FOG_EXP2\n if(g3K.x>0.5){ float gl=length(vFogW); vec3 gd=vFogW/max(gl,0.001); float hk=vFogW.y/850.0; float ig=abs(hk)>0.001?(1.0-exp(-hk))/hk:1.0;'+
      ' float tau=1.35*max(0.0,gl-250.0)/fogFar*exp(-max(cameraPosition.y,0.0)/850.0)*ig; fogFactor=max(fogFactor,1.0-exp(-tau)); g3Fc=g3Haze(fogColor,gd); }\n#endif\n gl_FragColor.rgb=mix(gl_FragColor.rgb,g3Fc,fogFactor);\n#endif';
    /* yumuşak tepe: ışık alan yüzeyler 1'e çarpıp bembeyaz kesilmez, parlaklık 0,55'ten sonra eğriyle yaklaşır (ışıklar ve alevler hariç) */
    if(C.tonemapping_fragment!=null) C.tonemapping_fragment+='\n#if defined(USE_FOG)&&(defined(LAMBERT)||defined(PHONG)||defined(STANDARD))\n if(g3K.x>0.5){ vec3 g3x=max(gl_FragColor.rgb-0.55,0.0); gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(0.55))+0.45*(1.0-exp(-g3x*1.55)); }\n#endif\n';
    Object.keys(L).forEach(function(k){ const u=L[k].uniforms; if(u&&u.fogColor){ u.g3Sun={value:G3.sun}; u.g3Col={value:G3.col}; u.g3K={value:G3.k}; } });   /* düz nesne: UniformsUtils.clone kopyalamaz, hepsi aynı değeri okur */
  }catch(e){ gvWarn('atmosfer',e); } })();

/* ---- gökyüzü */
(function g3Sky(){ const m=sky&&sky.material; if(!m||!m.uniforms) return; const U=m.uniforms;
  Object.assign(U,{g3Sun:{value:G3.sun},g3Col:{value:G3.col},g3K:{value:G3.k},uFog:{value:new THREE.Color(0xcfe0ec)},uNight:{value:0},uT:G3.t,uCov:{value:0.5}});
  const eski=m.fragmentShader; const govde=eski.slice(eski.indexOf('void main(){')).replace('void main(){','void eskiSky(){');
  m.fragmentShader='uniform float sunK; uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 sun; uniform vec3 uFog; uniform float uNight; uniform float uT; uniform float uCov; varying vec3 vP;\n'+G3_GLSL+GV_N3+govde+
    '\nvoid main(){ if(g3K.x<0.5){ eskiSky(); return; }\n vec3 d=normalize(vP); float h=max(d.y,0.0); vec3 c=mix(hor,mid,smoothstep(0.0,0.24,h)); c=mix(c,top,smoothstep(0.10,0.80,h)); c=mix(c,c*c*1.15+c*0.12,0.35*(1.0-uNight));\n'+
    ' float s=max(dot(d,sun),0.0); vec3 sc=g3Col;\n'+
    ' if(uNight>0.02&&d.y>0.0){ vec2 q=d.xz/(1.0+d.y)*2.0; float band=exp(-pow(dot(d,normalize(vec3(0.62,0.25,-0.74)))*3.2,2.0)); float mw=gfbm(q*3.0+4.0)*gfbm(q*7.0); c+=uNight*band*(vec3(0.20,0.22,0.34)*mw*1.5+vec3(0.10,0.06,0.05)*smoothstep(0.35,0.6,mw));\n'+
    '  vec2 g=q*105.0; vec2 id=floor(g); float r=gh21(id); vec2 f=fract(g)-0.5-(vec2(gh21(id+3.1),gh21(id+7.7))-0.5)*0.6; float st=step(0.90-band*0.08,r)*(1.0-smoothstep(0.03,0.17,length(f)))*(0.6+0.4*sin(uT*3.0+r*90.0)); c+=uNight*st*mix(vec3(0.7,0.8,1.0),vec3(1.0,0.85,0.7),gh21(id+1.3))*smoothstep(0.02,0.25,d.y)*(0.45+3.6*pow(gh21(id+5.0),4.0)); }\n'+
    /* sirrus */
    ' if(d.y>0.015){ vec2 p=d.xz/(d.y+0.16)*1.25+vec2(uT*0.0016,0.0); vec2 w=vec2(gfbm(p*1.1),gfbm(p*1.1+5.2)); float a=gfbm(vec2(p.x*0.75+w.x*1.5,p.y*2.6+w.y*1.6)); a=smoothstep(0.62-uCov*0.25,0.98-uCov*0.1,a+0.22*gfbm(p*7.0)*0.8); a*=smoothstep(0.02,0.22,d.y)*(1.0-uNight*0.75); vec3 ci=mix(vec3(1.0),sc,0.35)*(0.86+0.5*pow(s,4.0)); ci=mix(ci,mix(hor,sc,0.55),1.0-smoothstep(0.1,0.45,sun.y)); c=mix(c,ci,a*mix(0.36,0.60,1.0-smoothstep(0.15,0.5,sun.y))*(1.0-uNight*0.7)); }\n'+
    ' float wm=1.0-smoothstep(0.15,0.5,sun.y); float gl=pow(s,9.0)*(0.035+0.07*wm)*(1.0-h*0.5)+pow(s,70.0)*(0.07+0.10*wm)+pow(s,700.0)*0.26; c+=sc*gl*(1.0-uNight*0.85); c=mix(c,g3Haze(uFog,normalize(vec3(d.x,max(d.y,0.0),d.z))),exp(-h*13.0)*0.92); if(d.y<0.0) c=g3Haze(uFog,normalize(vec3(d.x,0.0,d.z)));\n'+
    ' if(uNight<0.5) c+=vec3(1.0,0.93,0.80)*smoothstep(0.99978,0.99990,dot(d,sun))*(0.9+sunK)*smoothstep(-0.01,0.01,d.y);\n'+
    ' c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))-0.5)/255.0; gl_FragColor=vec4(c,1.0); }';
  gvNu(U); m.needsUpdate=true; G3.sky=U; })();

/* ---- bulutlar */
function g3CloudLoad(){ if(G3.tex||typeof Image==='undefined'||!THREE.TextureLoader||!scene.children) return; G3.tex=[null,null]; const L=new THREE.TextureLoader();
  ['a','b'].forEach(function(k,i){ try{ L.load('assets/gorsel/bulut-'+k+'.webp',function(t){ t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; t.anisotropy=2; G3.tex[i]=t; if(G3.tex[0]&&G3.tex[1]) try{ g3CloudBuild(); }catch(e){ gvWarn('hacimli bulut',e); } },undefined,function(){}); }catch(e){} }); }
function g3CloudBuild(){ const C=GFX.clouds; if(!C||G3.cl) return; let sd=48271; const rnd=function(){ sd=(sd*16807)%2147483647; return sd/2147483647; };
  const L=[]; const add=function(x,y,z,s){ L.push({x:x,y:y,z:z,s:s,k:Math.floor(rnd()*8),m:rnd()<0.5?-1:1,r:rnd()}); };
  const n=DEV.mobile?120:210; for(let i=0;i<n;i++){ const a=rnd()*6.283, R=1500+Math.pow(rnd(),0.62)*27000, x=Math.cos(a)*R, z=Math.sin(a)*R, big=rnd(), s=900+big*big*2600, y=1750+rnd()*650; add(x,y+s*0.18,z,s);
    const m=1+Math.floor(rnd()*3); for(let j=0;j<m;j++) add(x+(rnd()-0.5)*s*1.3,y+s*(0.08+rnd()*0.12),z+(rnd()-0.5)*s*0.9,s*(0.35+rnd()*0.4)); }
  for(let i=0;i<(DEV.mobile?26:44);i++){ const a=rnd()*6.283, R=26000+rnd()*9000, s=4200+rnd()*5200; add(Math.cos(a)*R,1500+s*0.24,Math.sin(a)*R,s); }   /* ufukta dev kümülüsler */
  const N=L.length, geo=new THREE.InstancedBufferGeometry(), q=new THREE.PlaneGeometry(1,1); geo.setIndex(q.index); geo.setAttribute('position',q.attributes.position); geo.setAttribute('uv',q.attributes.uv);
  const P=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4), I=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3); P.usage=I.usage=THREE.DynamicDrawUsage; geo.setAttribute('aP',P); geo.setAttribute('aI',I); geo.instanceCount=N;
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{gvNt:GV_NT,tA:{value:G3.tex[0]},tB:{value:G3.tex[1]},g3Sun:{value:G3.sun},g3Col:{value:G3.col},g3K:{value:G3.k},uLit:{value:new THREE.Color(1,1,1)},uAmb:{value:new THREE.Color(0.6,0.7,0.85)},uFog:{value:new THREE.Color()},uFar:{value:26000},uT:G3.t,uDark:{value:0}},
    vertexShader:'#include <common>\n#include <logdepthbuf_pars_vertex>\nattribute vec4 aP; attribute vec3 aI; uniform vec3 g3Sun; varying vec2 vUv; varying vec2 vQ; varying vec3 vL; varying vec3 vW; varying float vR; varying float vN;\n void main(){ vec3 c=aP.xyz; vec3 toC=cameraPosition-c; float D=length(toC); vec3 f=toC/D; vec3 r=normalize(cross(vec3(0.0,1.0,0.0),f)); vec3 u=normalize(mix(cross(f,r),vec3(0.0,1.0,0.0),0.55)); vec3 wp=c+r*position.x*aP.w+u*position.y*aP.w*0.70; vec4 mvPosition=viewMatrix*vec4(wp,1.0); gl_Position=projectionMatrix*mvPosition;\n#include <logdepthbuf_vertex>\n'+
      ' float fx=aI.y>0.0?uv.x:1.0-uv.x; vQ=uv; vUv=vec2((mod(aI.x,4.0)+0.006+fx*0.988)/4.0,(1.0-floor(aI.x/4.0)+0.006+uv.y*0.988)/2.0); vL=vec3(dot(g3Sun,r)*aI.y,dot(g3Sun,u),dot(g3Sun,f)); vW=wp-cameraPosition; vR=aI.z; vN=smoothstep(aP.w*0.12,aP.w*0.75,D); }',
    fragmentShader:'#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform sampler2D tA; uniform sampler2D tB; uniform vec3 uLit; uniform vec3 uAmb; uniform vec3 uFog; uniform float uFar; uniform float uT; uniform float uDark; varying vec2 vUv; varying vec2 vQ; varying vec3 vL; varying vec3 vW; varying float vR; varying float vN;\n'+G3_GLSL+GV_N3+
      'void main(){\n#include <logdepthbuf_fragment>\n vec3 B=texture2D(tB,vUv).rgb; float a=B.r; if(a<0.012) discard; vec3 A=texture2D(tA,vUv).rgb;\n float e=gfbm(vQ*vec2(17.0,13.0)+vR*40.0+uT*0.01); a=smoothstep(0.0,1.0,a*1.12-(1.0-a)*(e-0.35)*0.9); a*=vN; if(a<0.01) discard;\n'+
      ' vec3 w=vL*vL; float l=w.x*(vL.x>0.0?A.r:A.g)+w.y*(vL.y>0.0?A.b:0.28)+w.z*(vL.z>0.0?B.g:B.b*0.9); l*=(0.86+0.28*e)*mix(0.62,1.0,smoothstep(0.1,0.85,B.r)); float D=length(vW); vec3 d=vW/D; float back=pow(max(dot(d,g3Sun),0.0),10.0)*(1.0-0.8*smoothstep(0.1,1.0,B.r));\n'+
      ' vec3 c=uAmb*(0.34+0.40*A.b)+uLit*l*0.86+g3Col*back*0.42; c*=1.0-uDark*0.5; float f=1.0-exp(-pow(D/uFar,1.5)*1.25); c=mix(c,g3Haze(uFog,d),clamp(f,0.0,0.94)); gl_FragColor=vec4(c,a*(1.0-smoothstep(uFar*1.35,uFar*1.7,D))); }'});
  const mesh=new THREE.Mesh(geo,mat); mesh.frustumCulled=false; mesh.renderOrder=5; mesh.name='gp3-bulut'; mesh.userData={noMerge:true,noBake:true,noCull:true,rs:false,cs:false}; mesh.visible=false; scene.add(mesh); G3.cl={mesh:mesh,L:L,P:P,I:I,N:N}; G3.sortT=0; }
function g3CloudSort(){ const K=G3.cl, c=camera.position, ox=c.x, oz=c.z; /* bulut alanı oyuncuyla gelir: 60 km'lik döşeme */
  const T=60000; K.L.forEach(function(o){ o.wx=o.x+Math.round((ox-o.x)/T)*T; o.wz=o.z+Math.round((oz-o.z)/T)*T; const dx=o.wx-ox, dy=o.y-c.y, dz=o.wz-oz; o.d=dx*dx+dy*dy+dz*dz; });
  K.L.sort(function(a,b){ return b.d-a.d; }); const p=K.P.array, q=K.I.array; for(let i=0;i<K.N;i++){ const o=K.L[i]; p[i*4]=o.wx; p[i*4+1]=o.y; p[i*4+2]=o.wz; p[i*4+3]=o.s; q[i*3]=o.k; q[i*3+1]=o.m; q[i*3+2]=o.r; } K.P.needsUpdate=true; K.I.needsUpdate=true; }

/* ---- kare başı */
const _g3a=new THREE.Color(), _g3b=new THREE.Color();
function g3Frame(dt){ const on=GVP.on; G3.k.x=on?1:0; if(!on){ if(G3.cl) G3.cl.mesh.visible=false; if(TOD.stars) TOD.stars.visible=true; return; } G3.t.value+=dt||0.016; if(!G3.tex) g3CloudLoad();
  const nk=TOD.nightK||0, el=Math.max(0,SUN.y), gold=1-smooth(0.12,0.5,el); G3.sun.x=SUN.x; G3.sun.y=SUN.y; G3.sun.z=SUN.z; const dk=(typeof WX!=='undefined'?Math.max(WX.cur.dark,WX.cur.fog*0.7):0);
  _g3a.setRGB(1.0,0.93,0.80).lerp(_g3b.setRGB(1.0,0.62,0.30),gold*(1-nk)).lerp(_g3b.setRGB(0.42,0.52,0.80),nk); G3.col.x=_g3a.r; G3.col.y=_g3a.g; G3.col.z=_g3a.b; G3.k.y=(nk>0.5?0.28:0.75+0.45*gold)*(1-dk*0.85); G3.k.z=G3.t.value; G3.k.w=(1-nk)*(1-dk)*(0.55+0.45*(1-gold)); G3.day=1-nk;
  if(G3.sky){ G3.sky.uFog.value.copy(scene.fog.color); G3.sky.uNight.value=nk*(1-dk); G3.sky.uCov.value=0.5+0.4*Math.min(1,dk*1.5); }
  if(TOD.stars) TOD.stars.visible=false;   /* yıldızlar artık gökyüzü gölgelendiricisinde */
  if(G3.cl){ const K=G3.cl, U=K.mesh.material.uniforms; K.mesh.visible=true; if(GVP.cloud) GVP.cloud.visible=false; if(GFX.clouds) GFX.clouds.visible=false; G3.sortT-=dt||0.016; const c=camera.position; if(G3.sortT<=0||!G3.sp||G3.sp.distanceToSquared(c)>250000){ G3.sortT=0.6; (G3.sp=G3.sp||new THREE.Vector3()).copy(c); g3CloudSort(); }
    K.mesh.geometry.instanceCount=Math.max(1,Math.floor(K.N*(GFX.cloudN?Math.min(1,(GFX.clouds.count||0)/GFX.cloudN):1)));
    U.uLit.value.copy(sunLight.color).multiplyScalar(nk>0.5?0.34:0.92); U.uAmb.value.copy(G3.sky?G3.sky.mid.value:HEMI.color).lerp(_g3b.setRGB(1,1,1),0.22*(1-nk)).multiplyScalar(nk>0.5?0.75:0.80); U.uFog.value.copy(scene.fog.color); U.uFar.value=Math.max(6000,scene.fog.far*1.05); U.uDark.value=dk; } }
renderFrame=HOOK.wrap('renderFrame','performans/gorsel-paket-3#_g3RF',function(next){ return function(dt){ try{ g3Frame(dt); }catch(e){ if(!G3.err){ G3.err=1; gvWarn('paket 3 kare',e); } } const r=next(dt); G3.k.x=0; return r; }; },renderFrame);   /* k.x yalnız ana sahne çizilirken 1: filo, mağaza ve hangar sahneleri eski sisi kullanır */

/* ---- art yakıcı: iki koninin yerine yumuşak kenarlı, şok elmaslı alev (uzunluğu modelin ölçeğinden okur) */
(function g3Flame(){ const mk=function(ic){ return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false,uniforms:{gvNt:GV_NT,uT:G3.t,uIn:{value:ic}},
    vertexShader:'#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying float vY; varying vec3 vN; varying vec3 vV; varying float vLen; varying float vA; void main(){ vec3 p=position; float y=clamp(p.z,0.0,1.0); float r0=length(p.xy); float body=mix(1.0,0.0,pow(y,1.7))*(1.0+0.35*sin(min(y*3.4,3.14)));  float base=max(1.0-y,0.02); p.xy*=body/base*step(0.0001,r0); vLen=length(modelMatrix[2].xyz); vY=y; vA=atan(p.y,p.x); vec4 mvPosition=modelViewMatrix*vec4(p,1.0); vN=normalize(normalMatrix*vec3(position.xy/max(r0,0.0001)*vec2(1.0),0.12)); vV=normalize(-mvPosition.xyz); gl_Position=projectionMatrix*mvPosition;\n#include <logdepthbuf_vertex>\n}',
    fragmentShader:'#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform float uT; uniform float uIn; varying float vY; varying vec3 vN; varying vec3 vV; varying float vLen; varying float vA;\n'+GV_N3+'void main(){\n#include <logdepthbuf_fragment>\n float f=abs(dot(normalize(vN),normalize(vV))); float ab=smoothstep(3.6,6.0,vLen); float n=gvn(vec2(vA*2.0,vY*vLen*1.6-uT*26.0)); float soft=pow(f,mix(1.8,1.1,uIn)); float fade=pow(1.0-vY,1.35);\n'+
      ' float dia=pow(0.5+0.5*cos(vY*vLen*3.6-0.6),5.0)*exp(-vY*3.2)*ab; vec3 hot=mix(vec3(0.55,0.70,1.0),vec3(1.0,0.96,0.88),uIn); vec3 cool=mix(vec3(0.42,0.30,0.85),vec3(1.0,0.42,0.10),smoothstep(0.05,0.55,vY)*0.85); vec3 c=mix(hot,cool,smoothstep(0.0,mix(0.35,0.65,uIn),vY)); c+=vec3(1.0,0.82,0.55)*dia*1.5;\n float a=soft*fade*(0.75+0.5*n)*mix(0.75,0.95,ab)*mix(0.85,1.25,uIn); gl_FragColor=vec4(c*a,1.0); }'}); };
  G3.fo=mk(0); G3.fi=mk(1); const g3Swap=function(list){ (list||[]).forEach(function(f){ if(f.outer&&f.outer.material===FM_O) [[f.outer,G3.fo,1.25],[f.inner,G3.fi,1.2]].forEach(function(k){ const p=k[0].geometry&&k[0].geometry.parameters, r=(p&&p.radius||0.5)*k[2]; const g=new THREE.ConeGeometry(r,1,20,14,true); g.translate(0,0.5,0); g.rotateX(Math.PI/2); k[0].geometry=g; k[0].material=k[1]; }); }); };
  setAircraft=HOOK.wrap('setAircraft','performans/gorsel-paket-3#_g3Flame',function(next){ return function(id){ const r=next(id); try{ if(model) g3Swap(model.flames); }catch(e){} return r; }; },setAircraft); FM_D.opacity=0.22; G3.swap=g3Swap; })();
