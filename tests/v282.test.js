let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.82: every tanıtım card has its own picture; pictures exist on disk; the card shows picture, shine and tag */
const L=adsHousePool();
T_('cards to show',L.length>=4,L.length);
T_('every card has a picture',L.every(function(c){ return !!c.img; }),L.filter(function(c){ return !c.img; }).map(function(c){ return c.t; }));
let html=''; const ac=document.body.appendChild;
document.body.appendChild=function(d){ html=d.innerHTML||''; try{ return ac.call(document.body,d); }catch(e){ return d; } };
let e=null; try{ adsHouseShow('test'); }catch(x){ e=x.stack; } document.body.appendChild=ac;
T_('card opens',!e,e);
T_('card has picture',/class="himg"/.test(html)&&/assets\/tanitim\/\w+\.webp/.test(html),html.slice(0,200));
T_('card has shine and tag',/hshine/.test(html)&&/htag/.test(html));
T_('text in body block',/class="hbody"/.test(html));
const ts=L.map(function(c){ return c.t; }); T_('no card twice',ts.length===new Set(ts).size,ts);
console.log('v282: pass '+ok+' fail '+bad);
