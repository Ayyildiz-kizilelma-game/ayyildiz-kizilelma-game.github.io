/* ------------------------------------------------------------------ hangar arrows at the screen edges (V2.84)
   Player report: the previous / next aircraft arrows sat in the middle of the screen (V2.80 moved the left one next to
   the aircraft) and were hidden on landscape phones. Now both arrows sit on the two ends of the aircraft strip at the
   bottom: left arrow at the left edge, right arrow at the right edge, on every screen size. */
(function(){ const s=$('acChips'), p=$('acPrev'), n=$('acNext'); if(!s||!p||!n||!s.parentNode||!document.createElement||$('acStripW')) return;
  const w=document.createElement('div'); w.id='acStripW'; w.className='stripw'; s.parentNode.insertBefore(w,s); w.appendChild(p); w.appendChild(s); w.appendChild(n);
  p.textContent=''; n.textContent=''; const ic=function(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'; };
  p.innerHTML=ic('M15 5l-7 7 7 7'); n.innerHTML=ic('M9 5l7 7-7 7'); })();
