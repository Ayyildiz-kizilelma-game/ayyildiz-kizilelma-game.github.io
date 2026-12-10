let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.29: Filo apronu — kamera kontrolü, ışıklar, duman */
const keep={cur:FS.cur,view:FS.view,intro:FS.intro};
FS.cur={x:0,y:20,z:60,lx:0,ly:5,lz:-40}; FS.intro={L:[]}; fsOrbit(0.5,0,1);
const v=FS.view, r=Math.hypot(v.x-v.lx,v.y-v.ly,v.z-v.lz), r0=Math.hypot(0,15,100);
T_('drag turns around the target, distance kept',Math.abs(r-r0)<0.01&&Math.abs(v.x)>1,{r:r,r0:r0});
T_('dragging stops the opening tour',FS.intro===null);
fsOrbit(0,0,100); const r2=Math.hypot(FS.view.x-FS.view.lx,FS.view.y-FS.view.ly,FS.view.z-FS.view.lz); T_('zoom out is limited',r2<=340.01,r2);
fsOrbit(0,0,0.0001); const r3=Math.hypot(FS.view.x-FS.view.lx,FS.view.y-FS.view.ly,FS.view.z-FS.view.lz); T_('zoom in is limited',r3>=11.99,r3);
fsOrbit(0,-5,1); T_('camera never goes under the apron',FS.view.y>=2.5,FS.view.y);
FS.cur=keep.cur; FS.view=keep.view; FS.intro=keep.intro;
T_('camera input installed',typeof fsInput==='function');
T_('smoke updater',typeof fsSmoke==='function');
console.log('v329: pass '+ok+' fail '+bad);
