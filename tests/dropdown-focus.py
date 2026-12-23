"""Verify native dropdown focus indicators in the Praxis screens that use them."""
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
    page = browser.new_context(**device).new_page()

    def go(section):
        page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url, wait_until='domcontentloaded')
        page.locator(f'[data-go="{section}"]').first.click()

    def ring(selector, expected, match_edge=False):
        field = page.locator(selector)
        expect(field).to_be_visible()
        field.focus()
        expect(field).to_be_focused()
        css = field.evaluate("""el => {
          const s = getComputedStyle(el);
          return [s.outlineColor, s.outlineStyle, s.outlineWidth, s.borderLeftColor];
        }""")
        assert css[:3] == [expected, 'solid', '2px'], (selector, css)
        if match_edge:
            assert css[0] == css[3], (selector, css)

    go('Events')
    page.locator('[data-a=gnew]').click()
    ring('#event-repeat', 'rgb(228, 155, 121)', True)
    page.locator('#event-repeat').select_option('weekly')
    expect(page.locator('#event-until')).to_be_enabled()

    go('Medicine')
    page.locator('[data-a=gnew]').click()
    page.locator('#gn').fill('Demo medicine')
    page.get_by_role('button', name='Every day', exact=True).click()
    page.locator('[data-a=ga]').click()
    ring('#med-count', 'rgb(236, 78, 134)', True)
    ring('#med-when-0', 'rgb(236, 78, 134)', True)

    go('Habits')
    page.get_by_role('button', name='Filter', exact=True).click()
    for selector in ('#fc', '#ft', '#fs'):
        ring(selector, 'rgb(120, 157, 206)')
    page.locator('[data-a=new]').click()
    ring('#wcat', 'rgb(120, 157, 206)', True)

    go('Becoming')
    ring('#rv-focus', 'rgb(120, 157, 206)')
    print('PASS: native dropdown focus matches Events, Medicine, Habits and Becoming')
