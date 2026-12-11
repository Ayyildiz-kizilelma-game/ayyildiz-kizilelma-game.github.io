let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.30: Filo apronu — gösteri kolu kamerası, konfeti, jet sesi, hale ışığı */
T_('confetti helpers',typeof fsConfetti==='function'&&typeof fsConfStep==='function');
T_('jet sound takes loudness, pan and side',fsAudJet.length===3);
let okc=true; try{ fsConfetti(0,10,0,5); fsConfStep(0.016); }catch(e){ okc=false; } T_('confetti safe before the scene is built',okc);
let oka=true; try{ fsAudJet(0.5,0.2,-10); }catch(e){ oka=false; } T_('jet sound safe without audio',oka);
console.log('v330: pass '+ok+' fail '+bad);
