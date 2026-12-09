/* V3.17 — boya ve tasarım kendi uçağına özel; çok oyunculuda herkes ötekinin boyasını ve simgelerini görür.
   ÖNCE: oyuncunun boyası ve simgeleri aynı türdeki BÜTÜN uçaklara gidiyordu (düşman KAAN'lar, üslerde duran uçaklar, kanat
   adamları); çok oyunculuda da herkes başkalarının uçağını kendi boyasıyla görüyordu.
   ŞİMDİ: model başına üç durum:
     m.own=true  → oyuncunun kendi uçağı (uçtuğu uçak, hangar sırası, şerit görseli, kütüphane): oyuncunun boyası ve tasarımı;
     m.lv={…}    → başka bir oyuncunun uçağı: onun gönderdiği boya ve tasarım (denetlenmiş, küçük bir paket);
     ikisi de yok → fabrika görünüşü (yapay zekâ, üslerdeki uçaklar).
   Boyalı malzemeler bu üç duruma göre ayrı önbelleklenir (LIV.vk), biri ötekini boyamaz. */
const MPL={}; if(typeof LIV!=='undefined'&&LIV.vk===undefined) LIV.vk='';
function lvHex(v){ return typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:null; }
function lvNum(v,a,b){ v=+v; return isFinite(v)?Math.max(a,Math.min(b,v)):null; }
/* gelen paketi denetle: yalnız bilinen boyalar, renkler, simgeler ve yerler */
function lvClean(v){ if(!v||typeof v!=='object') return null; const o={};
  o.p=(typeof v.p==='string'&&typeof PSCHEMES!=='undefined'&&PSCHEMES.some(function(s){ return s.id===v.p; }))?v.p:'std';
  if(v.l&&typeof v.l==='object'){ const l={}; ['color','camo2','alt'].forEach(function(k){ const h=lvHex(v.l[k]); if(h) l[k]=h; });
    if(v.l.camo!=null){ const c=lvNum(v.l.camo,0,6); if(c!=null) l.camo=Math.round(c); } if(v.l.camoS!=null){ const s=lvNum(v.l.camoS,0.2,4); if(s!=null) l.camoS=s; }
    if(v.l.gloss!=null){ const g=lvNum(v.l.gloss,0,1); if(g!=null) l.gloss=g; } if(Object.keys(l).length) o.l=l; }
  if(v.d&&typeof v.d==='object'){ const d={s:{}}, S=v.d.s&&typeof v.d.s==='object'?v.d.s:{};
    Object.keys(typeof DS_SIZE!=='undefined'?DS_SIZE:{}).forEach(function(k){ if(k==='no') return; const e=S[k]; if(!e||typeof e.i!=='string'||!/^[a-z0-9:_-]{1,24}$/i.test(e.i)) return;
      const x={i:e.i}; const c=lvHex(e.c); if(c) x.c=c; const kk=lvNum(e.k,0.5,2); if(kk!=null&&e.k!=null) x.k=kk; d.s[k]=x; });
    if(Array.isArray(v.d.f)){ const F=[]; v.d.f.slice(0,8).forEach(function(e){ if(!e||typeof e.i!=='string'||!/^[a-z0-9:_-]{1,24}$/i.test(e.i)||!Array.isArray(e.p)||!Array.isArray(e.n)) return;   /* V3.18: serbest simgeler */
      const p=e.p.slice(0,3).map(function(x){ return lvNum(x,-80,80); }), n=e.n.slice(0,3).map(function(x){ return lvNum(x,-1,1); }); if(p.length<3||n.length<3||p.concat(n).some(function(x){ return x==null; })) return;
      const x={i:e.i,p:p,n:n}; const c=lvHex(e.c); if(c) x.c=c; if(e.k!=null){ const k=lvNum(e.k,0.5,2.5); if(k!=null) x.k=k; } if(e.a!=null){ const a=lvNum(e.a,-180,180); if(a!=null) x.a=a; } F.push(x); }); if(F.length) d.f=F; }
    if(typeof v.d.no==='string'&&/^[0-9A-Za-z]{1,4}$/.test(v.d.no)) d.no=v.d.no; const nc=lvHex(v.d.nc); if(nc) d.nc=nc; const al=lvHex(v.d.alt); if(al) d.alt=al; o.d=d; }
  return o; }
