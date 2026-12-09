let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':JSON.stringify(i));} }
/* V3.20: tasarım atölyesi ve Geri al */
const has=function(fn,id){ return !!(HOOK.fns[fn]&&HOOK.fns[fn].layers.some(function(L){ return L.id===id; })); };
T_('atelier opens from Tasarım / Serbest',has('hcSub','ekran/hangar-c#_hcAtel')&&has('hdrOpen','ekran/hangar-c#_hcAtel2'));
selectedId='kaan'; HC.undo={}; dsSet('kaan',function(d){ d.s={}; delete d.no; delete d.f; });
dsSet('kaan',function(d){ d.s.govde={i:'hilal'}; }); dsSet('kaan',function(d){ d.no='07'; });
T_('changes are recorded',HC.undo.kaan.length===3);
hcUndo(); T_('undo removes the number',!DS.data.kaan.no&&DS.data.kaan.s.govde&&DS.data.kaan.s.govde.i==='hilal',DS.data.kaan);
hcUndo(); T_('undo removes the icon',!DS.data.kaan.s.govde,DS.data.kaan);
for(let i=0;i<40;i++) dsSet('kaan',function(d){ d.no=String(i); }); T_('undo history is capped',HC.undo.kaan.length<=30);
dsSet('kaan',function(d){ d.s={}; delete d.no; });
console.log('v320: pass '+ok+' fail '+bad);
