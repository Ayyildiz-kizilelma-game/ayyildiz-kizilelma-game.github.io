/* ------------------------------------------------------------------ V3.38: Harekât motoru H3 — Harekâtlar sayfası
   Burak'ın isteği: "Harekâtlar adlı yeni bir sayfa olacak, burada tüm harekâtlar olacak ve yeni eklenecekler de olacak."
   • Kariyer menüsünde Kızıl Elma ve Gece satırlarının yerine tek satır: HAREKÂTLAR (Hızlı Oyun'da da Gece'nin yerine).
   • Sayfada motora kaydedilen her harekât bir kart: ilerleme çubuğu, yıldız, "Başla / Devam: Bölüm 4 · Enkaz Altında /
     Tamamlandı". Yeni bir harekât kaydedilince (hrmKaydet) kendiliğinden burada çıkar; sonda bir "Yakında" kartı durur.
   • Altında ayrı bir sıra: Eğitim ve belgeler (Uçuş okulu dersleri, Ehliyet ve Sertifikalar), ilerlemeleriyle (yalnız Kariyer).
   • Karta dokununca harekâtın kendi ekranı açılır; oradan "← Geri" bu sayfaya döner. Eski menü kimlikleri (c_camp, c_gece,
     q_gece) ve doğrudan açan yerler (Üs ekranındaki duyuru, Görevler ekranı) çalışmaya devam eder. */
const HRL={yakinda:[{ad:'Mavi Vatan',alt:'Deniz harekâtı',ne:'Fırkateyn, SİHA ve deniz devriyesiyle açık deniz harekâtı.'}]};
HRM.liste=true;   /* motor menüye harekât başına satır koymaz; tek satır bu sayfaya açılır */
const HRL_RENK={kizilelma:'#e30a17',gece:'#6fb6ff'};
function hrlRenk(H){ return H.renk||HRL_RENK[H.kod]||'#ffb347'; }
function hrlSonraki(H){ const N=H.bolumler.length; if(hrmDoneN(H)===N) return {i:N-1,bitti:true};
  let i=H.bolumler.findIndex(function(c,k){ const w=hrmNeden(H,k); return (!w||w.tur==='belge')&&!hrmStars(H,c.id); }); if(i<0) i=H.bolumler.findIndex(function(c){ return !hrmStars(H,c.id); });
  return {i:Math.max(0,i),bitti:false}; }
function hrlKilitliMod(H){ return typeof PLAY!=='undefined'&&PLAY.mode!=='career'&&H.menu&&!H.menu.hizli; }
function hrlKart(H){ const N=H.bolumler.length, n=hrmDoneN(H), st=hrmStarN(H), s=hrlSonraki(H), c=H.bolumler[s.i], ba=(H.bolumAd||'Bölüm'), mod=hrlKilitliMod(H);
  const ic=(H.menu&&H.menu.ikonAd&&NAV_IC[H.menu.ikonAd])||NAV_IC.camp;
  const w=hrmNeden(H,s.i), dugme=mod?'Kariyer\'de oynanır':(!s.bitti&&w&&w.tur==='urun')?(H.ikonKilit||'🔒')+' '+ba+' '+(s.i+1)+' paketle açılır':s.bitti?'✓ Tamamlandı · tekrar oyna':(n?'▶ Devam: ':'▶ Başla: ')+ba+' '+(s.i+1)+' · '+c.n;
  const etiket=[]; if(H.ortam&&H.ortam.gece) etiket.push('🌙 Gece'); if(H.urun) etiket.push(hrmOwns(H)?'✓ Paket sende':'İlk '+ba.toLocaleLowerCase('tr')+' ücretsiz'); if(H.sira) etiket.push('Bölümler sırayla açılır'); if(H.madalya) etiket.push('🎖 '+H.madalya.ad);
  return '<button type="button" class="hrlk'+(mod?' off':'')+(s.bitti?' done':'')+'" data-kod="'+H.kod+'" data-i="'+s.i+'" style="--hc:'+hrlRenk(H)+'">'+
    '<svg class="hrlic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">'+ic+'</svg>'+
    '<span class="hrlu">'+(H.ust||'HAREKÂT')+'</span><b class="hrla">'+H.ad+'</b>'+
    '<span class="hrlm">'+n+' / '+N+' '+ba.toLocaleLowerCase('tr')+' · '+st+' / '+N*3+' ★</span><span class="cbar"><i style="width:'+Math.round(n/N*100)+'%"></i></span>'+
    '<span class="hrle">'+etiket.map(function(t){ return '<i>'+t+'</i>'; }).join('')+'</span><span class="hrld">'+dugme+'</span></button>'; }
