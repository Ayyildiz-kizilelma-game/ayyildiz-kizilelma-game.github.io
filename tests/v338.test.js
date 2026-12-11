let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.38: Harekâtlar sayfası (H3) */
titleAct('back'); titleAct('careerMenu'); let h=$('cNav').innerHTML;
T_('career: one Harekâtlar row',h.indexOf('data-act="c_harekat"')>=0&&h.indexOf('data-act="c_camp"')<0&&h.indexOf('data-act="c_gece"')<0);
T_('Harekâtlar row first, before Harekât Kartı',h.indexOf('c_harekat')<h.indexOf('c_missions')&&(h.indexOf('c_sezon')<0||h.indexOf('c_harekat')<h.indexOf('c_sezon')));
titleAct('back'); titleAct('start'); h=$('cNav').innerHTML;
T_('quick: Harekâtlar row instead of Gece',h.indexOf('data-act="q_harekat"')>=0&&h.indexOf('data-act="q_gece"')<0); titleAct('back');
const p=accProfile(), keep=JSON.stringify(p.stats||{});
accSetProfile({stats:Object.assign({},p.stats,{camp:{k1:3,k2:2,k3:2},gece:{}})});
const KE=hrmGet('kizilelma'), GE=hrmGet('gece');
T_('next chapter for Kızıl Elma is 4',hrlSonraki(KE).i===3&&!hrlSonraki(KE).bitti);
playMode('career'); let k=hrlKart(KE); T_('card says continue at chapter 4',/Devam: Bölüm 4 · Enkaz Altında/.test(k),k);
T_('card shows progress and stars',/3 \/ 8 bölüm · 7 \/ 24 ★/.test(k));
k=hrlKart(GE); T_('Gece card starts at 1',/Başla: Görev 1/.test(k)&&/İlk görev ücretsiz|Paket sende/.test(k),k);
playMode('quick'); T_('Kızıl Elma card off in quick play',/Kariyer'de oynanır/.test(hrlKart(KE))&&!/Kariyer'de oynanır/.test(hrlKart(GE))); playMode('career');
const all={}; CAMP_CH.forEach(function(c){ all[c.id]=2; }); accSetProfile({stats:Object.assign({},accProfile().stats,{camp:all})});
T_('finished harekât says so',hrlSonraki(KE).bitti&&/Tamamlandı/.test(hrlKart(KE)));
T_('totals',hrlToplam().N===13&&hrlToplam().n===8,hrlToplam());
T_('new harekât appears by itself',(function(){ const TH={kod:'deneme3',ad:'Deneme',kayit:'deneme3',bolumler:[Object.assign({},CAMP_CH[0],{id:'x1'})]}; hrmKaydet(TH); const r=HRM.L.map(hrlKart).join('').indexOf('data-kod="deneme3"')>=0; HRM.L=HRM.L.filter(function(x){ return x!==TH; }); return r; })());
T_('education row lists school and licences',/data-act="c_school"/.test(hrlEgitim())&&/data-act="c_lic"/.test(hrlEgitim()));
T_('school count uses all lessons',hrlEgitim().indexOf(' / '+LESSONS.length+' ders')>=0);
T_('per-harekât menu rows suppressed',HRM.liste===true);
T_('old direct entries still work',typeof titleAct==='function'&&!!NAV_D.c_gece&&!!NAV_D.c_camp);
T_('back from a harekât returns to the page',(HRM.donus='liste',state==='menu'?hrlGeriDon()===true:true)); HRM.donus=null; hrlKapat();
accSetProfile({stats:JSON.parse(keep)});
console.log('v338: pass '+ok+' fail '+bad);
