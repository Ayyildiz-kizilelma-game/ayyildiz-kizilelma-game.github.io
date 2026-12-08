/* ------------------------------------------------------------------ V3.06: profile (TP, rank, Akçe, statistics, licences) merged on every push
   Before, each device wrote its own copy of the profile over the cloud one: with two devices open (phone + computer) the last one to
   save erased what the other had earned or spent (Akçe, TP, kills, medals, even licences).
   Now every push is read → merge → write, a three-way merge against the profile this device last saw in the cloud ("base"):
   • counters (TP, Akçe balance, kills, flight time…) add both sides' changes: cloud + (device − base)
   • lists (medals, owned packs/paints/aircraft, emblems) are unions; licence dates and the crate timer take the later value
   • the daily reward streak and the season follow the side that is ahead; text fields follow this device when it changed them
   • the rank follows the merged TP. */
const PP={busy:false, again:false};
function ppKey(){ return 'ayy-prof-base-'+(ACC.user&&ACC.user.id||'x'); }
function ppGetBase(){ try{ const s=stGet(ppKey()); return s?JSON.parse(s):null; }catch(e){ return null; } }
function ppSetBase(o){ try{ stSet(ppKey(),JSON.stringify(o)); }catch(e){} }
function ppPick(p){ return JSON.parse(JSON.stringify({callsign:p.callsign,unit:p.unit,emblem:p.emblem,xp:p.xp||0,rank:p.rank||0,stats:p.stats||{}})); }
function ppEq(a,b){ return JSON.stringify(a)===JSON.stringify(b); }
function ppCl(v){ return v===undefined?undefined:JSON.parse(JSON.stringify(v)); }
const PP_MAX=/^stats\.(lic2\.[^.]+|ikmal\.hazir)$/;
const PP_SKIP=/^stats\._v$/;
const PP_ONE=/^stats\.(akce|ikmal|sezon|gunluk)$/;   /* one wallet / crate / season / streak: never two created ones added together */
function ppM3(c,l,b,path){
  if(PP_SKIP.test(path)) return ppCl(c);
  if(ppEq(l,b)) return ppCl(c); if(ppEq(c,b)||ppEq(c,l)) return ppCl(l);
  if(c===undefined) return ppCl(l); if(l===undefined) return b===undefined?ppCl(c):(ppEq(c,b)?undefined:ppCl(c));
  if(path==='stats.gunluk') return String((l&&l.son)||'')>=String((c&&c.son)||'')?ppCl(l):ppCl(c);
  if(path==='stats.sezon'&&c&&l&&c.id!==l.id) return String(l.id||'')>=String(c.id||'')?ppCl(l):ppCl(c);
  if(path==='stats.sezon.h') return ppCl(l);
  if(b===undefined&&PP_ONE.test(path)) return ppCl(l);
  if(typeof c==='number'&&typeof l==='number'){ if(PP_MAX.test(path)) return Math.max(c,l); return c+(l-(typeof b==='number'?b:0)); }
  if(Array.isArray(c)&&Array.isArray(l)){ const out=c.slice(), seen={}; c.forEach(function(x){ seen[JSON.stringify(x)]=1; }); const gone={};
    (Array.isArray(b)?b:[]).forEach(function(x){ const k=JSON.stringify(x); if(l.every(function(y){ return JSON.stringify(y)!==k; })) gone[k]=1; });
    l.forEach(function(x){ const k=JSON.stringify(x); if(!seen[k]){ seen[k]=1; out.push(ppCl(x)); } });
    return out.filter(function(x){ return !gone[JSON.stringify(x)]; }); }
  if(c&&l&&typeof c==='object'&&typeof l==='object'&&!Array.isArray(c)&&!Array.isArray(l)){ const o={}, bb=(b&&typeof b==='object')?b:{};
    Object.keys(c).concat(Object.keys(l)).forEach(function(k){ if(k in o) return; const v=ppM3(c[k],l[k],bb[k],path?path+'.'+k:k); if(v!==undefined) o[k]=v; }); return o; }
  return ppCl(l); }
