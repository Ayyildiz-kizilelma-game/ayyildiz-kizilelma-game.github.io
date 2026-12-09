/* V2.97 — bulut kaydı: bölüm bölüm birleştirme (veri kaybı düzeltmesi)
   ÖNCE: bulut kaydı tek paketti ve "hangisi daha yeni" kararı paketin tek saatiyle veriliyordu. Yeni bir telefonda oyun
   açılır açılmaz ayar kaydı o telefonu "daha yeni" yapıyordu; sonra aynı hesapla giriş yapılınca telefonun BOŞ kaydı buluttaki
   rekorların, mühimmat ayarlarının ve boyaların üstüne yazılıyordu. Uçuş okulu, görev yıldızları, boya seçimleri, kendi görevlerin,
   yarış ve helikopter rekorları da hiç buluta gitmiyordu (yalnız o cihazda kalıyordu).
   ŞİMDİ:
   • Her bölüm (ayarlar, tuşlar, ses, boyalar, mühimmat, rekorlar ve aşağıdaki SYNC_KEYS) kendi değişiklik saatini tutar ('ayy-sec-t').
   • Girişte bulut ve cihaz BİRLEŞTİRİLİR, hiçbir kayıt silinmez: iki taraftaki anahtarların birleşimi alınır; aynı anahtarda
     o bölümde en son değişiklik yapan taraf kazanır. Uçuş okulu → birleşim, yıldız → en yüksek, helikopter rekoru → en iyi süre,
     yarış tablosu → iki tablonun birleşimi (en iyi 5), kendi görevlerin → kimliğe göre birleşim.
   • Birleşen sonuç cihaza uygulanır ve buluta yazılır. */
const SYNC_KEYS=['ayy-school','ayy-stars','ayy-paint','ayy-cmis','ayy-race','ayy-hrec'];
const SEC={t:{}};
try{ SEC.t=JSON.parse(stGet('ayy-sec-t')||'{}')||{}; }catch(e){ SEC.t={}; }
function secTouch(s){ SEC.t[s]=Date.now(); try{ stSet('ayy-sec-t',JSON.stringify(SEC.t)); }catch(e){} }
/* yerel kayıt fonksiyonları kendi bölümlerinin saatini de günceller */
saveSettings=HOOK.wrap('saveSettings','ag/bulut-birlestirme#_sS',function(n){ return function(){ const r=n.apply(this,arguments); if(!SEC.quiet) secTouch('settings'); return r; }; },saveSettings);
saveRecords=HOOK.wrap('saveRecords','ag/bulut-birlestirme#_sR',function(n){ return function(){ const r=n.apply(this,arguments); if(!SEC.quiet) secTouch('rec'); return r; }; },saveRecords);
saveLoadouts=HOOK.wrap('saveLoadouts','ag/bulut-birlestirme#_sL',function(n){ return function(){ const r=n.apply(this,arguments); if(!SEC.quiet) secTouch('load'); return r; }; },saveLoadouts);
ctrlSave=HOOK.wrap('ctrlSave','ag/bulut-birlestirme#_sC',function(n){ return function(){ const r=n.apply(this,arguments); if(!SEC.quiet) secTouch('ctrl'); return r; }; },ctrlSave);
livSave=HOOK.wrap('livSave','ag/bulut-birlestirme#_sV',function(n){ return function(){ const r=n.apply(this,arguments); if(!SEC.quiet) secTouch('liv'); return r; }; },livSave);
sndSave=HOOK.wrap('sndSave','ag/bulut-birlestirme#_sN',function(n){ return function(){ const r=n.apply(this,arguments); if(!SEC.quiet) secTouch('snd'); return r; }; },sndSave);
/* yalnız cihazda kalan ilerleme anahtarları: yazılınca bölüm saati güncellenir ve bulut kaydı "kaydedilecek" olur */
stSet=HOOK.wrap('stSet','ag/bulut-birlestirme#_stS',function(n){ return function(k,v){ const old=stGet(k); const r=n.apply(this,arguments);
  if(!SEC.quiet&&SYNC_KEYS.indexOf(k)>=0&&old!==String(v)){ secTouch('ls:'+k); try{ accDirty(); }catch(e){} } return r; }; },stSet);
