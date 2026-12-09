"""Exercise one real action in every locally hosted AGX game. Start an HTTP server first."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, sys
root = Path(__file__).resolve().parents[1]
base = os.environ.get('LAB_URL','http://127.0.0.1:8786').rstrip('/')
phone = os.environ.get('AGX_SMOKE_PHONE') == '1'
rows = json.loads((root/'agx/catalog.json').read_text())
assert len(rows) == len({r['id'] for r in rows}) == 16
failures = []
with sync_playwright() as p:
    browser = p.chromium.launch(args=['--no-sandbox', '--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for width, variant in [(1280, 'wide'), (390, 'portrait')]:
        page = browser.new_page(viewport={'width': width, 'height': 850})
        page.goto(base+'/agx/')
        images = page.locator('.game-ticket picture img')
        images.first.wait_for()
        assert images.count() == len(rows)
        for img, row in zip(images.all(), rows):
            img.evaluate("im => { im.loading = 'eager'; return im.decode(); }")
            assert img.evaluate('im => im.currentSrc') == f"{base}/agx/covers/{row['id']}-{variant}.webp"
            assert img.evaluate('im => im.naturalWidth > 0 && im.getBoundingClientRect().width > 0')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        print(variant, 'covers decoded:', images.count(), flush=True)
        page.close()
    for row in rows:
        name = row['id']
        if len(sys.argv)>1 and name not in sys.argv[1:]: continue
        page = browser.new_page(viewport={'width':390,'height':844} if phone else {'width':1260,'height':840})
        errors, blocked, bad = [], [], []
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('console', lambda e: errors.append(e.text) if e.type=='error' else None)
        page.on('requestfailed',lambda r: bad.append((r.url,r.failure)) if 'ABORTED' not in (r.failure or '') else None)
        page.on('response',lambda r: bad.append((r.url,r.status)) if r.status>=400 else None)
        def guard(route):
            if route.request.url.startswith(base+'/') or route.request.url.startswith('data:'):
                route.continue_()
            else:
                blocked.append(route.request.url)
                route.abort()
        page.route('**/*',guard)
        page.goto(base+'/agx/play.html?id='+name)
        page.wait_for_selector('#game-frame:visible')
        page.locator('#game-frame').evaluate("e => e.scrollIntoView({block:'start'})")
        frame = page.frames[1]
        try:
            frame.wait_for_url('**/game/index.html?lang=zh-CN', timeout=6000)
            frame.wait_for_function("document.documentElement.lang.toLowerCase().startsWith('zh') && /[\\u3400-\\u9fff]/.test(document.body.innerText)", timeout=7000)
            assert frame.evaluate('self.origin') == 'null', 'same-origin sandbox'
            frame.evaluate('document.fonts.ready.then(() => true)')
            print(name, 'rendered:',frame.locator('h1').all_text_contents(), 'buttons:', frame.locator('button:visible').count(), 'errors:',errors[:4], 'bad:',bad[:4], 'blocked:',blocked, flush=True)
            assert frame.locator('button:visible').count()>0, 'missing controls'
            action = {
                'bridge':'slot-2','circuits':'hang-a','ecology':'cull-deer','genetics':'pick-0',
                'glider':'faster','hanzi':'a-water','harmony':'play-I','monetary':'hike-25',
                'objection':'call-to-order','orbit':'burn-pro-200','pharma':'dose-0-2','reaction':'pour-0',
                'sorter':'sort-insert','traffic':'main-0','triage':'assess','weather':'temp-warmer',
            }[name]
            btn = frame.locator(f'[data-ga-action="{action}"]:visible').first
            if name=='glider' and frame.locator('#takeoff:visible').count():
                frame.locator('#takeoff').click(timeout=7000)
            before = frame.locator('body').inner_text()
            assert not frame.locator(f'[data-ga-confirmed="{action}"]:visible').count()
            if name=='bridge':
                # Upstream recreates the hotspots on relayout; hit-test the actual point.
                rect = btn.bounding_box(timeout=7000)
                assert rect
                page.mouse.click(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
            else:
                btn.click(timeout=7000)
            frame.wait_for_function('prior => document.body.innerText !== prior', arg=before, timeout=7000)
            print(name, 'acted:',action, 'errors:',errors[:4], 'bad:',bad[:4], 'blocked:',blocked, flush=True)
            assert not errors and not blocked and not bad
        except Exception as e:
            if not isinstance(e,AssertionError) or str(e):
                print(name, str(e), errors[:5], bad[:4], flush=True)
                print(frame.evaluate('''() => {const b=document.querySelector('[data-ga-action]'), r=b?.getBoundingClientRect();return {h:innerHeight,w:innerWidth,rect:r?.toJSON(), at:r&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.outerHTML.slice(0,350), prompt:document.querySelector('[data-ga-prompt]')?.outerHTML.slice(0,350)}}'''),flush=True)
            failures.append(name)
        page.close()
    browser.close()
assert not failures, failures
