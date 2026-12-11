let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.32: pilot kartı, fotoğraf modu, helikopter ipuçları */
T_('pilot card pieces',typeof fsCard==='function'&&typeof fsCardHtml==='function'&&typeof fsPick==='function');
const kp=FS.pos; FS.pos=[{x:0,z:0,top:5,m:{user_id:'a',callsign:'Kartal',rank:3,rol:'yardimci',tp:500,son:new Date().toISOString()}}];
const h=fsCardHtml(0); T_('card shows call sign, weekly TP and status',/Kartal/.test(h)&&/Bu hafta/.test(h)&&/çevrimiçi/.test(h),h.slice(0,160));
T_('card offers flying together to others',/Birlikte uç/.test(h));
FS.pos=[{x:0,z:0,top:5,m:{user_id:'b',callsign:'Ben',rank:1,tp:10,me:true}}]; T_('no fly-together button on your own card',!/Birlikte uç/.test(fsCardHtml(0)));
FS.pos=kp;
T_('ago text',/dk önce/.test(fsAgo(Date.now()-5*60e3))&&/saat önce/.test(fsAgo(Date.now()-3*3600e3)));
T_('photo name',/^ayyildiz-filo-.*\.jpg$/.test(fsShotName()));
T_('helicopter guide',typeof t2GuideHeli==='function'&&typeof t2GuideShow==='function');
console.log('v332: pass '+ok+' fail '+bad);
