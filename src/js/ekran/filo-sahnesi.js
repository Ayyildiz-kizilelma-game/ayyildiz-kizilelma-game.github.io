/* ------------------------------------------------------------------ Filo sahnesi: apron (V3.28)
   Kariyer → Filo, when you are in a fleet (or look at one from the list), opens as a 3D apron instead of a window:
   • every pilot's aircraft stands on its own lit platform with a plaque (number, rank, role, call sign, emblem, weekly TP);
     the ring colour tells who is who: you red, the week's leader gold, the top three white, the rest blue;
   • formation chosen by the komutan: V, Çizgi or Blok; past 15 pilots a second row opens (up to 30);
   • the environment follows the clock (gündüz · akşam · gece): sky, sun or stars, lights and floodlight beams;
     an arched hangar with the fleet's name and emblem, flags, a control tower with a beacon, ground vehicles;
   • life: the platforms turn slowly, a five-jet Hürjet formation with red-white smoke passes every ~25 s, flags wave,
     dust drifts in the light; a pilot seen in the last 5 minutes has a glowing engine;
   • opening: the camera glides down from the hangar and visits the week's top three (a tap skips);
   • national days: a giant flag on the hangar and fireworks; the season colour tints the sign and the leader;
     reaching 10/25/50 thousand TP this week starts a celebration (flyby + fireworks) once;
   • ambient sound (wind, distant jets, radio clicks) on the Ortam bus;
   • the old fleet window is still there for the management (applications, roles, settings, leaving): "Filo işlemleri".
   Performance: on low graphics or past the 10th pilot the aircraft are merged into one mesh; dust, beams and fireworks
   follow the quality setting. Server extras (supabase/filo-sahne.sql) are optional: without them aircraft come from rank. */
const FS={on:false, built:false, S:null, cam:null, ui:null, env:null, G:null, pos:[], turn:[], glow:[], t:0, view:null, home:null, intro:null,
  jets:null, jetT:Infinity, jetOn:0, fw:[], fwT:0, flags:[], aud:null, todF:null, tod:null, no2:false, noV:false, rk:null, kut:0, focusI:null, modal:false};
const FS_AC=['kaan','hurjet','hurkus','anka3','akinci','kizilelma','tb3','tb2','aksungur','anka'];
const FS_DIZ=[['v','V'],['cizgi','Çizgi'],['blok','Blok']];
const FS_TOD={
  gunduz:{sky:[['0','#2f6fb8'],['0.38','#7fb3e6'],['0.49','#cfe3f2'],['0.5','#e8eef0'],['0.53','#5a5f58'],['1','#30332e']], fog:0xc6d8e6, hemi:[0xd8e8ff,0x5a5040,0.85], key:[0xfff4e0,1.5], fill:0.35, sun:[0xffffff,0.55], beams:0, stars:0, inner:0xfff0d8, mtn:0x6a7f99},
  aksam:{sky:[['0','#0e1830'],['0.28','#24375e'],['0.42','#7a6f8a'],['0.48','#e0a070'],['0.5','#f2b27a'],['0.53','#3a3036'],['1','#1c1a1e']], fog:0xd99a6c, hemi:[0xa9bce0,0x4a3a30,0.7], key:[0xffb27a,1.25], fill:0.45, sun:[0xffc890,1], beams:0.55, stars:0, inner:0xffd9a6, mtn:0x2c2a3c},
  gece:{sky:[['0','#03060f'],['0.35','#0a1226'],['0.48','#1a2340'],['0.5','#23304f'],['0.53','#0c0d12'],['1','#08080b']], fog:0x141a2a, hemi:[0x4a5a80,0x14110f,0.42], key:[0x9fb4ff,0.35], fill:0.25, sun:[0xcfd8ff,0.35], beams:0.85, stars:1, inner:0xffcf8a, mtn:0x0d1020}};
function fsOff(){ return SETTINGS.fsOff===true||typeof THREE==='undefined'||typeof renderer==='undefined'||typeof buildModel!=='function'; }
function fsLow(){ const q=SETTINGS.quality|0; return q<=0||(typeof DEV!=='undefined'&&DEV.mobile&&q<=1); }
function fsTodNow(ms){ if(FS.todF) return FS.todF; const h=new Date(ms==null?Date.now():ms).getHours(); return h>=20||h<6?'gece':(h<8||h>=17)?'aksam':'gunduz'; }
function fsEsc(t){ return typeof lbEsc==='function'?lbEsc(t):String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
function fsCv(w,h,f){ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); try{ t.colorSpace=THREE.SRGBColorSpace; }catch(e){} return t; }
function fsHash(s){ s=String(s||''); let h=0; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return Math.abs(h); }
/* ---- who flies what: the server's apron choice, else you: your hangar aircraft, else one picked from rank and id */
function fsMe(m){ return !!m&&(m.me===true||(typeof flUid==='function'&&!!flUid()&&m.user_id===flUid())); }
function fsAcOf(m){ const ok=function(id){ return !!id&&typeof AIRCRAFT!=='undefined'&&!!AIRCRAFT[id]; };
  if(fsMe(m)&&ok(selectedId)) return selectedId; if(ok(m.ac)) return m.ac;
  const pool=FS_AC.filter(ok), r=m.rank|0, top=Math.max(2,Math.min(pool.length,3+r)); return pool.length?pool[fsHash(m.user_id||m.callsign)%top]:'kaan'; }
function fsPaintOf(m,ac){ const sid=fsMe(m)?(typeof PAINT!=='undefined'?PAINT[ac]:null):m.boya; return sid&&sid!=='std'&&typeof PSCHEMES!=='undefined'&&PSCHEMES.some(function(P){ return P.id===sid; })?sid:null; }
function fsOnline(m,now){ if(fsMe(m)) return true; const t=m.son?Date.parse(m.son):0; return t>0&&(now||Date.now())-t<5*60e3; }
/* ---- formation: slots on the apron (x across, z away from the camera) */
function fsSlots(n,kind){ const L=[];
  for(let i=0;i<n;i++){ let x=0,z=0;
    if(kind==='cizgi'){ const row=Math.floor(i/7), col=i%7, k=Math.ceil(col/2), sd=col%2?-1:1; x=sd*k*31; z=-row*36-(row?6:0); }
    else if(kind==='blok'){ const row=Math.floor(i/5), col=i%5; x=(col-2)*32+(row%2?16:0); z=-row*32; }
    else { const row=Math.floor(i/15), ii=i%15, k=Math.ceil(ii/2), sd=ii%2?-1:1; x=sd*k*30+(row?15:0); z=-k*24-(ii?4:0)-row*62; }
    L.push({x:x,z:z}); }
  return L; }
