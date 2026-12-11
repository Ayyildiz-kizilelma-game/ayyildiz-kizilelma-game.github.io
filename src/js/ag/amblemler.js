/* ------------------------------------------------------------------ V3.35: Amblem ve logo sistemi
   Yönetici panelinde "Amblemler" sekmesi: PNG ya da SVG yüklenir (en fazla 512 piksele küçültülüp PNG olarak saklanır),
   adı, türü ve fiyatı (0 = bedava, yoksa Akçe) verilir; 'content' tablosuna kind='emblem' olarak yayınlanır (supabase/amblem.sql).
   Türler ve göründüğü yerler:
     pilot    → Profil'deki pilot amblemleri (lider tablosu, filo listesi, apron plakası)
     filo     → filo arması (filo kurma / düzenleme; tabela ve flamalar)
     cikartma → Boyama atölyesindeki simgeler (uçağa işlenir; apronda ve çok oyunculuda başkaları da görür)
     tabela   → hangar tabelası logosu (Filo apronu → Görünüm → Logo)
   Akçeli amblem bir kez alınır, sonra her yerde senindir (akW().sim listesinde 'c:<id>', boyama simgeleriyle aynı liste).
   Yayınlanmış liste cihazda da saklanır ('ayy-emb'), bağlantı yokken de görünür. */
const EMB={L:[], img:{}, hazir:0};
const EMB_TUR={pilot:'Pilot amblemi',filo:'Filo arması',cikartma:'Çıkartma',tabela:'Tabela logosu'};
const EMB_MAX=512;
function embEsc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function embOf(id){ return EMB.L.find(function(e){ return e.id===id; })||null; }
function embAdmin(){ return typeof accIsAdmin==='function'&&accIsAdmin(); }
function embOwns(id){ const e=embOf(id); if(!e) return false; if(!e.fiyat||embAdmin()) return true; try{ return (akW().sim||[]).indexOf('c:'+id)>=0; }catch(x){ return false; } }
function embBuy(id){ const e=embOf(id); if(!e) return false; if(embOwns(id)) return true; if(typeof akSpend!=='function'||!akSpend(e.fiyat,e.ad+' amblemi')) return false;
  const w=akW(); (w.sim||(w.sim=[])).push('c:'+id); try{ akSave(); }catch(x){} toast('✓ '+e.ad+' senin','#7dffb0'); return true; }
function embHtml(e){ return '<img class="embi" src="'+embEsc(e.url)+'" alt="'+embEsc(e.ad)+'" draggable="false">'; }
function embPrice(e){ return e.fiyat&&!embOwns(e.id)?'<small class="embp">'+(typeof akIcon==='function'?akIcon():'🪙')+akFmtE(e.fiyat)+'</small>':''; }
function akFmtE(n){ return typeof akFmt==='function'?akFmt(n):String(n); }
/* tuvale amblem: yüklenmiş resim ya da yazı (☾ ★ …); align 'left' ise x sol kenar */
function embCanvas(c,id,x,y,size,align){ const e=embOf(id), im=e&&EMB.img[e.id];
  if(im&&im.complete&&im.naturalWidth){ const r=im.naturalWidth/im.naturalHeight, w=r>=1?size:size*r, h=r>=1?size/r:size, x0=align==='left'?x:x-w/2;
    try{ c.drawImage(im,x0,y-h/2,w,h); return; }catch(err){} }
  const E=(typeof EMBLEMS!=='undefined'?EMBLEMS:[]).find(function(q){ return q[0]===id; }), g=E&&!(E[3]&&E[3].c)?E[1]:'☾';
  c.font=Math.round(size)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.fillText(g,x,y); }
/* yayınlanmış listeyi kur: EMBLEMS'e pilot ve filo türleri eklenir (eski bulut girişleri önce çıkar) */
function embSet(L){ EMB.L=(L||[]).filter(function(e){ return e&&e.id&&e.url&&EMB_TUR[e.tur]; });
  if(typeof EMBLEMS!=='undefined'){ for(let i=EMBLEMS.length-1;i>=0;i--) if(EMBLEMS[i][3]&&EMBLEMS[i][3].c) EMBLEMS.splice(i,1);
    EMB.L.forEach(function(e){ if(e.tur==='pilot'||e.tur==='filo') EMBLEMS.push([e.id,embHtml(e),0,{c:1,tur:e.tur}]); }); }
  EMB.L.forEach(embLoadImg); }
