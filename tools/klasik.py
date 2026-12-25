#!/usr/bin/env python3
"""Eski bir sürümü klasik/ altında dondurur (V3.50): /klasik/ adresi o sürümü ayrı bir oyun olarak açar.
Kullanım: python3 tools/klasik.py V3.48 826a00d     (sürüm adı, git kaydı)
Oyun kodu klasik/oyun.js'tedir; ortak dosyalar (vendor, assets, simgeler) kökten okunur (<base href="../">).
Kayıt (rütbe, Akçe, ayarlar) aynı tarayıcıda ortaktır: iki sürüm arasında ilerleme kaybolmaz."""
import subprocess, sys, pathlib, re
R=pathlib.Path(__file__).resolve().parent.parent; surum,kayit=sys.argv[1:3]
oku=lambda f: subprocess.run(['git','show',kayit+':'+f],cwd=R,capture_output=True,check=True).stdout.decode()
h,o=oku('index.html'),oku('oyun.js')
h=h.replace('<head>','<head>\n<base href="../">',1); assert '<base' in h
h=re.sub(r'oyun\.js\?v=[^"\']*','klasik/oyun.js?v='+surum,h)
h=re.sub(r'<link rel="manifest"[^>]*>\n?','',h)
h=re.sub(r'<title>[^<]*</title>','<title>Ay Yıldız — Klasik '+surum+'</title>',h)
btn='<a href="./" id="klasikDon" style="position:fixed;left:50%;transform:translateX(-50%);top:max(6px,env(safe-area-inset-top));z-index:40;padding:6px 14px;border-radius:999px;background:rgba(10,16,26,.85);border:1px solid #ffd27a;color:#ffd27a;font:700 12px system-ui,sans-serif;text-decoration:none">Klasik '+surum+' · Yeni sürüme dön</a>\n<script>setInterval(function(){var t=document.getElementById("title"),k=document.getElementById("klasikDon");if(k)k.style.display=t&&!t.classList.contains("hidden")?"":"none"},700)</script>\n'
i=h.rindex('</body>'); h=h[:i]+btn+h[i:]
o=o.replace("'version.json","'klasik/version.json").replace('"version.json','"klasik/version.json')
o=re.sub(r"(serviceWorker\.register\()[^)]*\)",r"\1'sw.js')",o)
K=R/'klasik'; K.mkdir(exist_ok=True); (K/'index.html').write_text(h,encoding='utf-8'); (K/'oyun.js').write_text(o,encoding='utf-8'); (K/'version.json').write_text(oku('version.json'),encoding='utf-8')
print('klasik/',surum,len(o)//1024,'KB')
