/* V3.18 — Tasarım Atölyesi: serbest simge (oyuncunun seçtiği yol: önce hazır yerler, sonra serbest).
   Boya → Tasarım → "Serbest": simgeyi ve rengini seç, "Uçağa yerleştir"e bas, hangarda uçağın üstünde istediğin yere dokun.
   Yerleştirilen simgenin boyu ve açısı değiştirilebilir, silinebilir; en çok DSF_MAX tane. Simge, hazır yerlerdeki gibi
   gövdeye işlenir (taşmaz). Kayıt: DS.data[id].f=[{i,c,k,a,p:[x,y,z],n:[x,y,z]}] (uçağın kendi ekseninde, metre). */
const DSF_MAX=8, DSF={pick:false, icon:'yildiz', color:'#ffffff', sel:-1};
function dsfR(v){ return Math.round(v*100)/100; }
/* yerleştirilmiş serbest simgeleri modele çiz */
dsApply=HOOK.wrap('dsApply','modeller/serbest-simge#_dsfApply',function(next){ return function(m){ const r=next.apply(this,arguments);
  try{ if(!m||!m.group||!m.acId||MODELS.skins&&MODELS.skins[m.acId]) return r; const d=DS.data[m.acId]; if(!d||!Array.isArray(d.f)||!d.f.length) return r;
    const A=dsAnchors(m); if(!A||!A.L) return r;
    d.f.slice(0,DSF_MAX).forEach(function(f){ const I=f&&dsIcon(f.i); if(!I||!dsOwns(f.i)||!Array.isArray(f.p)||!Array.isArray(f.n)) return;
      const tex=I.text?dsTexture(null,f.c||'#111418',dsName(m.acId)):dsTexture(I,f.c);
      const a={p:new THREE.Vector3(f.p[0],f.p[1],f.p[2]), n:new THREE.Vector3(f.n[0],f.n[1],f.n[2])}; if(a.n.lengthSq()<1e-6) return;
      dsPlace(m.group,a,tex,A.L*0.07*(f.k||1),'free','f',A,(f.a||0)*Math.PI/180); }); }catch(e){ console.warn('serbest simge: '+(e&&e.message)); }
  return r; }; },dsApply);
/* hangarda dokunulan noktayı uçağın üstünde bul */
function dsfHit(e){ const m=(MODELS.inst[selectedId]||[]).find(function(x){ return x.group===planeGroup; }); if(!m||!planeGroup) return null;
  const R=new THREE.Raycaster(), v=new THREE.Vector2(); const rc=renderer.domElement.getBoundingClientRect();
  v.set((e.clientX-rc.left)/rc.width*2-1,-((e.clientY-rc.top)/rc.height)*2+1); R.setFromCamera(v,camera); R.layers.enableAll();
  const meshes=[]; planeGroup.updateMatrixWorld(true); planeGroup.traverse(function(o){ if(!o.isMesh||o.userData.dsDec) return; let p=o, vis=true; while(p&&p!==planeGroup.parent){ if(p.visible===false){ vis=false; break; } p=p.parent; } if(vis&&!o.material.transparent) meshes.push(o); });
  const hs=R.intersectObjects(meshes,false); const h=hs.find(function(x){ return x.face; }); if(!h) return null;
  const nW=h.face.normal.clone().transformDirection(h.object.matrixWorld); if(nW.dot(R.ray.direction)>0) nW.negate();
  const inv=new THREE.Matrix4().copy(planeGroup.matrixWorld).invert(), pL=h.point.clone().applyMatrix4(inv), nL=nW.clone().transformDirection(inv);
  return {p:[dsfR(pL.x),dsfR(pL.y),dsfR(pL.z)], n:[dsfR(nL.x),dsfR(nL.y),dsfR(nL.z)]}; }
clickPick=HOOK.wrap('clickPick','modeller/serbest-simge#_dsfPick',function(next){ return function(e){
  if(!DSF.pick||state!=='menu'||menuMode!=='hangar') return next.apply(this,arguments);
  const h=dsfHit(e); if(!h){ toast('Simgeyi uçağın üstüne dokunarak yerleştir'); return; }
  const id=selectedId; DSF.pick=false;
  dsSet(id,function(d){ d.f=Array.isArray(d.f)?d.f:[]; if(d.f.length>=DSF_MAX) d.f.shift(); d.f.push({i:DSF.icon,c:DSF.color,k:1,a:0,p:h.p,n:h.n}); DSF.sel=d.f.length-1; });
  toast('Simge yerleştirildi'); }; },clickPick);