function fsDiz(){ const F=FL.fleet||{}; let d=F.dizilis; try{ const l=stGet('ayy-fs-diz-'+F.id); if(!d&&l) d=l; }catch(e){} return FS_DIZ.some(function(q){ return q[0]===d; })?d:'v'; }
/* ---- the static environment (built once) */
function fsBuildEnv(){ const S=new THREE.Scene(); FS.S=S; const E=FS.env={};
  const M=function(c,o){ return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o||{})); };
  const add=function(g,m,x,y,z,par){ const o=new THREE.Mesh(g,m); o.position.set(x||0,y||0,z||0); (par||S).add(o); return o; };
  S.fog=new THREE.Fog(0xd99a6c,230,620);
  E.sky=new THREE.Mesh(new THREE.SphereGeometry(800,32,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false})); S.add(E.sky);
  E.sun=new THREE.Sprite(new THREE.SpriteMaterial({map:fsCv(256,256,function(x){ const g=x.createRadialGradient(128,128,4,128,128,128); g.addColorStop(0,'rgba(255,245,225,1)'); g.addColorStop(0.12,'rgba(255,210,150,.9)'); g.addColorStop(0.4,'rgba(255,160,100,.25)'); g.addColorStop(1,'rgba(255,120,60,0)'); x.fillStyle=g; x.fillRect(0,0,256,256); }),fog:false,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending}));
  E.sun.scale.set(260,260,1); S.add(E.sun);
  const sg=new THREE.BufferGeometry(), sp=[]; for(let i=0;i<900;i++){ const a=Math.random()*Math.PI*2, e=0.06+Math.random()*1.4, r=760; sp.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r); } sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
  E.stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.85,depthWrite:false})); S.add(E.stars);
  E.hemi=new THREE.HemisphereLight(0xa9bce0,0x4a3a30,0.7); S.add(E.hemi); S.add(new THREE.AmbientLight(0xffe0c0,0.1));
  E.key=new THREE.DirectionalLight(0xffb27a,1.25); E.key.position.set(160,70,-220); S.add(E.key);
  E.fill=new THREE.DirectionalLight(0x8fb0ff,0.45); E.fill.position.set(-120,90,160); S.add(E.fill);
  E.flood=new THREE.DirectionalLight(0xfff1dc,1); E.flood.position.set(30,140,150); E.flood.target.position.set(0,0,-60); S.add(E.flood); S.add(E.flood.target);   /* V3.29: apron floodlights on the aircraft */
  const conc=fsCv(256,256,function(x,w,h){ x.fillStyle='#8a8683'; x.fillRect(0,0,w,h); for(let i=0;i<1300;i++){ x.fillStyle='rgba(255,255,255,'+(Math.random()*0.04)+')'; x.fillRect(Math.random()*w,Math.random()*h,2,2); x.fillStyle='rgba(0,0,0,'+(Math.random()*0.05)+')'; x.fillRect(Math.random()*w,Math.random()*h,2,2); }
    x.strokeStyle='rgba(30,28,28,.55)'; x.lineWidth=2; for(let i=0;i<=4;i++){ x.beginPath(); x.moveTo(i*64,0); x.lineTo(i*64,h); x.stroke(); x.beginPath(); x.moveTo(0,i*64); x.lineTo(w,i*64); x.stroke(); } });
  conc.wrapS=conc.wrapT=THREE.RepeatWrapping; conc.repeat.set(26,26);
  const gr=add(new THREE.PlaneGeometry(1300,1300),M(0xffffff,{map:conc,roughness:.92})); gr.rotation.x=-Math.PI/2; E.groundM=gr.material;   /* V3.40: ıslak beton, kar */
  const ln=function(x,z,w,d,c){ const o=add(new THREE.PlaneGeometry(w,d),M(c,{emissive:0x302500})); o.rotation.x=-Math.PI/2; o.position.set(x,0.03,z); };
  ln(0,58,520,0.7,0xf0c419); ln(0,62,520,0.25,0xf0c419);
  const bm1=new THREE.MeshBasicMaterial({color:0x4fa3ff}), bm2=new THREE.MeshBasicMaterial({color:0x9fd0ff}), bg=new THREE.SphereGeometry(0.45,8,6);
  for(let i=-26;i<=26;i++) add(bg,i%2?bm1:bm2,i*10,0.4,70);
  /* the back group: hangar, flags, giant holiday flag (moved behind the last row) */
  const B=E.back=new THREE.Group(); S.add(B);
  const hM=M(0x4a5058,{roughness:.55,metalness:.45}), hD=M(0x2c3238,{metalness:.6}); E.hangM=[hM]; E.hangDk=[hD];
  const hb=add(new THREE.CylinderGeometry(46,46,230,40,1,true,-Math.PI/2,Math.PI),hM,0,0,0,B); hb.rotation.z=Math.PI/2;
  add(new THREE.PlaneGeometry(230,46),M(0x2b2f35),0,23,-46,B);
  const fr=add(new THREE.TorusGeometry(46,1.6,8,48,Math.PI),hD,0,0,0.5,B);
  [-1,1].forEach(function(sd){ add(new THREE.BoxGeometry(4,46,6),hD,sd*114,23,0,B); });
  /* V3.34: more hangars behind and beside the main one — two arched side hangars turned toward the apron, a tall helicopter hangar and a far row */
  const doorM=new THREE.MeshBasicMaterial({color:0x3a3024,fog:true}); E.sideDoors=[doorM];
  const arch=function(x,z,ry,k){ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; g.scale.setScalar(k); B.add(g);
    const a=new THREE.Mesh(new THREE.CylinderGeometry(46,46,150,28,1,true,-Math.PI/2,Math.PI),hM); a.rotation.z=Math.PI/2; g.add(a);
    const bk=new THREE.Mesh(new THREE.PlaneGeometry(150,46),M(0x2b2f35)); bk.position.set(0,23,-46); g.add(bk);
    const f=new THREE.Mesh(new THREE.TorusGeometry(46,1.6,6,36,Math.PI),hD); f.position.z=0.5; g.add(f);
    const d=new THREE.Mesh(new THREE.PlaneGeometry(96,20),doorM); d.position.set(0,10.5,45.2); g.add(d); return g; };
  arch(-190,40,0.55,0.62); arch(190,40,-0.55,0.62);
  const tall=new THREE.Group(); tall.position.set(150,0,-30); B.add(tall);
  const tb2=new THREE.Mesh(new THREE.BoxGeometry(44,40,40),hM); tb2.position.y=20; tall.add(tb2); const tr2=new THREE.Mesh(new THREE.BoxGeometry(46,2.5,42),hD); tr2.position.y=41; tall.add(tr2);
  const td=new THREE.Mesh(new THREE.PlaneGeometry(34,30),doorM); td.position.set(0,15,20.1); tall.add(td);
  for(let i=0;i<5;i++){ const g=new THREE.Group(); g.position.set(-200+i*100,0,-140); g.scale.setScalar(0.4); B.add(g); const a=new THREE.Mesh(new THREE.CylinderGeometry(46,46,150,20,1,true,-Math.PI/2,Math.PI),hM); a.rotation.z=Math.PI/2; g.add(a); }
  E.doorM=new THREE.MeshBasicMaterial({fog:false}); const dr=add(new THREE.PlaneGeometry(150,20),E.doorM,0,10.5,45.2,B); E.door=dr;
  E.signM=new THREE.MeshBasicMaterial({fog:false,toneMapped:false}); E.sign=add(new THREE.PlaneGeometry(112,9),E.signM,0,25,39.1,B);
  E.signGlowM=new THREE.MeshBasicMaterial({map:fsGlowTex(),color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false,opacity:.9}); const sgw=add(new THREE.PlaneGeometry(150,30),E.signGlowM,0,25,38.6,B); sgw.rotation.x=-0.58; E.sign.rotation.x=-0.58;
  E.embM=new THREE.MeshBasicMaterial({fog:false,transparent:true,toneMapped:false}); E.emb=add(new THREE.CircleGeometry(9,48),E.embM,0,37.5,27.4,B); E.emb.rotation.x=-0.95; E.emb.scale.setScalar(1.15);
  const er=add(new THREE.TorusGeometry(10.6,0.45,8,64),new THREE.MeshStandardMaterial({color:0x000000,emissive:0xffd27a,emissiveIntensity:2.4,toneMapped:false}),0,37.5,27.3,B); er.rotation.x=-0.95; E.embRing=er;
  const fc=fsCv(300,200,function(x){ x.fillStyle='#e30a17'; x.fillRect(0,0,300,200); x.fillStyle='#fff'; x.beginPath(); x.arc(112,100,50,0,7); x.fill(); x.fillStyle='#e30a17'; x.beginPath(); x.arc(124,100,40,0,7); x.fill(); x.fillStyle='#fff'; x.save(); x.translate(178,100); x.rotate(-0.3); x.beginPath(); for(let i=0;i<10;i++){ const r=i%2?9:22, a=i*Math.PI/5-Math.PI/2; x.lineTo(Math.cos(a)*r,Math.sin(a)*r); } x.fill(); x.restore(); });
  E.flagTex=fc;
  [-1,1].forEach(function(sd){ add(new THREE.CylinderGeometry(0.35,0.45,50,8),M(0xd8dde2,{metalness:.7,roughness:.3}),sd*140,25,30,B);
    const fg=new THREE.PlaneGeometry(16,10.6,16,1); const f=add(fg,new THREE.MeshStandardMaterial({map:fc,side:THREE.DoubleSide,roughness:.7,emissive:0x220000}),sd*140+8,44,30,B); FS.flags.push({g:fg,w:16,ph:sd}); });
  E.banM=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,transparent:true,roughness:.8,emissive:0x222222,emissiveIntensity:.35});
  [-1,1].forEach(function(sd){ const bg=new THREE.PlaneGeometry(9,27,1,8); const b=add(bg,E.banM,sd*80,24,37.5,B); b.rotation.x=-0.18; FS.flags.push({g:bg,w:9,ph:sd*1.7,ban:1}); });
  E.cups=new THREE.Group(); E.cups.position.set(0,0,52); B.add(E.cups);
  const bgF=new THREE.PlaneGeometry(64,42,20,1); E.bigFlag=add(bgF,new THREE.MeshStandardMaterial({map:fc,side:THREE.DoubleSide,roughness:.7,emissive:0x330000}),0,22,46.5,B); E.bigFlag.visible=false; FS.flags.push({g:bgF,w:64,ph:0,big:1});
  /* control tower with a beacon */
  const tw=new THREE.Group(); S.add(tw); tw.position.set(-205,0,-95);
  const tb=new THREE.Mesh(new THREE.CylinderGeometry(4.5,6,44,16),M(0x8c8f93)); tb.position.y=22; tw.add(tb);
  E.towerG=new THREE.MeshStandardMaterial({color:0x2a3a4a,emissive:0x8fd0ff,emissiveIntensity:0.55,roughness:.2,metalness:.4}); const tg=new THREE.Mesh(new THREE.CylinderGeometry(10,8,7,8),E.towerG); tg.position.y=47.5; tw.add(tg);
  const tc=new THREE.Mesh(new THREE.CylinderGeometry(11,11,1.4,8),M(0x3a3f45)); tc.position.y=51.7; tw.add(tc);
  E.bcn=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:0xff3030})); E.bcn.position.y=54; tw.add(E.bcn);
  E.mtnM=new THREE.MeshBasicMaterial({color:0x2c2a3c,fog:false});
  const nM=fsLow()?14:28; for(let i=0;i<nM;i++){ const a=-Math.PI*0.95+i/(nM-1)*Math.PI*0.9, r=600+Math.random()*60, hgt=40+Math.random()*70; const m=new THREE.Mesh(new THREE.ConeGeometry(70+Math.random()*60,hgt,5),E.mtnM); m.position.set(Math.cos(a)*r,hgt/2-6,Math.sin(a)*r); m.rotation.y=Math.random()*3; S.add(m); }
  /* light masts with beams */
  E.beams=[]; const beamT=fsCv(32,128,function(x,w,h){ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'rgba(255,236,200,.55)'); g.addColorStop(1,'rgba(255,236,200,0)'); x.fillStyle=g; x.fillRect(0,0,w,h); });
  E.beamM=new THREE.MeshBasicMaterial({map:beamT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,opacity:.55});
  E.mastHeads=[];
  [[-120,-40],[120,-40],[-150,40],[150,40]].forEach(function(q){ add(new THREE.CylinderGeometry(0.6,0.8,34,8),M(0x3a3f45,{metalness:.6}),q[0],17,q[1]);
    const hm=new THREE.MeshStandardMaterial({color:0x222222,emissive:0xfff0d0,emissiveIntensity:1.4}); add(new THREE.BoxGeometry(6,2,3),hm,q[0],34.5,q[1]); E.mastHeads.push(hm);
    const cn=new THREE.Mesh(new THREE.ConeGeometry(16,34,20,1,true),E.beamM); cn.position.set(q[0]*0.85,17.5,q[1]*0.85); cn.lookAt(q[0],34,q[1]); cn.rotateX(-Math.PI/2); S.add(cn); E.beams.push(cn); });
  /* drifting dust in the light */
  const dg=new THREE.BufferGeometry(), dp=[]; for(let i=0;i<(fsLow()?0:420);i++) dp.push((Math.random()-.5)*260, Math.random()*40, -150+Math.random()*190);
  dg.setAttribute('position',new THREE.Float32BufferAttribute(dp,3)); E.dust=new THREE.Points(dg,new THREE.PointsMaterial({color:0xffe2b8,size:0.35,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending})); S.add(E.dust);
  /* the flyby (V3.29): five Hürjets in a delta, low over the apron, with real red-white smoke that stays in the air */
  const J=FS.jets=new THREE.Group(); J.visible=false; S.add(J); FS.jetN=[];
  const ab=fsCv(64,64,function(c){ const g=c.createRadialGradient(32,32,2,32,32,32); g.addColorStop(0,'rgba(255,240,200,1)'); g.addColorStop(0.35,'rgba(255,150,60,.7)'); g.addColorStop(1,'rgba(255,80,20,0)'); c.fillStyle=g; c.fillRect(0,0,64,64); });
  [[0,0,0,[1,1,1]],[-11,-2,-9,[0.89,0.04,0.09]],[11,-2,-9,[0.89,0.04,0.09]],[-22,-4,-18,[1,1,1]],[22,-4,-18,[1,1,1]]].forEach(function(q){ let g=null; try{ g=buildModel(typeof AIRCRAFT!=='undefined'&&AIRCRAFT.hurjet?'hurjet':'kaan').group; }catch(e){} if(!g) return;
    g.rotation.y=-Math.PI/2; g.updateMatrixWorld(true);   /* the models' nose is -z; the formation flies +x */
    const b=new THREE.Box3().setFromObject(g); const j=new THREE.Group(); j.add(g); j.position.set(q[2],q[1],q[0]); J.add(j); const tail=new THREE.Object3D(); tail.position.set(b.min.x-0.4,(b.min.y+b.max.y)*0.45,0); j.add(tail);
    const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:ab,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false})); fl.scale.set(3.2,3.2,1); tail.add(fl);
    FS.jetN.push({tail:tail,c:q[3]}); });
  /* smoke: one point cloud, each puff grows and fades over a few seconds */
  const SN=fsLow()?1200:2800, sG=new THREE.BufferGeometry(); FS.smoke={n:SN,i:0,age:new Float32Array(SN).fill(-1),pos:new Float32Array(SN*3),col:new Float32Array(SN*3),acc:0};
  sG.setAttribute('position',new THREE.BufferAttribute(FS.smoke.pos,3)); sG.setAttribute('aT',new THREE.BufferAttribute(FS.smoke.age,1)); sG.setAttribute('aC',new THREE.BufferAttribute(FS.smoke.col,3));
  FS.smoke.mat=new THREE.ShaderMaterial({uniforms:{uLife:{value:6},uScale:{value:600}},transparent:true,depthWrite:false,
    vertexShader:'attribute float aT; attribute vec3 aC; uniform float uLife; uniform float uScale; varying float vA; varying vec3 vC; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); float k=clamp(aT/uLife,0.0,1.0); gl_PointSize=aT<0.0?0.0:(3.2+sqrt(k)*15.0)*uScale/max(1.0,-mv.z); vA=aT<0.0?0.0:(1.0-k)*(1.0-k)*0.55; vC=aC; gl_Position=projectionMatrix*mv; }',
    fragmentShader:'varying float vA; varying vec3 vC; void main(){ vec2 d=gl_PointCoord-0.5; float r=dot(d,d); if(r>0.25) discard; gl_FragColor=vec4(vC,vA*smoothstep(0.25,0.02,r)); }'});
  FS.smoke.pts=new THREE.Points(sG,FS.smoke.mat); FS.smoke.pts.frustumCulled=false; S.add(FS.smoke.pts);
  /* fireworks pool */
  FS.fw=[]; for(let i=0;i<(fsLow()?3:6);i++){ const n=90, g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));
    const p=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.6,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false})); p.visible=false; S.add(p); FS.fw.push({p:p,v:new Float32Array(n*3),t:9}); }
  /* confetti (V3.30): red, white and gold flakes that flutter down over the apron during the flyby */
  const CN=fsLow()?300:900, cg=new THREE.BufferGeometry(); FS.conf={n:CN,i:0,p:new Float32Array(CN*3),v:new Float32Array(CN*3),c:new Float32Array(CN*3),a:new Float32Array(CN).fill(-1)};
  cg.setAttribute('position',new THREE.BufferAttribute(FS.conf.p,3)); cg.setAttribute('color',new THREE.BufferAttribute(FS.conf.c,3));
  FS.conf.pts=new THREE.Points(cg,new THREE.PointsMaterial({size:1.5,vertexColors:true,transparent:true,depthWrite:false,fog:false})); FS.conf.pts.frustumCulled=false; FS.conf.pts.visible=false; S.add(FS.conf.pts);
  FS.G=new THREE.Group(); S.add(FS.G);
  FS.cam=new THREE.PerspectiveCamera(46,2,0.5,1800);
  FS.built=true; }
