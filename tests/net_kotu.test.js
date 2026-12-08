let ok=0,bad=0; function T(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V3.04 — kötü bağlantı: sessizce kopan oyuncu, gecikme, ev sahibinin sessiz kalması */
const G=[A,B,C];
function step(sec,dt){ dt=dt||0.05; for(let t=0;t<sec;t+=dt){ G.forEach(g=>{ try{ g.eval("T+="+dt+"; if(state==='play') update("+dt+"); if(state==='play'||(NET.on&&NET.started&&state!=='menu')){ actorsStep("+dt+"); netHostLogic("+dt+"); } netStep("+dt+");"); }catch(e){} }); pump(); } }
function begin(){ A.eval("$('netName').value='Ali'; $('netBots').checked=false; netHost()"); pump(); const room=A.eval("NET.room");
  B.eval("$('netName').value='Berk'; $('netCode').value='"+room+"'; netJoin()"); pump(); C.eval("$('netName').value='Cem'; $('netCode').value='"+room+"'; netJoin()"); pump();
  A.eval("NET.mode='ffa'; netRoster(); netStartMatch()"); pump(); step(1);
  return {A:A.eval("NET.peer.id"),B:B.eval("NET.peer.id"),C:C.eval("NET.peer.id"),c:A.eval("NET.roster.find(r=>/Cem/.test(r.name)).id"),b:A.eval("NET.roster.find(r=>/Berk/.test(r.name)).id")}; }
function end(){ SHARED.net=null; G.forEach(g=>g.eval("netLeave(true)")); pump(); }
/* 1. Cem sessizce kopar */
let P=begin(); SHARED.net=(f,t)=>(f===P.C||t===P.C)?'drop':null;
const p0=JSON.parse(A.eval("JSON.stringify(actById('"+P.c+"').pos)")); step(4); const p1=JSON.parse(A.eval("JSON.stringify(actById('"+P.c+"').pos)")); step(6);
const p2=JSON.parse(A.eval("JSON.stringify(actById('"+P.c+"').pos)"));
T('sessiz oyuncunun uçağı sonsuza dek uçmaz (tahmin en çok 1,2 s)',Math.hypot(p2.x-p1.x,p2.z-p1.z)<1,JSON.stringify([p1,p2]));
T('10 s sessizlik: henüz atılmaz',A.eval("NET.roster.some(r=>/Cem/.test(r.name))"));
step(12);
T('20 s sessizlik: ev sahibi düşürür',!A.eval("NET.roster.some(r=>/Cem/.test(r.name))"));
T('diğer oyuncunun ekranından da kalkar',!B.eval("!!actById('"+P.c+"')"));
T('Cem de ev sahibini duymadığını anlar ve çıkar',C.eval("!NET.on&&state==='menu'&&/koptu/.test(NET.status)"),C.eval("NET.status"));
T('Berk maçta kalır',B.eval("NET.on&&NET.started"));
end();
/* 2. 8 s gecikme, sonra düzelir: kimse atılmaz */
P=begin(); SHARED.net=(f,t)=>(f===P.B||t===P.B)?'hold':null; step(8); SHARED.net=null; const h=SHARED.held||[]; SHARED.held=[]; h.forEach(f=>f()); step(2);
T('8 s gecikmede Berk atılmaz',A.eval("NET.roster.some(r=>/Berk/.test(r.name))")&&B.eval("NET.on&&NET.started"));
T('Berk uçağı yeniden yerine oturur',(function(){ const a=JSON.parse(A.eval("JSON.stringify(actById('"+P.b+"').pos)")), b=JSON.parse(B.eval("JSON.stringify(S.pos)")); return Math.hypot(a.x-b.x,a.z-b.z)<80; })());
end();
/* 3. ev sahibi kapanır */
P=begin(); A.eval("netLeave()"); pump(); step(0.5);
T('ev sahibi çıkınca oyuncular menüye döner',B.eval("!NET.on&&state==='menu'")&&C.eval("!NET.on&&state==='menu'"));
end();
console.log('net_kotu: pass '+ok+' fail '+bad);
