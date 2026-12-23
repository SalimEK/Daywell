#!/usr/bin/env python3
"""Praxis end-to-end smoke test. Each case uses a fresh, disposable browser profile."""
import argparse
import functools
import http.server
import json
import pathlib
import tempfile
import time
import threading
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted

ROOT = pathlib.Path(__file__).resolve().parents[1]
SECTIONS = ['To-do', 'Events', 'Medicine', 'Groceries', 'Notes']
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url', help='Test a deployed HTTPS URL instead of serving the current checkout')
parser.add_argument('--browser', choices=['webkit', 'chromium'], default='webkit')
args = parser.parse_args()
server = None
if args.url:
    url = args.url
else:
    server = http.server.ThreadingHTTPServer(
        ('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'

def field(page, selector, value):
    page.locator(selector).fill(value)

def act(page, action, value=None):
    target = f'[data-a="{action}"]'
    if value is not None:
        target += f'[data-i="{value}"]'
    page.locator(target).first.click()

def go(page, view):
    page.locator(f'[data-go="{view}"]').first.click()

def section_rows(page):
    return page.locator('.gr')

def open_app(page):
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url, wait_until='domcontentloaded')
    page.wait_for_function('window.__praxisStarted === true')
    assert page.locator('h1').first.inner_text() == 'Praxis'

def new_habit(page, schedule, label):
    act(page, 'new')
    field(page, '#wn', label)
    act(page, 'ftype', schedule)
    act(page, 'next')
    assert '2 of 3' in page.locator('.bd').inner_text()
    if schedule == 'weekdays':
        act(page, 'day', '1')
    elif schedule == 'monthly':
        act(page, 'mm', 'date')
        page.locator('#wmd').select_option('15')
    elif schedule == 'weekly':
        act(page, 'tp')
    elif schedule == 'interval':
        field(page, '#wev', '2')
        page.locator('#wu').select_option('days')
    field(page, '#wt', '19:30')
    for field_id in ('#wt', '#ws', '#we'):
        box = page.locator(field_id).bounding_box()
        card = page.locator('.wp .wc').first.bounding_box()
        assert box['x'] > card['x'] and box['x'] + box['width'] < card['x'] + card['width']
    first, second = [page.locator(key).bounding_box() for key in ('#ws', '#we')]
    assert second['x'] - first['x'] - first['width'] >= 9
    assert len({r['y'] for r in page.locator('.ch.t button').evaluate_all('(items) => items.map(i => ({y:i.getBoundingClientRect().y}))')}) == 1
    act(page, 'next')
    assert '3 of 3' in page.locator('.bd').inner_text()
    assert label in page.locator('.wc').first.inner_text()
    act(page, 'save')
    assert page.locator('h1').inner_text() == 'Habits'

with sync_playwright() as play:
    browser = getattr(play, args.browser).launch()
    device = play.devices['iPhone 15 Pro Max']
    context = browser.new_context(**device, accept_downloads=True)
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(12000)
    open_app(page)
    page.evaluate("navigator.serviceWorker.ready.then(() => true)")
    if not page.evaluate('!!navigator.serviceWorker.controller'):
        open_app(page)
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    print('PASS: deployed or local entry, app boot, service-worker activation', flush=True)

    ds_before = page.locator('.dn b').first.inner_text()
    page.get_by_role('button', name='Next day').first.click()
    assert page.locator('.dn b').first.inner_text() != ds_before
    page.get_by_role('button', name='Today', exact=True).first.click()
    assert page.locator('.dn b').first.inner_text() == ds_before
    go(page, 'Habits')
    for schedule in ('daily', 'weekdays', 'weekly', 'monthly', 'interval'):
        new_habit(page, schedule, 'QA habit ' + schedule)
    assert page.evaluate('JSON.parse(localStorage.getItem("daywell_v4")).habits.length') == 5
    field(page, '#hsq', 'daily')
    assert page.get_by_text('QA habit daily', exact=True).count() == 1
    assert page.get_by_text('QA habit interval', exact=True).count() == 0
    field(page, '#hsq', '')
    go(page, 'Home')
    page.get_by_role('button', name='Toggle QA habit daily').click()
    assert page.get_by_role('button', name='Toggle QA habit daily').get_attribute('aria-pressed') == 'true'
    go(page, 'Habits')
    habit_mark = page.locator('#hl .hc.g .hr > svg').first
    habit_mark.wait_for()
    check_path = habit_mark.locator('path').get_attribute('d')
    check_stroke = habit_mark.get_attribute('stroke')
    go(page, 'Home')
    print('PASS: day navigation, five wizard schedules, mobile fields, search, completion', flush=True)

    for section in SECTIONS:
        go(page, section)
        title = 'QA ' + section
        assert page.locator('#gn').count() == 0
        if section in ('To-do','Events'):
            page.get_by_role('button', name='Next day').click()
            selected_date = page.locator('#dpick').input_value()
        act(page, 'gnew', section)
        assert page.locator('#list-editor-form').count() == 1 and section_rows(page).count() == 0
        if section in ('To-do','Events'):
            assert page.locator('#gdte').input_value() == selected_date
        # Back discards a draft without a write.
        field(page, '#gn', 'QA unsaved draft')
        act(page, 'gx')
        assert page.locator('#gn').count() == 0
        assert page.get_by_text('QA unsaved draft', exact=True).count() == 0
        act(page, 'gnew', section)
        assert page.locator('#gn').input_value() == ''
        field(page, '#gn', '   ')
        act(page, 'ga', section)
        assert page.get_by_role('alert').filter(has_text='Enter a').is_visible()
        field(page, '#gn', title)
        if section == 'Events':
            page.locator('#event-all-day').uncheck()
            field(page, '#gt', '08:00')
        if section in ('Medicine', 'Groceries'):
            field(page, '#gq', 'QA quantity')
        if section in ('Notes', 'To-do'):
            field(page, '#gb', 'QA details')
        if section == 'Medicine' and page.locator('#med-choice-daily[aria-pressed=false]').count():
            page.get_by_role('button', name='Every day', exact=True).click()
        act(page, 'ga', section)
        if section == 'Medicine':
            act(page, 'ga', section)
            assert page.locator('.med-review').count() == 1
            act(page, 'ga', section)
        assert title in section_rows(page).first.inner_text()
        if section in ('To-do','Events'):
            assert page.locator('#dpick').input_value() == selected_date
        act(page, 'ge')
        field(page, '#gn', title + ' revised')
        if section == 'Medicine' and page.locator('#med-choice-daily[aria-pressed=false]').count():
            page.get_by_role('button', name='Every day', exact=True).click()
        act(page, 'ga', section)
        if section == 'Medicine':
            act(page, 'ga', section)
            assert page.locator('.med-review').count() == 1
            act(page, 'ga', section)
        assert title + ' revised' in section_rows(page).first.inner_text()
        if section != 'Events':
            act(page, 'gt')
            check = section_rows(page).first.locator('.gk.on')
            assert check.count() == 1
            assert check.get_attribute('aria-pressed') == 'true'
            assert check.locator('svg').get_attribute('stroke') == check_stroke
            assert check.locator('path').get_attribute('d') == check_path
            assert check.locator('circle').count() == 1
            assert check.evaluate('e=>getComputedStyle(e).backgroundColor') == 'rgba(0, 0, 0, 0)'
            check.click()
            assert section_rows(page).first.locator('.gk[aria-pressed=false] svg').count() == 0
            act(page, 'gt')
        else:
            assert section_rows(page).first.locator('.gk').count() == 0
        act(page, 'gnew', section)
        field(page, '#gn', 'QA item to delete')
        if section == 'Medicine' and page.locator('#med-choice-daily[aria-pressed=false]').count():
            page.get_by_role('button', name='Every day', exact=True).click()
        act(page, 'ga', section)
        if section == 'Medicine':
            act(page, 'ga', section)
            assert page.locator('.med-review').count() == 1
            act(page, 'ga', section)
        doomed = section_rows(page).filter(has_text='QA item to delete')
        doomed.get_by_role('button', name='Delete', exact=True).click()
        doomed.get_by_role('button', name='Delete', exact=True).click()
        assert doomed.count() == 0
        if section in ('To-do','Events'):
            page.get_by_role('button', name='Today', exact=True).click()
        go(page, 'Home')
    assert page.get_by_text('QA Medicine revised', exact=True).count() == 0
    page.get_by_role('button', name='Show', exact=True).click()
    assert page.get_by_text('QA Medicine revised', exact=True).count() == 1
    def home_mark(locator):
        return locator.evaluate("e=>{const c=getComputedStyle(e,'::after');return [c.content,c.borderBottomWidth,c.borderLeftWidth,c.transform]}")
    habit_home = home_mark(page.locator('#l-Habits .ck.on').first)
    med = page.get_by_role('button', name='Toggle QA Medicine revised', exact=False)
    assert med.get_attribute('aria-pressed') == 'true' and med.inner_text() == ''
    assert home_mark(med) == habit_home and habit_home[0] != 'none'
    page.get_by_role('button', name='Next day').click()
    todo = page.get_by_role('button', name='Toggle QA To-do revised')
    assert todo.get_attribute('aria-pressed') == 'true' and todo.inner_text() == ''
    assert home_mark(todo) == habit_home
    page.get_by_role('button', name='Today', exact=True).click()
    page.get_by_role('button', name='Hide', exact=True).click()
    assert page.get_by_text('QA Medicine revised', exact=True).count() == 0
    print('PASS: add, edit, delete and applicable toggle in five sections; Medicine privacy', flush=True)

    go(page, 'Settings')
    with tempfile.TemporaryDirectory() as temp:
        path = pathlib.Path(temp) / 'praxis-test-backup.json'
        with page.expect_download() as download:
            act(page, 'export')
        download.value.save_as(path)
        backup = json.loads(path.read_text())
        assert backup['app'] == 'Daywell' and len(backup['data']['habits']) == 5
        assert all(len(backup['data']['lists'][k]) == 1 for k in SECTIONS)
        restored_context = browser.new_context(**device)
        restored_page = restored_context.new_page()
        open_app(restored_page)
        restored_page.on('dialog', lambda dialog: dialog.accept())
        go(restored_page, 'Settings')
        restored_page.locator('#restore').set_input_files(path)
        until = time.monotonic() + 10
        while not restored_page.evaluate('() => JSON.parse(localStorage.getItem("daywell_v4") || "null")?.habits.length === 5'):
            assert time.monotonic() < until, 'Restored data did not reach storage'
            restored_page.wait_for_timeout(100)
        restored_page.reload(wait_until='domcontentloaded')
        assert restored_page.evaluate('JSON.parse(localStorage.getItem("daywell_v4")).habits.length') == 5
        restored_context.close()
    print('PASS: JSON export, clean-profile restore, reload', flush=True)

    if server:
        go(page, 'Home')
        server.shutdown()
        server.server_close()
        server = None
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function('window.__praxisStarted === true')
        go(page, 'Habits')
        assert page.get_by_text('QA habit daily', exact=True).count() == 1
        print('PASS: warm offline boot and reading locally stored fixture', flush=True)
    assert not errors, errors
    context.close()
    browser.close()
if server:
    server.shutdown()
