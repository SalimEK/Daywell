"""Check completion groups and automatic, local-time event rollover."""
import functools, http.server, os, threading
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from praxis_test_acceptance import goto_accepted

root = Path(__file__).resolve().parents[1]
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{server.server_port}/'

def record(id, name, **kw):
    return {'id': id, 'name': name, **kw}

data = dict(v=1, cats=[], habits=[], log={}, lists={
    'To-do': [record('older', 'Overdue task', date='2026-12-18'), record('task', 'Today task', date='2026-12-19'), record('future', 'Future task', date='2026-12-20')],
    'Events': [
        record('yesterday', 'Past all-day event', date='2026-12-18'),
        record('old', 'Earlier event', date='2026-12-19', time='08:00'),
        record('soon', 'Next event', date='2026-12-19', time='12:00'),
        record('today', 'Today all-day event', date='2026-12-19'),
        record('future-event', 'Tomorrow event', date='2026-12-20', time='08:00'),
        record('no-date', 'Undated event', time='08:00'),
        record('cancel', 'Cancelled event', date='2026-12-19', time='08:00', status='cancelled'),
    ],
    'Medicine': [record('med', 'Dose', frequency='Daily'), record('archive', 'Inactive dose', status='inactive', done=True)],
    'Groceries': [record('grocery', 'Apples')],
    'Notes': [record('note', 'Reading list')],
})
with sync_playwright() as p:
    browser = p.webkit.launch()
    ctx = browser.new_context(**p.devices['iPhone 15 Pro Max'], timezone_id='Asia/Beirut')
    page = ctx.new_page()
    page.clock.install(time='2026-12-19T09:59:45Z')  # 11:59:45 in Beirut.
    page.add_init_script(script='''(data => {
        if (!localStorage.getItem('daywell_v4')) localStorage.setItem('daywell_v4', JSON.stringify(data));
    })(''' + __import__('json').dumps(data) + ')')
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url, wait_until='load')
    page.get_by_role('heading', name='Praxis').wait_for()

    def go(section):
        page.locator(f'.hd[data-go="{section}"]').click()
    def home():
        page.get_by_role('button', name='Home', exact=True).click()
    def group(state):
        return page.locator(f'.list-group[data-group="{state}"]')
    def row(state, name):
        return group(state).locator('.gr').filter(has=page.get_by_text(name, exact=True))
    def day(date):
        page.locator('#dpick').evaluate('''(el,value)=>{el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}))}''', date)

    for width in (320, 430):
        page.set_viewport_size({'width':width,'height':900})
        for section, name in [('To-do','Today task'), ('Medicine','Dose'), ('Groceries','Apples')]:
            go(section)
            expect(group('completed')).to_contain_text('Nothing completed yet.')
            item = row('today' if section == 'To-do' else 'open', name)
            item.get_by_role('button', name='Toggle '+name).click()
            done = row('completed', name)
            expect(done).to_be_visible()
            assert done.evaluate('el=>getComputedStyle(el).borderLeftColor') == 'rgb(131, 169, 147)'
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            done.get_by_role('button', name='Undo '+name).click()
            expect(item).to_be_visible()
            if section == 'To-do':
                expect(row('overdue','Overdue task')).to_be_visible()
                expect(row('upcoming','Future task')).to_be_visible()
            if section == 'Medicine':
                page.get_by_role('button',name='Medicines & History ›').click()
                expect(page.locator('.med-record').filter(has_text='Inactive dose')).to_be_visible()
                page.get_by_role('button',name='‹ Back').click()
            home()

    go('Notes')
    page.locator('.note-open').filter(has_text='Reading list').click()
    page.get_by_role('button',name='Archive',exact=True).click()
    page.get_by_role('button',name='‹ Back',exact=True).click()
    page.locator('#note-archive-filter').select_option('archive')
    page.locator('.note-open').filter(has_text='Reading list').click()
    page.get_by_role('button',name='Restore',exact=True).click()
    home()
    page.clock.set_system_time('2026-12-19T09:59:45Z')
    go('Events')
    expect(row('completed','Earlier event').locator('.passed-mark svg')).to_be_visible()
    expect(row('open','Next event')).to_be_visible()
    expect(row('open','Today all-day event')).to_be_visible()
    expect(row('open','Undated event')).to_be_visible()
    expect(row('cancelled','Cancelled event')).to_be_visible()
    expect(page.locator('.section-progress')).to_contain_text('1/5')
    before = page.evaluate("localStorage.getItem('daywell_v4')")
    page.clock.fast_forward(61_000)
    expect(row('completed','Next event')).to_be_visible()
    expect(page.locator('.section-progress')).to_contain_text('2/5')
    day('2026-12-18')
    expect(row('completed','Past all-day event')).to_be_visible()
    day('2026-12-20')
    expect(row('open','Tomorrow event')).to_be_visible()
    day('2026-12-19')
    page.locator('[data-a=gnew]').click()
    page.locator('#gn').fill('Unfinished event draft')
    page.clock.fast_forward((12 * 60 + 1) * 60_000)  # Local date passes while editing.
    expect(page.locator('#gn')).to_have_value('Unfinished event draft')
    page.locator('[data-a=gx]').click()
    expect(row('completed','Today all-day event')).to_be_visible()
    expect(row('open','Undated event')).to_be_visible()
    assert page.evaluate("localStorage.getItem('daywell_v4')") == before

    page.set_viewport_size({'width':1240,'height':900})
    if not page.evaluate("navigator.platform==='MacIntel' && navigator.maxTouchPoints>1"):
        # Non-iPad clients at desktop widths must keep the groups inside the desktop list.
        if page.locator('#app.wide-view').count():
            expect(page.locator('.desktop-list .list-groups')).to_be_visible()
    browser.close()
print('PASS: section groups, Undo, event rollover, date-only/cancelled events, no automatic writes or draft loss')
