"""Mobile Events: flexible recurrence, a single edit/cancel, multi-day agenda and filtering."""
import functools
import http.server
import os
import threading
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from praxis_test_acceptance import goto_accepted
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    b=p.webkit.launch()
    ctx=b.new_context(**dict(p.devices['iPhone 15 Pro Max'],viewport={'width':320,'height':860}),timezone_id='Asia/Beirut')
    page=ctx.new_page()
    page.clock.install(time='2026-12-21T09:00:00Z')
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url)
    page.locator('.hd[data-go="Events"]').click()
    def setday(day):
        page.locator('#dpick').evaluate("(el,d)=>{el.value=d;el.dispatchEvent(new Event('change',{bubbles:true}))}",day)
    def row(name,group):
        return page.locator(f'[data-group={group}] .gr').filter(has=page.get_by_text(name,exact=True))
    page.get_by_role('button',name='+ Add event').click()
    page.locator('#gn').fill('Biweekly')
    page.locator('#event-repeat').select_option('weekdays')
    page.locator('#event-interval').fill('2')
    page.locator('[data-event-weekday][value="1"]').check()
    page.locator('[data-event-weekday][value="3"]').check()
    page.locator('#event-category').select_option('Work')
    page.get_by_role('button',name='Save event',exact=True).click()
    expect(row('Biweekly','open')).to_be_visible()
    expect(row('Biweekly','upcoming')).to_have_count(1)
    row('Biweekly','upcoming').get_by_role('button',name='Edit occurrence').click()
    expect(page.get_by_role('heading',name='Edit occurrence')).to_be_visible()
    expect(page.locator('#gdte')).to_have_value('2026-12-23')
    page.locator('#gn').fill('Moved only')
    page.locator('#gdte').fill('2026-12-24')
    page.get_by_role('button',name='Save changes').click()
    expect(row('Moved only','upcoming')).to_be_visible()
    setday('2026-12-23')
    expect(row('Biweekly','open')).to_have_count(0)
    setday('2026-12-24')
    expect(row('Moved only','open')).to_be_visible()
    setday('2027-01-04')
    expect(row('Biweekly','open')).to_be_visible()
    page.once('dialog',lambda d:d.accept())
    row('Biweekly','open').get_by_role('button',name='Cancel occurrence').click()
    expect(row('Biweekly','cancelled')).to_be_visible()
    setday('2027-01-06')
    expect(row('Biweekly','open')).to_be_visible()
    page.locator('#event-search').fill('not found')
    expect(row('Biweekly','open')).to_have_count(0)
    page.locator('#event-search').fill('')
    page.locator('#event-category-filter').select_option('Personal')
    expect(row('Biweekly','open')).to_have_count(0)
    page.locator('#event-category-filter').select_option('')
    page.get_by_role('button',name='+ Add event').click()
    page.locator('#gn').fill('Overnight')
    page.locator('#event-all-day').uncheck()
    page.locator('#gt').fill('23:00')
    page.locator('#event-end-date').fill('2027-01-07')
    page.locator('#event-end').fill('01:00')
    page.get_by_role('button',name='Save event',exact=True).click()
    expect(row('Overnight','open')).to_be_visible()
    setday('2027-01-07')
    expect(row('Overnight','open')).to_be_visible()
    page.reload()
    data=page.evaluate("JSON.parse(localStorage.getItem('daywell_v4')).lists.Events")
    assert data[0]['eventOptions']['exceptions']['2027-01-04']['cancelled']
    assert data[1]['eventOptions']['endDate']=='2027-01-07'
    print('PASS: mobile event recurrence, agenda, individual changes, filter, overnight and persistence')
