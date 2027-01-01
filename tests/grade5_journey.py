"""Real-browser unit links, animation/caption coverage, cards, assessment and spaced review."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
base=os.getenv('LAB_URL','http://127.0.0.1:8794/').rstrip('/')+'/'
url=os.getenv('G5_URL',base+'courses/grade5/')
out=Path(__file__).resolve().parents[1]/'verification/journey'
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    b=pw.chromium.launch();ctx=b.new_context(viewport={'width':1280,'height':1000},timezone_id='Asia/Shanghai')
    p=ctx.new_page();p.set_default_timeout(12000);p.set_default_navigation_timeout(40000)
    p.clock.install()
    errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    p.add_init_script("window.played=[];addEventListener('playing',e=>played.push(e.target.currentSrc.split('/').pop().slice(-35)),true)")
    loc=p.locator
    def click(a,v=None):loc(f'[data-act="{a}"]'+('' if v is None else f'[data-val="{v}"]')).first.click()
    def fit():assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),p.url
    def shot(n):p.screenshot(path=str(out/(n+'.png')))
    if url.startswith('http'):
        p.goto(base);assert loc('#g5-lessons a[data-unit]').count()==6,'six unit links missing'
        assert loc('#g5-lessons a[href="courses/grade5/#review"]').count()==1
        for w in [320,390,768,1280]:
            p.set_viewport_size({'width':w,'height':960});fit();loc('#g5-lessons').scroll_into_view_if_needed();shot('catalog'+str(w))
        for i in range(1,7):
            a=loc(f'#g5-lessons [data-unit="{i}"]');assert a.get_attribute('href')==f'courses/grade5/#story-{i}'
        print('PASS 6 static unit links plus review shortcut')
    p.set_viewport_size({'width':390,'height':844})
    for unit,total in enumerate([18,17,20,21,20,24],1):
        if url.startswith('http'):
            p.goto(base);loc(f'#g5-lessons [data-unit="{unit}"]').click()
        else:p.goto(url+f'#story-{unit}')
        loc('svg.scene').wait_for(state='visible')
        assert loc('svg.scene').count()==1,'deep link to a full unit must open its animation'
        assert loc('#scenePick option').count()==total
        assert loc('.unit[aria-pressed=true]').get_attribute('data-val')==str(unit)
        fit();shot('episode-'+str(unit))
        facts=p.evaluate("""() => {
          const sel=document.querySelector('#scenePick');const items=[];
          for(const entry of Array.from(sel.options)){
            const el=document.querySelector('#scenePick');el.value=entry.value;el.dispatchEvent(new Event('change',{bubbles:true}));
            const s=document.querySelector('svg.scene');const en=document.querySelector('.caption [lang=en]');
            if(!s||!en||!s.getAnimations({subtree:true}).length||document.documentElement.scrollWidth>innerWidth)throw Error('missing animated frame or page overflow: '+entry.value);
            if(s.getAttribute('aria-label')!==en.innerText)throw Error('wrong caption');
            items.push(en.querySelector('mark').textContent.toLowerCase());
          }return items;
        }""")
        want=p.evaluate('u=>Grade5Words.filter(w=>w.unit===u).map(w=>w.en.toLowerCase())',unit)
        assert sorted(facts)==sorted(want) and len(set(facts))==total
        click('cards');assert loc('#wordPick option').count()==total;fit()
        click('set','listen');assert loc('.cell').count()==total
        click('quit');click('discard')
    assert not errors,errors
    print('PASS 120 distinct animated terms, six homepage links, matching cards and dictation')
    # Real audio: finish the last two frames, advance directly to cards then a full dictation.
    p.goto(url+'#story-2');p.wait_for_selector('[data-scene="2-0"]')
    loc('#scenePick').select_option('15');click('autoplay');p.wait_for_selector('[data-scene="2-16"]',timeout=16000)
    p.wait_for_selector('#wordPick',timeout=17000);assert loc('#headword').text_content()=='sad';assert loc('#wordPick option').count()==17
    loc('#wordPick').select_option('33');click('wordNext')
    assert loc('#headword').text_content()=='yours'
    assert not errors,errors
    assert p.evaluate('document.activeElement.dataset.act')=='listenSet'
    p.keyboard.press('Enter');assert loc('.cell').count()==17
    assert 'yours' not in loc('main').inner_text().lower()
    # Directly exercise a full batch with exactly two misses and check that no answer leaks before grading.
    for i,value in enumerate(['sad','matter','project','centre','agree','finish','woried','both','excited','wrong','angry','afraid','parent','ask','laugh','move','']):
        loc('#entry').fill(value)
        if i!=16:click('next')
    click('submit');click('confirm');assert loc('#score').inner_text()=='15 / 17';fit()
    assert loc('[data-act=notebook]').count()==1,'report to notebook missing'
    click('notebook');assert loc('.review-item').count()==2 and loc('[data-act=due]').is_disabled()
    assert '10 分钟' in loc('main').inner_text();fit();shot('review')
    loc('#scheduled').evaluate('el=>el.open=true');assert 'woried' in loc('#scheduled').inner_text();fit()
    p.reload();assert loc('.review-item').count()==2
    p.clock.fast_forward(610000)
    p.wait_for_selector('[data-act=due]:enabled');click('due');assert loc('.cell').count()==2
    assert 'worried' not in loc('main').inner_text() and 'yours' not in loc('main').inner_text()
    for i in range(2):
        answer=p.evaluate("() => {const r=JSON.parse(localStorage.getItem('lucas-lab-grade5-en-v1')).round;return Grade5Words[r.ids[r.pos]].en}")
        loc('#entry').fill(answer)
        if i==0:click('next')
    click('submit');click('confirm');assert loc('#score').inner_text()=='2 / 2';click('notebook')
    assert loc('[data-act=due]').is_disabled() and loc('.review-item').count()==2
    assert loc('.review-item [data-stage="1"]').count()==2
    click('report',1);assert loc('#score').inner_text()=='15 / 17'
    assert not errors,errors
    print('PASS last frame → cards → full dictation → blank/error scheduled → due-only test → original still intact')
    b.close()
