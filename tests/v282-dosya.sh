#!/bin/sh
# V2.82: the tanıtım pictures exist and are small; the card animations and the reduced-motion rule are in the CSS
cd "$(dirname "$0")/.." && node -e "
const fs=require('fs'); let ok=0,bad=0; const T=(n,c,i)=>{ if(c) ok++; else { bad++; console.log('FAIL',n,i===undefined?'':i); } };
['kis','deniz','tarih','destekci','sezon','gece','filo','cok','yeni'].forEach(n=>{ const f='assets/tanitim/'+n+'.webp'; T('resim '+n,fs.existsSync(f)&&fs.statSync(f).size<40000); });
const css=fs.readFileSync('src/css/main.css','utf8');
T('hareketler',['hKen','hShine','hUp','hReady'].every(k=>css.includes('@keyframes '+k)));
T('az hareket ayarı',css.includes('@media (prefers-reduced-motion:reduce){ .adsim.house *{ animation:none!important; } }'));
const js=fs.readFileSync('src/js/ag/reklam.js','utf8');
T('her resim kodda',['kis','deniz','tarih','destekci','sezon','gece','filo','cok','yeni'].every(n=>js.includes(\"'\"+n+\"'\")));
console.log('v282-dosya: pass '+ok+' fail '+bad);"
