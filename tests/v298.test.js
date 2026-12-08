let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V2.98: rewards taken in quick play keep their TP (season, fleet, union); quick play earns no season SP; daily streak over real days */
const P=accProfile(); P.stats=P.stats||{}; delete P.stats.akce; delete P.stats.ikmal; delete P.stats.gunluk; P.xp=1000; P.rank=4;
/* 1. daily reward in quick mode */
playMode('quick'); P.stats.gunluk=null; const x0=P.xp; const n=goTake(false); T_('quick: daily TP kept',P.xp-x0===n,[P.xp-x0,n]); T_('quick mode restored',PLAY.mode==='quick');
/* 2. crate in quick mode */
akIk().hazir=Date.now()-1; const x1=P.xp; const c=akIkTake(false); T_('quick: crate TP kept',c&&P.xp-x1>=c.tp,[P.xp-x1,c]);
/* 3. season claim in quick mode */
const S=szCur(); 
if(S){ const z=szState(); z.sp=SZ_SP*3; z.al=[]; const x2=P.xp; const got=szClaim(1,false); T_('quick: season lv1 TP kept',got&&P.xp-x2>0,[got,P.xp-x2]); }
/* 4. streak over a real week, day by day */
playMode('career'); P.stats.gunluk=null; const D0=Date.UTC(2027,0,4,9); let days=[];
for(let i=0;i<9;i++){ const ms=D0+i*864e5; days.push(goState(ms).day); goTake(false,ms); T_('taken d'+i,goState(ms).taken); }
T_('streak 1..7 then 1,2',JSON.stringify(days)==='[1,2,3,4,5,6,7,1,2]',days);
/* gap: skip 3 days */
const ms2=D0+12*864e5; T_('gap keeps day',goState(ms2).day===3,goState(ms2));
/* near midnight Türkiye: 20:59 UTC and 21:01 UTC are different days */
P.stats.gunluk=null; const a=Date.UTC(2027,1,1,20,59), b=Date.UTC(2027,1,1,21,1); goTake(false,a); T_('after TR midnight new day',!goState(b).taken&&goState(b).day===2,goState(b));
/* 5. two takes same day */
T_('no double take',goTake(false,b)>0&&goTake(false,b)===0);
/* 6. akSpend never negative, crate early-open with too little */
akW().b=10; akIk().hazir=Date.now()+3600e3; T_('early open refused',akIkNow()===false&&akBal()===10);
/* 7. season pass buy with Akçe then kart rewards */
if(S&&!S.hazirlik){ akW().b=5000; const bought=akBuy('kart_'+S.id); T_('kart bought',bought&&szKart(S),[bought]); const z=szState(); z.sp=SZ_SP*1; z.alK=[]; T_('kart lv1 claim',szClaim(1,true)); }
/* 8. quick play earns no season SP or Akçe */
playMode('quick'); if(S){ const z=szState(); z.sp=0; const a0=akBal(); careerAdd(2000,null,'x'); T_('quick: no SP',z.sp===0,z.sp); T_('quick: no Akçe',akBal()===a0,akBal()-a0); }
playMode('career');
console.log('v298',ok,'ok',bad,'bad'); if(bad) process.exitCode=1;
