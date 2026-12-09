let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.08: Uçak Tasarım Atölyesi — simgeler, numara, alt yüz; Akçe ile özel simgeler; bulutta */
playMode('career'); const P=accProfile(); P.xp=0; P.rank=0; akW().b=0; akW().sim=[];
T_('free icons',['bayrak','hilal','rozet','yildiz','ok','simsek'].every(dsOwns));
T_('special icons need Akçe',!dsOwns('kurt')&&!dsOwns('kopek')&&!dsBuy('kurt'));
akW().b=1000; T_('buy wolf',dsBuy('kurt')&&dsOwns('kurt')&&akBal()===1000-DS_AK,akBal());
T_('no double buy',!dsBuy('kurt')&&akBal()===1000-DS_AK);
T_('shark mouth only on the nose',dsIcon('kopek').yer.join()==='burun');
selectedId='kaan';
dsSet('kaan',function(d){ d.s.kuyruk={i:'bayrak',c:'#ffffff',k:1}; d.no='07'; d.alt='#8fb6d8'; });
const st=JSON.parse(stGet('ayy-tasarim')); T_('saved',st.kaan&&st.kaan.s.kuyruk.i==='bayrak'&&st.kaan.no==='07'&&st.kaan.alt==='#8fb6d8',st);
T_('belly colour goes to the livery',LIV.data.kaan&&LIV.data.kaan.alt==='#8fb6d8',LIV.data.kaan);
dsSet('kaan',function(d){ delete d.alt; }); T_('belly colour removed',!(LIV.data.kaan&&LIV.data.kaan.alt));
dsSet('kaan',function(d){ d.s={}; delete d.no; }); T_('empty design kept empty (sync)',DS.data.kaan&&!Object.keys(DS.data.kaan.s).length&&!JSON.parse(stGet('ayy-tasarim')).kaan.no);
T_('design follows the account',SYNC_KEYS.indexOf('ayy-tasarim')>=0);
T_('owned icons merge between devices (list in the wallet)',Array.isArray(akW().sim));
console.log('v308: pass '+ok+' fail '+bad);
/* V3.09 eklemeleri */
(function(){ let ok2=0,bad2=0; const T2=function(n,c,i){ if(c) ok2++; else { bad2++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i)); } };
  T2('Fabrika first, Beyaz offered free',PSCHEMES[0].id==='std'&&PSCHEMES[0].n==='Fabrika'&&PSCHEMES.some(function(s){ return s.id==='beyaz'&&s.r===0; }));
  T2('aircraft name icon',dsOwns('ad')&&dsName('kaan')==='KAAN'&&dsName('tb2')==='TB2',[dsName('kaan'),dsName('tb2')]);
  T2('painted livery drops the factory texture',/d\.color\|\|d\.camo\)\?null/.test(String(livMaterial)));
  console.log('v309: pass '+ok2+' fail '+bad2); })();