function hrlYakinda(y){ return '<div class="hrlk soon" aria-disabled="true"><span class="hrlu">YAKINDA</span><b class="hrla">'+y.ad+'</b><span class="hrlm">'+y.alt+'</span><span class="hrlne">'+y.ne+'</span></div>'; }
function hrlEgitim(){ const L=[];
  const okul=typeof schDone==='function'?schDone():0, dn=(typeof LESSONS!=='undefined'?LESSONS.length:8);
  L.push('<button type="button" class="hrlk ed" data-act="c_school" style="--hc:#7dffb0"><svg class="hrlic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">'+(NAV_IC.school||'')+'</svg><span class="hrlu">UÇUŞ OKULU</span><b class="hrla">Eğitim</b><span class="hrlm">'+okul+' / '+dn+' ders</span><span class="cbar"><i style="width:'+Math.round(Math.min(1,okul/dn)*100)+'%"></i></span><span class="hrld">'+(okul>=dn?'✓ Bütün dersler geçildi':'▶ Sıradaki derse geç')+'</span></button>');
  if(typeof LIC2_ORDER!=='undefined'&&typeof licProfile==='function'){ const n=Object.keys(licProfile().lic2||{}).filter(function(k){ return LIC2[k]; }).length, N=LIC2_ORDER.length;
    L.push('<button type="button" class="hrlk ed" data-act="c_lic" style="--hc:#ffd27a"><svg class="hrlic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">'+(NAV_IC.lic||'')+'</svg><span class="hrlu">BELGELER</span><b class="hrla">Ehliyet ve Sertifikalar</b><span class="hrlm">'+n+' / '+N+' belge</span><span class="cbar"><i style="width:'+Math.round(n/N*100)+'%"></i></span><span class="hrld">'+(n>=N?'✓ Bütün belgeler alındı':'▶ Sınava gir')+'</span></button>'); }
  return L.join(''); }
function hrlUI(){ let el=$('hrlUI'); if(el||!document.createElement) return el;
  el=document.createElement('div'); el.id='hrlUI'; el.className='modal fs hidden campui hrlui';
  el.innerHTML='<button class="btn back" id="btnHrlX" type="button">← Geri</button><div class="campwrap"><header class="camphd"><p class="k">KARİYER</p><h2>HAREKÂTLAR</h2><p class="csum" id="hrlSum"></p><div class="cbar"><i id="hrlBar"></i></div></header>'+
    '<section class="hrlsec"><h3>Harekâtlar</h3><div class="hrlgrid" id="hrlList"></div></section><section class="hrlsec" id="hrlEdS"><h3>Eğitim ve belgeler</h3><div class="hrlgrid" id="hrlEd"></div></section></div>';
  document.body.appendChild(el); MODALS.push('hrlUI');
  el.addEventListener('click',function(e){ const b=e.target.closest('button.hrlk'); if(!b) return;
    if(b.dataset.act){ const a=b.dataset.act; hrlKapat(); HRM.donus=null; titleAct(a); return; }
    const H=hrmGet(b.dataset.kod); if(!H) return;
    if(hrlKilitliMod(H)){ toast(H.ad+' Kariyer\'de oynanır: Kariyer → Harekâtlar','#ffc24a'); return; }
    hrlKapat(); hrmAc(H.kod,+b.dataset.i); HRM.donus='liste'; });
  el.querySelector('#btnHrlX').addEventListener('click',function(){ hrlKapat(); HRM.donus=null; if(state==='menu') refreshTitle(); });
  return el; }
