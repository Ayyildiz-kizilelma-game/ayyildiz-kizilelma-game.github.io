let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.23: Müze Mağaza — salon, platform, ürün listeleri, fiyat ve sahiplik */
const pk=mzProducts('air','pk'), tb=mzProducts('air','tb'), ot=mzProducts('air','ot');
T_('packs listed',pk.length>=3&&pk.every(function(x){ return x.t==='pk'&&PSCHEMES.some(function(P){ return P.p===x.id; }); }),pk.map(function(x){ return x.id; }));
T_('single paints are pack paints',tb.length>0&&tb.every(function(x){ return !!x.P.p; }));
T_('other items are not paint packs',ot.every(function(x){ return !PSCHEMES.some(function(P){ return P.p===x.id; }); }));
T_('every STORE item appears once',pk.length+ot.length+mzProducts('sea','pk').length+mzProducts('land','pk').length===STORE.length);
T_('ships and land have their own products (M2, V3.47)',mzProducts('sea','pk').length===2&&mzProducts('land','pk').length===2);
T_('pack price in Akçe',mzPrice({t:'pk',id:'paket_kis'})===AK_FIYAT.paket_kis);
T_('single paint price',mzPrice(tb[0])===AK_BOYA);
T_('ownership follows entitlement',mzOwns({t:'pk',id:'paket_kis'})===entOwns('paket_kis'));
T_('price label when not owned',entOwns('paket_kis')||/mzak/.test(mzPriceHtml(pk[0])));
T_('air list has KAAN and Hürjet',MZ_AIR.indexOf('kaan')>=0&&MZ_AIR.indexOf('hurjet')>=0);
T_('land and sea lists have builders',MZ_LAND.concat(MZ_SEA).every(function(r){ return typeof r[2]==='function'; }));
T_('camera presets',['air','land','sea','hall'].every(function(k){ return MZ_VIEW[k]&&MZ_VIEW[k].dist>0; }));
T_('store opens the hall from the menu',HOOK.fns.magOpen.layers.some(function(L){ return L.id==='ekran/muze-magaza#_mzMag'; }));
T_('hall renders instead of the world',HOOK.fns.renderFrame.layers.some(function(L){ return L.id==='ekran/muze-magaza#_mzRF'; }));
const keep=SETTINGS.mzOff; SETTINGS.mzOff=true; T_('switch-off falls back to the old store',mzOff()===true); SETTINGS.mzOff=keep;
console.log('v323: pass '+ok+' fail '+bad);
