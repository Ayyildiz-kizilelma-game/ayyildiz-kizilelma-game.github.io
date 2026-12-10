/* ------------------------------------------------------------------ night vision and thermal in the renderer (V3.22)
   Field report (phone, Samsung): in the night pack the 3D view stayed pitch black — HUD, map and sound fine, camera changes
   did not help. Night vision and thermal (V1.x) and the pod camera (V2.78) were CSS filters on the WebGL canvas
   (grayscale, brightness, sepia, hue-rotate). Desktop browsers apply them; on that phone the canvas came out black.
   • Now the picture goes through one small shader pass instead: the scene is drawn into an off-screen picture, then onto
     the screen with the vision look (green NVG, white-hot / black-hot thermal, the pod's daytime IR). Same look, no CSS
     filter on the canvas any more.
   • Only while a vision mode is on: normal flight keeps the usual path (and its effects: bloom, grade, anti-aliasing).
   • The night-time gains are the V3.21 ones (thermal does not need light, so it brightens at night).
   Kill switch: SETTINGS.visShader=false brings back the CSS filters. */
const VISS={rt:null, scene:null, cam:null, mat:null, ok:true, w:0, h:0, frames:0, fails:0};
function vissOn(){ return VISS.ok&&SETTINGS.visShader!==false&&typeof renderer!=='undefined'&&!!renderer&&!!renderer.setRenderTarget; }
/* {mode:0 none / 1 nvg / 2 mono, gain, con, inv, post} for what is on screen now */
function vissParams(){ const night=(typeof TOD!=='undefined'&&TOD.nightK)||0, eo=typeof eoirOn==='function'&&eoirOn();
  const v=(typeof WX!=='undefined'&&WX.vis)||'off', on=(typeof WX!=='undefined'&&WX.visOn)||'off';
  const mono=function(inv){ return {mode:2, gain:1+night*2.4, con:1.55, inv:inv?1:0, post:inv?1.05:0.92, gam:1-night*0.55}; };   /* at night a gamma lift too: a heat camera does not see light, dark ground must not stay black */
  if(eo&&typeof EOIR!=='undefined'&&EOIR.mode==='ir') return night>0.2?mono(v==='flirb'):{mode:2, gain:0.62, con:1.7, inv:0, post:1, gam:1};
  const m=eo?v:on;
  if(m==='nvg') return {mode:1, gain:1.3+night*2.2, con:1.35, inv:0, post:1, gam:1};
  if(m==='flir') return mono(false); if(m==='flirb') return mono(true);
  return {mode:0}; }
function vissBuild(){ const sz=new THREE.Vector2(); renderer.getDrawingBufferSize(sz); const W=Math.max(1,sz.x|0), H=Math.max(1,sz.y|0);
  if(VISS.rt&&VISS.w===W&&VISS.h===H) return;
  if(VISS.rt) VISS.rt.dispose();
  VISS.rt=new THREE.WebGLRenderTarget(W,H,{minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter, format:THREE.RGBAFormat, depthBuffer:true, stencilBuffer:true /* r128: 24-bit depth needs stencil (see efektler) */});
  VISS.w=W; VISS.h=H;
  if(!VISS.mat){ VISS.mat=new THREE.ShaderMaterial({uniforms:{t:{value:null}, uMode:{value:0}, uGain:{value:1}, uCon:{value:1}, uInv:{value:0}, uPost:{value:1}, uGam:{value:1}, uTime:{value:0}},
      vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
      fragmentShader:['uniform sampler2D t; uniform float uMode, uGain, uCon, uInv, uPost, uGam, uTime; varying vec2 vUv;',
        'void main(){ vec3 c=texture2D(t,vUv).rgb; float l=dot(c,vec3(0.299,0.587,0.114))*uGain;',
        '  if(uMode<1.5){ l=(l-0.5)*uCon+0.5; float n=fract(sin(dot(vUv*vec2(913.1,577.3)+uTime,vec2(12.9898,78.233)))*43758.5453);',
        '    l+= (n-0.5)*0.05; vec3 g=vec3(0.36,1.0,0.42)*clamp(l,0.0,1.4); g=mix(g,vec3(0.86,1.0,0.86),smoothstep(0.9,1.4,l)); gl_FragColor=vec4(clamp(g,0.0,1.0),1.0); }',
        '  else { l=pow(clamp(l,0.0,1.0),uGam); if(uInv>0.5) l=1.0-clamp(l,0.0,1.0); l=((l-0.5)*uCon+0.5)*uPost; gl_FragColor=vec4(vec3(clamp(l,0.0,1.0)),1.0); } }'].join('\n'),
      depthTest:false, depthWrite:false});
    VISS.scene=new THREE.Scene(); const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),VISS.mat); q.frustumCulled=false; VISS.scene.add(q);
    VISS.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1); }
  VISS.mat.uniforms.t.value=VISS.rt.texture; }
/* CSS filters are not used while the shader path works */
const _vissCssOff=function(){ const el=$('gl'); if(el&&el.style&&el.style.filter) el.style.filter=''; };
if(typeof visFilter==='function') visFilter=HOOK.wrap('visFilter','performans/gorus-gecisi#_vsFilter',function(next){ return function(m){ return vissOn()?'':next(m); }; },visFilter);
if(typeof eoirFilter==='function') eoirFilter=HOOK.wrap('eoirFilter','performans/gorus-gecisi#_vsEoir',function(next){ return function(on){ next(on); if(vissOn()&&on) _vissCssOff(); }; },eoirFilter);
renderFrame=HOOK.wrap('renderFrame','performans/gorus-gecisi#_vsRF',function(next){ return function(dt){
  const p=vissOn()?vissParams():{mode:0}; if(!p.mode) return next(dt);
  let srt=null, fo=null;
  try{ vissBuild(); _vissCssOff();
    /* everything that would land on the screen this frame goes into the off-screen picture instead */
    srt=renderer.setRenderTarget; const rt=VISS.rt; renderer.setRenderTarget=function(t,a,b){ return srt.call(renderer,t==null?rt:t,a,b); };
    if(typeof FX!=='undefined'){ fo=FX.on; FX.on=false; }
    renderer.setRenderTarget(null); next(dt); }
  catch(e){ VISS.fails++; console.warn('görüş geçişi',e&&e.message); if(VISS.fails>3){ VISS.ok=false; if(typeof visApply==='function') visApply(); } }
  finally{ if(srt){ renderer.setRenderTarget=srt; } if(fo!=null) FX.on=fo; if(srt) srt.call(renderer,null); }
  if(!VISS.ok) return;
  const u=VISS.mat.uniforms; u.uMode.value=p.mode; u.uGain.value=p.gain; u.uCon.value=p.con; u.uInv.value=p.inv; u.uPost.value=p.post; u.uGam.value=p.gam||1; u.uTime.value=(u.uTime.value+0.37)%100;
  const ac=renderer.autoClear; renderer.autoClear=true; renderer.render(VISS.scene,VISS.cam); renderer.autoClear=ac; VISS.frames++; }; },renderFrame);
