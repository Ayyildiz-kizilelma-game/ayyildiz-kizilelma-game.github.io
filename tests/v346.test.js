let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.46: Mağaza M0 — ürünler veriden */
T_('every product valid',URUNLER.every(function(U){ return urunDogrula(U).tamam; }),URUNLER.map(function(U){ return urunDogrula(U).hatalar; }));
T_('store built from data',['reklamsiz','paket_kis','paket_deniz','paket_tarih','destekci','gece'].every(function(k){ return STORE.some(function(s){ return s.id===k; }); }));
T_("nine pack paints",PSCHEMES.filter(function(P){ return P.p&&/^paket_/.test(P.p); }).length===9);
T_('paint keeps look',(PSCHEMES.find(function(P){ return P.id==='tarih_hilal'; })||{}).liv.camo2==='#c8102e');
T_('akce price from data',akPrice('paket_kis')===900&&akPrice('gece')===1200&&akPrice('reklamsiz')===0);
T_('bundle ownership',typeof entOwns==='function');
T_('gece harekât still linked',hrmUrunAd({urun:'gece',ad:'x'})==='Gece Görev Paketi');
/* validator */
const iyi={kod:'paket_test',ad:'Test',tur:'Kaplama paketi',ne:'x',sinif:'hava',kategori:'kaplama',araclar:'hepsi',fiyat:{akce:500},varyantlar:[{id:'test_a',n:'A',liv:{color:'#112233'}}]};
T_('good record',urunDogrula(iyi,URUNLER.concat([iyi])).tamam);
const kotu=function(d){ return !urunDogrula(Object.assign({},iyi,d),URUNLER.concat([Object.assign({},iyi,d)])).tamam; };
T_('bad code',kotu({kod:'Kötü Kod'}));
T_('bad class',kotu({sinif:'uzay'}));
T_('bad colour',kotu({varyantlar:[{id:'test_b',n:'B',liv:{color:'kirmizi'}}]}));
T_('duplicate paint id',kotu({varyantlar:[{id:'kis_kar',n:'B',liv:{color:'#112233'}}]}));
T_('bad price',kotu({fiyat:{akce:-5}}));
T_('bad dates',kotu({yayin:'2027-01-10',bitis:'2026-12-01'}));
T_('duplicate code',!urunDogrula({kod:'gece',ad:'x',sinif:'genel',kategori:'gorev'},URUNLER.concat([{kod:'gece'}])).tamam);
T_('pack unknown item',!urunDogrula({kod:'pk',ad:'x',sinif:'genel',kategori:'paket',icerir:['yok_boyle']}).tamam);
/* visibility */
T_('closed hidden',!urunGorunur({durum:'kapali'}));
T_('future hidden',!urunGorunur({yayin:'2099-01-01'})&&urunGorunur({yayin:'2000-01-01'}));
T_('expired hidden',!urunGorunur({bitis:'2000-01-01'}));
/* rebuild with a closed product: hidden in store, still known and paints kept */
const L=URUNLER.map(function(U){ return U.kod==='paket_tarih'?Object.assign({},U,{durum:'kapali'}):U; }).concat([{kod:'kirik',ad:'Kırık'}]);
urunKur(L);
T_('closed not in store',!STORE.some(function(s){ return s.id==='paket_tarih'; })&&!!urunBul('paket_tarih'));
T_('closed paints remain',PSCHEMES.some(function(P){ return P.id==='tarih_hilal'; }));
T_('broken product rejected',URUN_RED.length===1&&!urunBul('kirik'));
T_('no duplicate paints',PSCHEMES.filter(function(P){ return P.id==='kis_kar'; }).length===1);
urunKur();
T_('admin report',/Ürün denetimi · 10\/10/.test(urunDenetimHtml()));
console.log('v346: pass '+ok+' fail '+bad);
