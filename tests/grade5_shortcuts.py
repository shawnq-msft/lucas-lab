"""Unit shortcuts and learner-owned notebook in an isolated browser."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
base=os.getenv('LAB_URL','http://127.0.0.1:8794/').rstrip('/')+'/'
url=os.getenv('G5_URL',base+'courses/grade5/')
out=Path(__file__).resolve().parents[1]/'verification/unit-menu'
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    b=pw.chromium.launch();ctx=b.new_context(viewport={'width':1280,'height':900},timezone_id='Asia/Shanghai')
    p=ctx.new_page();p.set_default_timeout(9000);p.set_default_navigation_timeout(35000);p.clock.install()
    errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    loc=p.locator
    def click(a,v=None):loc(f'[data-act="{a}"]'+('' if v is None else f'[data-val="{v}"]')).first.click()
    def fit():assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),p.url
    def shot(n):p.screenshot(path=str(out/(n+'.png')))
    def size(w):p.set_viewport_size({'width':w,'height':915});fit()
    if url.startswith('http'):
        p.goto(base);assert loc('#g5-lessons .g5-row').count()==6,'each homepage row needs three entry points'
        for i in range(1,7):
            for name in ['story','listen','review']:
                link=loc(f'.g5-row a[href="courses/grade5/#{name}-{i}"]')
                assert link.count()==1 and link.is_visible() and link.bounding_box()['height']>=44
        assert loc('#g5-notebook').is_visible() and '暂无' in loc('#g5-notebook').inner_text()
        assert p.evaluate('localStorage.length')==0
        for width in [1280,768,390,320]:
            size(width);loc('#g5-lessons').scroll_into_view_if_needed();shot('home-'+str(width))
        print('PASS homepage unit actions, visible empty notebook, responsive & read-only')
    p.goto(url+'#listen-3');loc('#size').wait_for()
    assert loc('.unit[aria-pressed=true]').get_attribute('data-val')=='3','direct dictation link lost the unit'
    assert loc('.unit-row').count()==7 and loc('.book-peek').is_visible()
    assert '暂无' in loc('.book-peek').inner_text()
    for i in range(7):
        for action in ['unitListen','unitReview']:
            assert loc(f'.unit-row [data-act={action}][data-val="{i}"]').is_visible()
    for width in [1280,851,768,641,390,320]:
        size(width);shot('course-'+str(width))
        assert loc('.unit-row button').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=44 && e.scrollWidth<=e.clientWidth+1)')
    click('unitListen',2);assert 'Unit 2' in loc('.launch').inner_text()
    assert p.url.endswith('#listen-2');p.reload();assert loc('.unit[aria-pressed=true]').get_attribute('data-val')=='2'
    click('unitReview',2);loc('#dueTitle').wait_for();assert p.url.endswith('#review-2')
    assert 'Unit 2' in loc('.recall').inner_text() and loc('[data-act=due]').is_disabled()
    click('unitListen',3);assert 'Unit 3' in loc('.launch').inner_text()
    def active():return loc('.unit[aria-pressed=true]').get_attribute('data-val')
    p.goto(url+'#listen');loc('.unit[data-val="0"][aria-pressed=true]').wait_for()
    p.reload();assert active()=='0','whole-term route after reload'
    if url.startswith('http'):
        p.evaluate("window.addEventListener('storage',()=>window.gotUnitChange=true,{once:true})")
        other=ctx.new_page();other.goto(url)
        assert other.locator('.unit[aria-pressed=true]').get_attribute('data-val')=='3','empty hash keeps saved unit'
        other.locator('[data-act=unitListen][data-val="5"]').click()
        p.wait_for_function('window.gotUnitChange===true');assert active()=='0','whole-term route after storage update'
        other.close();p.reload();assert active()=='0'
    click('unitListen',3);assert active()=='3'
    print('PASS whole-term dictation route ignores saved unit, bare URL preserves it')
    print('PASS unit switch, accessible shortcut layout, scoped review with no mistakes and reload')
    # A unit is a compact row, not three stacked buttons. Test with real cross-unit attempts.
    def check_rows():
        assert loc('.unit-row').evaluate_all("""rows=>rows.every(row=>{
          const [u,l,r]=[...row.querySelectorAll('button')].map(b=>b.getBoundingClientRect());
          return l.left>=u.right-1&&r.left>=l.right-1&&Math.abs(l.y-r.y)<4&&l.width>=44&&r.width>=44;
        })"""),'unit, dictation and review should be neighbours'
    check_rows();click('scope','new');loc('#order').select_option('book');loc('#size').select_option('5')
    def attempt(unit,values):
        click('unitListen',unit);click('start');assert not loc('.book-peek, .unit-row, .review-item').count()
        for i,v in enumerate(values):
            loc('#entry').fill(v)
            if i<len(values)-1:click('next')
        click('submit');click('confirm');click('notebook');fit()
    attempt(1, ['lovely','clevar','young','hard-working','robot'])
    assert loc('#scheduled .review-item').first.is_visible()
    assert 'clevar' in loc('#scheduled').inner_text() and 'clever' in loc('#scheduled').inner_text()
    assert p.url.endswith('#review-1')
    attempt(2,['sad','woried','excited','angry','parent'])
    assert p.url.endswith('#review-2') and 'worried' in loc('.recall').inner_text() and 'clever' not in loc('.recall').inner_text()
    click('unitListen',1);assert 'clever' in loc('.book-peek').inner_text() and 'worried' not in loc('.book-peek').inner_text()
    if url.startswith('http'):
        p.goto(base);loc('#g5-words b').first.wait_for();assert loc('#g5-words b').count()==2
        assert 'clevar' not in loc('#g5-notebook').inner_text() and 'woried' not in loc('#g5-notebook').inner_text()
        p.clock.fast_forward(615000);assert loc('.g5-review sup:visible').count()==2
        for width in [320,390,1280]:
            size(width);loc('#g5-notebook').scroll_into_view_if_needed();shot('notebook-'+str(width))
        loc('a[href="courses/grade5/#review-2"]').click();loc('#dueTitle').wait_for()
    else:
        click('unitReview',2);p.clock.fast_forward(615000)
    assert loc('#dueTitle').inner_text().endswith('1 词') and loc('#dueList .review-item').count()==1
    assert 'worried' in loc('#dueList').inner_text() and 'clever' not in loc('#dueList').inner_text()
    for unit,count in [(1,1),(2,1),(0,2)]:
        button=loc(f'[data-act=unitReview][data-val="{unit}"]')
        assert f'{count} 词到期' in button.get_attribute('aria-label'), 'screen reader needs the visible due count'
    for width in [1280,768,390,320]:
        size(width);check_rows();shot('scoped-'+str(width))
    click('due');assert loc('.cell').count()==1 and 'worried' not in loc('body').inner_text()
    if url.startswith('http'):
        another=ctx.new_page();another.goto(base);another.locator('#g5-words').wait_for();assert 'worried' not in another.locator('#g5-notebook').inner_text();another.close()
    loc('#entry').fill('worried');click('submit');click('confirm');assert loc('#score').inner_text()=='1 / 1'
    click('notebook');assert loc('[data-act=due]').is_disabled() and '明天' in loc('#scheduled').inner_text()
    click('openBook',0);assert loc('.review-item').count()==2 and 'clever' in loc('#dueList').inner_text()
    assert not errors, errors
    print('PASS real errors shown and grouped, no quiz leak, correct scope across reload, due-only retrieval')
    click('unitReview',1);click('due');p.reload();loc('#entry').wait_for();click('quit');click('discard')
    assert p.url.endswith('#review-1') and loc('.review-item').count()==1, 'resume and exit must remember review unit'
    assert 'clever' in loc('.recall').inner_text() and 'worried' not in loc('.recall').inner_text()
    click('unitReview',4);assert loc('.review-item').count()==0
    assert loc('[data-act=reviewCards]').is_visible(),'allow learners without mistakes to review vocabulary'
    click('reviewCards');assert loc('#wordPick option').count()==21
    assert loc('#headword').text_content()=='stay'
    click('unitReview',1);click('redo','listen');assert loc('.cell').count()==1
    assert 'clever' not in loc('main').inner_text();click('quit');click('discard')
    assert 'Unit 1' in loc('.recall').inner_text()
    assert not errors,errors
    print('PASS review scope survives quitting a saved attempt, review cards on fresh unit, correction isolation')
    b.close()
