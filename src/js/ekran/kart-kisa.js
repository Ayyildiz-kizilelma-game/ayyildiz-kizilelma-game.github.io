/* ------------------------------------------------------------------ menu card: one short line, the rest on request (V3.22)
   Player request (phone photo): the right-hand description card covered a third of the screen. Chosen design: K3-b + K3-c.
   • The card is a slim row: kind, title, one short line and the button on the right (the aircraft stays in view).
   • The short line is written for each section (NAV_S); sections without one use the first sentence, shortened.
   • "Devamı ▾" opens the full text (and the rank / TP chips) inside the card; "Daha az ▴" closes it. The card stays
     open while the player moves between sections, until closed. */
const NAV_S={start:'Kariyerden bağımsız: hemen uç, gez ya da savaş.', q_free:'Adayı serbestçe keşfet; bütün uçaklar açık.',
  q_walk:'Yürü, araçlara bin, araç çağır.', q_hangar:'Bütün uçak, helikopter ve boyaları dene.', careerMenu:'Er\'den Orgeneral\'e: görev yap, rütbe kazan.',
  c_missions:'Rütbene göre açılan görevler ve yarışlar.', c_school:'Uçuş okulu: dersleri geç, sertifika kazan.', c_walk:'Adayı gez; uçuş ve keşif TP kazandırır.',
  c_hangar:'Rütbenle açılan uçaklar, araçlar ve boyalar.', back:'Bir önceki menüye dön.', store:'Kaplamalar, görev paketleri, reklamsız oyun.',
  notes:'Son sürümlerde neler değişti.', c_filo:'30 kişiye kadar filo kur, haftalık TP yarışına katıl.', c_gece:'Beş gece görevi: gece görüş ve termal kamera.',
  q_gece:'Beş gece görevi: gece görüş ve termal kamera.', c_camp:'Sekiz bölümlük hikâyeli harekât.', q_camp:'Sekiz bölümlük hikâyeli harekât.',
  guide:'Her özellik tek ekranda: ne yapar, nasıl açılır.', c_sezon:'Sezon ilerlemesi: kazandığın TP ödül getirir.', c_lic:'Araç belgeleri: hangi araca binebileceğin.',
  c_rank:'Haftanın ve tüm zamanların en iyi pilotları.'};
const KK={open:false};
function kkShort(act,full){ if(NAV_S[act]) return NAV_S[act]; const s=String(full||'').split(/(?<=[.!?])\s|[:;]\s/)[0]||''; if(s.length<=60) return s.replace(/[.]$/,'');
  const cut=s.slice(0,58); return cut.slice(0,Math.max(20,cut.lastIndexOf(' ')))+'…'; }
function kkApply(act){ const el=$('cDet'), d=$('cdD'); if(!el||!d) return; const full=d.textContent||'', sh=kkShort(act,full);
  el.classList.add('kk'); let s=$('cdS'); if(!s){ s=document.createElement('p'); s.id='cdS'; s.className='s'; d.parentNode.insertBefore(s,d); }
  s.textContent=sh; let m=$('cdMore'); if(!m){ m=document.createElement('button'); m.type='button'; m.id='cdMore'; m.className='more'; el.appendChild(m);
    m.addEventListener('click',function(e){ e.stopPropagation(); KK.open=!KK.open; kkOpen(); }); }
  const extra=full.replace(/[….\s]+$/,'')!==sh.replace(/[….\s]+$/,'')||(($('cdC')||{}).children||[]).length>0;
  m.classList.toggle('hidden',!extra); kkOpen(); }
function kkOpen(){ const el=$('cDet'), m=$('cdMore'); if(!el||!m) return; el.classList.toggle('open',KK.open); m.textContent=KK.open?'Daha az ▴':'Devamı ▾'; m.setAttribute('aria-expanded',KK.open?'true':'false'); }
titleDetail=HOOK.wrap('titleDetail','ekran/kart-kisa#_kkDetail',function(next){ return function(act){ const r=next(act); try{ kkApply(act); }catch(e){} return r; }; },titleDetail);
