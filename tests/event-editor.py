"""Exercise the one-page Events editor, recurrence and date-aware completion."""
import functools
import http.server
import os
import threading
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from praxis_test_acceptance import goto_accepted

root = Path(__file__).resolve().parents[1]
server = http.server.ThreadingHTTPServer(
    ('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    browser = p.webkit.launch()
    device = dict(p.devices['iPhone 15 Pro Max'], viewport={'width': 320, 'height': 860})
    ctx = browser.new_context(**device, timezone_id='Asia/Beirut')
    page = ctx.new_page()
    page.clock.install(time='2026-12-21T09:00:00Z')
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url)
    page.locator('.hd[data-go="Events"]').click()

    def open_new():
        page.get_by_role('button', name='+ Add event', exact=True).click()
        expect(page.get_by_role('heading', name='New event')).to_be_visible()

    def date(day):
        page.locator('#dpick').evaluate(
            "(el,day)=>{el.value=day;el.dispatchEvent(new Event('change',{bubbles:true}));}", day)

    def find(name, group='open'):
        return page.locator(f'[data-group={group}] .gr').filter(has=page.get_by_text(name, exact=True))

    open_new()
    expect(page.locator('#event-all-day')).to_be_checked()
    expect(page.locator('#gt')).to_be_visible()
    expect(page.locator('#gt')).to_be_disabled()
    expect(page.locator('#event-location')).to_be_visible()
    expect(page.locator('#gb')).to_be_visible()
    expect(page.locator('#event-until')).to_be_visible()
    expect(page.locator('#event-until')).to_be_disabled()
    expect(page.get_by_text('More options', exact=True)).to_have_count(0)
    assert page.locator('#event-repeat').evaluate("""el => {
        const p = el.closest('.wc'), frame = p.getBoundingClientRect();
        const s = getComputedStyle(p), r = el.getBoundingClientRect();
        return r.right <= frame.right - parseFloat(s.paddingRight) + 1
            && r.left >= frame.left + parseFloat(s.paddingLeft) - 1
            && r.right <= innerWidth;
    }""")
    page.locator('#gn').fill('Public holiday')
    page.get_by_role('button', name='Save event').click()
    expect(find('Public holiday')).to_contain_text('All day')

    open_new()
    page.locator('#gn').fill('Weekly lesson')
    page.locator('#event-all-day').uncheck()
    page.locator('#gt').fill('11:30')
    page.locator('#event-end').fill('11:00')
    page.get_by_role('button', name='Save event').click()
    expect(page.get_by_role('alert')).to_contain_text('after the start time')
    page.locator('#event-end').fill('12:00')
    page.locator('#event-location').fill('Music room')
    page.locator('#gb').fill('Bring the score')
    page.locator('#event-repeat').select_option('weekly')
    page.locator('#event-until').fill('2026-12-20')
    page.get_by_role('button', name='Save event').click()
    expect(page.get_by_role('alert')).to_contain_text('repeat end date')
    page.locator('#event-until').fill('2027-01-04')
    page.get_by_role('button', name='Save event').click()
    expect(find('Weekly lesson')).to_contain_text('11:30 AM – 12:00 PM')
    expect(find('Weekly lesson')).to_contain_text('Music room')
    expect(find('Weekly lesson')).to_contain_text('Bring the score')
    page.clock.fast_forward(61 * 60_000)
    expect(find('Weekly lesson','completed')).to_be_visible()
    date('2026-12-22')
    expect(find('Weekly lesson')).to_have_count(0)
    date('2027-01-04')
    expect(find('Weekly lesson')).to_be_visible()
    find('Weekly lesson').get_by_role('button',name='Edit series').click()
    expect(page.locator('#gdte')).to_have_value('2026-12-21')
    expect(page.locator('#event-location')).to_have_value('Music room')
    expect(page.locator('#event-end')).to_have_value('12:00')
    page.locator('#gn').fill('Revised lesson')
    page.get_by_role('button',name='Save changes').click()
    expect(find('Revised lesson')).to_be_visible()
    date('2027-01-11')
    expect(find('Revised lesson')).to_have_count(0)
    date('2027-01-04')
    page.get_by_role('button',name='Home',exact=True).click()
    expect(page.locator('.card').filter(has=page.locator('.hd[data-go="Events"]'))).to_contain_text('Revised lesson')
    page.reload()
    saved=page.evaluate("JSON.parse(localStorage.getItem('daywell_v4')).lists.Events")
    assert len(saved)==2 and saved[1]['eventOptions']=={
        'location':'Music room','repeat':'weekly','until':'2027-01-04','end':'12:00'}
    # Calendar repeats respect real dates instead of shifting short-month occurrences.
    assert page.evaluate("""() => [
      eventOccursOn({date:'2027-01-31',eventOptions:{repeat:'monthly'}},'2027-02-28'),
      eventOccursOn({date:'2027-01-31',eventOptions:{repeat:'monthly'}},'2027-03-31'),
      eventOccursOn({date:'2028-02-29',eventOptions:{repeat:'yearly'}},'2029-02-28'),
      eventOccursOn({date:'2028-02-29',eventOptions:{repeat:'yearly'}},'2032-02-29'),
      eventOccursOn({date:'2027-01-31',eventOptions:{repeat:'daily'}},'2027-02-01')
    ]""")==[False,True,False,True,True]
    print('PASS: one-page Events, validation, timed rollover, recurrence, series edits, Home and persistence')
