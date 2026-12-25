/* ------------------------------------------------------------------ mağaza: ürün kartı listenin içinde açılır (V3.50)
   Oyuncu bildirimi: sağda açılan kart platformdaki aracı kapatıyordu. Artık tıklanan ürünün satırının hemen altında açılır
   (akordeon): boyalar, denenen araç ve düğmeler orada; sağ taraf boş kalır, araç tam görünür. Açık satıra bir daha
   dokununca kapanır. Kart aynı öğedir (#mzCard), yalnız yeri değişir: bütün düğmeleri eskisi gibi çalışır. */
mzRender=HOOK.wrap('mzRender','ekran/magaza-akordeon#_ak',function(next){ return function(){ const el=MZ.ui, C=el&&el.querySelector('#mzCard'), L=el&&el.querySelector('#mzLeft'); if(!C||!L||!el.appendChild) return next.apply(this,arguments);
  const top=L.scrollTop; if(C.parentNode!==el) el.appendChild(C); C.classList.remove('mzic'); const r=next.apply(this,arguments);
  const row=L.querySelector('.mzrow.on'); if(row&&!C.classList.contains('hidden')&&!L.classList.contains('hidden')){ row.after(C); C.classList.add('mzic'); row.setAttribute('aria-expanded','true');
    L.scrollTop=top; const a=C.offsetTop+C.offsetHeight-L.clientHeight+8, b=row.offsetTop-8; if(L.scrollTop<a) L.scrollTop=Math.min(a,b); if(L.scrollTop>b) L.scrollTop=b; }
  else if(MZ.kind==='us'&&!C.classList.contains('hidden')){ L.appendChild(C); C.classList.add('mzic'); }   /* Üs sekmesi: ürün seçilmeden görünen açıklama da listenin altında */
  return r; }; },mzRender);
mzUI=HOOK.wrap('mzUI','ekran/magaza-akordeon#_akUI',function(next){ return function(){ const yeni=!$('mzUI'), el=next.apply(this,arguments); if(!yeni||!el||!el.querySelector) return el; const L=el.querySelector('#mzLeft'); if(L&&L.addEventListener) L.addEventListener('click',function(e){ const C=e.target.closest&&e.target.closest('#mzCard'); if(C&&MZ.kind!=='us') return;
    const row=!C&&e.target.closest&&e.target.closest('.mzrow.on'); if(row&&row.dataset.it&&MZ.pid===row.dataset.it){ e.stopImmediatePropagation(); MZ.pid=null; mzRender(); } },true); return el; }; },mzUI);