/* sky, light and season colours for the time of day */
function fsApplyTod(){ const E=FS.env, T=FS_TOD[FS.tod=fsTodNow()];
  E.sky.material.map=fsCv(8,512,function(x,w,h){ const g=x.createLinearGradient(0,0,0,h); T.sky.forEach(function(s){ g.addColorStop(+s[0],s[1]); }); x.fillStyle=g; x.fillRect(0,0,w,h); }); E.sky.material.needsUpdate=true;
  FS.S.fog.color.setHex(T.fog); E.hemi.color.setHex(T.hemi[0]); E.hemi.groundColor.setHex(T.hemi[1]); E.hemi.intensity=T.hemi[2];
  E.key.color.setHex(T.key[0]); E.key.intensity=T.key[1]; E.fill.intensity=T.fill; E.flood.intensity=FS.tod==='gunduz'?0.35:FS.tod==='aksam'?1.05:1.25;
  (FS.lamps||[]).forEach(function(m){ m.visible=FS.tod!=='gunduz'||!fsLow(); });
  E.sun.material.color.setHex(T.sun[0]); E.sun.material.opacity=T.sun[1]; E.sun.position.set(T.stars?-220:260,T.stars?160:(FS.tod==='gunduz'?260:38),-560); E.sun.scale.setScalar(T.stars?90:(FS.tod==='gunduz'?180:260));
  E.stars.visible=!!T.stars; E.mtnM.color.setHex(T.mtn);
  const bOn=T.beams>0&&!fsLow(); E.beams.forEach(function(b){ b.visible=bOn; }); E.beamM.opacity=T.beams; E.mastHeads.forEach(function(m){ m.emissiveIntensity=T.beams>0?1.6:0.3; });
  E.dust.visible=!fsLow()&&T.beams>0;
  E.doorM.map=fsCv(256,32,function(c,w,h){ const col='#'+('000000'+T.inner.toString(16)).slice(-6), g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,'#4a3e30'); g.addColorStop(1,col); c.fillStyle=g; c.fillRect(0,0,w,h); c.fillStyle='rgba(0,0,0,.35)'; for(let i=1;i<12;i++) c.fillRect(i*w/12-1,0,2,h); }); E.doorM.needsUpdate=true; (E.sideDoors||[]).forEach(function(m){ m.color.setHex(T.inner).multiplyScalar(FS.tod==='gunduz'?0.35:0.8); });
  E.towerG.emissiveIntensity=FS.tod==='gunduz'?0.2:0.7; }
/* ---- fleet colour (V3.33): chosen by the komutan or yardımcı; tints the sign, the banners, the halos and the rings */
const FS_RENK=[['#e30a17','Al'],['#1f4fbf','Lacivert'],['#1d8a4a','Yeşil'],['#d4a017','Altın'],['#7b3fbf','Mor'],['#e8711a','Turuncu'],['#159aa6','Turkuaz'],['#8a96a3','Gümüş']];
function fsRenk(){ const F=FL.fleet||{}; let r=F.renk; if(!r) try{ r=stGet('ayy-fs-renk-'+F.id); }catch(e){} return FS_RENK.some(function(q){ return q[0]===r; })?r:'#e30a17'; }
/* ---- base look (V3.34): hangar outside, light and platform colours — komutan and yardımcı choose, the whole fleet sees it */
const FS_GOR={
  hangar:[['#4a5058','Gri'],['#c9ccd0','Beyaz'],['#2a2d31','Antrasit'],['#a08b6a','Kum'],['#c2a172','Çöl'],['#4a5a3a','Kamuflaj'],['#2c3e5c','Lacivert'],['#7a2226','Bordo']],
  isik:[['#fff2d6','Sıcak beyaz'],['#e8f2ff','Soğuk beyaz'],['#ffd27a','Altın'],['filo','Filo rengi'],['#ff5a5a','Kırmızı'],['#6ab8ff','Mavi'],['#7dff9a','Yeşil'],['#c08aff','Mor']],
  platform:[['#1d2228','Koyu metal'],['#d8d8d4','Mermer'],['#111316','Karbon'],['#8a6a2a','Altın'],['#6b4a2e','Bronz'],['#1c2a44','Lacivert'],['#5a1a1e','Bordo'],['#3e4a32','Kamuflaj']]};
const FS_GOR_AD={renk:'Filo rengi',hangar:'Hangar',isik:'Işık',platform:'Platform',logo:'Logo'};
function fsGor(k){ const F=FL.fleet||{}; let g=F.gorunum&&typeof F.gorunum==='object'?F.gorunum:null; if(!g) try{ g=JSON.parse(stGet('ayy-fs-gor-'+F.id)||'null'); }catch(e){ g=null; } g=g||{};
  const v=g[k], L=FS_GOR[k]; return L.some(function(q){ return q[0]===v; })?v:L[0][0]; }
function fsIsik(){ const v=fsGor('isik'); return v==='filo'?fsRenk():v; }
function fsSetGor(k,v){ const F=FL.fleet; if(!F||!fsCanColor()) return; const g=Object.assign({},F.gorunum||{}); g[k]=v; F.gorunum=g; try{ stSet('ayy-fs-gor-'+F.id,JSON.stringify(g)); }catch(e){} fsApplyGor(); FS.sig=''; fsBuildPilots(); fsRender();
  toast(FS_GOR_AD[k]+': '+(FS_GOR[k].find(function(q){ return q[0]===v; })||[0,''])[1],'#7dffb0'); if(typeof flRpc==='function'&&typeof flOn==='function'&&flOn()) flRpc('filo_gorunum',{g:g}).catch(function(){}); }
function fsApplyGor(){ const E=FS.env; if(!E||!E.hangM) return; const h=new THREE.Color(fsGor('hangar')); E.hangM.forEach(function(m){ m.color.copy(h); });
  E.hangDk.forEach(function(m){ m.color.copy(h).multiplyScalar(0.55); }); const L=new THREE.Color(fsIsik()); E.flood.color.copy(new THREE.Color(0xffffff).lerp(L,0.55)); E.beamM.color=new THREE.Color(0xffffff).lerp(L,0.6); }
function fsHexI(h){ return parseInt(String(h).slice(1),16); }
function fsShade(h,k){ const n=fsHexI(h), r=Math.round(((n>>16)&255)*k), g=Math.round(((n>>8)&255)*k), b=Math.round((n&255)*k); return '#'+((1<<24)|(Math.min(255,r)<<16)|(Math.min(255,g)<<8)|Math.min(255,b)).toString(16).slice(1); }
function fsCanColor(){ const r=fsRol(); return r==='komutan'||r==='yardimci'; }
function fsSetRenk(r){ const F=FL.fleet; if(!F||!fsCanColor()) return; try{ stSet('ayy-fs-renk-'+F.id,r); }catch(e){} F.renk=r; fsSign(F); FS.sig=''; fsBuildPilots(); fsRender(); toast('Filo rengi: '+(FS_RENK.find(function(q){ return q[0]===r; })||[0,''])[1],'#7dffb0');
  if(typeof flRpc==='function'&&typeof flOn==='function'&&flOn()) flRpc('filo_renk',{r:r}).catch(function(){}); }
/* ---- trophies (V3.33): every past week the fleet reached 10/25/50 thousand TP is a bronze/silver/gold cup in the hangar */
function fsTier(tp){ return tp>=50000?'altin':tp>=25000?'gumus':tp>=10000?'bronz':null; }
const FS_KUPA={altin:['Altın',0xffcf4a,'🥇'],gumus:['Gümüş',0xd8dee6,'🥈'],bronz:['Bronz',0xcd7f42,'🥉']};
function fsHistLocal(){ const F=FL.fleet||{}; let h={}; try{ h=JSON.parse(stGet('ayy-fs-hist-'+F.id)||'{}')||{}; }catch(e){ h={}; } return h; }
function fsHistNote(){ const F=FL.fleet; if(!F||typeof lbWeekId!=='function') return; const h=fsHistLocal(), w=lbWeekId(), t=fsTot(); if(!(h[w]>=t)){ h[w]=t; try{ stSet('ayy-fs-hist-'+F.id,JSON.stringify(h)); }catch(e){} } }
function fsKupalar(){ const cur=typeof lbWeekId==='function'?lbWeekId():'', m={}, L=fsHistLocal(); Object.keys(L).forEach(function(w){ m[w]=+L[w]||0; });
  (FS.hist||[]).forEach(function(r){ const w=String(r.hafta).slice(0,10); m[w]=Math.max(m[w]||0,+r.tp||0); });
  return Object.keys(m).filter(function(w){ return w!==cur&&fsTier(m[w]); }).sort().reverse().map(function(w){ return {hafta:w,tp:m[w],t:fsTier(m[w])}; }); }