function embLoadImg(e){ if(typeof Image==='undefined') return; const old=EMB.img[e.id]; if(old&&old._u===e.url) return;
  const im=new Image(); im.crossOrigin='anonymous'; im._u=e.url; im.onload=function(){ e.ar=Math.max(0.4,Math.min(3,im.naturalWidth/(im.naturalHeight||1))); EMB.hazir++; embRefresh(); }; im.src=e.url; EMB.img[e.id]=im; }
let embRT=0;
function embRefresh(){ clearTimeout(embRT); embRT=setTimeout(function(){
  try{ if(typeof DS!=='undefined'){ Object.keys(DS.tex).forEach(function(k){ if(k.indexOf('c:')===0){ try{ DS.tex[k].dispose(); }catch(x){} delete DS.tex[k]; } }); if(DS.th) Object.keys(DS.th).forEach(function(k){ if(k.indexOf('c:')===0) delete DS.th[k]; }); } }catch(x){}
  try{ if(typeof FS!=='undefined'&&FS.on&&FS.built&&FL.fleet){ fsSign(FL.fleet); FS.sig=''; fsBuildPilots(); } }catch(x){}
  try{ if(typeof selectedId!=='undefined'&&typeof liveryRefresh==='function') liveryRefresh(selectedId); }catch(x){}
  try{ if(typeof accChip==='function') accChip(); }catch(x){} },250); }
function embFromRows(rows){ const L=[];
  (rows||[]).forEach(function(c){ if(c.kind!=='emblem'||!c.path) return; const m=c.meta||{}; let url=null; try{ url=ACC.sb.storage.from('content').getPublicUrl(c.path).data.publicUrl; }catch(x){} if(!url) return;
    L.push({id:c.id,ad:String(m.ad||c.id).slice(0,32),tur:m.tur,fiyat:Math.max(0,Math.round(+m.fiyat||0)),url:url+'?v='+encodeURIComponent(String(c.updated_at||'').replace(/\D/g,'').slice(0,14)),sira:+m.sira||0}); });
  return L.sort(function(a,b){ return a.sira-b.sira||String(a.ad).localeCompare(String(b.ad),'tr'); }); }
try{ embSet(JSON.parse(stGet('ayy-emb')||'[]')); }catch(e){}
/* içerik inince listeyi yenile (oyuncu da yönetici de) */
accContent=HOOK.wrap('accContent','ag/amblemler#_embLoad',function(next){ return function(){ const once=ADM.content; return Promise.resolve(next.apply(this,arguments)).then(function(r){
  try{ if(ADM.content&&ADM.content!==once){   /* yalnız gerçekten yeni liste geldiyse (bağlantı yoksa eldeki kalır) */ const L=embFromRows(ADM.content); embSet(L); stSet('ayy-emb',JSON.stringify(L)); } }catch(e){ console.warn('amblem',e); } return r; }); }; },accContent);
/* ---- Profil: pilot amblemleri; filo arması türündekiler profilde çıkmaz; Akçeli olanlar kilitli, iki dokunuşla alınır */
accRender=HOOK.wrap('accRender','ag/amblemler#_embProf',function(next){ return function(){ next.apply(this,arguments); const el=$('accEm'); if(!el||!el.querySelectorAll) return; const cur=accProfile().emblem;
  Array.prototype.forEach.call(el.querySelectorAll('button[data-e]'),function(b){ const e=embOf(b.dataset.e); if(!e) return;
    if(e.tur!=='pilot'&&e.id!==cur){ b.remove(); return; } b.classList.add('embb'); b.title=e.ad; if(!embOwns(e.id)){ b.classList.add('lock'); b.insertAdjacentHTML('beforeend',embPrice(e)); } }); }; },accRender);
(function(){ const el=typeof $==='function'&&$('accEm'); if(!el||!el.addEventListener) return;
  el.addEventListener('click',function(ev){ const b=ev.target.closest('button[data-e]'); if(!b||!b.classList.contains('lock')) return; ev.stopImmediatePropagation(); ev.preventDefault();
    const e=embOf(b.dataset.e); if(!e) return; if(b.dataset.ask!=='1'){ b.dataset.ask='1'; toast(e.ad+' · '+akFmtE(e.fiyat)+' Akçe — almak için bir kez daha dokun','#ffd27a'); return; }
    if(embBuy(e.id)){ b.classList.remove('lock'); const p=b.querySelector('.embp'); if(p) p.remove(); delete b.dataset.ask; b.click(); } },true); })();