function hrlToplam(){ let n=0,N=0,st=0; HRM.L.forEach(function(H){ n+=hrmDoneN(H); N+=H.bolumler.length; st+=hrmStarN(H); }); return {n:n,N:N,st:st}; }
function hrlCiz(){ if(!$('hrlList')) return; const T=hrlToplam();
  $('hrlSum').textContent=HRM.L.length+' harekât · '+T.n+' / '+T.N+' bölüm · '+T.st+' / '+T.N*3+' ★'; $('hrlBar').style.width=(T.N?Math.round(T.n/T.N*100):0)+'%';
  $('hrlList').innerHTML=HRM.L.map(hrlKart).join('')+HRL.yakinda.map(hrlYakinda).join('');
  const kar=typeof PLAY==='undefined'||PLAY.mode==='career'; $('hrlEdS').classList.toggle('hidden',!kar); $('hrlEd').innerHTML=kar?hrlEgitim():''; }
function hrlAc(){ const el=hrlUI(); if(!el) return false; closeModals(); HRM.donus=null; hrlCiz(); el.classList.remove('hidden'); return true; }
function hrlKapat(){ const el=$('hrlUI'); if(el) el.classList.add('hidden'); }
/* harekât ekranından "← Geri": sayfadan açıldıysa sayfaya dön (motordaki Geri düğmesi bunu sorar) */
function hrlGeriDon(){ if(HRM.donus==='liste'&&state==='menu'){ hrlAc(); return true; } return false; }
/* ---- menü: tek satır */
NAV_IC.harekat='<path d="M3 20l5-11 4 6 3-4 6 9z"/><path d="M12 4v5M10 5.5h4"/>';
NAV_D.c_harekat=['KARİYER','Harekâtlar','Bütün harekâtlar tek sayfada: Kızıl Elma, Gece Görev Paketi ve yenileri. Her kartta ilerleme, yıldız ve kaldığın bölüm; altında eğitim ve belgeler.',[],'Harekâtları aç'];
NAV_D.q_harekat=['HIZLI OYUN','Harekâtlar','Hızlı oyunda oynanabilen harekâtlar (Gece Görev Paketi). Hızlı oyunda TP kazanılmaz, yıldızlar kaydedilir.',[],'Harekâtları aç'];
if(typeof NAV_S!=='undefined'){ NAV_S.c_harekat='Bütün harekâtlar, eğitim ve belgeler tek sayfada.'; NAV_S.q_harekat='Hızlı oyunda oynanabilen harekâtlar.'; }
navRender=HOOK.wrap('navRender','harekat/harekatlar#_hrlNav',function(next){ return function(){ next.apply(this,arguments); const el=$('cNav'); if(!el||!HRM.L.length) return; const h=el.innerHTML;
  let act=null, k=-1; if(NAV.level==='career'){ act='c_harekat'; k=h.indexOf('data-act="c_sezon"'); if(k<0) k=h.indexOf('data-act="c_missions"'); }
  else if(NAV.level==='start'&&HRM.L.some(function(H){ return H.menu&&H.menu.hizli; })){ act='q_harekat'; k=h.indexOf('data-act="back"'); } else return;
  if(k<0||h.indexOf('data-act="'+act+'"')>=0) return; const j=h.lastIndexOf('<button',k), T=hrlToplam();
  el.innerHTML=h.slice(0,j)+navBtn(act,'Harekâtlar',HRM.L.length+' harekât · '+T.n+' / '+T.N+' bölüm','harekat')+h.slice(j); tFocus=Math.min(tFocus,Math.max(0,titleItems().length-1)); titleFocus(tFocus); }; },navRender);
titleAct=HOOK.wrap('titleAct','harekat/harekatlar#_hrlAct',function(next){ return function(act){
  if(state==='menu'&&(act==='c_harekat'||act==='q_harekat')){ playMode(act==='c_harekat'?'career':'quick'); return hrlAc(); }
  return next.apply(this,arguments); }; },titleAct);
