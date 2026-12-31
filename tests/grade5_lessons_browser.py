"""Bilingual lesson flow. Tests use a fresh browser, never learner progress."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

base=os.getenv('LAB_URL','http://127.0.0.1:8794/').rstrip('/')+'/'
url=os.getenv('G5_URL',base+'courses/grade5/')
out=Path(__file__).resolve().parents[1]/'verification/bilingual'
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch()
    p=b.new_page(viewport={'width':1280,'height':900})
    p.set_default_timeout(8000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    p.add_init_script("window.media=[];document.addEventListener('playing',e=>window.media.push(e.target.currentSrc.slice(-34)),true)")
    loc=p.locator
    def click(a,v=None):
        if a=='frame':loc('#scenePick').select_option(str(v));return
        loc(f'[data-act="{a}"]'+(f'[data-val="{v}"]' if v!=None else '')).first.click()
    def fit():assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),p.url
    def shot(name):p.screenshot(path=str(out/(name+'.png')))
    p.goto(url+'#learn',timeout=35000)
    assert loc('[data-act=tab][data-val=learn]').count()==1,'animated classroom entry missing'
    assert loc('.lesson-card').count()==1 and loc('#headword').text_content()=='lovely'
    assert loc('.explain [lang=en]').inner_text().startswith('We call')
    assert loc('.example mark').inner_text()=='lovely' and loc('.example p.cn').is_visible()
    for size in [1280,768,390,320]:
        p.set_viewport_size({'width':size,'height':900});fit();shot('learn-'+str(size))
    click('lang');assert not loc('.example p.cn').is_visible();click('lang')
    p.wait_for_timeout(1650)
    click('build')
    assert p.evaluate('document.querySelector("#headword").getAnimations({subtree:true}).some(a=>a.playState==="running")'), 'spelling replay after completion'
    click('wordNext');assert loc('#headword').text_content()=='clever'
    p.reload();assert loc('#headword').text_content()=='clever'
    click('unit',3); assert loc('#headword').text_content()=='Wednesday'
    assert loc('#headword span').count()==3
    click('read',35);p.wait_for_function('window.media.length>0')
    click('scope','all');click('unit',0);assert loc('#wordPick option').count()==120
    loc('#wordPick').select_option('68');assert loc('#headword').text_content()=='take care of'
    assert loc('.example mark').inner_text()=='take care of';fit()
    click('scope','new');assert loc('#wordPick option').count()==45
    assert not errors,errors
    print('PASS card, English & Chinese, new/all, deep link, phrases, spelling animation, resume, four widths')
    click('unit',1);assert loc('[data-act=showStory]').count()==1,'animated classroom tab missing'
    click('showStory');assert loc('.story svg.scene').count()==1
    seen=set()
    for i in range(1,7):
        click('unit',i)
        for j in range([18,17,20,21,20,24][i-1]):
            click('frame',j);fit();assert loc('.caption mark').is_visible() and loc('.caption .cn').is_visible()
            assert loc('svg.scene').get_attribute('data-scene')==f'{i}-{j}'
            seen.add(loc('.caption [lang=en]').inner_text())
            assert p.evaluate('document.querySelector("svg.scene").getAnimations({subtree:true}).length>0')
            if j==2: shot('unit-'+str(i))
    assert len(seen)==120
    assert loc('[data-act=listenScene]').count()==1,'single-sentence replay missing'
    click('frame',1)
    click('listenScene');p.wait_for_function('document.querySelector("audio").currentTime>0 && !document.querySelector("audio").paused')
    p.wait_for_function('document.querySelector("audio").ended',timeout=18000)
    assert loc('svg.scene').get_attribute('data-scene')=='6-1'
    if url.startswith('http'):
        assert p.evaluate('document.querySelector("audio").currentSrc.endsWith("/lesson-audio/story-6-1.mp3")')
    click('frame',0);click('autoplay');p.wait_for_function('document.querySelector("audio").currentTime>0');click('autoplay')
    assert loc('svg.scene').evaluate('e=>e.getAnimations({subtree:true}).every(a=>a.playState==="paused"||a.playState==="finished")')
    click('autoplay');p.wait_for_selector('svg[data-scene="6-1"]',timeout=17000)
    click('frame',2);click('lang');assert not loc('.caption .cn').is_visible()
    assert loc('svg.scene').get_attribute('aria-label')==loc('.caption [lang=en]').inner_text()
    click('lang')
    click('focusWord');assert loc('#headword').text_content()=='river'
    click('set','listen');assert loc('.cell').count()==7 and 'river' not in loc('main').inner_text()
    click('quit');click('discard');click('tab','list');click('learnId',98)
    assert loc('#headword').text_content()=='waterfall'
    p.emulate_media(reduced_motion='reduce');click('showStory');click('frame',1)
    assert p.evaluate('document.querySelector("svg.scene").getAnimations({subtree:true}).length===0')
    assert not errors,errors
    print('PASS six animated stories, 120 caption pairs, pause/resume, jump to focus word, no dictation leak, reduced motion')
    click('showCard');assert p.evaluate('typeof Grade5VoiceReady === "boolean"'), 'production voice manifest missing'
    ready=p.evaluate('Grade5VoiceReady');assert loc('[data-act=narrate]').count()==int(ready)
    assert ready, 'Every English explanation should be playable in this edition'
    if ready:
        click('narrate');p.wait_for_function('document.querySelector("audio").currentTime>0 && !document.querySelector("audio").paused')
        assert p.evaluate('document.querySelector("audio").duration>2')
        if url.startswith('http'):
            assert p.evaluate('document.querySelector("audio").currentSrc.endsWith("/lesson-audio/word-98.mp3")')
        click('narrateSlow');p.wait_for_function('document.querySelector("audio").playbackRate===0.8 && document.querySelector("audio").currentTime>0')
        click('read',98);p.wait_for_function('document.querySelector("audio").playbackRate===1 && document.querySelector("audio").currentTime>0')
        assert p.evaluate('document.querySelector("audio").duration<4')
        click('showStory');click('autoplay');p.wait_for_function('document.querySelector("audio").currentTime>0');click('autoplay')
        assert p.evaluate('document.querySelector("audio").paused')
    assert not errors,errors
    print('PASS narration availability matches release assets:',ready)
    p.goto(url+'#story');p.wait_for_selector('svg.scene');assert loc('.caption [lang=en]').inner_text()
    click('tab','listen');assert not loc('svg.scene').count();click('tab','learn')
    assert loc('#headword').is_visible() and loc('.lesson-card [lang=en]').count()>=3
    click('tab','list');click('learnId',98);p.reload();assert loc('#headword').text_content()=='waterfall'
    print('PASS #story and #learn routing, list-to-slide reload')
    b.close()
