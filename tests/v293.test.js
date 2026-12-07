let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.93 — hangar: bilgiler düğmelerle açılır; kilitli araçta "Belgeyi al" */
let err=null; try{ refreshHangarUI(); }catch(e){ err=e; } T_('hangar yenilenir, hata yok',!err,err&&err.message);
const dom=hdrBuild();   /* test ortamında sayfa yoksa yalnız içerik işlevleri denenir; düğmeler tarayıcıda ekran görüntüsüyle denendi */
if(dom){ T_('başta çekmece kapalı',HDR.open===null);
hdrOpen('det'); T_('Ayrıntılar açılır',HDR.open==='det');
hdrOpen('wpn'); T_('tek çekmece açık: Silahlar açılınca Ayrıntılar kapanır',HDR.open==='wpn'); }
T_('kilit belgesi işlevi hatasız',(function(){ try{ hdrLic(); return true; }catch(e){ return false; } })());
const id=Object.keys(SLOTS).find(function(k){ return SLOTS[k]>0; }), id0=Object.keys(SLOTS).find(function(k){ return !SLOTS[k]; });
if(id){ const h=hdrWpnHtml(id); T_('silah yuvası sayısı yazılır',h.indexOf('<b>'+SLOTS[id]+'</b> silah yuvası')>=0,h.slice(0,80)); T_('taşıyabildiği mühimmat listelenir',(h.match(/<li>/g)||[]).length===wpnOf(id).length); }
if(id0){ T_('silahsız araçta açıklama',hdrWpnHtml(id0).indexOf('silah taşımıyor')>=0); }
if(dom){ hdrOpen(null); T_('kapatılır',HDR.open===null); hdrOpen('yok'); T_('bilinmeyen çekmece açılmaz',HDR.open===null); }
console.log('v293: pass '+ok+' fail '+bad);
