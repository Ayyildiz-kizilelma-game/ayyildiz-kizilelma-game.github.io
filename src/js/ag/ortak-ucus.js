/* ------------------------------------------------------------------ V3.39: Ortak uçuş anı
   Komutan ya da yardımcı apronda "🛫 Ortak uçuş" ile gün ve saat seçer. Zaman filo duyurusuna yazılır
   ("🛫 Ortak uçuş: 13.12 21:00"); bu yüzden sunucuya yeni bir şey gerekmez, bütün pilotlar duyuruyu zaten alır.
   Duyuruya elle yazılan "Ortak uçuş Cumartesi 21:00", "ortak uçuş yarın 20.30" ya da yalnız "ortak uçuş 21:00" da tanınır.
   • 15 dakika kala apronun üstünde geri sayım ve "Katıl" düğmesi; ana menüdeyken bir kez hatırlatma.
   • "Katıl" filonun çok oyunculu odasını açar: oda kodu filodan ve zamandan türetilir, herkes aynı koda gider.
     Odayı ilk gelen açar, sonra gelenler katılır (bir odada en çok 4 pilot: çok oyunculu oyunun sınırı).
   • Saat gelince apronda gösteri kolu geçer, havai fişek atılır (bir kez). Uçuş başladıktan sonra 60 dakika "Katıl" durur. */
const OU={t:null, iv:0, kut:null, hat:null, pan:false};
const OU_GUN=['pazar','pazartesi','salı','çarşamba','perşembe','cuma','cumartesi'];
const OU_ONCE=15*60e3, OU_SURE=60*60e3;
/* duyurudan zaman: ilk "ortak uçuş"tan sonraki saat; gün adı, "bugün/yarın" ya da gg.aa olabilir */
function ouCoz(txt,now){ now=now==null?Date.now():now; const s=String(txt||'').toLocaleLowerCase('tr');
  const k=s.search(/ortak u[çc]u[şs]|birlikte u[çc]u[şs]/); if(k<0) return null; const r=s.slice(k,k+60);
  const m=/(\d{1,2})[:.](\d{2})(?!\.\d)/.exec(r.replace(/(\d{1,2})\.(\d{1,2})\s+(\d{1,2})[:.](\d{2})/,'$1/$2 $3:$4')); if(!m) return null;
  const hh=+m[1], mm=+m[2]; if(hh>23||mm>59) return null; const d=new Date(now);
  const tarih=/(\d{1,2})\/(\d{1,2})/.exec(r.replace(/(\d{1,2})\.(\d{1,2})\s+(\d{1,2})[:.](\d{2})/,'$1/$2 $3:$4'));
  if(tarih){ const t=new Date(d.getFullYear(),+tarih[2]-1,+tarih[1],hh,mm); if(t.getTime()<now-OU_SURE-180*864e5) t.setFullYear(t.getFullYear()+1); return t.getTime(); }
  const gi=OU_GUN.findIndex(function(g){ return new RegExp('(^|[^a-zçğıöşü])'+g+'([^a-zçğıöşü]|$)').test(r); });
  const t=new Date(d.getFullYear(),d.getMonth(),d.getDate(),hh,mm);
  if(/yar[ıi]n/.test(r)) t.setDate(t.getDate()+1);
  else if(gi>=0){ let add=(gi-d.getDay()+7)%7; t.setDate(t.getDate()+add); if(t.getTime()<now-OU_SURE) t.setDate(t.getDate()+7); }
  else if(t.getTime()<now-OU_SURE) t.setDate(t.getDate()+1);
  return t.getTime(); }