/* ---- Filo arması seçenekleri: sahip olunan pilot ve filo amblemleri adıyla (seçenek kutusu resim gösteremez) */
flEmbOpts=HOOK.wrap('flEmbOpts','ag/amblemler#_embFl',function(next){ return function(sel){ let h=next.apply(this,arguments);
  EMB.L.forEach(function(e){ if(e.tur!=='pilot'&&e.tur!=='filo') return; const re=new RegExp('<option value="'+e.id.replace(/[-]/g,'\\-')+'"[^>]*>[\\s\\S]*?</option>'); h=h.replace(re,'');
    if(embOwns(e.id)||e.id===sel) h+='<option value="'+embEsc(e.id)+'"'+(e.id===sel?' selected':'')+'>🖼 '+embEsc(e.ad)+'</option>'; }); return h; }; },flEmbOpts);
/* ---- Boyama atölyesi: çıkartma türü simge olur (renk almaz, kendi renkleriyle) */
dsIcons=HOOK.wrap('dsIcons','ag/amblemler#_embDs',function(next){ return function(){ const L=next.apply(this,arguments);
  return L.concat(EMB.L.filter(function(e){ return e.tur==='cikartma'; }).map(function(e){ return {id:'c:'+e.id,n:e.ad,p:e.fiyat,col:false,ar:e.ar||1,cloud:true,
    draw:function(x,W,H){ const im=EMB.img[e.id]; if(!im||!im.complete||!im.naturalWidth) return; const r=im.naturalWidth/im.naturalHeight, w=Math.min(W,H*r), h=w/r; try{ x.drawImage(im,(W-w)/2,(H-h)/2,w,h); }catch(err){} }}; })); }; },dsIcons);
/* resim henüz gelmediyse ya da tuvale izin yoksa küçük resim boş kalır, atölye bozulmaz */
dsThumb=HOOK.wrap('dsThumb','ag/amblemler#_embTh',function(next){ return function(){ try{ return next.apply(this,arguments); }catch(e){ return 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; } }; },dsThumb);
/* ---- Tabela logosu (filo apronu) */
function fsLogo(){ const F=(typeof FL!=='undefined'&&FL.fleet)||{}; let g=F.gorunum&&typeof F.gorunum==='object'?F.gorunum:null; if(!g) try{ g=JSON.parse(stGet('ayy-fs-gor-'+F.id)||'null'); }catch(x){ g=null; }
  const v=g&&g.logo, e=v&&embOf(v); return e&&(e.tur==='tabela'||e.tur==='filo')?v:null; }
function fsLogoHtml(){ const cur=fsLogo(), L=EMB.L.filter(function(e){ return e.tur==='tabela'||e.tur==='filo'; });
  return '<div class="fsrenk emblg"><button type="button" data-lg="" class="'+(cur?'':'on')+'" aria-pressed="'+(!cur)+'"><i class="emba">'+(typeof flEmb==='function'?flEmb((FL.fleet||{}).amblem):'☾')+'</i>Filo arması</button>'+
    L.map(function(e){ const on=e.id===cur; return '<button type="button" data-lg="'+embEsc(e.id)+'" class="'+(on?'on':'')+(embOwns(e.id)?'':' lock')+'" aria-pressed="'+on+'"><i class="emba">'+embHtml(e)+'</i>'+embEsc(e.ad)+embPrice(e)+'</button>'; }).join('')+'</div>'+
    '<p class="fsnot">'+(L.length?'Hangar tabelasındaki ve flamalardaki logo. Akçeli logoyu seçen öder, sonra hep onundur.':'Henüz yayınlanmış logo yok; yönetici panelinden eklenir.')+' Bütün filo aynısını görür.</p>'; }
