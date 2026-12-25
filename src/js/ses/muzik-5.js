/* ------------------------------------------------------------------ kültür haritalarının müzikleri (V3.51)
   Her yerin kendi duygusu var; savaş temaları burada çalmaz.
     saygi     Çanakkale ve saygı uçuşu: çok ağır, tek ney ve yaylı; boşluklar uzun (Boğaz'da Sabah, Siperde Sessizlik)
     baskent   Ankara ve Başkent gösterisi: geniş yaylı, yumuşak bakır, ağır timpani (Başkent, Kanatlar Selamda)
     anadolu   Kapadokya ve yürüyüş: ud, kudüm, uzaktan ney (Peri Bacaları, Balonlar Yükselirken)
   Hepsi oyunda üretilir; Ses Kütüphanesi'nde ayrı ayrı görünür ve kapatılabilir. */
(function(){ if(typeof M2==='undefined'||typeof MUS_T==='undefined') return; const MEL=M2_MEL;
M2.saygi=[
  {bpm:54, bars:8, tick:function(o,b,s,t,sd){ const ch=[[45,52,57],[43,50,55],[41,48,53],[40,47,52],[45,52,60],[43,50,58],[41,48,57],[40,47,56]][b]; if(s===0){ iPad(o,t,ch,sd*16,0.12,520); iBass(o,t,ch[0]-12,sd*15,0.05); }
    const L=[[[69,0,10]],[[67,2,4],[65,6,8]],[[64,0,6],[65,6,10]],[[64,0,14]],[[72,0,8],[71,8,6]],[[69,0,4],[67,4,10]],[[65,2,4],[64,6,8]],[[64,0,16]]][b]; MEL(L,s,function(m,d){ iNey(o,t,m,sd*d,0.05); }); if(b>=4&&s===0) iStr(o,t,ch[2]+12,sd*15,0.03); if(b===7&&s===8) iTaiko(o,t,0.13); }},
  {bpm:58, bars:8, tick:function(o,b,s,t,sd){ const ch=[[50,57,62],[50,57,60],[46,53,58],[45,52,57],[43,50,55],[46,53,58],[48,55,60],[45,52,61]][b]; if(s===0){ iStr(o,t,ch[1]+12,sd*16,0.03); iStr(o,t,ch[2]+12,sd*16,0.03); iPad(o,t,ch,sd*16,0.08,480); } if(s===0&&b%2===0) iTaiko(o,t,0.15); if(b>=2&&(s===0||s===8)) iPiano(o,t,ch[s?1:2]+12,sd*8,0.10); }}];
M2.baskent=[
  {bpm:76, bars:8, tick:function(o,b,s,t,sd){ const ch=[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61],[50,57,62,66],[52,59,64,67],[43,50,59,62],[45,52,57,61]][b]; if(s===0){ iPad(o,t,ch,sd*16,0.13,1100); iBass(o,t,ch[0]-12,sd*15,0.09); } if(s===0||s===8) iStr(o,t,ch[s?2:3]+12,sd*8,0.04); if(s===0) iTaiko(o,t,0.22); if(s===12&&b%2) iTaiko(o,t,0.13);
    if(b>=4) MEL([[[69,0,6],[66,6,2],[74,8,8]],[[71,0,8],[67,8,8]],[[66,0,4],[67,4,4],[69,8,8]],[[69,0,14]]][b-4],s,function(m,d){ iBrass(o,t,m,sd*d,0.038); }); }},
  {bpm:88, bars:8, tick:function(o,b,s,t,sd){ const ch=[[55,62,67,71],[50,57,62,66],[52,59,64,67],[48,55,60,64],[55,62,67,71],[47,54,62,66],[48,55,60,64],[50,57,62,69]][b]; if(s===0){ iPad(o,t,ch,sd*16,0.10,1300); iBass(o,t,ch[0]-12,sd*14,0.09); } if(s%4===0) iPluck(o,t,ch[(s/4)%4]+12,0.022,'sine'); if(s===0) iTaiko(o,t,0.18); if(b>=2&&s===0) iStr(o,t,ch[3]+12,sd*15,0.045); if(b===7&&s===8) iCym(o,t,0.05); }}];
M2.anadolu=[
  {bpm:84, bars:8, tick:function(o,b,s,t,sd){ const ch=[[45,52,57],[45,52,57],[46,53,58],[45,52,57],[43,50,55],[41,48,53],[46,53,58],[45,52,57]][b]; if(s===0) iPad(o,t,ch,sd*16,0.07,600); if(s===0||s===6||s===10) iBendir(o,t,s?0.05:0.09,s===10); MEL([[[69,0,3],[70,3,1],[73,4,4],[74,8,6]],[[73,0,2],[70,2,2],[69,4,8]],[[70,0,3],[69,3,1],[67,4,4],[65,8,6]],[[64,0,4],[65,4,2],[69,6,8]],[[67,0,4],[69,4,2],[70,6,6]],[[69,0,2],[67,2,2],[65,4,8]],[[67,0,3],[65,3,1],[64,4,8]],[[69,0,12]]][b],s,function(m,d){ iPluck(o,t,m-12,0.05,'tri'); }); if(b>=4&&s===0) iNey(o,t,ch[2]+12,sd*14,0.025); }},
  {bpm:66, bars:8, tick:function(o,b,s,t,sd){ const ch=[[50,57,62,66],[52,59,64,67],[45,52,57,61],[47,54,59,62],[43,50,55,59],[50,57,62,66],[52,59,64,67],[45,52,57,64]][b]; if(s===0){ iPad(o,t,ch.slice(1),sd*16,0.11,900); iStr(o,t,ch[3]+12,sd*15,0.028); } if(s%4===0) iPiano(o,t,ch[(s/4+b)%4]+12,sd*6,0.11); if(b%4===3&&s===8) iNey(o,t,ch[2]+12,sd*8,0.03); }}];
const YENI=[['saygi','Saygı (Çanakkale)',['Boğaz\'da Sabah','Siperde Sessizlik'],'Çanakkale haritası ve Şehitlere saygı uçuşu'],['baskent','Başkent (Ankara)',['Başkent','Kanatlar Selamda'],'Ankara haritası ve Başkent gösterisi'],['anadolu','Anadolu gezisi',['Peri Bacaları','Balonlar Yükselirken'],'Kapadokya haritası ve kültür gezileri']];
YENI.forEach(function(a){ const n=a[0]; MUS_T[n]={n:a[1],bpm:M2[n][0].bpm,bars:8,once:false,tick:function(o,b,s,t,sd){ const V=M2[n][MUS.v2&&MUS.v2[n]||0]||M2[n][0]; return V.tick(o,b,s,t,sd); }}; MUS_REST[n]=[35,80]; MUS_LEN[n]=[80,130]; MKU.names[n]=a[2]; MKU.desc[n]=a[3]; MKU.def[n]=[0,1];
  a[2].forEach(function(nm,k){ const id='mus_'+n+'_'+k; if(SNDI[id]) return; const d={id:id,cat:'muzik',n:nm,d:a[3],bus:'music',music:n,mk:k}; SND_DEFS.push(d); SNDI[id]=d; }); });
const YER={canakkale:'saygi',ankara:'baskent',kapadokya:'anadolu'};
musWanted=HOOK.wrap('musWanted','ses/muzik-5#_m5',function(next){ return function(){ if(SETTINGS.music!==false&&(state==='play'||state==='walk'||state==='paused')&&HARITA.id!=='ada'){ const n=YER[HARITA.id]||'anadolu'; return HARITA.giris?n:musPhrase(n); } return next.apply(this,arguments); }; },musWanted);
})();