function fsSeasonCol(){ try{ const S=typeof szCur==='function'&&szCur(); if(S&&!S.hazirlik&&S.renk) return S.renk; }catch(e){} return '#e30a17'; }
function fsBayram(){ try{ return typeof szBayram==='function'&&szBayram(); }catch(e){ return false; } }
function fsSign(F){ const E=FS.env, sc=fsRenk(), nm=(F.ad||'Filo').toLocaleUpperCase('tr-TR');
  E.signM.map=fsCv(2048,164,function(x,w,h){ x.fillStyle='#14181d'; x.fillRect(0,0,w,h); x.fillStyle=sc; x.fillRect(0,h-12,w,12); x.fillRect(0,0,w,5); x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='#fff'; x.shadowColor='rgba(255,255,255,.55)'; x.shadowBlur=14; let fs=104; x.font='700 '+fs+'px "Chakra Petch", Inter, sans-serif'; const t=(F.etiket?'['+F.etiket+']  ':'')+nm; while(fs>40&&x.measureText(t).width>w-80){ fs-=6; x.font='700 '+fs+'px "Chakra Petch", Inter, sans-serif'; } x.fillText(t,w/2,h/2-2); }); E.signM.needsUpdate=true;
  const em=typeof flEmb==='function'?flEmb(F.amblem):'☾', emId=(typeof fsLogo==='function'&&fsLogo())||F.amblem;
  E.embM.map=fsCv(512,512,function(c){ const g=c.createRadialGradient(256,200,20,256,256,256); g.addColorStop(0,fsShade(sc,1.05)); g.addColorStop(1,fsShade(sc,0.42)); c.fillStyle=g; c.beginPath(); c.arc(256,256,250,0,7); c.fill(); c.lineWidth=18; c.strokeStyle='#ffd27a'; c.stroke(); c.textAlign='center'; c.textBaseline='middle'; c.font='240px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.fillStyle='#fff'; embCanvas(c,emId,256,236,240); c.fillStyle='#ffd27a'; c.font='800 70px Inter, sans-serif'; c.fillText(F.etiket||'',256,414); }); E.embM.needsUpdate=true;
  E.bigFlag.visible=fsBayram(); E.signGlowM.color.set(sc);
  E.banM.map=fsCv(128,384,function(c,w,h){ c.fillStyle=sc; c.beginPath(); c.moveTo(0,0); c.lineTo(w,0); c.lineTo(w,h-40); c.lineTo(w/2,h); c.lineTo(0,h-40); c.closePath(); c.fill(); c.fillStyle='rgba(0,0,0,.18)'; c.fillRect(w-10,0,10,h-40);
    c.fillStyle='#ffd27a'; c.fillRect(0,8,w,6); c.textAlign='center'; c.textBaseline='middle'; c.font='64px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; embCanvas(c,emId,w/2,110,64); c.fillStyle='#fff'; c.font='800 30px Inter, sans-serif'; c.fillText(F.etiket||'',w/2,200); }); E.banM.needsUpdate=true;
  fsTrophies(); }
function fsTrophies(){ const G=FS.env&&FS.env.cups; if(!G) return; while(G.children.length){ const c=G.children.pop(); fsDispose(c); }
  const K=fsKupalar().slice(0,12); if(!K.length) return; const own=function(o){ o.userData.own=true; return o; };
  const sh=own(new THREE.Mesh(new THREE.BoxGeometry(Math.max(16,K.length*5+6),2.2,4.5),new THREE.MeshStandardMaterial({color:0x1d2228,metalness:.6,roughness:.4}))); sh.position.y=1.1; sh.material.userData.own=true; G.add(sh);
  const edge=own(new THREE.Mesh(new THREE.BoxGeometry(Math.max(16,K.length*5+6)+0.2,0.18,4.7),new THREE.MeshStandardMaterial({color:0x000000,emissive:fsHexI(fsRenk()),emissiveIntensity:2}))); edge.position.y=2.25; edge.material.userData.own=true; G.add(edge);
  const pts=[[0,0],[0.9,0],[0.9,0.18],[0.35,0.32],[0.25,1.1],[0.5,1.35],[1.1,1.9],[1.3,2.9],[1.2,2.95],[0.95,2.1],[0,1.75]].map(function(q){ return new THREE.Vector2(q[0],q[1]); });
  const cg=new THREE.LatheGeometry(pts,20); const mats={};
  K.forEach(function(k,i){ const T=FS_KUPA[k.t], m=mats[k.t]||(mats[k.t]=new THREE.MeshStandardMaterial({color:T[1],metalness:.95,roughness:.22,emissive:T[1],emissiveIntensity:.18})); m.userData.own=true;
    const c=new THREE.Mesh(cg,m); c.position.set((i-(K.length-1)/2)*5,2.3,0); c.scale.setScalar(k.t==='altin'?1.25:k.t==='gumus'?1.1:1); c.userData.own=true; G.add(c); });
  cg.userData={own:1}; }
/* ---- the pilots: platforms, plaques, aircraft */
const FS_GLOW={t:null};
function fsGlowTex(){ return FS_GLOW.t||(FS_GLOW.t=fsCv(64,64,function(c){ const g=c.createRadialGradient(32,32,10,32,32,32); g.addColorStop(0,'rgba(255,255,255,.16)'); g.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=g; c.fillRect(0,0,64,64); })); }
function fsDispose(o){ o.traverse(function(x){ if(x.userData.own&&x.geometry&&x.geometry.dispose) x.geometry.dispose();   /* aircraft geometry may be shared with the hangar: only our own */ const m=x.material; (Array.isArray(m)?m:m?[m]:[]).forEach(function(mm){ if(mm.map&&mm.map!==FS_GLOW.t&&mm.map.dispose&&mm.userData.own) mm.map.dispose(); if(mm.dispose&&mm.userData.own) mm.dispose(); }); }); }
function fsBuildPilots(){ const G=FS.G; while(G.children.length){ const c=G.children.pop(); fsDispose(c); }
  FS.pos=[]; FS.turn=[]; FS.glow=[]; FS.lamps=[]; FS.halos=[];
  const Mm=(FL.members||[]).slice().sort(function(a,b){ return (+b.tp||0)-(+a.tp||0); }).slice(0,FL_MAX||30), n=Mm.length, sl=fsSlots(n,fsDiz()), now=Date.now(), sc=fsSeasonCol(), low=fsLow();
  const own=function(m){ m.userData.own=true; return m; };
  const pc=new THREE.Color(fsGor('platform')), pm=fsGor('platform')==='#d8d8d4'?0.1:0.65; const plinthM=own(new THREE.MeshStandardMaterial({color:pc,metalness:pm,roughness:.35})), topM=own(new THREE.MeshStandardMaterial({color:pc.clone().lerp(new THREE.Color(0xffffff),0.1),metalness:pm*0.8,roughness:.4}));
  const ringMs={}; const ringM=function(c,i){ const k=c+':'+i; return ringMs[k]||(ringMs[k]=own(new THREE.MeshStandardMaterial({color:0x000000,emissive:c,emissiveIntensity:i}))); };
  const LC=new THREE.Color(fsIsik());
  const beamT=fsCv(16,128,function(x,w,h){ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'rgba(255,244,220,.75)'); g.addColorStop(1,'rgba(255,244,220,.05)'); x.fillStyle=g; x.fillRect(0,0,w,h); });
  const beamM=own(new THREE.MeshBasicMaterial({map:beamT,color:new THREE.Color(0xffffff).lerp(LC,0.75),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,opacity:FS.tod==='gunduz'?0.1:0.3})); beamM.map.userData=beamM.map.userData||{};
  const poolM=own(new THREE.MeshBasicMaterial({map:fsGlowTex(),color:new THREE.Color(0xffffff).lerp(LC,0.7),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:FS.tod==='gunduz'?0.8:2}));
  const lampM=own(new THREE.MeshStandardMaterial({color:0x111111,emissive:0xfff4dc,emissiveIntensity:2.6})), haloM=own(new THREE.MeshStandardMaterial({color:0x000000,emissive:LC.clone(),emissiveIntensity:2.4}));
  const upT=fsCv(16,64,function(x,w,h){ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'rgba(255,244,220,0)'); g.addColorStop(1,'rgba(255,244,220,.55)'); x.fillStyle=g; x.fillRect(0,0,w,h); });
  const upM=own(new THREE.MeshBasicMaterial({map:upT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,opacity:FS.tod==='gunduz'?0.15:0.45}));
  const cone=own(new THREE.MeshStandardMaterial({color:0xff5a1a,emissive:0x401000})), gse=own(new THREE.MeshStandardMaterial({color:0xe0b020,roughness:.6})), gsd=own(new THREE.MeshStandardMaterial({color:0x2a2e33}));
  const add=function(g,m,x,y,z){ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); o.userData.own=true; G.add(o); return o; };
  Mm.forEach(function(m,i){ const s=sl[i], x=s.x, z=s.z, lead=i===0, me=fsMe(m), R=lead?12.5:10.5, H=lead?2.6:1.8;
    const fc=fsHexI(fsRenk()), col=me?(fc===0xe30a17?0xff4a55:0xe30a17):lead?(sc!=='#e30a17'?parseInt(sc.slice(1),16):0xffc94a):(i<3?0xd8e4f2:fc);
    const akx=typeof fsAksOf==='function'?fsAksOf(m):null;   /* V3.43: kişisel aksesuar (kaide, hale, çerçeve) */
    const kM=akx&&akx.kaide?own(new THREE.MeshStandardMaterial({color:akx.kaide,metalness:akx.kaideM,roughness:.3})):null;
    add(new THREE.CylinderGeometry(R+1.2,R+2,H*0.55,40),kM||plinthM,x,H*0.27,z);
    add(new THREE.CylinderGeometry(R,R+0.4,H*0.5,40),kM?own(new THREE.MeshStandardMaterial({color:new THREE.Color(akx.kaide).lerp(new THREE.Color(0xffffff),0.18),metalness:akx.kaideM,roughness:.25})):topM,x,H*0.8,z);
    const r1=add(new THREE.TorusGeometry(R+0.15,0.22,6,56),ringM(col,2.2),x,H*1.05,z); r1.rotation.x=Math.PI/2;
    const r2=add(new THREE.TorusGeometry(R+1.7,0.14,6,56),ringM(col,1.2),x,0.25,z); r2.rotation.x=Math.PI/2;
    const gl=add(new THREE.CircleGeometry(R+9,32),own(new THREE.MeshBasicMaterial({map:fsGlowTex(),color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})),x,0.06,z); gl.rotation.x=-Math.PI/2; if(lead) gl.scale.setScalar(1.35);
    const rk=typeof RANKS!=='undefined'&&RANKS[m.rank|0]?RANKS[m.rank|0][0]:'', rol=m.rol&&m.rol!=='pilot'&&typeof FL_ROL!=='undefined'?FL_ROL[m.rol]:'', em=typeof flEmb==='function'?flEmb(m.emblem):'';
    const pq=fsCv(512,80,function(c,w,h){ c.fillStyle='#0d1116'; c.fillRect(0,0,w,h); c.fillStyle='#'+('000000'+col.toString(16)).slice(-6); c.fillRect(0,0,7,h); c.textBaseline='middle';
      c.font='34px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; embCanvas(c,m.emblem,16,52,34,'left');
      c.fillStyle='rgba(255,255,255,.65)'; c.font='700 18px Inter, sans-serif'; c.fillText((i+1)+'  ·  '+String(rk).toLocaleUpperCase('tr-TR')+(rol?'  ·  '+rol.toLocaleUpperCase('tr-TR'):''),62,22);
      c.fillStyle='#fff'; c.font='700 36px "Chakra Petch", Inter, sans-serif'; c.fillText(String(m.callsign||'Pilot').slice(0,16),62,56);
      c.textAlign='right'; c.fillStyle='#ffd27a'; c.font='800 26px Inter, sans-serif'; c.fillText((+m.tp||0).toLocaleString('tr-TR')+' TP',w-16,54);
      if(akx&&akx.cerceve){ c.strokeStyle=akx.cerceve; c.lineWidth=6; c.strokeRect(3,3,w-6,h-6); } });
    const pl=add(new THREE.PlaneGeometry(R*1.5,R*1.5*0.156),own(new THREE.MeshBasicMaterial({map:pq})),x,H*0.5,z+R+1.75);
    /* platform lights (V3.30): no poles. 'yer': a ring of small floor lamps on the platform edge shining up at the aircraft;
       'hale': a thin glowing halo floating above the aircraft with a soft cone of light down onto it */
    if(i<(low?6:30)){ const st=FS.lampStyle||'hale';
      const pool=add(new THREE.CircleGeometry(R*1.05,32),poolM,x,H*1.06+0.02,z); pool.rotation.x=-Math.PI/2; FS.lamps.push(pool);
      if(st==='yer'){ const nL=low?6:10; for(let q=0;q<nL;q++){ const a=q/nL*Math.PI*2, lx=x+Math.cos(a)*(R-0.9), lz=z+Math.sin(a)*(R-0.9);
          add(new THREE.CylinderGeometry(0.32,0.4,0.35,10),lampM,lx,H*1.06+0.17,lz);
          const up=add(new THREE.CylinderGeometry(2.6,0.3,7,12,1,true),upM,0,0,0); up.position.set(lx-Math.cos(a)*1.2,H*1.06+3.6,lz-Math.sin(a)*1.2); up.rotation.z=Math.cos(a)*0.32; up.rotation.x=-Math.sin(a)*0.32; FS.lamps.push(up); } }
      else { const hy=H+Math.max(9,12); const hr=add(new THREE.TorusGeometry(R*0.62,0.16,8,64),akx&&akx.hale?own(new THREE.MeshStandardMaterial({color:0x000000,emissive:new THREE.Color(akx.hale),emissiveIntensity:2.4})):haloM,x,hy+6,z); hr.rotation.x=Math.PI/2; FS.lamps.push(hr);
        const cn=add(new THREE.CylinderGeometry(R*0.62,R*0.98,hy+6-H*1.06,32,1,true),beamM,x,(hy+6+H*1.06)/2,z); FS.lamps.push(cn); FS.halos=(FS.halos||[]).concat([hr]); } }
    const tt=new THREE.Group(); tt.position.set(x,H*1.05,z); G.add(tt); FS.turn.push(tt);
    const ac=fsAcOf(m), sid=fsPaintOf(m,ac); let g=null;
    try{ const mo=buildModel(ac), lv=!me&&m.lv&&typeof lvClean==='function'?lvClean(m.lv):null; if(me){ mo.own=true; try{ applyLivery(mo); }catch(e){} } else if(lv){ if(sid) lv.p=sid; mo.lv=lv; try{ applyLivery(mo); }catch(e){} } else if(sid){ mo.lv={p:sid}; try{ applyLivery(mo); }catch(e){} } g=mo.group; if((low||i>=10)&&typeof mzMerge==='function') g=mzMerge(g); }catch(e){ console.warn('[AyYildiz] filo apron uçağı',ac,e&&e.message); }
    let top=6;
    if(g){ const b=new THREE.Box3().setFromObject(g), sz=b.getSize(new THREE.Vector3()), mx=Math.max(sz.x,sz.z), k=mx>R*2.05?R*2.05/mx:1; g.scale.multiplyScalar(k);
      const b2=new THREE.Box3().setFromObject(g); g.position.y-=b2.min.y; g.position.x-=(b2.min.x+b2.max.x)/2; g.position.z-=(b2.min.z+b2.max.z)/2; tt.add(g); top=b2.max.y-b2.min.y;
      if(fsOnline(m,now)){ const sp=new THREE.Sprite(own(new THREE.SpriteMaterial({map:fsGlowTex(),color:0xff8a2a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}))); sp.position.set(-(b2.max.x-b2.min.x)/2-0.6,top*0.35,0); sp.scale.set(5,5,1); tt.add(sp); FS.glow.push(sp); } }
    tt.rotation.y=-1.25+(x<0?-0.12:x>0?0.12:0)+i*0.37;
    if(i<6&&!low){ const sd=x<0?-1:1, tug=new THREE.Group(), bx=new THREE.Mesh(new THREE.BoxGeometry(3.2,1.3,1.9),gse); bx.position.y=1; tug.add(bx); const cb=new THREE.Mesh(new THREE.BoxGeometry(1.2,1,1.7),gsd); cb.position.set(-0.7,2.1,0); tug.add(cb);
      tug.position.set(x+sd*(R+5),0,z+6); tug.rotation.y=sd*0.6; G.add(tug);
      const cg=new THREE.ConeGeometry(0.4,1.1,8); for(let k=0;k<3;k++) add(cg,cone,x-sd*(R+2+k*1.6),0.55,z+12-k*1.2); }
    FS.pos.push({x:x,z:z,top:top+H,m:m}); });
  /* frame everything: the hangar goes behind the last row, the home view widens with the fleet */
  let minZ=0, maxX=60; FS.pos.forEach(function(p){ minZ=Math.min(minZ,p.z); maxX=Math.max(maxX,Math.abs(p.x)); });
  FS.env.back.position.z=Math.min(-175,minZ-70); FS.jetZ=FS.env.back.position.z+57; FS.jetZ2=-22;
  const k=Math.max(1,maxX/105, -minZ/110); FS.home={x:0,y:17*k,z:52*k,lx:0,ly:9,lz:-60*k};
  if(!FS.intro&&FS.focusI==null) FS.view=Object.assign({},FS.home); if(FS.cardI!=null) fsCard(FS.pos[FS.cardI]?FS.cardI:null); }
/* ---- views */
function fsFocus(i){ if(i==null||!FS.pos[i]){ FS.focusI=null; FS.view=Object.assign({},FS.home); fsStrip(); fsCard(null); return; } const p=FS.pos[i]; FS.focusI=i;
  FS.view={x:p.x+7,y:p.top*0.5+8,z:p.z+35,lx:p.x,ly:p.top*0.3,lz:p.z}; fsStrip(); fsCard(i); }
function fsIntro(full){ const H=FS.home, bz=FS.env.back.position.z, L=[{v:{x:0,y:70,z:bz+120,lx:0,ly:24,lz:bz},d:0},{v:H,d:2.6}];
  if(full) FS.pos.slice(0,3).forEach(function(p){ L.push({v:{x:p.x+7,y:p.top*0.5+8,z:p.z+35,lx:p.x,ly:p.top*0.3,lz:p.z},d:1.4,h:1.3}); });
  if(full) L.push({v:H,d:1.6});
  FS.intro={L:L,i:1,t:0,from:L[0].v}; FS.view=Object.assign({},L[0].v); }
function fsIntroStep(dt){ const I=FS.intro; if(!I) return; const seg=I.L[I.i]; if(!seg){ FS.intro=null; FS.view=Object.assign({},FS.home); return; }
  I.t+=dt; const u=Math.min(1,I.t/seg.d), e=u*u*(3-2*u), V={}; ['x','y','z','lx','ly','lz'].forEach(function(k){ V[k]=I.from[k]+(seg.v[k]-I.from[k])*e; }); FS.view=V;
  if(I.t>=seg.d+(seg.h||0)){ I.from=Object.assign({},seg.v); I.i++; I.t=0; } }
/* ---- life: jets, flags, fireworks, beacon */
function fsFireworks(n){ for(let k=0;k<(n||1);k++){ const F=FS.fw.find(function(f){ return f.t>2.4; }); if(!F) return; const a=F.p.geometry.attributes.position, c=[0xff3b45,0xffffff,0xffd27a,0xff6a3a][Math.floor(Math.random()*4)];
  const cx=(Math.random()-.5)*220, cy=60+Math.random()*50, cz=FS.env.back.position.z+20+Math.random()*60;
  for(let i=0;i<a.count;i++){ const th=Math.random()*Math.PI*2, ph=Math.acos(2*Math.random()-1), s=14+Math.random()*10; a.setXYZ(i,cx,cy,cz); F.v[i*3]=Math.sin(ph)*Math.cos(th)*s; F.v[i*3+1]=Math.cos(ph)*s; F.v[i*3+2]=Math.sin(ph)*Math.sin(th)*s; }
  a.needsUpdate=true; F.p.material.color.setHex(c); F.p.material.opacity=1; F.p.visible=true; F.t=0; if(FS.aud&&Math.random()<0.6) setTimeout(function(){ try{ if(FS.on) sndPlay('boom',{vol:0.08+Math.random()*0.06}); }catch(e){} },250+Math.random()*500); } }
function fsConfetti(cx,cy,cz,n){ const C=FS.conf; if(!C) return; const cols=[[0.89,0.04,0.09],[1,1,1],[1,0.82,0.48]];
  for(let k=0;k<n;k++){ const i=C.i; C.i=(C.i+1)%C.n; const a=Math.random()*Math.PI*2, sp=6+Math.random()*12, col=cols[k%3];
    C.p[i*3]=cx; C.p[i*3+1]=cy; C.p[i*3+2]=cz; C.v[i*3]=Math.cos(a)*sp; C.v[i*3+1]=4+Math.random()*10; C.v[i*3+2]=Math.sin(a)*sp; C.c[i*3]=col[0]; C.c[i*3+1]=col[1]; C.c[i*3+2]=col[2]; C.a[i]=0; }
  C.pts.visible=true; }
function fsConfStep(dt){ const C=FS.conf; if(!C||!C.pts.visible) return; let any=false;
  for(let i=0;i<C.n;i++){ if(C.a[i]<0) continue; C.a[i]+=dt; if(C.a[i]>9||C.p[i*3+1]<0.2){ C.a[i]=-1; C.p[i*3+1]=-50; continue; } any=true;
    C.v[i*3]*=1-dt*1.4; C.v[i*3+2]*=1-dt*1.4; C.v[i*3+1]=Math.max(-2.2,C.v[i*3+1]-9.8*dt*0.5);
    C.p[i*3]+=(C.v[i*3]+Math.sin(C.a[i]*5+i)*1.2)*dt; C.p[i*3+1]+=C.v[i*3+1]*dt; C.p[i*3+2]+=(C.v[i*3+2]+Math.cos(C.a[i]*4+i)*1.2)*dt; }
  C.pts.geometry.attributes.position.needsUpdate=true; C.pts.visible=any; }
function fsLife(dt){ const E=FS.env; FS.t+=dt;
  FS.turn.forEach(function(tt,i){ tt.rotation.y+=dt*(0.06+(i%3)*0.012); });
  FS.glow.forEach(function(g,i){ const s=4.2+Math.sin(FS.t*6+i)*0.8; g.scale.set(s,s,1); });
  E.bcn.visible=(FS.t%1.2)<0.5; (FS.halos||[]).forEach(function(h,i){ h.material.emissiveIntensity=2.1+Math.sin(FS.t*2+i)*0.35; });
  FS.flags.forEach(function(f){ if(f.big&&!E.bigFlag.visible) return; const a=f.g.attributes.position; if(f.ban){ for(let i=0;i<a.count;i++){ const v=13.5-a.getY(i); a.setZ(i,Math.sin(v*0.3-FS.t*1.6+f.ph)*v*0.035); } a.needsUpdate=true; return; } for(let i=0;i<a.count;i++){ const u=a.getX(i)+f.w/2; a.setZ(i,Math.sin(u*(f.big?0.18:0.55)-FS.t*3+f.ph)*u*(f.big?0.05:0.09)); } a.needsUpdate=true; });
  if(E.dust.visible) E.dust.rotation.y+=dt*0.01;
  /* the flyby: V3.48 yalnız önemli anlarda (haftalık hedef, ortak uçuş saati, üs seviyesi); eskiden her ~25 sn geçiyordu */
  FS.jetT-=dt; if(FS.jetT<=0&&!FS.jetOn){ FS.jetOn=0.001; FS.jets.visible=true; }
  if(FS.jetOn){ FS.jetOn+=dt; const u=FS.jetOn/14, J=FS.jets; J.position.set(-430+860*u,38+Math.sin(u*Math.PI)*4,FS.jetZ2!=null?FS.jetZ2:-22); J.rotation.set(0.03*Math.sin(u*6.3),0,-0.05+0.1*Math.sin(u*Math.PI)); const camX=FS.cur?FS.cur.x:0, rel=J.position.x-camX; fsAudJet(Math.max(0,1-Math.abs(rel)/320), Math.max(-1,Math.min(1,rel/160)), rel);
    /* smoke: puffs every ~0.6 m along the path since the last frame (even when frames are slow), slightly jittered */
    /* the camera follows the formation (unless you are dragging), then goes back to where it was */
    if(FS.drag&&FS.flyCam) FS.flyIptal=true;   /* V3.48: gösteri sırasında kamerayı sürükleyen oyuncunun kamerası geri alınmaz */
    if(!FS.drag&&!FS.intro&&!FS.flyIptal){ if(!FS.preFly) FS.preFly=Object.assign({},FS.view||FS.home); const cx=Math.max(-230,Math.min(230,J.position.x));
      FS.view={x:cx-55,y:J.position.y+2,z:J.position.z+112,lx:cx+20,ly:J.position.y-4,lz:J.position.z}; FS.flyCam=true; }
    /* fireworks and confetti while they pass the middle */
    if(u>0.34&&u<0.8&&!fsLow()){ FS.fwT-=dt; if(FS.fwT<=0){ fsFireworks(2); FS.fwT=0.35+Math.random()*0.4; fsConfetti(J.position.x+(Math.random()-.5)*60,J.position.y+6+Math.random()*10,J.position.z+(Math.random()-.5)*30,90); } }
    J.updateMatrixWorld(true); const SM=FS.smoke, w=new THREE.Vector3();
    FS.jetN.forEach(function(n){ n.tail.getWorldPosition(w); const p=n.prev||w.clone(), d=w.distanceTo(p), steps=Math.min(60,Math.max(1,Math.round(d/0.8)));
      for(let st=1;st<=steps;st++){ const f=st/steps, k=SM.i; SM.i=(SM.i+1)%SM.n; SM.pos[k*3]=p.x+(w.x-p.x)*f+(Math.random()-.5)*0.4; SM.pos[k*3+1]=p.y+(w.y-p.y)*f+(Math.random()-.5)*0.4; SM.pos[k*3+2]=p.z+(w.z-p.z)*f+(Math.random()-.5)*0.4;
        SM.age[k]=dt*(1-f); SM.col[k*3]=n.c[0]; SM.col[k*3+1]=n.c[1]; SM.col[k*3+2]=n.c[2]; }
      n.prev=w.clone(); });
    if(u>=1){ FS.jetOn=0; J.visible=false; FS.jetN.forEach(function(n){ n.prev=null; }); FS.jetT=Infinity; fsAudJet(0,0,0); if(FS.flyCam&&!FS.flyIptal){ FS.view=FS.preFly||Object.assign({},FS.home); } FS.preFly=null; FS.flyCam=false; FS.flyIptal=false; } }
  fsConfStep(dt);
  fsSmoke(dt);
  /* fireworks: national days at dusk or night, and celebrations */
  const fwOn=!fsLow()&&((fsBayram()&&FS.tod!=='gunduz')||FS.kut>0); if(FS.kut>0) FS.kut-=dt;
  if(fwOn){ FS.fwT-=dt; if(FS.fwT<=0){ fsFireworks(1); FS.fwT=0.5+Math.random()*0.9; } }
  FS.fw.forEach(function(F){ if(!F.p.visible) return; F.t+=dt; const a=F.p.geometry.attributes.position; for(let i=0;i<a.count;i++){ F.v[i*3+1]-=9.8*dt*0.6; a.setXYZ(i,a.getX(i)+F.v[i*3]*dt,a.getY(i)+F.v[i*3+1]*dt,a.getZ(i)+F.v[i*3+2]*dt); } a.needsUpdate=true; F.p.material.opacity=Math.max(0,1-F.t/2.2); if(F.t>2.4) F.p.visible=false; }); }
function fsSmoke(dt){ const SM=FS.smoke; if(!SM) return; let any=false; for(let k=0;k<SM.n;k++){ if(SM.age[k]<0) continue; SM.age[k]+=dt; if(SM.age[k]>6){ SM.age[k]=-1; continue; } any=true; SM.pos[k*3+1]+=dt*0.6; SM.pos[k*3+2]+=dt*1.2; }
  const g=SM.pts.geometry; g.attributes.aT.needsUpdate=true; g.attributes.position.needsUpdate=true; g.attributes.aC.needsUpdate=true; SM.pts.visible=any||!!FS.jetOn;
  if(renderer&&renderer.getSize){ const v=new THREE.Vector2(); renderer.getSize(v); SM.mat.uniforms.uScale.value=v.y*renderer.getPixelRatio()/(2*Math.tan((FS.cam.fov||46)*Math.PI/360)); } }
/* weekly goal reached → one celebration per goal and week */
function fsCelebrate(tot){ let tier=null; (FL_HEDEF||[]).forEach(function(g){ if(tot>=g[0]) tier=g; }); if(!tier||!FL.fleet) return;
  const key='ayy-fs-kutlama', val=FL.fleet.id+':'+(typeof lbWeekId==='function'&&typeof lbWeekStart==='function'?lbWeekId(lbWeekStart()):'')+':'+tier[0];
  try{ if(stGet(key)===val) return; stSet(key,val); }catch(e){}
  FS.kut=9; FS.jetT=1.5; setTimeout(function(){ if(FS.on) toast('🎉 Filo hedefi: '+(tier[0]/1000)+' bin TP! Haftaya katkı veren herkese +'+tier[1]+' TP','#ffd27a'); },1600); }
/* ---- ambient sound on the Ortam bus: wind, distant jets during the flyby, a radio click now and then */
function fsAudStart(){ if(FS.aud||typeof AC==='undefined'||!AC||(typeof muted!=='undefined'&&muted)) return; try{
  const sr=AC.sampleRate, buf=AC.createBuffer(1,sr*2,sr), d=buf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  const out=typeof sndOut==='function'?sndOut('amb'):AC.destination, mk=function(type,f,q,v){ const s=AC.createBufferSource(), fl=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=buf; s.loop=true; fl.type=type; fl.frequency.value=f; fl.Q.value=q; g.gain.value=0; s.connect(fl); fl.connect(g); g.connect(out); s.start(); g.gain.setTargetAtTime(v,AC.currentTime,1.2); return {s:s,g:g,f:fl}; };
  const pan=AC.createStereoPanner?AC.createStereoPanner():null, jg=AC.createGain(); jg.gain.value=1; if(pan){ jg.connect(pan); pan.connect(out); } else jg.connect(out);
  const mkJ=function(type,f,q){ const s2=AC.createBufferSource(), fl=AC.createBiquadFilter(), g=AC.createGain(); s2.buffer=buf; s2.loop=true; fl.type=type; fl.frequency.value=f; fl.Q.value=q; g.gain.value=0; s2.connect(fl); fl.connect(g); g.connect(jg); s2.start(); return {s:s2,g:g,f:fl}; };
  FS.aud={wind:mk('bandpass',420,0.6,0.035), jet:mkJ('bandpass',1200,0.9), rum:mkJ('lowpass',110,0.8), pan:pan, radio:setInterval(function(){ if(!FS.on||Math.random()<0.4) return; try{ sndPlay('radio_on',{vol:0.35}); setTimeout(function(){ try{ sndPlay('radio_off',{vol:0.35}); }catch(e){} },900+Math.random()*900); }catch(e){} },9000)};
  }catch(e){ FS.aud=null; } }
function fsAudJet(k,pan,rel){ const A=FS.aud; if(!A||!A.jet) return; try{ const t=AC.currentTime, kk=Math.max(0,Math.min(1,k||0));
  A.jet.g.gain.setTargetAtTime(0.32*kk*kk,t,0.12); A.rum.g.gain.setTargetAtTime(0.42*kk,t,0.2);
  A.jet.f.frequency.setTargetAtTime((rel||0)<0?1500:700,t,0.25); if(A.pan) A.pan.pan.setTargetAtTime(pan||0,t,0.1); }catch(e){} }
function fsAudStop(){ const A=FS.aud; if(!A) return; FS.aud=null; clearInterval(A.radio); [A.wind,A.jet,A.rum].forEach(function(x){ try{ x.g.gain.setTargetAtTime(0,AC.currentTime,0.3); setTimeout(function(){ try{ x.s.stop(); x.g.disconnect(); }catch(e){} },1500); }catch(e){} }); }
/* ---- interface */
function fsTot(){ return typeof flWeekTotal==='function'?flWeekTotal():0; }
function fsMine(){ return !!(FL.me&&FL.fleet&&FL.me.filo_id===FL.fleet.id); }
function fsRol(){ return fsMine()?FL.me.rol:null; }
function fsUI(){ let el=$('fsUI'); if(el) return el; el=document.createElement('div'); el.id='fsUI'; el.className='hidden'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Filo');
  el.innerHTML='<div class="fsdrag" id="fsDrag"></div><div class="fstop"><button type="button" class="fsb" id="fsX" aria-label="Geri">‹</button><h2>FİLO</h2><button type="button" class="fsb fsph" id="fsPh" aria-label="Fotoğraf modu" title="Fotoğraf modu">📷</button></div><div class="fshd" id="fsHd"></div><div class="fsgl" id="fsGl"></div>'+
    '<div class="fscard hidden" id="fsCard" role="dialog" aria-label="Pilot kartı"></div><div class="fscard fspan hidden" id="fsPan" role="dialog"></div>'+
    '<div class="fsphbar hidden" id="fsPhBar"><button type="button" data-ph="x">✕ Çık</button><button type="button" data-ph="logo" class="on" aria-pressed="true">Logo</button><button type="button" data-ph="shot" class="shot" aria-label="Fotoğraf çek"></button><span>Sürükle: döndür · iki parmak: yakınlaş</span></div>'+
    '<div class="fsprev hidden" id="fsPrev"></div><div class="fsflash" id="fsFlash"></div>'+
    '<div class="fsst" id="fsSt" role="listbox" aria-label="Pilotlar"></div>';
  document.body.appendChild(el);
  el.querySelector('#fsX').addEventListener('click',fsBack);
  el.querySelector('#fsPh').addEventListener('click',function(){ fsPhoto(true); });
  el.querySelector('#fsPhBar').addEventListener('click',function(e){ const b=e.target.closest('button[data-ph]'); if(!b) return; const k=b.dataset.ph;
    if(k==='x') fsPhoto(false); else if(k==='logo'){ FS.phLogo=!FS.phLogo; b.classList.toggle('on',FS.phLogo); b.setAttribute('aria-pressed',String(FS.phLogo)); } else if(k==='shot') fsShot(); });
  el.querySelector('#fsPrev').addEventListener('click',function(e){ const b=e.target.closest('button[data-pv]'); if(!b) return; const k=b.dataset.pv;
    if(k==='x'){ el.querySelector('#fsPrev').classList.add('hidden'); return; } if(k==='share') fsShare(); else if(k==='save') fsSave(); });
  el.querySelector('#fsPan').addEventListener('click',function(e){ const b=e.target.closest('button'); if(!b) return; if(b.dataset.pc==='x'){ fsPanel(null); return; } if(b.dataset.tab){ fsPanel(b.dataset.tab); return; } if(b.dataset.lg!==undefined){ fsSetLogo(b.dataset.lg); return; } if(b.dataset.rk){ const gk=b.dataset.gk; if(gk==='renk') fsSetRenk(b.dataset.rk); else fsSetGor(gk,b.dataset.rk); fsPanel(gk); } });
  el.querySelector('#fsCard').addEventListener('click',function(e){ const b=e.target.closest('button[data-pc]'); if(!b) return; const k=b.dataset.pc;
    if(k==='x') fsFocus(null); else if(k==='fly') fsFlyTogether(); });
  el.querySelector('#fsSt').addEventListener('click',function(e){ const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.i!=null){ const i=+b.dataset.i; FS.intro=null; fsFocus(FS.focusI===i?null:i); return; }
    if(b.dataset.diz){ fsSetDiz(b.dataset.diz); return; }
    if(b.dataset.fs==='islem'){ fsModal(true); return; }
    if(b.dataset.fs==='davet'){ fsInvite(); return; }
    if(b.dataset.fs==='kupa'){ fsPanel('kupa'); return; }
    if(b.dataset.fs==='renk'){ fsPanel('renk'); return; }
    if(b.dataset.fs==='katil'&&b.dataset.id){ flClick({target:{closest:function(){ return {dataset:{fl:'katil',id:b.dataset.id}}; }}}); return; } });
  const d=el.querySelector('#fsDrag'); fsInput(d);
  FS.ui=el; return el; }
