let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.48: filo apronunda gösteri uçuşu yalnız önemli anlarda */
T_('no periodic flyby at start',FS.jetT===Infinity,FS.jetT);
const src=String(HOOK.fns.fsLife?HOOK.fns.fsLife.base:fsLife);
T_('after a flyby no new timer',/FS\.jetT=Infinity/.test(src)&&!/FS\.jetT=24/.test(src));
T_('drag cancels camera follow',/flyIptal/.test(src));
T_('entry does not start a flyby',!/FS\.jetT=full\?/.test(String(fsShow))&&!/FS\.jetT=full\?/.test(String(fsRender)));
T_('celebration still triggers',/FS\.jetT=1\.5/.test(String(HOOK.fns.fsCelebrate?HOOK.fns.fsCelebrate.base:fsCelebrate)));
console.log('v348: pass '+ok+' fail '+bad);
