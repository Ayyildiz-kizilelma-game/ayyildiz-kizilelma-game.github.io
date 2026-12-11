let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.39: ortak uçuş anı */
const now=new Date(2026,11,11,18,0).getTime();   /* Cuma 11 Aralık 18:00 */
const at=function(t){ const d=new Date(t); return [d.getDate(),d.getMonth()+1,d.getHours(),d.getMinutes()].join('/'); };
T_('plain time today',at(ouCoz('Ortak uçuş 21:00, herkes gelsin',now))==='11/12/21/0');
T_('dot time',at(ouCoz('ortak ucus 20.30',now))==='11/12/20/30');
T_('tomorrow',at(ouCoz('Ortak uçuş yarın 19:15',now))==='12/12/19/15');
T_('weekday',at(ouCoz('Ortak uçuş Cumartesi 21:00',now))==='12/12/21/0');
T_('weekday today later',at(ouCoz('Ortak uçuş cuma 22:00',now))==='11/12/22/0');
T_('date form',at(ouCoz('🛫 Ortak uçuş: 13.12 21:00 · hazır olun',now))==='13/12/21/0');
T_('past time today → tomorrow',at(ouCoz('ortak uçuş 09:00',now))==='12/12/9/0');
T_('just started stays today',at(ouCoz('ortak uçuş 17:30',now))==='11/12/17/30');
T_('no phrase, no time',ouCoz('Toplantı 21:00',now)===null&&ouCoz('Ortak uçuş yakında',now)===null);
T_('bad hour refused',ouCoz('ortak uçuş 25:00',now)===null);
const t=new Date(2026,11,11,21,0).getTime();
T_('phases',ouEvre(t,t-20*60e3)==='uzak'&&ouEvre(t,t-10*60e3)==='geri'&&ouEvre(t,t+5*60e3)==='basladi'&&ouEvre(t,t+61*60e3)===null);
T_('countdown text',ouSayac(754e3)==='12:34'&&ouSayac(-5)==='0:00');
const F={id:'abc-123'}; T_('same room for everyone',ouKod(F,t)===ouKod({id:'abc-123'},t)&&/^F[A-Z2-9]{4}$/.test(ouKod(F,t)));
T_('different time, different room',ouKod(F,t)!==ouKod(F,t+864e5));
let du=ouDuyuru('Cuma akşamı görüşürüz',t); T_('written into the announcement',/^🛫 Ortak uçuş: 11\.12 21:00 · Cuma akşamı görüşürüz$/.test(du),du);
T_('round trip',ouCoz(du,now)===t);
du=ouDuyuru(du,t+864e5); T_('replaced, not repeated',(du.match(/Ortak uçuş/g)||[]).length===1&&/12\.12 21:00/.test(du),du);
T_('removed',ouDuyuru(du,null)==='Cuma akşamı görüşürüz',ouDuyuru(du,null));
T_('length kept within 200',ouDuyuru('x'.repeat(200),t).length<=200);
const kf=FL.fleet, km=FL.me; FL.fleet={id:'q',duyuru:'Ortak uçuş 21:00'}; FL.me=null; T_('only members see it',ouZaman()===null); FL.me={rol:'pilot'}; T_('member sees it',ouZaman()!=null); FL.fleet=kf; FL.me=km;
T_('fixed-code hosting available',typeof netHost==='function'&&netHost.length>=1&&netJoin.length>=2);
console.log('v339: pass '+ok+' fail '+bad);