/* camera input (V3.29): drag turns around what you look at, two fingers or the wheel zoom, a tap returns / skips */
function fsOrbit(dyaw,dpitch,zoom){ const v=Object.assign({},FS.cur||FS.view||FS.home); FS.intro=null;
  const ox=v.x-v.lx, oy=v.y-v.ly, oz=v.z-v.lz; let r=Math.hypot(ox,oy,oz)||1, yaw=Math.atan2(ox,oz), pit=Math.asin(Math.max(-1,Math.min(1,oy/r)));
  yaw+=dyaw; pit=Math.max(0.04,Math.min(1.35,pit+dpitch)); r=Math.max(12,Math.min(340,r*(zoom||1)));
  v.x=v.lx+Math.sin(yaw)*Math.cos(pit)*r; v.y=Math.max(2.5,v.ly+Math.sin(pit)*r); v.z=v.lz+Math.cos(yaw)*Math.cos(pit)*r; FS.view=v; FS.cur=Object.assign({},v); }
function fsInput(d){ const P=new Map(); let pinch=null, moved=false;
  d.addEventListener('pointerdown',function(e){ P.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY}); moved=false; pinch=null; try{ d.setPointerCapture(e.pointerId); }catch(x){} });
  d.addEventListener('pointermove',function(e){ const p=P.get(e.pointerId); if(!p) return; const dx=e.clientX-p.x, dy=e.clientY-p.y; p.x=e.clientX; p.y=e.clientY;
    if(Math.hypot(e.clientX-p.x0,e.clientY-p.y0)>7) moved=true;
    if(P.size>=2){ const a=Array.from(P.values()), dd=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y); if(pinch) fsOrbit(0,0,pinch/Math.max(1,dd)); pinch=dd; return; }
    if(moved){ FS.drag=true; FS.flyCam=false; fsOrbit(-dx*0.006,dy*0.004,1); } });
  const up=function(e){ const p=P.get(e.pointerId); P.delete(e.pointerId); if(P.size) return; FS.drag=false; pinch=null;
    if(p&&!moved){ if(FS.intro){ FS.intro=null; FS.view=Object.assign({},FS.home); return; } if(FS.photo) return; const hit=fsPick(e.clientX,e.clientY); if(hit!=null) fsFocus(hit); else if(FS.focusI!=null) fsFocus(null); } };
  d.addEventListener('pointerup',up); d.addEventListener('pointercancel',up);
  d.addEventListener('wheel',function(e){ e.preventDefault(); fsOrbit(0,0,e.deltaY>0?1.1:0.9); },{passive:false}); }
