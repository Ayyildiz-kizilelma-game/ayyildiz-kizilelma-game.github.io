let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* Gerçek tarayıcıda çalışır (WebGL malzemeleri gerekir): oyun açıkken konsola yapıştır ya da Playwright ile __E üzerinden çalıştır. */
/* V3.07: paint works under "Gelişmiş görsel", near shades take the paint, imported textures are kept */
T_('near shade',livNear(0x949ca4,0x9aa2aa)&&livNear(0xffffff,0xe9ecef)&&!livNear(0x2f363d,0x9aa2aa));
/* a painted material keeps its camouflage uniforms outside userData: a copy must not carry them as numbers */
const orig=new THREE.MeshStandardMaterial({color:0x9aa2aa}); LIV.data.zz={color:'#c9a24a',camo:2,camo2:'#5d6670'}; livBaseHex.last=0x9aa2aa;
const lm=livMaterial('zz',orig); T_('camo uniforms kept aside',!!LIV.uni.get(lm)&&!lm.userData.livU);
const cp=lm.clone(); T_('a copy has no stale uniforms',!LIV.uni.get(cp)&&!cp.userData.livU);
/* advanced skin built from a painted material carries the camouflage and follows colour changes */
const P=1.5; const s=gvSkinMat(lm,P); T_('skin made',!!s&&s.userData.gp2);
const sh={uniforms:{},vertexShader:'#include <begin_vertex>\n#include <project_vertex>',fragmentShader:'#include <map_fragment>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <metalnessmap_fragment>'};
s.onBeforeCompile(sh); T_('skin has the camouflage',/uCamoK/.test(sh.fragmentShader)&&sh.uniforms.uCamo2&&sh.uniforms.uCamo2.value.isColor,Object.keys(sh.uniforms));
T_('skin key differs from plain',s.customProgramCacheKey()==='gp2skin+liv');
lm.color.set('#e9ecef'); T_('skin follows a new paint colour',gvSkinMat(lm,P).color.getHexString()==='e9ecef',gvSkinMat(lm,P).color.getHexString());
/* imported textured parts keep their maps and own surface, no panel lines */
const tx=new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1); const im=new THREE.MeshStandardMaterial({color:0xffffff,normalMap:tx,roughnessMap:tx,metalness:0.8,roughness:0.3});
const s2=gvSkinMat(im,P); T_('maps kept',s2.normalMap===tx&&s2.roughnessMap===tx); T_('own surface kept',s2.metalness===0.8&&s2.roughness===0.3);
const sh2={uniforms:{},vertexShader:'',fragmentShader:'#include <color_fragment>'}; if(Object.prototype.hasOwnProperty.call(s2,'onBeforeCompile')) s2.onBeforeCompile(sh2); T_('no panel lines on textured parts',!/glines/.test(sh2.fragmentShader));
/* colour merging leaves custom-shader materials alone */
T_('no colour merge for custom shaders',!mrgVC(lm)&&mrgVC(new THREE.MeshStandardMaterial({color:0x808080})));
/* a part under the advanced skin is repainted and its skin dropped for rebuilding */
const g=new THREE.Group(), mesh=new THREE.Mesh(new THREE.BoxGeometry(4,1,4),orig); g.add(mesh); const skinMat=gvSkinMat(orig,P); mesh.userData.gp0=orig; mesh.material=skinMat;
LIV.base.yy=0x9aa2aa; LIV.data.yy={color:'#c9a24a'}; applyLivery({group:g,acId:'yy'});
T_('painted under the skin',!mesh.userData.gp0&&!!LIV.uni.get(mesh.material)&&mesh.userData.liv0===orig,{gp0:!!mesh.userData.gp0});
delete LIV.data.yy; applyLivery({group:g,acId:'yy'}); T_('paint removed',mesh.material===orig&&!mesh.userData.liv0);
delete LIV.data.zz;
console.log('v307: pass '+ok+' fail '+bad);