function bbParse(s,d){ try{ const v=JSON.parse(s); return v==null?d:v; }catch(e){ return d; } }
accPayload=HOOK.wrap('accPayload','ag/bulut-birlestirme#_aP',function(n){ return function(){ const p=n.apply(this,arguments); p.v=2; p.ts=Object.assign({},SEC.t); p.ls={};
  SYNC_KEYS.forEach(function(k){ const s=stGet(k); if(s!=null) p.ls[k]=bbParse(s,null); }); return p; }; },accPayload);
accApply=HOOK.wrap('accApply','ag/bulut-birlestirme#_aA',function(n){ return function(d){ SEC.quiet=true;
  try{ n.apply(this,arguments);
    if(d&&d.ls) Object.keys(d.ls).forEach(function(k){ if(SYNC_KEYS.indexOf(k)<0||d.ls[k]==null) return; try{ stSet(k,JSON.stringify(d.ls[k])); }catch(e){} });
    /* bellekte tutulanları da tazele */
    if(d&&d.ls){ try{ if(d.ls['ayy-tasarim']&&typeof DS!=='undefined'){ DS.data=JSON.parse(JSON.stringify(d.ls['ayy-tasarim'])); DS.anch={}; Object.keys(MODELS.inst||{}).forEach(function(k){ try{ liveryRefresh(k); }catch(e){} }); } }catch(e){}
      try{ if(d.ls['ayy-paint']&&typeof PAINT!=='undefined'){ Object.keys(PAINT).forEach(function(k){ delete PAINT[k]; }); Object.assign(PAINT,d.ls['ayy-paint']); } }catch(e){}
      try{ if(d.ls['ayy-cmis']&&typeof CUS!=='undefined') CUS.local=d.ls['ayy-cmis'].slice(); }catch(e){} }
    if(d&&d.ts){ Object.keys(d.ts).forEach(function(s){ SEC.t[s]=Math.max(SEC.t[s]||0,d.ts[s]||0); }); try{ stSet('ayy-sec-t',JSON.stringify(SEC.t)); }catch(e){} }
  } finally { SEC.quiet=false; } }; },accApply);
/* ---- birleştirme */
function bbUnion(a,b,bWins){   /* a=bulut, b=cihaz; bWins: çakışmada cihaz kazanır */ const o=Object.assign({},bWins?a:b); Object.assign(o,bWins?b:a); return o; }   /* anahtar birleşimi; çakışmada "kazanan" taraf */
function bbMerge(c,l){
  const ct=function(s){ return (c.ts&&c.ts[s])||(c.ts?0:(c.t||0)); }, lt=function(s){ return (l.ts&&l.ts[s])||0; };
  const m=JSON.parse(JSON.stringify(c)); m.v=2; m.ts=Object.assign({},c.ts||{});
  const pick=function(s){ return lt(s)>ct(s); };   /* true → cihaz daha yeni */
  ['settings','ctrl','snd'].forEach(function(s){ if(pick(s)&&l[s]!=null) m[s]=JSON.parse(JSON.stringify(l[s])); });
  [['rec','rec'],['load','load'],['liv','liv']].forEach(function(p){ m[p[0]]=bbUnion(c[p[0]]||{},l[p[0]]||{},pick(p[1])); });
  m.ls=Object.assign({},c.ls||{}); const L=l.ls||{};
  SYNC_KEYS.forEach(function(k){ const a=(c.ls||{})[k], b=L[k], lw=pick('ls:'+k); if(b==null) return; if(a==null){ m.ls[k]=b; return; }
    if(k==='ayy-school'){ const o=Object.assign({},a); Object.keys(b).forEach(function(i){ if(b[i]) o[i]=b[i]; }); m.ls[k]=o; }
    else if(k==='ayy-stars'){ const o=Object.assign({},a); Object.keys(b).forEach(function(i){ o[i]=Math.max(o[i]||0,b[i]||0); }); m.ls[k]=o; }
    else if(k==='ayy-hrec'){ const o=Object.assign({},a); Object.keys(b).forEach(function(i){ o[i]=(o[i]==null)?b[i]:Math.min(o[i],b[i]); }); m.ls[k]=o; }
    else if(k==='ayy-race'){ const o=JSON.parse(JSON.stringify(a)); Object.keys(b).forEach(function(i){ if(!o[i]){ o[i]=b[i]; return; }
        const seen={}, all=(o[i].board||[]).concat(b[i].board||[]).filter(function(e){ const key=e.n+'|'+e.t+'|'+e.d; if(seen[key]) return false; seen[key]=1; return true; });
        o[i]=Object.assign({},lw?o[i]:b[i],lw?b[i]:o[i]); o[i].board=all.sort(function(x,y){ return x.t-y.t; }).slice(0,5); }); m.ls[k]=o; }
    else if(k==='ayy-cmis'){ const by={}; (a||[]).forEach(function(x){ if(x&&x.id) by[x.id]=x; }); (b||[]).forEach(function(x){ if(x&&x.id&&(x.del||lw||!by[x.id])&&!(by[x.id]&&by[x.id].del)) by[x.id]=x; });   /* V3.00: a deletion wins on either side */
        m.ls[k]=Object.keys(by).map(function(i){ return by[i]; }); }
    else m.ls[k]=bbUnion(a,b,lw); });
  Object.keys(l.ts||{}).forEach(function(s){ m.ts[s]=Math.max(m.ts[s]||0,l.ts[s]||0); });
  m.t=Date.now(); return m; }