/* ---- pilot card (V3.32): tap an aircraft or a pilot in the strip */
function fsPick(cx,cy){ if(!FS.cam||!FS.turn.length) return null; const ray=new THREE.Raycaster(), v=new THREE.Vector2((cx/window.innerWidth)*2-1,-(cy/window.innerHeight)*2+1); ray.setFromCamera(v,FS.cam);
  const H=ray.intersectObjects(FS.turn,true); if(H.length){ let o=H[0].object; while(o&&FS.turn.indexOf(o)<0) o=o.parent; const i=FS.turn.indexOf(o); if(i>=0) return i; }
  /* forgiving: the nearest platform on screen within ~70 px (taps between the wings, on the plinth or the plaque) */
  let best=null, bd=70; FS.pos.forEach(function(p,i){ [p.top*0.5,0.5].forEach(function(y){ const q=new THREE.Vector3(p.x,y,p.z).project(FS.cam); if(q.z>1) return; const sx=(q.x+1)/2*window.innerWidth, sy=(1-q.y)/2*window.innerHeight, d=Math.hypot(sx-cx,sy-cy); if(d<bd){ bd=d; best=i; } }); });
  return best; }
function fsAgo(t){ const m=Math.round((Date.now()-t)/60000); return m<60?m+' dk önce':m<1440?Math.round(m/60)+' saat önce':Math.round(m/1440)+' gün önce'; }
function fsCardHtml(i){ const p=FS.pos[i]; if(!p) return ''; const m=p.m, me=fsMe(m), tot=Math.max(1,fsTot()), n=FS.pos.length;
  const rk=typeof RANKS!=='undefined'&&RANKS[m.rank|0]?RANKS[m.rank|0][0]:'', rol=typeof FL_ROL!=='undefined'?(FL_ROL[m.rol]||''):'', ac=fsAcOf(m), sid=fsPaintOf(m,ac);
  const P=sid&&typeof PSCHEMES!=='undefined'?PSCHEMES.find(function(x){ return x.id===sid; }):null, A=typeof AIRCRAFT!=='undefined'?AIRCRAFT[ac]:null;
  const rows=[['Bu hafta',(typeof lbTp==='function'?lbTp(+m.tp||0):(+m.tp||0)+' TP')+' · filonun %'+Math.round((+m.tp||0)/tot*100)+"'i"],['Filo sırası',(i+1)+'. / '+n],['Apronda',(A?A.name||A.short:ac)+(P?' · '+P.n:'')]];
  if(m.katilma) rows.push(['Filoda',new Date(m.katilma).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'})+"'den beri"]);
  if(me){ try{ const st=accProfile().stats||{}, got=(st.medals||[]).length; rows.push(['Madalya',got+' / '+MEDALS.length]); rows.push(['Uçuş',Math.round((st.flightSec||0)/3600)+' saat']); }catch(e){} }
  rows.push(['Durum',fsOnline(m)?'<b class="fson">● çevrimiçi</b>':(m.son?'son görülme '+fsAgo(Date.parse(m.son)):'—')]);
  return '<button type="button" class="fscx" data-pc="x" aria-label="Kapat">✕</button><div class="fsch"><span class="fsce">'+(typeof flEmb==='function'?flEmb(m.emblem):'')+'</span><div><small>'+fsEsc(rk)+(rol&&m.rol!=='pilot'?' · '+fsEsc(rol):'')+'</small><b>'+fsEsc(m.callsign||'Pilot')+(me?' <i>sen</i>':'')+'</b></div></div>'+
    '<dl>'+rows.map(function(r){ return '<dt>'+r[0]+'</dt><dd>'+r[1]+'</dd>'; }).join('')+'</dl>'+
    (me?'':'<button type="button" class="btn primary fscfly" data-pc="fly">✈ Birlikte uç</button>'); }
function fsPanel(k){ const P=FS.ui&&FS.ui.querySelector('#fsPan'); if(!P) return; if(!k||FS.pan===k&&!P.classList.contains('hidden')&&k!=='renk'&&k!=='logo'&&!FS_GOR[k]){ P.classList.add('hidden'); FS.pan=null; return; } FS.pan=k; fsCard(null);
  let h='<button type="button" class="fscx" data-pc="x" aria-label="Kapat">✕</button>';
  if(k==='logo'){ h+='<div class="fsch"><div><small>Komutan · Yardımcı</small><b>Üs görünümü</b></div></div>'+fsTabs('logo')+fsLogoHtml(); FS.pan='logo'; }
  else if(k==='renk'||FS_GOR[k]){ const tab=k==='renk'?'renk':k, L=tab==='renk'?FS_RENK:FS_GOR[tab], cur=tab==='renk'?fsRenk():fsGor(tab);
    h+='<div class="fsch"><div><small>Komutan · Yardımcı</small><b>Üs görünümü</b></div></div>'+fsTabs(tab)+
      '<div class="fsrenk">'+L.map(function(q){ const c=q[0]==='filo'?fsRenk():q[0]; return '<button type="button" data-rk="'+q[0]+'" data-gk="'+tab+'" class="'+(q[0]===cur?'on':'')+'" aria-pressed="'+(q[0]===cur)+'"><i style="background:'+c+'"></i>'+q[1]+'</button>'; }).join('')+'</div>'+
      '<p class="fsnot">'+{renk:'Tabela, flamalar ve halkalar bu renkte olur.',hangar:'Bütün hangarların dış rengi.',isik:'Haleler, ışık hüzmeleri ve apron projektörleri.',platform:'Bütün platformların kaidesi.'}[tab]+' Bütün filo aynısını görür.</p>'; FS.pan=tab; }
  else { const K=fsKupalar(); h+='<div class="fsch"><div><small>Hangar vitrini</small><b>Filo kupaları</b></div></div>'+(K.length?'<dl class="fskl">'+K.slice(0,12).map(function(x){ const T=FS_KUPA[x.t]; return '<dt>'+T[2]+' '+T[0]+'</dt><dd>'+new Date(x.hafta).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})+' haftası · '+(typeof lbTp==='function'?lbTp(x.tp):x.tp+' TP')+'</dd>'; }).join('')+'</dl>':'<p class="fsnot">Henüz kupa yok. Bir haftada filo olarak 10 bin TP toplayınca bronz, 25 bin gümüş, 50 bin altın kupa hangara girer.</p>')+(K.length>12?'<p class="fsnot">+'+(K.length-12)+' kupa daha</p>':''); }
  P.innerHTML=h; P.classList.remove('hidden'); }