function ouZaman(){ const F=typeof FL!=='undefined'&&FL.fleet; if(!F||!FL.me) return null; return ouCoz(F.duyuru); }
/* uzak | geri (15 dk kala) | basladi (60 dk boyunca) */
function ouEvre(t,now){ if(t==null) return null; now=now==null?Date.now():now; const d=t-now; return d>OU_ONCE?'uzak':d>0?'geri':d>-OU_SURE?'basladi':null; }
function ouSaat(t){ const d=new Date(t), n=new Date(), bug=d.toDateString()===n.toDateString(), yar=new Date(n.getTime()+864e5).toDateString()===d.toDateString();
  return (bug?'Bugün':yar?'Yarın':d.toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'}))+' '+d.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}); }
function ouSayac(ms){ const s=Math.max(0,Math.ceil(ms/1000)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
/* herkes aynı oda koduna gider: filo kimliği + zaman */
function ouKod(F,t){ const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let h=2166136261; const s=String(F&&F.id||'')+'|'+t;
  for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } let c='F'; for(let i=0;i<4;i++){ c+=A[h%32]; h=Math.floor(h/32); } return c; }
function ouKatil(){ const F=FL.fleet, t=ouZaman(); if(!F||t==null) return; const kod=ouKod(F,t);
  try{ if(typeof fsHide==='function') fsHide(); const fu=$('flUI'); if(fu) fu.classList.add('hidden'); }catch(e){}
  if(typeof openNet!=='function'||typeof netJoin!=='function') return;
  openNet(); const ci=$('netCode'); if(ci) ci.value=kod;
  if(typeof NET!=='undefined'&&NET.on&&NET.room===kod){ toast('Zaten filonun odasındasın ('+kod+')','#9fd0ff'); return; }
  netJoin(kod,true); toast('🛫 Filonun ortak uçuş odası: '+kod+' · odayı ilk gelen açar, en çok 4 pilot','#9fd0ff'); }
/* ---- apron: üstte şerit */
function ouSerit(){ const U=typeof FS!=='undefined'&&FS.on&&FS.ui; if(!U) return; let el=U.querySelector('#fsOu'); const t=ouZaman(), ev=ouEvre(t);
  if(!ev){ if(el) el.classList.add('hidden'); return; }
  if(!el){ el=document.createElement('div'); el.id='fsOu'; el.className='fsou'; U.appendChild(el);
    el.addEventListener('click',function(e){ if(e.target.closest('[data-ou="katil"]')) ouKatil(); }); }
  const d=t-Date.now(), h=ev==='uzak'?'<span>🛫 Ortak uçuş: <b>'+ouSaat(t)+'</b></span>':
    ev==='geri'?'<span>🛫 Ortak uçuşa <b class="ousay">'+ouSayac(d)+'</b></span><button type="button" class="btn primary sm" data-ou="katil">Katıl</button>':
    '<span>🛫 Ortak uçuş <b>başladı</b></span><button type="button" class="btn primary sm" data-ou="katil">Katıl</button>';
  if(el.dataset.h!==h){ el.innerHTML=h; el.dataset.h=h; } el.classList.toggle('canli',ev!=='uzak'); el.classList.remove('hidden');
  /* saat geldi: gösteri kolu + havai fişek, bir kez */
  const key=FL.fleet.id+':'+t; if(ev==='basladi'&&d>-120e3&&OU.kut!==key){ let eski=null; try{ eski=stGet('ayy-ou-kut'); }catch(e){}
    OU.kut=key; if(eski!==key){ try{ stSet('ayy-ou-kut',key); }catch(e){} FS.kut=9; FS.jetT=1.5; toast('🛫 Ortak uçuş zamanı! Katıl, filonla birlikte uç','#ffd27a'); } } }
/* ---- ana menüde 15 dakika kala bir kez */
function ouHatirlat(){ if(typeof state==='undefined'||state!=='menu') return; const t=ouZaman(); if(ouEvre(t)!=='geri') return; const key=FL.fleet.id+':'+t;
  if(OU.hat===key) return; OU.hat=key; let eski=null; try{ eski=stGet('ayy-ou-hat'); }catch(e){} if(eski===key) return; try{ stSet('ayy-ou-hat',key); }catch(e){}
  toast('🛫 Filonun ortak uçuşu '+Math.max(1,Math.round((t-Date.now())/60e3))+' dakika sonra · Kariyer → Filo','#ffd27a'); }
function ouTik(){ try{ ouSerit(); ouHatirlat(); }catch(e){} }
if(typeof setInterval==='function') OU.iv=setInterval(ouTik,1000);
/* ---- komutan / yardımcı: zamanı seç (duyuruya yazılır) */
function ouYerel(t){ const d=new Date(t), p=function(n){ return String(n).padStart(2,'0'); }; return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes()); }
function ouDuyuru(du,t){ du=String(du||'').replace(/\s*🛫\s*Ortak uçuş:[^·|]*(\s*[·|]\s*)?/,'').trim();
  if(t==null) return du; const d=new Date(t), p=function(n){ return String(n).padStart(2,'0'); };
  const s='🛫 Ortak uçuş: '+p(d.getDate())+'.'+p(d.getMonth()+1)+' '+p(d.getHours())+':'+p(d.getMinutes()); return (s+(du?' · '+du:'')).slice(0,200); }
function ouPanel(){ const P=FS.ui&&FS.ui.querySelector('#fsPan'); if(!P) return; if(FS.pan==='ortak'&&!P.classList.contains('hidden')){ P.classList.add('hidden'); FS.pan=null; return; }
  fsCard(null); FS.pan='ortak'; const t=ouZaman(), v=t!=null&&ouEvre(t)!=null?t:(function(){ const d=new Date(Date.now()+864e5); d.setHours(21,0,0,0); return d.getTime(); })();
  P.innerHTML='<button type="button" class="fscx" data-pc="x" aria-label="Kapat">✕</button><div class="fsch"><div><small>Komutan · Yardımcı</small><b>Ortak uçuş</b></div></div>'+
    '<label class="fsou-in">Gün ve saat<input type="datetime-local" id="ouIn" value="'+ouYerel(v)+'" step="300"></label>'+
    '<div class="fsou-bt"><button type="button" class="btn primary" data-ou="kaydet">Duyur</button>'+(t!=null?'<button type="button" class="btn" data-ou="kaldir">Kaldır</button>':'')+'</div>'+
    '<p class="fsnot">Zaman filo duyurusunun başına yazılır, bütün pilotlar görür. 15 dakika kala apronda geri sayım başlar; "Katıl" herkesi aynı çok oyunculu odaya götürür (en çok 4 pilot).'+(t!=null?' Şu an: '+ouSaat(t)+'.':'')+'</p>';
  P.classList.remove('hidden'); }
function ouKaydet(t){ const F=FL.fleet; if(!F||!fsCanColor()) return; if(t!=null&&!(t>Date.now()-60e3)){ toast('Geçmiş bir zaman seçilemez','#ffc24a'); return; }
  const du=ouDuyuru(F.duyuru,t), eski=F.duyuru; F.duyuru=du; try{ fsRender(); }catch(e){} OU.pan=false; const P=FS.ui&&FS.ui.querySelector('#fsPan'); if(P) P.classList.add('hidden'); FS.pan=null;
  if(typeof flRpc==='function'&&typeof flOn==='function'&&flOn()) flRpc('filo_duzenle',{aciklama_:F.aciklama||'',duyuru_:du,acik_:!!F.acik,amblem_:F.amblem||'hilal'}).then(function(){ toast(t!=null?'🛫 Ortak uçuş duyuruldu: '+ouSaat(t):'Ortak uçuş kaldırıldı','#7dffb0'); }).catch(function(e){ F.duyuru=eski; try{ fsRender(); }catch(x){} toast('Kaydedilemedi: '+(e&&e.message||e),'#ff8a5a'); });
  else toast('Duyuru için bağlantı gerekli','#ffc24a'); }
if(typeof fsStrip==='function') fsStrip=HOOK.wrap('fsStrip','ag/ortak-ucus#_ouStrip',function(next){ return function(){ next.apply(this,arguments); const el=FS.ui&&FS.ui.querySelector('#fsSt'); if(!el||!fsCanColor()||el.querySelector('[data-ou="ayar"]')) return;
  const b=el.querySelector('[data-fs="renk"]'), x='<button type="button" data-ou="ayar">🛫 Ortak uçuş</button>'; if(b) b.insertAdjacentHTML('afterend',x); else el.insertAdjacentHTML('beforeend',x);
  if(!OU.dinle&&FS.ui){ OU.dinle=true; FS.ui.addEventListener('click',function(e){ const q=e.target.closest('[data-ou]'); if(!q||q.closest('#fsOu')) return; const k=q.dataset.ou;
    if(k==='ayar') ouPanel(); else if(k==='kaldir') ouKaydet(null); else if(k==='kaydet'){ const v=($('ouIn')||{}).value, t=v?new Date(v).getTime():NaN; if(!isFinite(t)) return toast('Gün ve saat seç','#ffc24a'); ouKaydet(t); } }); } }; },fsStrip);
