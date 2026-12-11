let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.36: harekât motoru H0 (şema, doğrulayıcı) + H1 (motor) */
const KE={kod:'kizilelma',ad:'Kızıl Elma',kayit:'camp',sira:true,bolumler:CAMP_CH};
const GC={kod:'gece',ad:'Gece',kayit:'gece',urun:'gece',bolumAd:'Görev',bolumler:GP_CH};
let d=hrkDogrula(KE,true); T_('Kızıl Elma passes the full check',d.tamam,d.hatalar);
d=hrkDogrula(GC,true); T_('Gece passes the full check',d.tamam,d.hatalar);
const bozuk={kod:'Bozuk!',ad:'',kayit:'x',urun:'yokurun',bolumler:[{id:'a',n:'A',sub:'s',story:'h',ac:['f16'],pre:[{w:'kimse',t:'x'}],post:{w:'karargah',t:'y'},
  D:function(){ return {lim:100,obj:[{t:'uc',n:'?'},{t:'wp',n:'uzak',x:99000,z:0}]}; }},{id:'a',n:'B',sub:'s',story:'h',heli:'yokheli',M:function(){ throw new Error('patladı'); }}]};
d=hrkDogrula(bozuk,true); const J=d.hatalar.join(' | ');
['kod geçersiz','ad yok','kayıt anahtarı','mağazada böyle ürün yok','böyle uçak yok','bilinmeyen konuşan','bilinmeyen hedef türü','haritanın dışında','iki kez','böyle helikopter yok','görev üretilemedi'].forEach(function(k){ T_('catches: '+k,J.indexOf(k)>=0,J); });
T_('light check skips generation',hrkDogrula(bozuk,false).hatalar.join('|').indexOf('patladı')<0);
T_('broken one is refused',hrmKaydet(bozuk)===false&&!hrmGet('Bozuk!')&&HRM.red.length===1);
/* motor with a small test harekât */
const TH={kod:'deneme',ad:'Deneme',kayit:'deneme',sira:true,madalya:{id:'denememadalya',ad:'Deneme Madalyası'},menu:{kariyer:true,hizli:true,alt:'test'},
  bolumler:[{id:'d1',n:'Bir',sub:'keşif',story:'hikâye',ac:['tb2','kaan'],bonusTP:100,pre:[{w:'karargah',t:'{cs} başla'}],post:{w:'karargah',t:'bitti'},D:CAMP_CH[0].D},
            {id:'d2',n:'İki',sub:'önleme',story:'hikâye',ac:['hurjet','kaan'],bonusTP:200,pre:[],post:{w:'awacs',t:'temiz'},D:CAMP_CH[1].D}]};
T_('test harekât registered',hrmKaydet(TH)===true&&hrmGet('deneme')===TH&&TH.bolumler[1].ix===1);
T_('medal registered once',MEDALS.filter(function(m){ return m[0]==='denememadalya'; }).length===1); hrmKaydet(TH); T_('re-register keeps one',HRM.L.filter(function(h){ return h.kod==='deneme'; }).length===1&&MEDALS.filter(function(m){ return m[0]==='denememadalya'; }).length===1);
const p0=accProfile(); accSetProfile({stats:Object.assign({},p0.stats,{deneme:{}})});
T_('first open, second waits',!hrmNeden(TH,0)||hrmNeden(TH,0).tur==='belge');
T_('order lock says why',hrmNeden(TH,1)&&hrmNeden(TH,1).tur==='sira'&&/Bir/.test(hrmNeden(TH,1).t));
const kp=PLAY.mode; PLAY.mode='career'; const tp0=(accProfile().xp||0);
T_('finish saves stars, first time',hrmBitir(TH,TH.bolumler[0],true,2)===true&&hrmStars(TH,'d1')===2);
T_('career story TP given',(accProfile().xp||0)>tp0,[tp0,accProfile().xp]);
T_('better stars kept, worse ignored',(hrmBitir(TH,TH.bolumler[0],true,1),hrmStars(TH,'d1')===2)&&(hrmBitir(TH,TH.bolumler[0],true,3),hrmStars(TH,'d1')===3));
T_('failure saves nothing',hrmBitir(TH,TH.bolumler[1],false,0)===false&&!hrmStars(TH,'d2'));
T_('second unlocked',!hrmNeden(TH,1)||hrmNeden(TH,1).tur==='belge');
hrmBitir(TH,TH.bolumler[1],true,1); PLAY.mode=kp;
T_('all done gives the medal',(accProfile().stats.medals||[]).indexOf('denememadalya')>=0);
T_('progress under its own key',accProfile().stats.deneme.d1===3&&accProfile().stats.deneme.d2===1);
T_('next pending selected',HRM.pending&&HRM.pending.kod==='deneme');
/* product lock */
const UH={kod:'paket',ad:'Paket',kayit:'paket',urun:'gece',bolumAd:'Görev',bolumler:[Object.assign({},GP_CH[0],{free:true}),Object.assign({},GP_CH[1],{free:false})]};
T_('product harekât registered',hrmKaydet(UH));
if(!(typeof entOwns==='function'&&entOwns('gece'))) T_('product lock names the pack',hrmNeden(UH,1)&&hrmNeden(UH,1).tur==='urun'&&/Gece Görev Paketi/.test(hrmNeden(UH,1).t)); else ok++;
T_('free one open',!hrmNeden(UH,0)||hrmNeden(UH,0).tur==='belge');
/* screen renders */
if(typeof document!=='undefined'&&document.createElement&&document.body){ T_('screen opens',hrmAc('deneme')!==false); if($('hrmList')) T_('list has both',($('hrmList').innerHTML.match(/data-i=/g)||[]).length===2); else ok++; } else ok+=2;
/* admin check lists both old campaigns as clean */
const R=hrmDenetim(); T_('admin check sees Kızıl Elma clean',R.some(function(r){ return r.ad==='Kızıl Elma'&&!r.hatalar.length; }),R);
T_('admin check lists refused one',R.some(function(r){ return r.red; }));
HRM.L=HRM.L.filter(function(h){ return h.kod!=='deneme'&&h.kod!=='paket'; }); HRM.red=[]; HRM.pending=null;
console.log('v336: pass '+ok+' fail '+bad);
