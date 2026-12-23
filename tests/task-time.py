"""Verify optional task times on a one-page editor and in the Home card."""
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
    for width in (320, 430):
        device = dict(p.devices['iPhone 15 Pro Max'], viewport={'width': width, 'height': 860})
        with browser.new_context(**device, timezone_id='Asia/Beirut') as ctx:
            page = ctx.new_page()
            page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url)
            header = page.locator('.hd[data-go="To-do"]')
            card = page.locator('.card').filter(has=header)
            header.click()
            add = page.get_by_role('button', name='+ Add task', exact=True)
            add.click()
            day = page.locator('#gdte').input_value()
            time = page.get_by_label('Time', exact=True)
            expect(time).to_have_value('')
            page.locator('#gn').fill('Pick up a parcel with a longer task name')
            time.fill('15:30')
            page.locator('#gdte').fill('')
            page.get_by_role('button', name='Save task').click()
            expect(page.get_by_role('alert')).to_contain_text('Choose a date')
            page.locator('#gdte').fill(day)
            page.get_by_role('button', name='Save task').click()
            task = page.locator('.gr').filter(has_text='Pick up a parcel')
            expect(task).to_contain_text('3:30 PM')
            add.click()
            page.locator('#gn').fill('Untimed task')
            page.locator('#gdte').fill('')
            page.get_by_role('button', name='Save task').click()
            expect(page.get_by_text('Untimed task', exact=True)).to_be_visible()
            page.get_by_role('button', name='Home', exact=True).click()
            expect(card.locator('.home-task-time')).to_have_text('3:30 PM')
            assert card.locator('.home-task-time').evaluate("""el =>
                el.getBoundingClientRect().right<=el.closest('.row').getBoundingClientRect().right+1""")
            expect(card.locator('.row').filter(has_text='Untimed task').locator('em')).to_have_count(0)
            page.reload()
            header.click()
            task.get_by_role('button', name='Edit', exact=True).click()
            expect(time).to_have_value('15:30')
            time.fill('')
            page.get_by_role('button', name='Save changes').click()
            expect(task).not_to_contain_text('3:30 PM')
            page.get_by_role('button', name='Home', exact=True).click()
            expect(card.locator('.home-task-time')).to_have_count(0)
    print('PASS: optional task times fit, save, appear on Home, persist and can be cleared')
