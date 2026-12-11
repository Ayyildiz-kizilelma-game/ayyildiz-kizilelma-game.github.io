let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.47: Mağaza M2 — gemi ve kara aracı boyaları */
T_('all products valid',URUNLER.every(function(U){ return urunDogrula(U).tamam; }),URUNLER.filter(function(U){ return !urunDogrula(U).tamam; }).map(function(U){ return [U.kod,urunDogrula(U).hatalar]; }));
T_('vehicle paints separate',VSCHEMES.length===12&&!PSCHEMES.some(function(P){ return /^(kara|gemi)_/.test(P.id); }));
T_('classes',VSCHEMES.filter(function(P){ return P.cls==='kara'; }).length===6&&VSCHEMES.filter(function(P){ return P.cls==='deniz'; }).length===6);
T_('land list',vbBoyalar('altay').length===6&&vbBoyalar('istif').every(function(P){ return P.cls==='deniz'; })&&vbBoyalar('yok').length===0);
T_('air tab has no vehicle packs',!mzProducts('air','ot').some(function(it){ return it.s.sinif==='kara'||it.s.sinif==='deniz'; })&&!mzProducts('air','pk').some(function(it){ return /kara|gemi/.test(it.id); }));
T_('land tab products',mzProducts('land','pk').length===2&&mzProducts('land','tb').length===6&&mzProducts('sea','pk').length===2);
T_('akce price',akPrice('paket_kara_kamuflaj')===900&&akPrice('paket_gemi_desen')===900);
T_('genel kaplama rejected',!urunDogrula({kod:'x_k',ad:'x',sinif:'genel',kategori:'kaplama',araclar:'hepsi',varyantlar:[{id:'x_a',n:'a',liv:{color:'#111111'}}],fiyat:{akce:1}}).tamam);
/* ownership and selection */
const kA=akW().b, kV=JSON.stringify(VPAINT);
Object.keys(VPAINT).forEach(function(k){ delete VPAINT[k]; });
T_('not owned → no set',vbSet('altay','kara_orman')===false&&!VPAINT.altay);
akW().b=5000; T_('buy single vehicle paint',akBuyPaint('kara_orman')===true&&akW().b===5000-AK_BOYA);
T_('owned → set',vbSet('altay','kara_orman')===true&&VPAINT.altay==='kara_orman'&&vbSecili('altay').id==='kara_orman');
T_('other vehicle unaffected',!vbSecili('pars'));
T_('ship paint not for tank',vbSet('altay','gemi_ege')===false);
T_('factory clears',vbSet('altay','std')===true&&!VPAINT.altay);
/* boyanın parçalara sürülmesi tarayıcıda denendi (test ortamındaki THREE taklit: alan ve renk hesaplanmaz) */
T_('painter exists',typeof vbUygula==='function'&&typeof vbDoku==='function');
akW().b=kA; Object.keys(VPAINT).forEach(function(k){ delete VPAINT[k]; }); Object.assign(VPAINT,JSON.parse(kV));
console.log('v347: pass '+ok+' fail '+bad);
