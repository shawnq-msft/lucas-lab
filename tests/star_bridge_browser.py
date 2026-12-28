"""Exercise the real Mandarin audio in Chromium on localhost or GitHub Pages."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

# Seeking needs byte ranges. Use the local file by default, or supply a Pages base URL.
ROOT = Path(__file__).resolve().parents[1]
PATH = 'courses/math/star-bridge/'
BASE = os.environ.get('LAB_URL', '').rstrip('/')
URL = BASE + '/' + PATH if BASE else (ROOT / PATH / 'index.html').as_uri()


def run(browser):
    page = browser.new_page(viewport={'width': 375, 'height': 850})
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto(URL)
    page.set_default_timeout(12000)
    audio = page.locator('#narration')
    assert audio.count() == 1, 'The lesson needs a narration player'
    assert audio.evaluate('(a) => a.paused && a.currentTime === 0')
    page.locator('#listen').click()
    page.wait_for_function('document.querySelector("#narration").currentTime > 0.25')
    assert audio.evaluate('(a) => a.duration > 4 && !a.paused')
    assert '星桥' in page.locator('#caption').inner_text()
    page.locator('#listen').click()
    assert audio.evaluate('(a) => a.paused')
    assert page.locator('#rate').count() == 1, 'need speed, replay and transcript controls'
    page.select_option('#rate', '1.25')
    assert audio.evaluate('(a) => a.playbackRate') == 1.25
    page.locator('#seek').focus()
    page.keyboard.press('End')
    page.wait_for_function('document.querySelector("#caption").textContent.includes("中间")')
    page.click('#replay')
    page.wait_for_function('document.querySelector("#narration").currentTime < 2 && !document.querySelector("#narration").paused')
    page.click('#listen')
    page.click('#scriptToggle')
    assert '同时亮起来' in page.locator('#transcript').inner_text()
    assert page.locator('#transcript').is_visible()

    def track(name):
        assert '讲解 · 讲解' not in page.locator('#voiceTitle').inner_text()
        assert audio.get_attribute('src') == f'audio/{name}.mp3', name
        assert audio.evaluate('(a) => a.paused'), 'Do not autoplay or overlap tracks'
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

    track('start')
    page.click('#hint')
    track('hint')
    assert page.locator('#transcript').is_hidden()
    assert page.locator('#listen').inner_text().strip() == '听讲解'
    page.click('#reset')
    for n, intro in enumerate(['start', 'alternate', 'long'], 1):
        track(intro)
        for _ in range(6):
            if page.locator('#next').is_visible():
                break
            page.click('#hint')
            page.click('#sky [data-tip]')
        track(f'win{n}')
        page.click('#next')
    track('experiment')
    page.click('#clue')
    track('clue')
    orders = page.locator('#orders button')
    explanations = {'变 0 次': '一次也没变', '变 2 次': '变了两次'}
    for i, j in [(0, 1), (0, 3), (1, 2), (1, 3), (2, 3)]:
        orders.nth(i).click()
        orders.nth(j).click()
        track('retry')
        dark = page.locator('#lamps [data-on=false] small').all_text_contents()
        text = page.text_content('#transcript')
        assert dark and all(explanations[n] in text for n in dark), (i, j, dark)
        page.click('#clear')
    orders.nth(0).click()
    orders.nth(2).click()
    track('parity')
    page.click('#listen')
    page.wait_for_function('document.querySelector("#narration").currentTime > 0.1')
    page.click('#toQuiz')
    track('predict')
    for i, key in [(0, 'neighbor'), (2, 'left'), (1, 'predictOk')]:
        page.locator('#practice .choices button').nth(i).click()
        track(key)
    page.click('#toCase')
    track('stairs')
    for i, key in enumerate(['onlyOne', 'even', 'stairsOk']):
        page.locator('#apply .choices button').nth(i).click()
        track(key)
    for i, key in enumerate(['examples', 'switch']):
        page.locator('#review summary').nth(i).click()
        page.wait_for_function('name => document.querySelector("#narration").src.endsWith(name+".mp3")', arg=key)
        track(key)
    assert page.locator('#review details[open]').count() == 2
    page.locator('#review summary').nth(1).click()
    page.wait_for_function('document.querySelector("#narration").src.endsWith("examples.mp3")')
    track('examples')
    page.click('#restart')
    track('start')
    assert not errors, errors
    page.close()


def check_early_seek(browser):
    page = browser.new_page()
    page.set_default_timeout(10000)
    audio = page.locator('#narration')
    # Hold the first response until the slider moves, even on fast localhost.
    pending = []
    page.route('**/audio/start.mp3', lambda route: pending.append(route), times=1)
    with page.expect_request('**/audio/start.mp3'):
        page.goto(URL, wait_until='domcontentloaded')
        page.click('#listen')
    assert audio.evaluate('(a) => !a.readyState && !a.paused')
    page.fill('#seek', '11')
    assert audio.evaluate('(a) => !a.paused'), 'Seeking must not abort pending playback'
    pending.pop().continue_()
    page.wait_for_function('document.querySelector("#narration").currentTime > 11.1')
    assert page.locator('#voiceError').is_hidden()

    page.click('#hint')
    assert audio.evaluate('(a) => a.paused && !a.readyState')
    page.fill('#seek', '3')
    page.wait_for_function('document.querySelector("#narration").currentTime === 3')
    assert audio.evaluate('(a) => a.paused')
    page.click('#reset')
    assert audio.evaluate('(a) => a.preload === "none" && a.currentTime === 0')
    page.close()


def check_retry(browser):
    page = browser.new_page(viewport={'width': 320, 'height': 790})
    page.set_default_timeout(10000)
    page.route('**/audio/start.mp3', lambda route: route.abort())
    page.goto(URL)
    page.click('#listen')
    page.locator('#voiceError').wait_for(state='visible')
    page.click('#scriptToggle')
    assert '星桥' in page.inner_text('#transcript')
    page.unroute('**/audio/start.mp3')
    page.click('#listen')
    page.wait_for_function('document.querySelector("#narration").currentTime > 0.1')
    assert page.locator('#voiceError').is_hidden()
    page.close()


if __name__ == '__main__':
    with sync_playwright() as tool:
        chromium = tool.chromium.launch()
        run(chromium)
        if BASE:
            check_early_seek(chromium)
            check_retry(chromium)
        chromium.close()
        print('Narration verified:', URL)