/* kendi paketim: o uçağın seçili boyası, Özel boya (kütüphane) ve tasarımı */
function lvPack(ac){ if(!ac||typeof PAINT==='undefined') return null; const p=PAINT[ac]||'std', o={p:p};
  const L=typeof LIV!=='undefined'&&LIV.data[ac]; if((p==='std'||!PAINT[ac])&&L&&(L.color||L.camo)) o.l=JSON.parse(JSON.stringify(L));
  if(typeof DS!=='undefined'&&DS.data[ac]) o.d=JSON.parse(JSON.stringify(DS.data[ac])); return lvClean(o); }
function lvKey(lv){ const s=JSON.stringify(lv||0); let h=0; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return 'r'+(h>>>0).toString(36); }
/* uygula: kendi uçağım değilse kayıtları geçici olarak o uçağın paketiyle değiştir, sonra geri koy */
applyLivery=HOOK.wrap('applyLivery','ag/cok-oyunculu-tasarim#_mplLiv',function(next){ return function(m){ if(!m||!m.acId||m.own) return next.apply(this,arguments);
  const id=m.acId, lv=m.lv||null, has=function(o){ return Object.prototype.hasOwnProperty.call(o,id); };
  const sv={pH:has(PAINT),p:PAINT[id],lH:has(LIV.data),l:LIV.data[id],dH:has(DS.data),d:DS.data[id],vk:LIV.vk,rm:MPL.remote};
  PAINT[id]=(lv&&lv.p)||'std'; LIV.data[id]=(lv&&lv.l)?JSON.parse(JSON.stringify(lv.l)):null; DS.data[id]=(lv&&lv.d)?lv.d:{s:{}};
  LIV.vk=lv?lvKey(lv):'f'; MPL.remote=!!lv;
  try{ return next.apply(this,arguments); }
  finally{ if(sv.pH) PAINT[id]=sv.p; else delete PAINT[id]; if(sv.lH) LIV.data[id]=sv.l; else delete LIV.data[id]; if(sv.dH) DS.data[id]=sv.d; else delete DS.data[id]; LIV.vk=sv.vk; MPL.remote=sv.rm; } }; },applyLivery);
/* başka oyuncunun Akçe ile aldığı simgeler bende yoksa da onun uçağında görünür */
dsOwns=HOOK.wrap('dsOwns','ag/cok-oyunculu-tasarim#_mplOwn',function(next){ return function(id){ if(MPL.remote) return !!dsIcon(id); return next.apply(this,arguments); }; },dsOwns);
/* oyuncunun kendi modelleri */
function mplOwn(m){ if(!m||m.own) return m; m.own=true; try{ applyLivery(m); }catch(e){} return m; }
/* çok oyunculu: odaya girerken ve uçak seçerken paket gönderilir; oda sahibi listede tutar */
netSend=HOOK.wrap('netSend','ag/cok-oyunculu-tasarim#_mplSend',function(next){ return function(conn,msg){
  try{ if(msg&&(msg.t==='hello'||msg.t==='pick')&&msg.lv===undefined){ const ac=msg.ac||(function(){ const r=NET.roster.find(function(x){ return x.id===NET.myId; }); return r&&r.ac; })()||selectedId; msg.lv=lvPack(ac); } }catch(e){}
  return next.apply(this,arguments); }; },netSend);
/* yapay zekâ ve uzak oyuncu uçakları: fabrika ya da oyuncunun kendi paketi */
makeActor=HOOK.wrap('makeActor','ag/cok-oyunculu-tasarim#_mplAct',function(next){ return function(o){ const a=next.apply(this,arguments);
  try{ if(a&&a.mdl){ const r=o&&o.human&&NET.roster&&NET.roster.find(function(x){ return x.id===o.id; }); a.mdl.lv=r&&r.lv?lvClean(r.lv):null; applyLivery(a.mdl); } }catch(e){} return a; }; },makeActor);
