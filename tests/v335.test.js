let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.35: amblem ve logo sistemi */
const n0=EMBLEMS.length;
embSet([{id:'emb-solo-ab12',ad:'Solotürk',tur:'pilot',fiyat:0,url:'https://x/a.png'},{id:'emb-arma-cd34',ad:'Arma',tur:'filo',fiyat:300,url:'https://x/b.png'},
  {id:'emb-cik-ef56',ad:'Çıkartma',tur:'cikartma',fiyat:150,url:'https://x/c.png'},{id:'emb-tab-gh78',ad:'Tabela',tur:'tabela',fiyat:0,url:'https://x/d.png'},{id:'x',ad:'bozuk',tur:'yok',url:'u'}]);
T_('bad type dropped',EMB.L.length===4);
T_('pilot and fleet emblems join EMBLEMS',EMBLEMS.length===n0+2&&EMBLEMS.some(function(e){ return e[0]==='emb-solo-ab12'&&/<img class="embi"/.test(e[1]); }));
embSet(EMB.L); T_('no duplicates on reload',EMBLEMS.length===n0+2);
T_('free emblem owned',embOwns('emb-solo-ab12'));
T_('sticker becomes a paint-shop icon',!!dsIcon('c:emb-cik-ef56')&&dsIcon('c:emb-cik-ef56').p===150);
T_('icon id passes the multiplayer filter',/^[a-z0-9:_-]{1,24}$/i.test('c:emb-cik-ef56'));
T_('lbEmb gives the picture',/embi/.test(lbEmb('emb-solo-ab12')));
const o=flEmbOpts('hilal'); T_('fleet options show owned cloud emblem by name',o.indexOf('🖼 Solotürk')>=0&&o.indexOf('<img')<0);
T_('unowned priced arms not offered',typeof accIsAdmin==='function'&&accIsAdmin()?true:o.indexOf('Arma')<0);
T_('slug is Turkish-safe',embSlug('Şanlı Ölüm Kartalı')==='sanli-olum');
T_('new id fits the server rule',/^emb-[a-z0-9-]{1,20}$/.test(embNewId('Şanlı Ölüm Kartalı Filosu')));
const kf=FL.fleet; FL.fleet={id:'q1',gorunum:{logo:'emb-tab-gh78'}}; T_('tabela logo read',fsLogo()==='emb-tab-gh78');
FL.fleet={id:'q2',gorunum:{logo:'emb-solo-ab12'}}; T_('pilot emblem is not a sign logo',fsLogo()===null);
FL.fleet=kf;
T_('logo panel lists sign logos',/Tabela/.test(fsLogoHtml())&&!/Solotürk/.test(fsLogoHtml()));
embSet([]); T_('cleared',EMBLEMS.length===n0);
console.log('v335: pass '+ok+' fail '+bad);
