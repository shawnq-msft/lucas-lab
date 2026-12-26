"""Isolated PET acceptance: LAB_URL can point to the deployed Lucas Lab root."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / 'verification' / 'pet'
out.mkdir(exist_ok=True,parents=True)
base = os.environ.get('LAB_URL', 'http://127.0.0.1:8786/').rstrip('/') + '/'
url = os.environ.get('PET_URL',base+'courses/pet/')
with sync_playwright() as pw:
    b = pw.chromium.launch()
    p = b.new_page(viewport={'width':1280,'height':920})
    p.set_default_timeout(3500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    loc=p.locator
    def click(a): loc(f'[data-act="{a}"]').first.click()
    def by(a,val): loc(f'[data-act="{a}"][data-val="{val}"]').first.click()
    def fits(): assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),p.url
    def shot(name): p.screenshot(path=str(out/(name+'.png')))
    response=p.goto(url)
    assert not response or response.status==200, 'PET course is not served'
    assert loc('[data-act=lesson]').count()==12
    assert loc('nav [data-act=start][data-val=P]').count()==1, 'Practice should be accessible without scrolling'
    for w in [320,390,768,1280]:
        p.set_viewport_size({'width':w,'height':900}); fits();shot(f'lesson-{w}')
    for i in range(12):
        by('lesson',i)
        assert loc('[data-act=example]').count()==2, f'Lesson {i+1}: one toggle per sentence'
        before=loc('.sentence').inner_text()
        by('example',1)
        assert loc('.sentence').inner_text()!=before
        assert loc('.sentence mark').count()>=1
        fits()
    by('lesson',2);p.reload(); assert '现在完成时' in loc('h2#topic').inner_text()
    assert not errors,errors
    print('PASS 12 lessons, contrast, persistence, four viewports')
    def respond(correct=True):
        q=p.evaluate("() => {const id=document.querySelector('[data-id]').dataset.id; return PETContent.items[id]}")
        val=q['answers'][0]
        if q['choices']:
            if not correct:val=next(a for a in q['choices'] if a!=val)
            by('pick',q['choices'].index(val))
        else: loc('#answer').fill(val.upper() if correct else 'oops')
    by('start','P')
    for i in range(6):
        assert loc('[data-act=check]').is_disabled()
        respond(i>0);click('check')
        if i==0:
            p.reload(); assert '再想' in loc('#feedback').inner_text();shot('practice')
        assert loc('#feedback').is_visible(); click('next')
    assert loc('#score').inner_text()=='5 / 6'
    by('tab','review');assert loc('.mistake').count()==1
    by('start','R');respond();click('check');click('next')
    by('tab','review');assert '没有待复习' in loc('main').inner_text()
    by('tab','history');assert loc('[data-act=report]').count()==2
    by('report',1);assert loc('#score').inner_text()=='5 / 6'
    assert not errors,errors
    print('PASS practice, refresh, marking, mistakes, history')
    by('tab','exam');by('intro','D');click('begin')
    for i in range(12):
        respond(i!=4);assert loc('#feedback').count()==0
        if i<11:click('forward')
    click('submit');click('confirm');assert loc('#score').inner_text()=='11 / 12'
    assert '情态动词' in loc('.links').inner_text()
    shot('diagnosis');loc('.links button').first.click();assert '情态动词' in loc('#topic').inner_text()
    p.set_viewport_size({'width':360,'height':810})
    by('tab','exam');fits();by('intro','A');click('begin');fits()
    assert loc('#clock').is_visible();click('flag');respond();p.reload()
    assert loc('.choice[aria-pressed=true]').count()==1
    assert loc('[data-act=flag]').get_attribute('aria-pressed')=='true'
    click('submit');assert '23' in loc('dialog').inner_text();click('cancel')
    by('jump',12);assert loc('.passage').count()==1;fits();shot('cloze-mobile')
    respond();click('forward');fits();by('jump',18);loc('#answer').fill('SINCE');p.reload()
    assert loc('#answer').input_value()=='SINCE';fits();click('submit');click('confirm')
    assert loc('#score').inner_text()=='3 / 24'; fits();shot('report-mobile')
    by('tab','exam');by('intro','B');click('begin')
    for i in range(24):
        respond();fits()
        if i<23:click('forward')
    click('submit');click('confirm');assert loc('#score').inner_text()=='24 / 24'
    by('tab','exam');by('intro','B');click('begin');respond()
    p.evaluate("""() => { const k='lucas-lab-pet-v1',s=JSON.parse(localStorage.getItem(k));s.session.started-=1600000;localStorage.setItem(k,JSON.stringify(s)) }""")
    p.reload(); assert '自动交卷' in loc('.summary').inner_text(); assert loc('#score').inner_text()=='1 / 24'
    assert not errors, errors
    print('PASS diagnosis, A/B, no hints, flags, autosave, expiry, marked cloze, partial and full marks')
    p.emulate_media(media='print')
    assert loc('.correction').count()==24 and loc('.correction .row button').first.is_visible()
    assert loc('header').is_hidden()
    p.emulate_media(media='screen')
    p.add_init_script('Object.defineProperty(window,"localStorage",{get(){ throw new Error("disabled");}})')
    p.reload();assert loc('#warning').is_visible();by('start','P');respond();click('check');assert loc('#feedback').is_visible()
    assert not errors,errors
    print('PASS printable explanations and blocked storage fallback')
    b.close()