function fsTabs(tab){ return '<div class="fstab">'+['renk','hangar','isik','platform','logo'].map(function(t){ return '<button type="button" data-tab="'+t+'" class="'+(t===tab?'on':'')+'">'+FS_GOR_AD[t]+'</button>'; }).join('')+'</div>'; }
function fsCard(i){ if(i!=null){ const P=FS.ui&&FS.ui.querySelector('#fsPan'); if(P) P.classList.add('hidden'); FS.pan=null; } const C=FS.ui&&FS.ui.querySelector('#fsCard'); if(!C) return; if(i==null||FS.photo){ C.classList.add('hidden'); FS.cardI=null; return; } FS.cardI=i; C.innerHTML=fsCardHtml(i); C.classList.remove('hidden'); }
/* "Birlikte uç": the multiplayer screen opens; the room code is shared with the pilot */
function fsFlyTogether(){ const p=FS.pos[FS.cardI], cs=p&&p.m.callsign||'pilot'; fsHide(); const fu=$('flUI'); if(fu) fu.classList.add('hidden');
  if(typeof openNet==='function'){ openNet(); toast('Oda kur, oda kodunu '+cs+' ile paylaş (filo duyurusu ya da sohbet)','#9fd0ff'); } }
/* ---- photo mode (V3.32): the interface steps aside, the camera stays free, the shutter saves or shares the frame */
function fsPhoto(on){ FS.photo=!!on; if(FS.phLogo==null) FS.phLogo=true; const U=FS.ui; if(!U) return; U.classList.toggle('photo',FS.photo); U.querySelector('#fsPhBar').classList.toggle('hidden',!FS.photo); U.querySelector('#fsPrev').classList.add('hidden');
  if(FS.photo){ fsCard(null); FS.intro=null; } else if(FS.focusI!=null) fsCard(FS.focusI); }
function fsShot(){ try{ renderFrame(); }catch(e){} let src=null; try{ src=renderer.domElement; }catch(e){} if(!src) return;
  const w=src.width, h=src.height, c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.drawImage(src,0,0);
  if(FS.phLogo){ const F=FL.fleet||{}, k=h/720; x.save(); x.fillStyle='rgba(8,12,18,.55)'; x.fillRect(0,h-64*k,w,64*k); x.fillStyle='#e30a17'; x.fillRect(0,h-64*k,8*k,64*k);
    x.fillStyle='#fff'; x.font='700 '+Math.round(24*k)+'px "Chakra Petch", Inter, sans-serif'; x.textBaseline='middle'; x.fillText('AY YILDIZ · HEDEF KIZIL ELMA',24*k,h-40*k);
    x.fillStyle='#ffd27a'; x.font='700 '+Math.round(15*k)+'px Inter, sans-serif'; x.fillText((F.etiket?'['+F.etiket+'] ':'')+(F.ad||'')+'  ·  '+new Date().toLocaleDateString('tr-TR'),24*k,h-17*k); x.restore(); }
  try{ FS.shot=c.toDataURL('image/jpeg',0.9); }catch(e){ toast('Fotoğraf alınamadı','#ffc24a'); return; }
  const fl=FS.ui.querySelector('#fsFlash'); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); try{ sndPlay('click',{vol:0.5}); }catch(e){}
  const P=FS.ui.querySelector('#fsPrev'); P.innerHTML='<img alt="Çekilen fotoğraf" src="'+FS.shot+'"><div><button type="button" class="btn primary" data-pv="share">Paylaş</button><button type="button" class="btn" data-pv="save">Kaydet</button><button type="button" class="btn ghost" data-pv="x">Yeni kare</button></div>'; P.classList.remove('hidden'); }
function fsShotName(){ const F=FL.fleet||{}; return 'ayyildiz-filo-'+String(F.etiket||'apron').toLowerCase()+'-'+new Date().toISOString().slice(0,10)+'.jpg'; }
function fsSave(){ if(!FS.shot) return; const a=document.createElement('a'); a.href=FS.shot; a.download=fsShotName(); document.body.appendChild(a); a.click(); a.remove(); toast('📷 Fotoğraf kaydedildi','#7dffb0'); }
function fsShare(){ if(!FS.shot) return; try{ fetch(FS.shot).then(function(r){ return r.blob(); }).then(function(b){ const f=new File([b],fsShotName(),{type:'image/jpeg'});
    if(navigator.canShare&&navigator.canShare({files:[f]})) return navigator.share({files:[f],text:'Filomuzun apronu · Ay Yıldız: Hedef Kızıl Elma'}); fsSave(); }).catch(function(){ fsSave(); }); }catch(e){ fsSave(); } }