function fsSetLogo(id){ const F=FL.fleet; if(!F||!fsCanColor()) return; if(id){ const e=embOf(id); if(!e) return; if(!embOwns(id)){ if(FS.lgAsk!==id){ FS.lgAsk=id; toast(e.ad+' · '+akFmtE(e.fiyat)+' Akçe — almak için bir kez daha dokun','#ffd27a'); return; } if(!embBuy(id)) return; } }
  FS.lgAsk=null; const g=Object.assign({},F.gorunum||{}); if(id) g.logo=id; else delete g.logo; F.gorunum=g; try{ stSet('ayy-fs-gor-'+F.id,JSON.stringify(g)); }catch(x){}
  fsSign(F); fsPanel('logo'); toast('Tabela: '+(id?embOf(id).ad:'filo arması'),'#7dffb0'); if(typeof flRpc==='function'&&typeof flOn==='function'&&flOn()) flRpc('filo_gorunum',{g:g}).catch(function(){}); }
/* ---- Yönetici paneli → Amblemler */
function embSlug(s){ const t={'ç':'c','ğ':'g','ı':'i','ö':'o','ş':'s','ü':'u','â':'a','î':'i','û':'u'}; return String(s||'').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g,function(c){ return t[c]; }).replace(/[^a-z0-9]+/g,'-').slice(0,11).replace(/^-+|-+$/g,'')||'amblem'; }
function embNewId(ad){ return 'emb-'+embSlug(ad)+'-'+Date.now().toString(36).slice(-4); }
/* dosyayı en fazla 512 piksel PNG'ye çevir (SVG de resme döner: oyunda her yerde aynı görünür) */
function embRaster(file){ return new Promise(function(res,rej){ if(!file) return rej(new Error('dosya yok')); if(file.size>4*1024*1024) return rej(new Error('Dosya 4 MB\'tan büyük'));
  if(!/^image\/(png|svg\+xml|webp|jpeg)$/.test(file.type)) return rej(new Error('PNG ya da SVG seç'));
  const u=URL.createObjectURL(file), im=new Image(); im.onload=function(){ let w=im.naturalWidth||EMB_MAX, h=im.naturalHeight||EMB_MAX; const k=Math.min(1,EMB_MAX/Math.max(w,h)); if(/svg/.test(file.type)&&Math.max(w,h)<EMB_MAX){ const s=EMB_MAX/Math.max(w,h); w*=s; h*=s; } else { w*=k; h*=k; }
    const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); c.getContext('2d').drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u);
    c.toBlob(function(b){ b?res({blob:b,url:c.toDataURL('image/png'),w:c.width,h:c.height}):rej(new Error('Resim çevrilemedi')); },'image/png'); };
  im.onerror=function(){ URL.revokeObjectURL(u); rej(new Error('Resim açılamadı')); }; im.src=u; }); }
function embTurOpts(sel){ return Object.keys(EMB_TUR).map(function(k){ return '<option value="'+k+'"'+(k===sel?' selected':'')+'>'+EMB_TUR[k]+'</option>'; }).join(''); }
function admEmbList(){ if(!(ACC.sb&&ACC.user)) return Promise.resolve();
  return ACC.sb.from('content').select('id,kind,path,meta,updated_at').eq('kind','emblem').order('updated_at',{ascending:false}).then(function(r){ const el=$('admEmbList'); if(!el) return;
    if(r.error){ el.innerHTML='<li>'+embEsc(/content_kind_check|check constraint/i.test(r.error.message)?'Önce supabase/amblem.sql çalıştırılmalı':r.error.message)+'</li>'; return; }
    const L=embFromRows(r.data||[]); el.innerHTML=L.map(function(e){ return '<li data-id="'+embEsc(e.id)+'"><img class="embt" src="'+embEsc(e.url)+'" alt=""><span><b>'+embEsc(e.ad)+'</b><br><select class="inp sm" data-k="tur">'+embTurOpts(e.tur)+'</select> <input class="inp sm" data-k="fiyat" type="number" min="0" max="100000" step="50" value="'+e.fiyat+'" aria-label="Fiyat (Akçe)"></span><button type="button" class="btn sm" data-k="del">Yayından kaldır</button></li>'; }).join('')||'<li>Henüz amblem yok. Yukarıdan ilkini ekle.</li>'; }); }
