let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.89 — music for every scene */
T_('44 library entries',SND_DEFS.filter(function(d){ return d.cat==='muzik'&&d.mk!=null; }).length===44,SND_DEFS.filter(function(d){ return d.cat==='muzik'&&d.mk!=null; }).length);
T_('scene music tracks',['night','walk','drive','school','brief','ceremony'].every(function(k){ return MUS_T[k]&&M2[k]&&M2[k].length&&SNDI['mus_'+k+'_0']; }));
T_('stinger variants',M2.victory.length===3&&M2.defeat.length===2&&SNDI['mus_victory_2']&&SNDI['mus_defeat_1']);
T_('variants have bar counts',['night','walk','drive','school','brief','ceremony','victory','defeat'].every(function(n){ return M2[n].every(function(V){ return V.bars>=1&&V.bpm>0&&typeof V.tick==='function'; }); }));
(function(){ const st=state; state='walk'; WALK.mode='foot'; MUS.cur=null; MUS.rest=0; MUS.phName=null; T_('walk plays walk music',musWanted()==='walk');
  WALK.mode='car'; MUS.phName=null; T_('driving plays drive music',musWanted()==='drive'); WALK.mode='foot'; state=st; })();
musSting('defeat'); musStep(); T_('new stingers safe without audio',true);
(function(){ const keep=AC; let errs=[]; try{ if(!AC) AC=new AudioContext(); }catch(e){}
  ['night','walk','drive','school','brief','victory','defeat','ceremony'].forEach(function(n){ M2[n].forEach(function(V,k){ try{ for(let i=0;i<(V.bars||8)*16;i++) V.tick(AC.createGain(),(i/16|0),i%16,i*0.1,0.1); }catch(e){ errs.push(n+k+': '+e); } }); });
  T_('every new piece plays through',errs.length===0,errs.join(' | ')); try{ AC=keep; }catch(e){} })();
console.log('v289: pass '+ok+' fail '+bad);
