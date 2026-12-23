#!/usr/bin/env python3
"""Check Step 1 fits without clipping its two actions, including safe-area space."""
import argparse
import functools
import http.server
import pathlib
import threading
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url')
options = parser.parse_args()
server = None
if options.url:
    url = options.url
else:
    root = pathlib.Path(__file__).resolve().parents[1]
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=root))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'

with sync_playwright() as p:
    browser = p.webkit.launch()
    for width, height, top, bottom, all_options in ((430,932,87,34,True),(390,844,75,34,False),(375,760,75,34,False),(320,568,52,20,False)):
        device = {**p.devices['iPhone 15 Pro Max'], 'viewport': {'width':width,'height':height}}
        page = browser.new_page(**device, service_workers='block')
        page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url, wait_until='domcontentloaded')
        page.get_by_role('heading', name='Praxis').wait_for()
        page.add_style_tag(content=f':root{{--praxis-top-clearance:{top}px;--praxis-bottom-clearance:{bottom}px;padding-top:{top}px;padding-bottom:{bottom}px}}')
        page.evaluate("""() => {
            HS.habits.push({...newDraft(),type:'daily',id:'qa-space',name:'QA space',start:dk(today)});
            hsave();
            render();
        }""")
        page.locator('[data-go="Habits"]').first.click()
        gap = page.locator('#hl .hc').last.evaluate("(card) => document.querySelector('[data-a=new]').getBoundingClientRect().top - card.getBoundingClientRect().bottom")
        assert gap >= 22, (width, height, gap)
        page.locator('[data-a="new"]').click()
        page.wait_for_function('window.scrollY === 0')
        assert page.locator('.bd').inner_text() == '1 of 3'
        assert page.locator('.w1-content').evaluate('(el) => el.scrollTop') == 0
        for label in ('Back', 'Continue'):
            box = page.get_by_role('button', name=label).bounding_box()
            assert box['x'] >= 8 and box['x']+box['width'] <= width-8, (width, label, box)
            assert box['y'] >= top and box['y']+box['height'] <= height-bottom-4, (height, label, box)
            assert box['height'] >= 44, (height, label, box)
        box = page.locator('.w1-content').bounding_box()
        last = page.locator('[data-a=ftype]').last.bounding_box()
        if all_options:
            assert last['y']+last['height'] <= box['y']+box['height'], (width,height,last,box)
        else:
            page.locator('[data-a=ftype]').last.click()
            assert page.locator('[data-a=ftype]').last.get_attribute('aria-pressed') == 'true'
        page.get_by_role('button', name='Back').click()
        assert page.get_by_role('heading', name='Habits', exact=True).is_visible()
        page.close()
    browser.close()
if server:
    server.shutdown()
print('PASS: Add Habit spacing, both Step 1 actions in full on load, and all five options visible at the simulated iPhone 15 Pro Max size')
