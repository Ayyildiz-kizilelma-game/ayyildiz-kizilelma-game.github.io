let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.26: Akçe ekranı, sabit Güncelle düğmesi */
T_('Akçe page opener',typeof akpOpen==='function');
T_('four Akçe packs, growing',AK_PAKET.length===4&&AK_PAKET.every(function(p,i){ return i===0||p.n>AK_PAKET[i-1].n; }));
T_('pack ids are store-style codes',AK_PAKET.every(function(p){ return /^akce_\d+$/.test(p.id); }));
const w=akpWays(); T_('free ways listed',w.length>=3&&w.some(function(x){ return x.k==='daily'; })&&w.some(function(x){ return x.k==='ikmal'; }),w.map(function(x){ return x.k; }));
T_('update button helper',typeof gunPill==='function');
const keep=GUN.man; GUN.man={surum:'V1.00'}; let okp=true; try{ gunPill(); }catch(e){ okp=false; } T_('no pill for an older version',okp); GUN.man=keep;
console.log('v326: pass '+ok+' fail '+bad);
