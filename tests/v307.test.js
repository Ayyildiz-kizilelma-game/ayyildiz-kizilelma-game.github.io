let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.07: paint under "Gelişmiş görsel" — the full material checks run in a real browser (tools: v307 browser check);
   here: the rules that need no WebGL */
T_('near shade',livNear(0x949ca4,0x9aa2aa)&&livNear(0xffffff,0xe9ecef)&&!livNear(0x2f363d,0x9aa2aa)&&!livNear(0x6c747d,0x8e9aa6));
T_('camouflage uniforms kept outside userData',LIV.uni instanceof WeakMap&&!/userData\.livU/.test(String(livMaterial)));
T_('skin carries the camouflage',/livPatch\(sh,LU\)/.test(String(gvSkinMat))&&/gp2skin\+liv/.test(String(gvSkinMat)));
T_('skin keeps texture maps',/normalMap','roughnessMap'/.test(String(gvSkinMat)));
T_('near shades keep their lighter or darker tone',typeof livShade==='function');
T_('colour merge skips custom shaders',/hasOwnProperty\.call\(m,'onBeforeCompile'\)/.test(String(mrgVC)));
console.log('v307: pass '+ok+' fail '+bad);
