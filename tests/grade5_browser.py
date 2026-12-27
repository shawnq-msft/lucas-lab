"""Exercise the real course, including actual media playback. No learner data."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

base = os.environ.get('LAB_URL','http://127.0.0.1:8786/').rstrip('/')+'/'
url = os.environ.get('G5_URL',base+'courses/grade5/')
out=Path(__file__).resolve().parents[1]/'verification/grade5/screenshots'
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch()
    ctx=b.new_context(viewport={'width':1280,'height':880})
    p=ctx.new_page()
    p.set_default_timeout(6000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    p.add_init_script("window.played=[];document.addEventListener('playing',e=>window.played.push(e.target.playbackRate),true)")
    loc=p.locator
    def click(action, val=None):
        loc(f'[data-act="{action}"]'+(f'[data-val="{val}"]' if val is not None else '')).first.click()
    def fits(): assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),p.url
    def shot(name): p.screenshot(path=str(out/(name+'.png')))
    p.goto(url,timeout=30000)
    assert loc('[data-act=unit]').count()==7,'all six units and full term must be selectable'
    for w in [1280,768,390,320]:
        p.set_viewport_size({'width':w,'height':855}); fits();shot('start-'+str(w))
    click('tab','list');click('unit',0);assert loc('.word').count()==45
    click('scope','all');assert loc('.word').count()==120 and loc('.word strong').count()==45
    for i,count in enumerate([18,17,20,21,20,24],1):
        click('unit',i);assert loc('.word').count()==count;fits()
    click('read',96);p.wait_for_function('window.played.length>0')
    click('scope','new');click('unit',1);assert loc('.word').count()==9
    assert not errors,errors
    print('PASS scope, 6 units, 120 entries, 45 bold, real MP3 playback, 4 viewports')
    click('tab','listen');loc('#order').select_option('book');loc('#size').select_option('5')
    click('start');fits();assert loc('#entry').is_visible() and 'lovely' not in loc('body').inner_text()
    p.wait_for_function('window.played.length>1');click('slow');p.wait_for_function('window.played.at(-1)<1');shot('listening')
    loc('#entry').fill('lovely');loc('#entry').press('Enter');loc('#entry').fill('clevar');click('next');click('next');fits()
    loc('#entry').fill('hard-working');p.reload();assert loc('#entry').input_value()=='hard-working'
    click('prev');assert loc('#entry').input_value()=='';click('jump',4);loc('#entry').fill('robot');click('submit')
    assert '1 题未答' in loc('dialog').inner_text();click('cancel');click('submit');click('confirm')
    assert loc('#score').inner_text()=='3 / 5'; assert loc('.mistake').count()==2
    assert 'clever' in loc('.mistake').first.inner_text();fits();shot('report');click('retry')
    loc('#entry').fill('clever');click('next');loc('#entry').fill('young');click('submit');click('confirm')
    assert loc('#score').inner_text()=='2 / 2'; click('tab','log');assert loc('[data-act=report]').count()==2
    click('report',1);assert loc('#score').inner_text()=='3 / 5';assert not errors,errors
    print('PASS real listen/slow, hidden answer, keyboard, blanks, edit, reload, score, retry, saved original')
    click('tab','typing');click('unit',5);click('start');assert loc('#target').text_content()=='beef'
    loc('#entry').press_sequentially('beaf');assert loc('#target .bad').count()>0;fits();shot('typing')
    loc('#entry').press('Enter');assert loc('#target').text_content()=='beef'
    loc('#entry').fill('beef');loc('#entry').press('Enter')
    for word in ['ice cream','dumpling','tea','hamburger']:
        assert loc('#target').text_content()==word
        loc('#entry').press_sequentially(word);loc('#entry').press('Enter')
    assert loc('#score').inner_text()=='4 / 5' and '已改正' in loc('.mistake').inner_text()
    assert '字符/分' in loc('.summary').inner_text();click('swap')
    assert 'beef' not in loc('main').inner_text() and '听写测验' in loc('main').inner_text()
    for v in ['beef','ice cream','dumpling','tea','hamburger']:
        loc('#entry').fill(v);loc('#entry').press('Enter')
    click('confirm');assert loc('#score').inner_text()=='5 / 5';click('tab','log');assert '打字错词 · 1' in loc('main').inner_text()
    click('redo','typing');loc('#entry').fill('beef');loc('#entry').press('Enter');click('tab','log');assert loc('[data-act=redo]').count()==0
    p.goto(url+'#typing'); assert loc('nav [aria-current]').inner_text()=='打字练习';click('start');click('quit');click('discard')
    assert loc('[data-act=start]').count()==1 and not errors,errors
    print('PASS typing-specific feed, colour, corrections, speed, same-set switch and independent error lists')
    click('unit',3);click('start');fits();assert loc('#target').text_content()=='Wednesday'
    loc('#entry').fill('wednesday');assert loc('[data-act=advance]').is_disabled()
    p.reload();assert loc('#entry').input_value()=='wednesday' and loc('#target .bad').count()==1
    click('quit');click('discard');click('tab','listen');click('unit',0);click('scope','all');loc('#size').select_option('0');click('start')
    assert loc('.cell').count()==120;click('jump',119);loc('#entry').fill('bring');click('submit');click('confirm')
    assert loc('#score').inner_text()=='1 / 120';fits()
    p.emulate_media(media='print');assert loc('nav').is_hidden() and loc('.model-word').first.is_visible();p.emulate_media(media='screen')
    # Disposable browser context only: deletion in a sibling tab must clear the visible report too.
    if url.startswith('http'):
        other=p.context.new_page(); other.goto(url,timeout=30000)
        other.evaluate('localStorage.clear()'); other.close()
        loc('[data-act=start]').wait_for(timeout=3000)
        click('unit',2);p.reload();click('tab','log');assert not loc('[data-act=report]').count()
        print('PASS cross-tab deletion stays deleted after save and reload')
    click('tab','typing');click('unit',1);click('scope','new');loc('#order').select_option('book');click('start')
    assert loc('#target').text_content()=='lovely'
    loc('#entry').evaluate("""input=>{input.value='lox';input.dispatchEvent(new InputEvent('input',{isComposing:true,bubbles:true}));input.dispatchEvent(new CompositionEvent('compositionend',{data:'lox',bubbles:true}));}""")
    loc('#entry').fill('lovely');assert '已改正' in loc('#hint').inner_text()
    click('quit');click('discard');print('PASS committed IME error counted after correction')
    p.add_init_script('Object.defineProperty(window,"localStorage",{get(){throw Error("blocked")}})')
    p.goto(url);p.reload();assert loc('#warning').is_visible();click('tab','listen');click('start');click('play');p.wait_for_function('window.played.length>0')
    p.wait_for_function('document.querySelector("audio").ended && document.querySelector("audio").currentTime > 0.4')
    assert not errors,errors
    print('PASS uppercase, typing resume, 120-item quiz, print, blocked storage and completed playback')
    b.close()
