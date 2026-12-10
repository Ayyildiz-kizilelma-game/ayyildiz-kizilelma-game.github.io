let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.24: Müze Mağaza — araç şeridi, kamera turu, kamera salonun içinde */
T_('strip lists for every kind',['air','sea','land'].every(function(k){ return mzList(k).length>0; }));
T_('air strip follows the hall list',mzList('air').every(function(x){ return MZ_AIR.indexOf(x[0])>=0; }));
T_('tour starts and ends at the platform',mzFlyW(0)===0&&mzFlyW(MZ_FLY.go+0.1)===1&&mzFlyW(MZ_FLY.end)===0);
T_('tour weight stays in 0..1',[0.1,0.5,0.9,1.7,2.0,2.4,3.9,4.4].every(function(t){ const w=mzFlyW(t); return w>=0&&w<=1; }));
T_('go without a built hall does nothing',(function(){ const b=MZ.built; MZ.built=false; mzGo('air','hurjet'); const r=!MZ.fly; MZ.built=b; return r; })());
console.log('v324: pass '+ok+' fail '+bad);
