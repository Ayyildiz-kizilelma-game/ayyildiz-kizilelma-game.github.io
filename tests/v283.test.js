let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.83: Akçe — earning, spending, İkmal sandığı, forgiving daily reward, base screen */
const P=accProfile(); P.stats=P.stats||{}; delete P.stats.akce; delete P.stats.ikmal; delete P.stats.gunluk; P.xp=1000; P.rank=4;
playMode('career');
const w=akW(); T_('new wallet: 200 + birikim',w.b===200+50,w.b);
const b0=akBal(); careerAdd(250,null,'test'); T_('250 TP → 25 Akçe',akBal()-b0===25,akBal()-b0);
const b1=akBal(); careerAdd(5,null,'t'); careerAdd(5,null,'t'); T_('remainders add up',akBal()-b1===1,akBal()-b1);
const b2=akBal(); careerAdd(60,{dailyDone:1},'görev'); T_('daily task +15 (+6 from TP)',akBal()-b2===21,akBal()-b2);
playMode('quick'); const b3=akBal(); careerAdd(500,null,'q'); T_('quick play earns no Akçe',akBal()===b3); playMode('career');
const r0=P.rank;
/* promotion bonus */
const need=RANKS[P.rank+1]?RANKS[P.rank+1][2]:0;
if(need){ const b5=akBal(); const dx=Math.max(10,need-(P.xp||0)+10); careerAdd(dx,null,'terfi'); T_('promotion +150',P.rank>r0&&akBal()-b5>=150+Math.floor(dx/10)-1,[P.rank,akBal()-b5]); } else T_('ranks table found',false,RANKS&&RANKS[0]);
/* buying */
akW().b=100; T_('too little Akçe: no sale',akBuy('paket_kis')===false&&!entOwns('paket_kis'));
akW().b=2000; T_('pack bought',akBuy('paket_kis')===true&&entOwns('paket_kis')&&akBal()===1100,akBal());
T_('cannot buy twice',akBuy('paket_kis')===false&&akBal()===1100);
T_('single paint bought',akBuyPaint('deniz_ege')===true&&akOwnsPaint('deniz_ege')&&akBal()===1100-AK_BOYA);
T_('pack not owned by one paint',!entOwns('paket_deniz'));
let e=null; try{ paintSet('kaan','deniz_ege'); }catch(x){ e=x.message; } T_('single paint can be used',!e&&PAINT.kaan==='deniz_ege',[e,PAINT.kaan]);
entTidyPaint(); T_('tidy keeps a single paint',PAINT.kaan==='deniz_ege');
T_('reklamsız has no Akçe price',akPrice('reklamsiz')===0&&akPrice('destekci')===0);
T_('gece and kart prices',akPrice('gece')===1200&&akPrice('kart_s1')===AK_KART);
/* aircraft early */
P.rank=1; T_('KAAN locked at rank 1',rankLocked('kaan')===true);
akW().b=5000; const pr=akPlanePrice('kaan'); T_('plane price grows with the gap',pr===400+300*(RANK_LOCK.kaan-1),pr);
T_('KAAN opened early',akBuyPlane('kaan')===true&&rankLocked('kaan')===false&&akBal()===5000-pr);
/* İkmal sandığı */
const k=akIk(); k.hazir=Date.now()-1; k.parca=0; k.hedef=null; const x0=P.xp, a0=akBal(); const c=akIkTake(false);
T_('crate gives TP',c&&P.xp-x0>=c.tp,[c,P.xp-x0]); T_('crate gives Akçe',c&&akBal()-a0>=c.akce,akBal()-a0); T_('crate gives a piece',akIk().parca===1);
T_('next crate in 6 h',akIkLeft()>5.9*3600e3); T_('no second crate',akIkTake(false)===null);
const a1=akBal(); T_('open early for Akçe',akIkNow()===true&&akBal()===a1-AK_IKMAL_HEMEN&&akIkReady());
const tg=akIkTarget(); akIk().parca=4; akSave(); akIkTake(false); T_('five pieces open a paint',!!tg&&akOwnsPaint(tg.id)&&akIk().parca===0,[tg&&tg.id]);
/* forgiving daily reward */
const td=goToday(); const back=function(n){ let d=td; for(let i=0;i<n;i++) d=goPrevDay(d); return d; };
P.stats.gunluk={son:back(3),seri:3,hafta:1}; let s=goState(); T_('missed days do not reset',s.day===4&&!s.taken,s);
P.stats.gunluk={son:back(1),seri:7,hafta:1}; s=goState(); T_('after day 7 a new week',s.day===1&&s.hafta===2,s);
P.stats.gunluk={son:back(1),seri:2,hafta:1}; const g0=akBal(); goTake(false); T_('daily reward gives Akçe',akBal()-g0>=AK_GUN[2],akBal()-g0); T_('taken today',goState().taken);
/* base screen */
NAV.level='root'; navRender(); const h=$('cNav').innerHTML;
T_('base nav sections',['careerMenu','start','net','us_hangar','store'].every(function(a){ return h.indexOf('data-act="'+a+'"')>=0; }),h.slice(0,200));
T_('base side panel built',!!$('usSide')&&/Günlük ödül/.test($('usSide').innerHTML)&&/İkmal sandığı/.test($('usSide').innerHTML));
T_('fly button',!!$('usFly')&&/us_fly/.test($('usFly').innerHTML));
let er=null; try{ titleAct('us_daily'); }catch(x){ er=x.stack; } T_('reward window opens',!er&&!!$('odUI'),er);
try{ odRender(); }catch(x){ er=x.stack; } T_('daily button: only the week',!er&&/Günlük ödül/.test($('odBody').innerHTML)&&!/İkmal sandığı<\/h2>/.test($('odBody').innerHTML),er);
try{ magOpen(); }catch(x){ er=x.stack; } T_('store opens with Akçe',!er,er);
console.log('v283: pass '+ok+' fail '+bad);