/* arayüz: Tasarım bölmesinin altına "Serbest" */
function dsfUI(){ const el=$('hPaint'); if(!el) return; const box=el.querySelector('.dsw'); if(!box||box.querySelector('.dsf')) return; const id=selectedId; if(!AIRCRAFT[id]) return;
  if(MODELS.skins&&MODELS.skins[id]) return;
  const d=DS.data[id]||{s:{}}, F=Array.isArray(d.f)?d.f:[], own=dsIcons().filter(function(I){ return !I.p||dsOwns(I.id); });
  if(DSF.sel>=F.length) DSF.sel=F.length-1;
  const chip=function(attr,on,inner,title,cls){ return '<button type="button" '+attr+' class="'+(on?'on ':'')+(cls||'')+'" title="'+title+'" aria-pressed="'+!!on+'">'+inner+'</button>'; };
  const I0=dsIcon(DSF.icon)||own[0]; if(I0) DSF.icon=I0.id;
  const sec=document.createElement('div'); sec.className='dsf';
  sec.innerHTML='<p class="hmh">SERBEST <small>simgeyi seç, sonra uçağa dokun · '+F.length+'/'+DSF_MAX+'</small></p>'+
    '<div class="dsrow dsic" role="group" aria-label="Serbest simge">'+own.filter(function(I){ return !I.text; }).map(function(I){ return chip('data-dfi="'+I.id+'"',DSF.icon===I.id,'<img alt="" src="'+dsThumb(I,DSF.color)+'">',I.n); }).join('')+'</div>'+
    ((I0&&I0.col)?'<div class="dsrow" role="group" aria-label="Serbest simge rengi">'+DS_COLORS.map(function(c){ return chip('data-dfc="'+c+'" style="background:'+c+'"',DSF.color===c,'',c,'sw'); }).join('')+'</div>':'')+
    '<div class="dsrow">'+chip('data-dfp="1"',DSF.pick,DSF.pick?'Uçağa dokun…':'Uçağa yerleştir',DSF.pick?'Vazgeçmek için yeniden bas':'Sonra hangarda uçağın üstüne dokun','dfgo')+'</div>'+
    (F.length?'<div class="dsrow" role="group" aria-label="Yerleştirilen simgeler">'+F.map(function(f,i){ const I=dsIcon(f.i); return chip('data-dfs="'+i+'"',DSF.sel===i,I?'<img alt="" src="'+dsThumb(I,f.c||'#ffffff')+'">':'?',(I?I.n:'Simge')+' '+(i+1)); }).join('')+'</div>':'')+
    (DSF.sel>=0&&F[DSF.sel]?'<div class="dsrow" role="group" aria-label="Seçili simge">'+chip('data-dfk="-1"',false,'−','Küçült')+chip('data-dfk="1"',false,'+','Büyüt')+chip('data-dfa="-15"',false,'↺','Sola çevir')+chip('data-dfa="15"',false,'↻','Sağa çevir')+chip('data-dfx="1"',false,'✕','Sil','dfdel')+'</div>':'');
  box.appendChild(sec); }
paintUI=HOOK.wrap('paintUI','modeller/serbest-simge#_dsfUI',function(next){ return function(){ const r=next.apply(this,arguments); try{ dsfUI(); }catch(e){ console.warn('serbest simge: '+(e&&e.message)); } return r; }; },paintUI);
(function(){ const el=$('hPaint'); if(!el||!el.addEventListener) return;
  el.addEventListener('click',function(e){ const b=e.target.closest&&e.target.closest('.dsf button'); if(!b) return; const id=selectedId, D=b.dataset;
    if(D.dfi!=null){ DSF.icon=D.dfi; paintUI(); return; }
    if(D.dfc!=null){ DSF.color=D.dfc; paintUI(); return; }
    if(D.dfp!=null){ DSF.pick=!DSF.pick; if(DSF.pick) toast('Şimdi uçağın üstünde simgenin gideceği yere dokun'); paintUI(); return; }
    if(D.dfs!=null){ DSF.sel=+D.dfs; paintUI(); return; }
    const upd=function(fn){ dsSet(id,function(d){ const f=Array.isArray(d.f)&&d.f[DSF.sel]; if(f) fn(d,f); }); };
    if(D.dfk!=null) upd(function(d,f){ f.k=clamp(Math.round(((f.k||1)+0.25*(+D.dfk))*100)/100,0.5,2.5); });
    else if(D.dfa!=null) upd(function(d,f){ let a=((f.a||0)+(+D.dfa))%360; if(a>180) a-=360; if(a<=-180) a+=360; f.a=a; });
    else if(D.dfx!=null) upd(function(d){ d.f.splice(DSF.sel,1); if(!d.f.length) delete d.f; DSF.sel=-1; }); }); })();