/* girişte: bulutta kayıt varsa birleştir, uygula, buluta yaz; yoksa cihazdakini yaz */
accPull=function(){
  if(!ACC.sb||!ACC.user) return Promise.resolve(); ACC.pulling=true;
  return ACC.sb.from('saves').select('data,updated_at').eq('user_id',ACC.user.id).maybeSingle().then(function(r){ ACC.pulling=false;
    if(r.error) throw r.error; const d=r.data&&r.data.data;
    if(!d) return accPush(true);
    const m=bbMerge(d,accPayload()); accApply(m); return accPush(true);
  }).catch(function(e){ ACC.pulling=false; console.warn('çekme',e); }); };
/* ---- misafirken alınan belgeler, var olan bir hesaba girişte hesaba eklenir (birleşim; hesaptaki belgeler silinmez).
   Belgelerin kendisi profil istatistiklerinde (stats.lic2) tutulur: ucus/inis-yardimi.js licProfile/licGrant. */
accAfterLogin=HOOK.wrap('accAfterLogin','ag/bulut-birlestirme#_aAL',function(n){ return function(){ let guest=null; try{ const lp=lpCur(); guest=Object.assign({},(lp.stats||{}).lic2||{},lp.lic2||{}); }catch(e){}
  return Promise.resolve(n.apply(this,arguments)).then(function(r){ try{ if(ACC.prof&&guest&&Object.keys(guest).length){ const st=ACC.prof.stats||{}, have=st.lic2||{}, add=Object.keys(guest).filter(function(k){ return !have[k]; });
      if(add.length){ const o=Object.assign({},have); add.forEach(function(k){ o[k]=guest[k]; }); accSetProfile({lic2:o, stats:Object.assign({},st,{lic2:o})}); } } }catch(e){} return r; }); }; },accAfterLogin);
/* ---- gönderirken de birleştir: iki cihaz aynı anda açıkken birinin göndermesi ötekinin ilerlemesini silmesin.
   Önce buluttaki son hâl okunur, cihazınkiyle birleştirilir; birleşen ilerleme (ayarlar hariç) cihaza da uygulanır, sonra yazılır. */
accPush=function(now){
  if(!ACC.sb||!ACC.user||!ACC.prof) return Promise.resolve(false);
  if(!now&&typeof navigator!=='undefined'&&navigator.onLine===false) return Promise.resolve(false);
  if(ACC.pushing) return ACC.pushing;
  const run=ACC.sb.from('saves').select('data,updated_at').eq('user_id',ACC.user.id).maybeSingle().then(function(r){
    if(r.error) throw r.error; const d=r.data&&r.data.data; let p=accPayload();
    if(d){ const m=bbMerge(d,p); const loc=Object.assign({},m); delete loc.settings; delete loc.ctrl; delete loc.snd; accApply(loc); p=m; }
    try{ stSet('ayy-save-t',String(p.t)); }catch(e){}
    return ACC.sb.from('saves').upsert({user_id:ACC.user.id,data:p,updated_at:new Date().toISOString()});
  }).then(function(r){ if(r&&r.error) throw r.error; ACC.lastPush=Date.now(); ACC.dirtyT=0; ACC.status='online'; accChip(); return true; })
    .catch(function(e){ ACC.status='offline'; ACC.err=e&&e.message||String(e); accChip(); return false; })
    .then(function(v){ ACC.pushing=null; return v; });
  ACC.pushing=run; return run; };
