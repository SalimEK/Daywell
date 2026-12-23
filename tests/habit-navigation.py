#!/usr/bin/env python3
"""Verify full-row Home toggles, the Add Habit gap and wizard scroll resets."""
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
    device={**p.devices['iPhone 15 Pro Max'],'viewport':{'width':430,'height':525}}
    page=browser.new_page(**device,service_workers='block')
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url,wait_until='domcontentloaded')
    page.get_by_role('heading',name='Praxis').wait_for()
    page.evaluate("""() => {
      const date=dk(today);
      HS.habits=['daily','weekdays','weekly','monthly','interval'].map(type=>({
        ...newDraft(),type,id:'qa-'+type,name:'QA '+type,start:date,days:[today.getDay()],
        target:3,mMode:'date',mDate:today.getDate(),every:2,unit:'days'
      }));
      HS.habits.push({...newDraft(),type:'daily',id:'qa-multi',name:'QA multi',start:date,slots:['morning','night']});
      hsave();
      render();
    }""")
    for schedule in ('daily','weekdays','weekly','monthly','interval','multi'):
        row=page.get_by_role('button',name='Toggle QA '+schedule,exact=True)
        assert row.get_attribute('aria-pressed')=='false'
        row.get_by_text('QA '+schedule,exact=True).click()
        if schedule=='multi':
            assert row.get_attribute('aria-pressed')=='false'
            row.click()
        assert row.get_attribute('aria-pressed')=='true', schedule
        assert row.locator('.ck.on').evaluate("(node) => getComputedStyle(node, '::after').content")=='""'
        assert page.evaluate("(id) => !!JSON.parse(localStorage.getItem('daywell_v4')).log[id][dk(today)]",'qa-'+schedule)
        row.click()
        assert row.get_attribute('aria-pressed')=='false', schedule
        assert not page.evaluate("(id) => !!JSON.parse(localStorage.getItem('daywell_v4')).log[id][dk(today)]",'qa-'+schedule)
    page.locator('[data-go="Habits"]').first.click()
    add=page.locator('[data-a="new"]')
    gap=page.locator('#hl > .hc').last.evaluate("(card) => document.querySelector('[data-a=new]').getBoundingClientRect().top - card.getBoundingClientRect().bottom")
    assert gap>=14,gap

    def from_bottom(action, step):
        page.evaluate("window.scrollTo(0,document.documentElement.scrollHeight)")
        assert page.evaluate("window.scrollY")>0
        page.locator(action).first.click()
        page.wait_for_function('window.scrollY === 0')
        assert step in page.locator('.bd').inner_text()
        assert page.locator('.wt').bounding_box()['y']>=0

    from_bottom('[data-a="new"]','1 of 3')
    page.locator('#wn').fill('QA scroll positioning')
    page.locator('[data-a="ftype"][data-i="daily"]').click()
    from_bottom('[data-a="next"]','2 of 3')
    from_bottom('[data-a="next"]','3 of 3')
    from_bottom('[data-a="back"]','2 of 3')
    from_bottom('[data-a="back"]','1 of 3')
    assert page.locator('#wn').input_value()=='QA scroll positioning'
    from_bottom('[data-a="next"]','2 of 3')
    from_bottom('[data-a="next"]','3 of 3')
    from_bottom('[data-a="goto"][data-i="2"]','2 of 3')
    browser.close()
if server:
    server.shutdown()
print('PASS: tap and undo for all Home schedule types, Add Habit spacing, and forward/back/Edit wizard positioning')
