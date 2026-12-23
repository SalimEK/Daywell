#!/usr/bin/env python3
"""Compare review row sizing with the previous wizard step on a phone viewport."""
import argparse
import functools
import http.server
import pathlib
import threading
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url')
args=parser.parse_args()
server=None
if args.url:
    url=args.url
else:
    root=pathlib.Path(__file__).resolve().parents[1]
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    browser=p.webkit.launch()
    for width,height,top,bottom in ((430,932,87,34),(375,812,75,34),(320,568,52,20)):
        page=browser.new_page(**{**p.devices['iPhone 15 Pro Max'],'viewport':{'width':width,'height':height}},service_workers='block')
        page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url,wait_until='domcontentloaded')
        page.get_by_role('heading',name='Praxis').wait_for()
        page.add_style_tag(content=f':root{{--praxis-top-clearance:{top}px;--praxis-bottom-clearance:{bottom}px;padding-top:{top}px;padding-bottom:{bottom}px}}')
        page.locator('[data-go="Habits"]').first.click()
        page.locator('[data-a="new"]').click()
        page.locator('#wn').fill('QA Review spacing')
        page.locator('[data-a="ftype"][data-i="daily"]').click()
        page.locator('[data-a="next"]').click()
        size=page.locator('#wn').evaluate('(el) => getComputedStyle(el).fontSize')
        field_height=page.locator('#wn').bounding_box()['height']
        page.locator('#wt').fill('19:30')
        page.locator('[data-a="next"]').click()
        page.wait_for_function('window.scrollY === 0')
        assert page.locator('.bd').inner_text() == '3 of 3'
        rows=page.locator('.wp .rv')
        assert rows.count()==6
        assert all(r['font']==size and r['height']>=field_height-1 and r['left']>0 and r['right']<width for r in rows.evaluate_all('(rows) => rows.map(el => ({font:getComputedStyle(el).fontSize,height:el.getBoundingClientRect().height,left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right}))'))
        if width==430:
            save=page.locator('[data-a="save"]').bounding_box()
            assert save['y']+save['height'] <= height-bottom,save
        page.locator('[data-a="back"]').click()
        assert page.locator('.bd').inner_text() == '2 of 3'
        assert page.locator('#wt').input_value() == '19:30'
        page.close()
    browser.close()
if server:
    server.shutdown()
print('PASS: Step 3 text and row height match Step 2 fields at three phone widths; Save fits at iPhone 15 Pro Max size')