function fsRender(){ const el=FS.ui; if(!el) return; const F=FL.fleet||{}, M=FL.members||[], tot=fsTot(), mine=fsMine(), rol=fsRol(), pct=function(v){ return Math.min(100,v/FL_HEDEF[FL_HEDEF.length-1][0]*100); };
  const nk=fsKupalar().length;
  el.querySelector('#fsHd').innerHTML='<div class="fsem" style="background:linear-gradient(160deg,'+fsRenk()+','+fsShade(fsRenk(),0.45)+')">'+(typeof flEmb==='function'?flEmb(F.amblem):'☾')+'</div><div><b>'+(F.etiket?'<i>'+fsEsc(F.etiket)+'</i>':'')+fsEsc(F.ad||'Filo')+'</b><small>'+M.length+' / '+(FL_MAX||30)+' pilot · '+(F.acik?'herkese açık':'başvuruyla')+(mine?' · rolün: '+(FL_ROL[rol]||''):'')+(nk?' · 🏆 '+nk+' kupa':'')+'</small>'+(F.duyuru?'<small class="fsdu">📣 '+fsEsc(F.duyuru)+'</small>':F.aciklama?'<small>'+fsEsc(F.aciklama)+'</small>':'')+'</div>';
  let rk=''; if(FS.rk&&FS.rk.length){ const me=FS.rk.find(function(r){ return r.id===F.id; }); rk='<div class="fsrk">'+FS.rk.slice(0,2).map(function(r){ return '<span'+(r.id===F.id?' class="me"':'')+'>'+r.sira+'. '+fsEsc(r.etiket||r.ad)+' '+Math.round((+r.tp||0)/1000)+'B</span>'; }).join('')+(me&&me.sira>2?'<span class="me">'+me.sira+'. '+(mine?'Siz':fsEsc(me.etiket))+' '+Math.round((+me.tp||0)/1000)+'B</span>':'')+'</div>'; }
  el.querySelector('#fsGl').innerHTML='<p>BU HAFTA'+(typeof lbLeft==='function'?' · '+fsEsc(lbLeft())+' kaldı':'')+' <b>'+(typeof lbTp==='function'?lbTp(tot):tot+' TP')+'</b></p><div class="fsbar"><i style="width:'+pct(tot)+'%"></i>'+FL_HEDEF.map(function(h){ return '<span class="'+(tot>=h[0]?'on':'')+'" style="left:'+pct(h[0])+'%"><em>'+(h[0]/1000)+'B · +'+h[1]+'</em></span>'; }).join('')+'</div>'+rk;
  fsStrip(); }
function fsStrip(){ const el=FS.ui&&FS.ui.querySelector('#fsSt'); if(!el) return; const mine=fsMine(), rol=fsRol(), F=FL.fleet||{};
  let h=FS.pos.map(function(p,i){ const m=p.m; return '<button type="button" role="option" data-i="'+i+'" class="'+(fsMe(m)?'me ':'')+(FS.focusI===i?'on':'')+'" aria-selected="'+(FS.focusI===i)+'"><i>'+(i+1)+'</i>'+fsEsc(m.callsign||'Pilot')+(fsOnline(m)?'<u title="çevrimiçi"></u>':'')+' <small>'+((+m.tp||0)/1000).toLocaleString('tr-TR',{maximumFractionDigits:1})+'B</small></button>'; }).join('');
  if(rol==='komutan') h+='<span class="fsdz">'+FS_DIZ.map(function(d){ return '<button type="button" data-diz="'+d[0]+'" class="'+(fsDiz()===d[0]?'on':'')+'">'+d[1]+'</button>'; }).join('')+'</span>';
  h+='<button type="button" data-fs="kupa">🏆 Kupalar</button>';
  if(fsCanColor()) h+='<button type="button" data-fs="renk" class="fsrk2"><i style="background:'+fsRenk()+'"></i>Görünüm</button>';
  if(mine) h+='<button type="button" class="fsinv" data-fs="davet">+ Pilot davet et</button>';
  else if(!FL.me&&(FL.members||[]).length<(FL_MAX||30)&&typeof flOn==='function'&&flOn()) h+='<button type="button" class="fsinv" data-fs="katil" data-id="'+fsEsc(F.id)+'">'+(F.acik?'Katıl':'Başvur')+'</button>';
  h+='<button type="button" class="fsop" data-fs="islem">⚙ Filo işlemleri</button>';
  el.innerHTML=h; }
function fsInvite(){ const F=FL.fleet||{}, t='Ay Yıldız: Hedef Kızıl Elma\'da filom ['+(F.etiket||'')+'] '+(F.ad||'')+'\'a katıl! Kariyer → Filo → ara: '+(F.etiket||F.ad||'');
  try{ if(navigator.share){ navigator.share({text:t}).catch(function(){}); return; } }catch(e){}
  try{ navigator.clipboard.writeText(t).then(function(){ toast('📋 Davet yazısı kopyalandı: arkadaşına gönder','#7dffb0'); },function(){ toast(t,'#9fd0ff'); }); }catch(e){ toast(t,'#9fd0ff'); } }
function fsSetDiz(d){ const F=FL.fleet; if(!F||fsRol()!=='komutan'||fsDiz()===d) return; try{ stSet('ayy-fs-diz-'+F.id,d); }catch(e){} F.dizilis=d; FS.intro=null; FS.focusI=null; fsBuildPilots(); FS.view=Object.assign({},FS.home); fsRender(); toast('Apron dizilişi: '+(FS_DIZ.find(function(q){ return q[0]===d; })||[0,d])[1],'#7dffb0');
  if(typeof flRpc==='function'&&typeof flOn==='function'&&flOn()) flRpc('filo_dizilis',{d:d}).catch(function(){}); }
/* the old window, on top of the apron, for applications, roles, settings and leaving */
function fsModal(on){ const el=$('flUI'); FS.modal=!!on; if(!el) return; if(on){ el.classList.remove('hidden'); el.classList.add('fsover'); if(typeof flRender==='function') flRender(); } else { el.classList.add('hidden'); el.classList.remove('fsover'); } }
/* ---- open / close */
function fsShow(){ if(fsOff()||!FL.fleet) return false; try{ if(!FS.built) fsBuildEnv(); }catch(e){ console.warn('[AyYildiz] filo sahnesi kurulamadı',e&&e.message); SETTINGS.fsOff=true; return false; }
  const first=!FS.on, fid=FL.fleet.id; FS.on=true; fsUI(); document.body.classList.add('fson'); FS.ui.classList.remove('hidden');
  if(first){ fsApplyTod(); } fsSign(FL.fleet);
  fsApplyGor(); const sig=fid+':'+fsDiz()+':'+fsRenk()+':'+fsGor('hangar')+fsGor('isik')+fsGor('platform')+':'+(FL.members||[]).map(function(m){ return m.user_id+'/'+m.tp+'/'+(m.ac||'')+(m.boya||'')+(m.lv?'/'+JSON.stringify(m.lv).length:'')+(m.aks?'/'+JSON.stringify(m.aks):'')+(fsMe(m)&&typeof fsAksPaket==='function'?'/'+JSON.stringify(fsAksPaket()):''); }).join(',')+':'+(typeof EMB!=='undefined'?EMB.hazir:0);
  if(sig!==FS.sig){ FS.sig=sig; fsBuildPilots(); }
  fsRender(); if(first){ FS.focusI=null; const full=FS.seenF!==fid; FS.seenF=fid; if(typeof DEV!=='undefined'&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){ FS.intro=null; FS.view=Object.assign({},FS.home); } else fsIntro(full); fsAudStart(); FS.jetT=Infinity; fsCelebrate(fsTot());
    fsHistNote(); FS.hist=null; if(typeof flRpc==='function'&&typeof flOn==='function'&&flOn()) flRpc('filo_gecmis',{f:fid}).then(function(L){ FS.hist=L||[]; if(FS.on){ fsTrophies(); fsRender(); } }).catch(function(){});
    if(typeof flRpc==='function'&&typeof flOn==='function'&&flOn()) flRpc('filo_liste',{q:null,lim:30,h:null}).then(function(L){ FS.rk=L||[]; if(FS.on) fsRender(); }).catch(function(){}); fsBeat(); }
  return true; }
function fsHide(){ if(!FS.on) return; if(FS.photo) fsPhoto(false); fsCard(null); FS.on=false; FS.intro=null; document.body.classList.remove('fson'); if(FS.ui) FS.ui.classList.add('hidden'); fsAudStop(); fsModal(false); }
function fsBack(){ if(FS.modal){ fsModal(false); return; } if(FS.photo){ fsPhoto(false); return; } const mine=fsMine(); fsHide();
  if(!mine&&FL.fleet&&typeof flClick==='function'){ FL.view=null; FL.fleet=null; const el=$('flUI'); if(el){ el.classList.remove('hidden'); } if(!FL.list&&typeof flLoadList==='function') flLoadList().then(flRender).catch(function(){}); flRender(); return; }
  const el=$('flUI'); if(el) el.classList.add('hidden'); FL.sure=null; if(state==='menu'&&typeof navRender==='function') navRender(); }
/* heartbeat: tell the fleet which aircraft and paint you show, and that you are around (needs supabase/filo-sahne.sql) */
function fsBeat(){ if(FS.noV||typeof flRpc!=='function'||typeof flOn!=='function'||!flOn()||!FL.me) return; const ac=typeof selectedId!=='undefined'?selectedId:'kaan';
  const a={ac:ac,boya:(typeof PAINT!=='undefined'&&PAINT[ac])||''}; let lv=null; try{ lv=FS.noLv||typeof lvPack!=='function'?null:lvPack(ac); }catch(e){}
  /* V3.35: tasarım (simgeler, numara) da gider; sunucu eski sürümse (lv bilmiyorsa) yalnız uçak ve boya */
  const ak=!FS.noAks&&typeof fsAksPaket==='function'?fsAksPaket():null;   /* V3.43: kişisel aksesuar da gider; sunucu bilmiyorsa bir adım geri */
  const dene=function(x){ return flRpc('filo_vitrin',x); };
  (ak&&lv?dene(Object.assign({lv:lv,aks:ak},a)).catch(function(){ FS.noAks=true; return dene(Object.assign({lv:lv},a)); }):lv?dene(Object.assign({lv:lv},a)):dene(a))
    .catch(function(){ FS.noLv=true; return dene(a); }).catch(function(){ FS.noV=true; }); }
setInterval(function(){ if(typeof state!=='undefined'&&state==='menu'&&FL.me) fsBeat(); },4*60e3);
/* ---- hooks: the richer member list, the window switching to the apron, the renderer */
flLoadFleet=HOOK.wrap('flLoadFleet','ekran/filo-sahnesi#_fsLoad',function(next){ return function(id){ return Promise.resolve(next.apply(this,arguments)).then(function(r){
  if(FS.no2||typeof flRpc!=='function') return r; return flRpc('filo_uyeleri2',{f:id}).then(function(L){ if(L&&L.length) FL.members=L; return r; }).catch(function(){ FS.no2=true; return r; }); }); }; },flLoadFleet);
flRender=HOOK.wrap('flRender','ekran/filo-sahnesi#_fsRender',function(next){ return function(){ next.apply(this,arguments);
  if(FS.modal) return; if(typeof state!=='undefined'&&state!=='menu') return;
  if(FL.view&&FL.fleet&&!FL.err&&!fsOff()){ if(fsShow()){ const el=$('flUI'); if(el) el.classList.add('hidden'); } }
  else if(FS.on&&!(FL.view&&FL.fleet)){ fsHide(); const el=$('flUI'); if(el) el.classList.remove('hidden'); } }; },flRender);
renderFrame=HOOK.wrap('renderFrame','ekran/filo-sahnesi#_fsRF',function(next){ return function(){ if(!FS.on||!FS.built) return next.apply(this,arguments);
  const now=(typeof performance!=='undefined'?performance.now():Date.now()), dt=Math.min(0.05,FS.last?(now-FS.last)/1000:0.016); FS.last=now;
  if(FS.intro) fsIntroStep(dt); fsLife(dt);
  const sz=new THREE.Vector2(); renderer.getSize(sz); const cam=FS.cam; cam.aspect=Math.max(0.3,sz.x/Math.max(1,sz.y)); cam.fov=cam.aspect<1.2?60:46; cam.updateProjectionMatrix();
  const v=FS.view||FS.home; if(!FS.intro&&FS.cur){ ['x','y','z','lx','ly','lz'].forEach(function(k){ FS.cur[k]+=(v[k]-FS.cur[k])*Math.min(1,dt*3.2); }); } else FS.cur=Object.assign({},v);
  const c=FS.cur; cam.position.set(c.x,c.y,c.z); cam.lookAt(c.lx,c.ly,c.lz); FS.env.sky.position.copy(cam.position); FS.env.stars.position.copy(cam.position);
  renderer.render(FS.S,cam); }; },renderFrame);
document.addEventListener('keydown',function(e){ if(FS.on&&e.key==='Escape'){ e.preventDefault(); fsBack(); } });
/* the menu-is-covered saver (optimizasyon-2) must not pause the apron: it is the screen, not a cover over it */
menuCovered=HOOK.wrap('menuCovered','ekran/filo-sahnesi#_fsCov',function(next){ return function(){ if(FS.on) return false; return next.apply(this,arguments); }; },menuCovered);
