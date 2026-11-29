import os
from playwright.sync_api import sync_playwright
url=os.environ.get('LAB_URL','http://127.0.0.1:8786/').rstrip('/')+'/typing/3d/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    p=browser.new_page(); p.goto(url); p.get_by_role('button',name='矿石追缉',exact=False).click()
    for i in range(3):
        word=p.locator('#word').inner_text(); assert word.isalpha(),word
        p.locator('#entry').press_sequentially(word);p.wait_for_function(f'document.querySelector("#count").textContent==="{i+1}"')
    sentence=p.locator('#word').inner_text(); assert ' ' in sentence and sentence[-1] in '.?' and sentence[0].isupper(),sentence
    p.locator('#entry').press_sequentially(sentence);p.wait_for_function('document.querySelector("#count").textContent==="4"'); print('Live typed sentence:',sentence)
    browser.close()