function ppMerge(c,l,b){ const m=ppM3(ppPick(c),ppPick(l),b?ppPick(b):ppPick(c),''); m.xp=Math.max(0,Math.round(m.xp||0)); m.rank=typeof rankOf==='function'?rankOf(m.xp):Math.max(c.rank||0,l.rank||0); return m; }
/* write the merged result back into the live profile without dropping what was earned while the cloud answered */
function ppApplyLocal(m,snap){ const p=ACC.prof; if(!p) return; const now=ppPick(p), fin=ppM3(m,now,snap,''); fin.xp=Math.max(0,Math.round(fin.xp||0)); fin.rank=typeof rankOf==='function'?rankOf(fin.xp):fin.rank;
  ['callsign','unit','emblem','xp','rank'].forEach(function(k){ if(fin[k]!==undefined) p[k]=fin[k]; }); p.stats=fin.stats||{};
  if(fin.stats&&fin.stats.lic2) p.lic2=Object.assign({},p.lic2||{},fin.stats.lic2);
  try{ if(typeof akUiRefresh==='function') akUiRefresh(); }catch(e){} try{ accChip(); }catch(e){} }
/* the write only lands if nobody wrote in between (stats._v, a version number); otherwise read and merge again */
accPushProfile=function(){ if(!ACC.sb||!ACC.prof) return Promise.resolve(false); if(PP.busy){ PP.again=true; return PP.busy; }
  const id=ACC.prof.id, snap=ppPick(ACC.prof); let tries=0;
  const attempt=function(){ tries++;
    return Promise.resolve(ACC.sb.from('profiles').select('callsign,unit,emblem,xp,rank,stats').eq('id',id).maybeSingle()).then(function(r){
      if(r&&r.error) throw r.error; const c=r&&r.data; if(!c) return false;
      const base=PP.fresh?null:ppGetBase(); const m=ppMerge(c,snap,base||c); const v0=(c.stats&&c.stats._v)||0; m.stats._v=v0+1;
      const row={callsign:m.callsign,unit:m.unit,emblem:m.emblem,xp:m.xp,rank:m.rank,stats:m.stats};
      let q=ACC.sb.from('profiles').update(row).eq('id',id);
      if(!PP.plain){ q=v0?q.eq('stats->>_v',String(v0)):q.is('stats->>_v',null); q=q.select('id'); }
      return Promise.resolve(q).then(function(w){
        /* if the server refuses the version check itself, write the merged profile plainly (still merged, never lost) */
        if(w&&w.error&&!PP.plain){ PP.plain=true; console.warn('profil sürüm denetimi kullanılamadı, düz yazılıyor',w.error.message||w.error); return Promise.resolve(ACC.sb.from('profiles').update(row).eq('id',id)); }
        return w; }).then(function(w){ if(w&&w.error) throw w.error;
        if(w&&Array.isArray(w.data)&&!w.data.length){ if(tries<4) return attempt(); throw new Error('profil yazılamadı: başka cihaz yazıyor'); }
        PP.fresh=false; ppSetBase(m); if(ACC.prof&&ACC.prof.id===id) ppApplyLocal(m,snap); return true; }); }); };
  PP.busy=attempt().catch(function(e){ console.warn('profil',e&&e.message||e); return false; })
    .then(function(v){ PP.busy=false; if(PP.again){ PP.again=false; accPushProfile(); } return v; });
  return PP.busy; };
/* the profile just loaded at login is this device's base: an older base from an earlier session would count its changes twice */
accAfterLogin=HOOK.wrap('accAfterLogin','ag/profil-birlestirme#_ppLogin',function(next){ return function(){ PP.fresh=true; const r=next.apply(this,arguments);
  return Promise.resolve(r).then(function(v){ try{ if(ACC.prof&&PP.fresh){ PP.fresh=false; ppSetBase(ppPick(ACC.prof)); } }catch(e){} return v; }); }; },accAfterLogin);
