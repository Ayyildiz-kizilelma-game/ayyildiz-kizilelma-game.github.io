import sys,json
from playwright.sync_api import sync_playwright
EK=open(sys.argv[2]).read() if len(sys.argv)>2 and sys.argv[2]!='-' else ''
OUT=sys.argv[1]
SAHNELER=json.loads(open('/tmp/sahneler.json').read())
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1600,'height':900})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.on('console',lambda m: errs.append('C:'+m.text[-200000:]) if m.type in ('error','warning') and ('ERROR' in m.text or 'Shader' in m.text or 'shader' in m.text) else None)
    pg.route('**/oyun.js*',lambda r:r.fulfill(path='/tmp/oyun-debug.js',content_type='application/javascript'))
    pg.goto('http://localhost:8830/index.html'); pg.wait_for_timeout(12000)
    for sh in SAHNELER:
        pg.evaluate("c=>window.__E(c)", sh['js'])
        if EK: pg.evaluate("c=>window.__E(c)", EK)
        pg.wait_for_timeout(sh.get('bekle',6000))
        pg.screenshot(path=f"{OUT}/{sh['ad']}.png")
        print(sh['ad'], pg.evaluate("()=>window.__gp2"), pg.evaluate("()=>window.__E('state+\" \"+(typeof camMode!==\"undefined\"?camMode:\"\")+\" \"+SETTINGS.tod')"))
    print('hatalar',len(errs)); import re
    for e in [x for x in errs if 'ERROR' in x][:1]:
        print([l[:200] for l in e.split('\n') if 'ERROR' in l][:3]); print(e[:300])
        for ln in e.split('\n'):
            if re.match(r'\s*>?\s*\d+:',ln) and any(str(k)+':' in ln for k in range(1598,1606)): print(ln[:300]); b.close()
