let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.81: no AdMob account → "tanıtım" (the game's own 5-second cards) instead of ads */
T_('tanıtım mode on',ADS.house===true);
T_('rewards offered',adsOfferable());
T_('no interstitials',adsInterDue()===false);
T_('label says Tanıtım',/Tanıtım/.test(adsLabel()));
const L=adsHousePool(); T_('cards to show',L.length>=4,L.length);
T_('every card has a title and text',L.every(function(c){ return c.t&&c.d&&c.k; }));
T_('no Reklamsız card',!L.some(function(c){ return /Reklamsız/.test(c.t); }));
let e=null; try{ const p=adsReward('test'); T_('reward returns a promise',p&&typeof p.then==='function'); }catch(x){ e=x.stack; } T_('reward runs',!e,e);
console.log('v281: pass '+ok+' fail '+bad);
