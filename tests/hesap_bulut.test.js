let ok=0,bad=0; function T(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* Hesap ve bulut kaydı: sahte bir Supabase sunucusu ile iki cihaz (A, B) ve yeniden yükleme (C). */
const DB={profiles:{}, saves:{}}; let SESSION={A:null,B:null,C:null};
const USER={id:'u-1',email:'pilot@test'};
function q(table,dev){ const st={table,op:'select',filt:{},row:null};
  const b={ select(){ if(st.op==='select') st.op='select'; st.ret=true; return b; }, eq(k,v){ st.filt[k]=v; return b; }, is(k,v){ st.filt[k]=null; return b; }, order(){ return b; }, limit(){ return b; },
    update(r){ st.op='update'; st.row=r; return b; }, upsert(r){ st.op='upsert'; st.row=r; return b; }, insert(r){ st.op='insert'; st.row=r; return b; },
    maybeSingle(){ st.one=true; return b; }, single(){ st.one=true; return b; },
    then(res,rej){ return Promise.resolve().then(()=>run()).then(res,rej); } };
  function key(){ return st.filt.id||st.filt.user_id||(st.row&&(st.row.id||st.row.user_id)); }
  function run(){ const T=DB[table]; if(!T) return {data:st.one?null:[],error:null};
    if(st.op==='select'){ const r=T[key()]; return {data:r?JSON.parse(JSON.stringify(r)):null,error:null}; }
    if(st.op==='insert'){ const row=Object.assign({role:'player',banned:false},JSON.parse(JSON.stringify(st.row))); T[key()]=row; return {data:JSON.parse(JSON.stringify(row)),error:null}; }
    if(st.op==='update'){ const k=key(); if(T[k]&&('stats->>_v' in st.filt)){ const cur=T[k].stats&&T[k].stats._v; const want=st.filt['stats->>_v']; if(want===null?cur!=null:String(cur)!==want) return {data:[],error:null}; }
      if(T[k]){ /* veritabanında olmayan sütunlar yazılmaz */ const cols=table==='profiles'?['callsign','unit','emblem','xp','rank','stats','role','banned']:null;
        Object.keys(st.row).forEach(c=>{ if(!cols||cols.includes(c)) T[k][c]=JSON.parse(JSON.stringify(st.row[c])); }); } return {data:st.ret?(T[k]?[{id:k}]:[]):null,error:null}; }
    if(st.op==='upsert'){ T[key()]=JSON.parse(JSON.stringify(st.row)); return {data:null,error:null}; } }
  return b; }
function client(dev){ return { auth:{ onAuthStateChange(){ return {data:{subscription:{unsubscribe(){}}}}; }, getSession(){ return Promise.resolve({data:{session:SESSION[dev]?{user:USER}:null}}); },
  signOut(){ SESSION[dev]=null; return Promise.resolve({}); } }, from(t){ return q(t,dev); }, rpc(){ return Promise.resolve({data:null,error:null}); } }; }
SHARED.sb={ createClient(){ return client(SHARED.dev); } };
const wait=(ms)=>new Promise(r=>setTimeout(r,ms||5));
async function boot(G,dev){ SHARED.dev=dev; G.eval("stSet('ayy-supa',JSON.stringify({url:'https://x.supabase.co',key:'k'})); window.supabase=__SHARED.sb; window.__acc=null; accInit().then(function(r){ window.__acc=r; })"); for(let i=0;i<40;i++){ await wait(); pump(); } }
return (async function(){
  /* 1) A cihazı: misafir olarak oynar, rekor kırar; sonra hesap açar ve profil kurar */
  A.eval("RECORDS={rings:{best:61.2}}; saveRecords(); LOADOUTS.kaan={gp:2,m2:6}; saveLoadouts();");
  SESSION.A=true; await boot(A,'A');
  T('A: yeni hesap profil ister',A.eval("ACC.status")==='newprofile',A.eval("ACC.status"));
  A.eval("accCreateProfile('Kartal','hava','hilal')"); for(let i=0;i<40;i++){ await wait(); pump(); }
  T('A: profil buluta yazıldı',!!DB.profiles['u-1']);
  T('A: misafir kayıtları buluta aktarıldı',!!(DB.saves['u-1']&&DB.saves['u-1'].data.rec.rings),JSON.stringify(DB.saves['u-1']&&DB.saves['u-1'].data.rec));
  /* A belge alır ve Akçe/XP kazanır */
  A.eval("licGrant('pilot'); licGrant('jet'); careerAdd&&careerAdd(500,null,'test')"); for(let i=0;i<20;i++){ await wait(); pump(); }
  A.eval("accPushProfile()"); A.eval("stSet('ayy-school',JSON.stringify({kalkis:true,tur:true})); stSet('ayy-stars',JSON.stringify({rings:3,air:2})); accPush(true)"); for(let i=0;i<20;i++){ await wait(); pump(); }
  T('A: uçuş okulu ve yıldızlar buluta gitti',!!(DB.saves['u-1'].data.ls&&DB.saves['u-1'].data.ls['ayy-school']&&DB.saves['u-1'].data.ls['ayy-school'].kalkis&&DB.saves['u-1'].data.ls['ayy-stars'].rings===3),JSON.stringify(DB.saves['u-1'].data.ls));
  /* 2) B cihazı (yeni telefon): önce birkaç sn misafir açılır (ayar kaydı olur), sonra aynı hesapla girer */
  await wait(30); B.eval("SETTINGS.sens=1.1; saveSettings(); stSet('ayy-stars',JSON.stringify({rings:1,strike:2})); stSet('ayy-school',JSON.stringify({inis:true}));"); await wait(30);
  SESSION.B=true; await boot(B,'B');
  T('B: aynı hesapla giriş yapıldı',B.eval("ACC.status")==='online',B.eval("ACC.status"));
  T('B: XP/rütbe buluttan geldi',B.eval("accProfile().xp")===A.eval("accProfile().xp"),B.eval("accProfile().xp")+' / '+A.eval("accProfile().xp"));
  T('B: belgeler buluttan geldi',B.eval("JSON.stringify(Object.keys(licProfile().lic2||{}).sort())")==='["jet","pilot"]',B.eval("JSON.stringify(accProfile().lic2||{})"));
  T('B: A\'nın rekoru B\'ye geldi',B.eval("!!(RECORDS.rings&&RECORDS.rings.best===61.2)"),B.eval("JSON.stringify(RECORDS)"));
  T('bulutta A\'nın rekoru silinmedi',!!(DB.saves['u-1']&&DB.saves['u-1'].data.rec&&DB.saves['u-1'].data.rec.rings),JSON.stringify(DB.saves['u-1']&&DB.saves['u-1'].data.rec));
  T('bulutta A\'nın mühimmat ayarı silinmedi',!!(DB.saves['u-1']&&DB.saves['u-1'].data.load&&DB.saves['u-1'].data.load.kaan),JSON.stringify(DB.saves['u-1']&&DB.saves['u-1'].data.load));
  T('B: uçuş okulu birleşti (A: kalkış+tur, B: iniş)',B.eval("(function(){ var o=JSON.parse(stGet('ayy-school')||'{}'); return !!(o.kalkis&&o.tur&&o.inis); })()"),B.eval("stGet('ayy-school')"));
  T('B: yıldızlarda en yüksek alındı (rings 3, strike 2, air 2)',B.eval("stGet('ayy-stars')")===JSON.stringify({rings:3,air:2,strike:2})||B.eval("(function(){ var o=JSON.parse(stGet('ayy-stars')); return o.rings===3&&o.strike===2&&o.air===2; })()"),B.eval("stGet('ayy-stars')"));
  T('bulut da birleşik hâli tuttu',DB.saves['u-1'].data.ls['ayy-school'].inis===true&&DB.saves['u-1'].data.ls['ayy-stars'].strike===2,JSON.stringify(DB.saves['u-1'].data.ls));
  /* A, B girdikten SONRA rekorunu geliştirir (aynı anahtar, A daha yeni) */
  await wait(20); A.eval("RECORDS.rings={best:55.0}; saveRecords();"); A.eval("accPush(true)"); for(let i=0;i<20;i++){ await wait(); pump(); }
  T('A\'nın daha yeni rekoru buluta yazıldı',DB.saves['u-1'].data.rec.rings.best===55,JSON.stringify(DB.saves['u-1'].data.rec));
  /* 3) A sayfayı yeniler (C = A'nın yerel kaydının kopyası ile yeni açılış) */
  Object.keys(A.eval("(function(){ var o={}; for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); o[k]=localStorage.getItem(k); } window.__ls=o; return o; })()")).forEach(function(k){ C.eval("localStorage.setItem("+JSON.stringify(k)+","+JSON.stringify(A.eval("__ls["+JSON.stringify(k)+"]"))+")"); });
  SESSION.C=true; await boot(C,'C');
  T('yeniden yükleme: belgeler duruyor',C.eval("JSON.stringify(Object.keys(licProfile().lic2||{}).sort())")==='["jet","pilot"]',C.eval("JSON.stringify(accProfile().lic2||{})"));
  T('yeniden yükleme: B\'nin yıldızı A\'ya geldi',C.eval("(function(){ var o=JSON.parse(stGet('ayy-stars')||'{}'); return o.strike===2&&o.rings===3; })()"),C.eval("stGet('ayy-stars')"));
  T('yeniden yükleme: en iyi rekor korundu',C.eval("RECORDS.rings&&RECORDS.rings.best")===55,C.eval("JSON.stringify(RECORDS)"));
  console.log('hesap_bulut: pass '+ok+' fail '+bad);
})();
