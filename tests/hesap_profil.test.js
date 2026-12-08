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
/* V3.06 — aynı hesap iki cihazda aynı anda açık: TP, Akçe, istatistik ve belgeler birbirini silmez */
const settle=async(n)=>{ for(let i=0;i<(n||30);i++){ await wait(); pump(); } };
return (async function(){
  SESSION.A=true; await boot(A,'A'); A.eval("accCreateProfile('Kartal','hava','hilal')"); await settle();
  A.eval("playMode('career'); careerAdd(1000,null,'başlangıç')"); A.eval("accPushProfile()"); await settle();
  SESSION.B=true; await boot(B,'B'); await settle();
  const x0=DB.profiles['u-1'].xp, ak0=DB.profiles['u-1'].stats.akce.b;
  T('B aynı profili gördü',B.eval("accProfile().xp")===x0&&B.eval("akBal()")===ak0,[B.eval("accProfile().xp"),x0]);
  /* ikisi aynı anda oynar */
  A.eval("playMode('career'); careerAdd(300,{kills:3},'A uçuşu'); licGrant('heli')");
  B.eval("playMode('career'); careerAdd(200,{kills:2},'B uçuşu'); akW().b+=50; akSpend(120,'test'); licGrant('tank')");
  const dA=A.eval("accProfile().xp")-x0, dB=B.eval("accProfile().xp")-x0, aA=A.eval("akBal()")-ak0, aB=B.eval("akBal()")-ak0, kA=A.eval("accProfile().stats.kills"), kB=B.eval("accProfile().stats.kills");
  A.eval("accPushProfile()"); B.eval("accPushProfile()"); await settle(); A.eval("accPushProfile()"); B.eval("accPushProfile()"); await settle();
  const P=DB.profiles['u-1'];
  T('TP iki cihazdan toplandı',dA>=300&&dB>=200&&P.xp===x0+dA+dB,P.xp+' / '+(x0+dA+dB));
  T('düşürme sayısı toplandı',P.stats.kills===kA+kB&&kA+kB===5,P.stats.kills);
  const want=ak0+aA+aB;   /* B: +50 hediye, −120 harcama */
  T('Akçe: kazanç ve harcama ikisi de sayıldı',aB<0&&aA>0&&P.stats.akce.b===want,P.stats.akce.b+' / '+want);
  T('belgeler: ikisi de kaldı',!!(P.stats.lic2&&P.stats.lic2.heli&&P.stats.lic2.tank),JSON.stringify(P.stats.lic2));
  T('A cihazı da birleşik hâli görür',A.eval("accProfile().xp")===P.xp&&A.eval("akBal()")===want&&A.eval("!!licProfile().lic2.tank"),[A.eval("accProfile().xp"),A.eval("akBal()")]);
  T('B cihazı da birleşik hâli görür',B.eval("accProfile().xp")===P.xp&&B.eval("akBal()")===want&&B.eval("!!licProfile().lic2.heli"),[B.eval("accProfile().xp"),B.eval("akBal()")]);
  T('rütbe birleşik TP\'den',P.rank===A.eval("rankOf("+P.xp+")"),P.rank);
  /* tekrar göndermek bir şeyi iki kez saymaz */
  A.eval("accPushProfile()"); B.eval("accPushProfile()"); await settle(); A.eval("accPushProfile()"); await settle();
  T('tekrar gönderim iki kez saymaz',DB.profiles['u-1'].xp===P.xp&&DB.profiles['u-1'].stats.akce.b===want,DB.profiles['u-1'].xp);
  /* günlük ödül: A aldıysa B'de de alınmış görünür */
  A.eval("goTake(false)"); A.eval("accPushProfile()"); await settle(); B.eval("accPushProfile()"); await settle();
  T('günlük ödül bir kez',B.eval("goState().taken"),B.eval("JSON.stringify(accProfile().stats.gunluk)"));
  /* göndermeye çıkarken kazanılan TP kaybolmaz */
  const xb=B.eval("accProfile().xp"), xb2=B.eval("accPushProfile(); careerAdd(40,null,'yolda'); accProfile().xp"); await settle(); B.eval("accPushProfile()"); await settle();
  T('gönderim sırasında kazanılan da kalır',xb2>=xb+40&&DB.profiles['u-1'].xp===xb2&&B.eval("accProfile().xp")===xb2,DB.profiles['u-1'].xp+' / '+xb2);
  /* yeniden girişte eski taban iki kez saymaz */
  const xr=DB.profiles['u-1'].xp; SESSION.C=true; await boot(C,'C'); await settle(); C.eval("accPushProfile()"); await settle(); B.eval("accPushProfile()"); await settle();
  T('yeni giriş TP\'yi katlamaz',DB.profiles['u-1'].xp===xr,DB.profiles['u-1'].xp+' / '+xr);
  console.log('hesap_profil: pass '+ok+' fail '+bad);
})();
