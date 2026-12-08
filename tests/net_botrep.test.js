let ok=0,bad=0; function T(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.96 — maç sırasında ayrılan oyuncunun yerine bot (oda kurarken "Boş yerleri yapay zekâ ile doldur" açıksa) */
const G=[A,B,C];
function step(sec,dt){ dt=dt||0.05; for(let t=0;t<sec;t+=dt){ G.forEach(g=>{ try{ g.eval("if(state==='play') update("+dt+"); if(state==='play'||(NET.on&&NET.started&&state!=='menu')){ actorsStep("+dt+"); netHostLogic("+dt+"); } netStep("+dt+");"); }catch(e){} }); pump(); } }
function run(bots){
  A.eval("$('netName').value='Ali'; $('netBots').checked="+bots+"; netHost()"); pump();
  const room=A.eval("NET.room");
  B.eval("$('netName').value='Berk'; $('netCode').value='"+room+"'; netJoin()"); pump();
  C.eval("$('netName').value='Cem'; $('netCode').value='"+room+"'; netJoin()"); pump();
  A.eval("NET.mode='coop'; netRoster(); netStartMatch()"); pump(); step(1);
  const n0=A.eval("NET.roster.filter(r=>r.team!=='red').length");
  C.eval("netLeave()"); pump(); step(1.5);
  const r={ n0:n0, n1:A.eval("NET.roster.filter(r=>r.team!=='red').length"), cem:A.eval("NET.roster.some(r=>/Cem/.test(r.name))"),
    bot:A.eval("NET.roster.filter(r=>/^BR/.test(r.id)).length"), actA:A.eval("ACT.filter(a=>/^BR/.test(a.id)).length"), actB:B.eval("ACT.filter(a=>/^BR/.test(a.id)).length"), visB:B.eval("ACT.filter(a=>/^BR/.test(a.id)&&a.alive).length") };
  A.eval("netLeave()"); B.eval("netLeave()"); pump(); return r; }
const on=run(true);
T('bot açık: ayrılan oyuncu listeden çıkar',!on.cem);
T('bot açık: yerine bot geçer, sayı aynı kalır',on.n1===on.n0&&on.bot===1,JSON.stringify(on));
T('bot açık: ev sahibinde bot uçağı var',on.actA===1,JSON.stringify(on));
T('bot açık: diğer oyuncu da botu görür',on.actB===1&&on.visB===1,JSON.stringify(on));
const off=run(false);
T('bot kapalı: yerine bot geçmez',off.bot===0&&off.n1===off.n0-1,JSON.stringify(off));
console.log('net_botrep: pass '+ok+' fail '+bad);
