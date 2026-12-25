/* ------------------------------------------------------------------ filo ekranı: beş sekme (V3.50, Burak'ın seçimi: "Alt sekmeler")
   Eskiden 18 pilot, diziliş, üs, düzenle, ortam, kupa, görünüm, uçuş, davet ve işlemler tek şeritteydi; başlık ve hafta kutusu da
   hep açıktı. Şimdi ekranda yalnız filo adı, haftalık puan ve alttaki sekmeler durur; bir seferde tek bölüm açılır:
   Pilotlar (uçak seç, diziliş) · Hafta (hedef, sıralama, kupalar) · Üs (geliştir, düzenle, ortam, görünüm) · Etkinlik (ortak uçuş,
   duyuru) · Filo (davet, işlemler, fotoğraf). Açık sekmeye bir daha dokununca apron tamamen boş kalır.
   Düğmeler eski düğmelerdir (aynı data- özellikleri), yalnız gruplanır: yeni eklenenler de doğru sekmeye düşer. */
const FSK={ac:'pilot', L:[['pilot','👥','Pilotlar'],['hafta','🏆','Hafta'],['us','🏗','Üs'],['etkinlik','🛫','Etkinlik'],['filo','⚙','Filo']]};
function fskGrup(b){ const d=b.dataset||{}; if(d.i!=null||b.classList.contains('fsdz')) return 'pilot'; if(d.fs==='kupa') return 'hafta'; if(d.us||d.ud||d.or||d.fs==='renk') return 'us'; if(d.ou) return 'etkinlik'; return 'filo'; }
function fskAc(k){ FSK.ac=FSK.ac===k?null:k; if(typeof fsPanel==='function') fsPanel(null); if(FS.focusI!=null&&FSK.ac!=='pilot') fsFocus(null); fskUygula(); }
function fskUygula(){ const el=FS.ui, S=el&&el.querySelector('#fsSt'); if(!S||!S.children) return; el.classList.add('fsk'); FSK.L.forEach(function(t){ el.classList.toggle('fsk-'+t[0],FSK.ac===t[0]); }); el.classList.toggle('fsk-bos',!FSK.ac);
  let n=0; Array.prototype.forEach.call(S.children,function(b){ const on=fskGrup(b)===FSK.ac; b.classList.toggle('fskgiz',!on); if(on) n++; }); S.classList.toggle('fskbos',!n&&FSK.ac!=='hafta');
  let T=el.querySelector('#fsSek'); if(!T){ T=document.createElement('div'); T.id='fsSek'; T.className='fssek'; T.setAttribute('role','tablist'); T.setAttribute('aria-label','Filo bölümleri'); el.appendChild(T); T.addEventListener('click',function(e){ const b=e.target.closest('button[data-sek]'); if(b) fskAc(b.dataset.sek); }); }
  const usok=!!S.querySelector('.usok'); T.innerHTML=FSK.L.map(function(t){ const on=FSK.ac===t[0]; return '<button type="button" role="tab" data-sek="'+t[0]+'" aria-selected="'+on+'" class="'+(on?'on':'')+'"><i>'+t[1]+'</i><b>'+t[2]+'</b>'+(t[0]==='us'&&usok?'<u title="Geliştirme hazır"></u>':'')+'</button>'; }).join('');
  const F=FL.fleet||{}; let N=el.querySelector('#fsNot'); if(!N){ N=document.createElement('div'); N.id='fsNot'; N.className='fsnotk'; el.appendChild(N); }
  const ok=FSK.ac==='etkinlik'; N.classList.toggle('hidden',!ok); if(ok) N.innerHTML='<b>Etkinlikler</b><p>'+(F.duyuru?'📣 '+fsEsc(F.duyuru):'Henüz duyuru yok.')+'</p><small>'+(fsCanColor()?'Ortak uçuş kurunca saat gelmeden 15 dakika önce apronda geri sayım başlar ve gösteri kolu geçer.':'Komutan ortak uçuş kurunca burada görünür; "Katıl" ile aynı odaya girersin.')+'</small>'; }
fsStrip=HOOK.wrap('fsStrip','ekran/filo-sekme#_fsk',function(next){ return function(){ const S=FS.ui&&FS.ui.querySelector('#fsSt'), sc=S?S.scrollLeft:0; const r=next.apply(this,arguments); try{ fskUygula(); if(S) S.scrollLeft=sc; }catch(e){ console.warn('filo sekmeleri',e); } return r; }; },fsStrip);
fsShow=HOOK.wrap('fsShow','ekran/filo-sekme#_fskAc',function(next){ return function(){ if(!FS.on) FSK.ac='pilot'; return next.apply(this,arguments); }; },fsShow);