admLoad=HOOK.wrap('admLoad','ag/amblemler#_embAdm',function(next){ return function(t){ const r=next.apply(this,arguments); if(t==='emb'&&ACC.sb&&ACC.user) return admEmbList(); return r; }; },admLoad);
(function(){ const f=typeof $==='function'&&$('admEmbFile'); if(!f||!f.addEventListener) return; const tur=$('admEmbTur'); if(tur) tur.innerHTML=embTurOpts('pilot');
  f.addEventListener('change',function(){ ADM.emb=null; const file=f.files&&f.files[0]; if(!file) return; embRaster(file).then(function(x){ ADM.emb=x; $('admEmbPrev').src=x.url; $('admEmbHint').textContent=x.w+'×'+x.h+' PNG';
    const ad=$('admEmbAd'); if(ad&&!ad.value) ad.value=file.name.replace(/\.[a-z]+$/i,'').replace(/[-_]+/g,' ').slice(0,32); }).catch(function(e){ admMsg(e.message,true); }); });
  $('admEmbGo').addEventListener('click',function(){ const ad=($('admEmbAd').value||'').trim().slice(0,32), t=$('admEmbTur').value, fiyat=Math.max(0,Math.min(100000,Math.round(+$('admEmbFiyat').value||0)));
    if(!ADM.emb){ admMsg('Önce bir PNG ya da SVG seç',true); return; } if(!ad){ admMsg('Amblemin adını yaz',true); return; } if(!EMB_TUR[t]) return; if(!(ACC.sb&&ACC.user)){ admMsg('Bulut bağlantısı yok',true); return; }
    const id=embNewId(ad), path='emblem/'+id+'.png', b=$('admEmbGo'); b.disabled=true; admMsg('Yükleniyor…');
    admUpload(path,ADM.emb.blob,'image/png').then(function(){ return ACC.sb.from('content').upsert({id:id,kind:'emblem',path:path,meta:{ad:ad,tur:t,fiyat:fiyat},updated_at:new Date().toISOString(),updated_by:ACC.user.id}); })
      .then(function(x){ if(x&&x.error) throw x.error; admMsg('Yayınlandı: '+ad+' ('+EMB_TUR[t]+(fiyat?', '+fiyat+' Akçe':', bedava')+')'); admLog('emblem',id,{ad:ad,tur:t,fiyat:fiyat});
        ADM.emb=null; $('admEmbFile').value=''; $('admEmbPrev').removeAttribute('src'); $('admEmbHint').textContent='Dosya seç'; $('admEmbAd').value=''; return accContent(); })
      .then(function(){ return admEmbList(); })
      .catch(function(e){ const m=String(e&&e.message||e); admMsg(/content_kind_check|check constraint/i.test(m)?'Sunucu amblemi tanımıyor: önce supabase/amblem.sql çalıştırılmalı':m,true); ACC.sb.storage.from('content').remove([path]).catch(function(){}); })
      .then(function(){ b.disabled=false; }); });
  $('admEmbList').addEventListener('change',function(e){ const s=e.target, li=s.closest('li'); if(!li||!s.dataset.k) return; const id=li.dataset.id;
    ACC.sb.from('content').select('meta').eq('id',id).maybeSingle().then(function(r){ const m=Object.assign({},(r.data&&r.data.meta)||{}); if(s.dataset.k==='tur'&&EMB_TUR[s.value]) m.tur=s.value; if(s.dataset.k==='fiyat') m.fiyat=Math.max(0,Math.min(100000,Math.round(+s.value||0)));
      return ACC.sb.from('content').update({meta:m}).eq('id',id).then(function(x){ if(x.error) throw x.error; admMsg('Kaydedildi: '+(m.ad||id)); admLog('emblem-edit',id,m); return accContent(); }); }).catch(function(x){ admMsg(String(x&&x.message||x),true); }); });
  $('admEmbList').addEventListener('click',function(e){ const b=e.target.closest('button[data-k="del"]'); if(!b) return; const li=b.closest('li'), id=li.dataset.id;
    if(b.dataset.ask!=='1'){ b.dataset.ask='1'; b.textContent='Emin misin? Kaldır'; return; }
    ACC.sb.from('content').delete().eq('id',id).then(function(x){ if(x.error) throw x.error; ACC.sb.storage.from('content').remove(['emblem/'+id+'.png']).catch(function(){}); admLog('unpublish',id); admMsg('Kaldırıldı. Satın alanların listesinde kalır, ama artık görünmez.'); return accContent(); })
      .then(admEmbList).catch(function(x){ admMsg(String(x&&x.message||x),true); }); }); })();
