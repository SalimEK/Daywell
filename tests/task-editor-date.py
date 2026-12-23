"""Check standalone date/time fields and task saving in mobile WebKit."""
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

with sync_playwright() as play:
    browser = play.webkit.launch()
    for width in (320, 375, 430):
        device = dict(play.devices['iPhone 15 Pro Max'], viewport={'width': width, 'height': 860})
        with browser.new_context(**device, locale='en-GB', timezone_id='Asia/Beirut') as ctx:
            page = ctx.new_page()
            page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url)
            for section in ('To-do', 'Events'):
                page.locator(f'.hd[data-go="{section}"]').click()
                page.locator('[data-a=gnew]').click()
                controls = [page.locator('#gdte')]
                if section == 'To-do':
                    expect(page.get_by_label('Time', exact=True)).to_have_value('')
                    controls.append(page.locator('#gt'))
                if section == 'Events':
                    page.locator('#event-all-day').uncheck()
                    controls.extend([page.locator('#gt'), page.locator('#event-end')])
                for control in controls:
                    expect(control).to_be_visible()
                    geometry = control.evaluate("""el => {
                        const field = el.getBoundingClientRect();
                        const card = el.closest('.wc');
                        const frame = card.getBoundingClientRect();
                        const style = getComputedStyle(card);
                        return {
                            fits: field.left >= frame.left + parseFloat(style.paddingLeft) - 1
                               && field.right <= frame.right - parseFloat(style.paddingRight) + 1
                               && field.right <= innerWidth,
                            appearance: getComputedStyle(el).appearance
                        };
                    }""")
                    assert geometry == {'fits': True, 'appearance': 'none'}, (width, section, geometry)
                if section == 'To-do':
                    page.locator('#gn').fill('Date field regression task')
                    page.locator('#gdte').fill('2099-01-20')
                    page.locator('#gb').fill('Test details')
                    page.get_by_role('button', name='Save task').click()
                    expect(page.get_by_text('Date field regression task', exact=True)).to_be_visible()
                    result = page.evaluate("""JSON.parse(localStorage.getItem('daywell_v4'))
                        .lists['To-do'].find(task => task.name === 'Date field regression task')""")
                    assert result['date'] == '2099-01-20' and result['body'] == 'Test details'
                else:
                    page.locator('[data-a=gx]').click()
                page.get_by_role('button', name='Home', exact=True).click()
    print('Task date and event date/time fit at 320, 375, 430px; task name, date and details save.')
