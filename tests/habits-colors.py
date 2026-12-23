#!/usr/bin/env python3
"""Verify Habits and wizard styling in an isolated mobile browser."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url')
url = parser.parse_args().url
server = None
if not url:
    root = Path(__file__).resolve().parents[1]
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=root))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'

def expect(locator, prop, value):
    assert locator.evaluate('(e, k) => getComputedStyle(e)[k]', prop) == value, (prop, value)

with sync_playwright() as p:
    browser = p.webkit.launch()
    page = browser.new_page(**p.devices['iPhone 15 Pro Max'], service_workers='block')
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url, wait_until='load')
    page.get_by_role('heading', name='Praxis').wait_for()
    page.evaluate("""() => {
        const date = dk(today), next = addD(today,1);
        HS.habits = [
          {...newDraft(), id:'test-today', type:'daily', name:'Today example', start:date},
          {...newDraft(), id:'test-upcoming', type:'weekdays', name:'Upcoming example', days:[next.getDay()], start:date}
        ];
        render();
    }""")
    tile = page.locator('.hd[data-go="Habits"]').first
    width = tile.evaluate("e=>getComputedStyle(e.closest('.card')).borderTopWidth")
    assert width == "2px"
    tile.click()
    edge = page.locator('#hl .hc.b').evaluate('e=>getComputedStyle(e).borderLeftColor')
    assert edge == 'rgb(120, 157, 206)'
    expect(page.locator('#hl .hc.o'), 'backgroundColor', 'rgb(255, 242, 235)')
    expect(page.locator('#hl .hc.o'), 'borderLeftColor', 'rgb(212, 154, 123)')
    page.get_by_role('button', name='Complete Today example').click()
    expect(page.locator('#hl .hc.g'), 'borderLeftColor', 'rgb(131, 169, 147)')
    page.locator('[data-a="new"]').click()
    def wizard_edges():
        for panel in page.locator('.wp .wc').all():
            expect(panel, 'borderTopWidth', width)
            expect(panel, 'borderTopColor', edge)
        for caption in page.locator('.wp .wc h3').all():
            expect(caption, 'borderLeftWidth', '0px')
            expect(caption, 'paddingLeft', '0px')
        for field in page.locator('.wp :is(.fo,.wc input,.wc select,.ch button,.rr,.sp button,.wc .rv)').all():
            expect(field, 'borderLeftWidth', width)
            expect(field, 'borderLeftColor', edge)

    wizard_edges()
    expect(page.locator('.wp .pr'), 'backgroundColor', 'rgb(138, 173, 220)')
    page.locator('#wn').fill('Test habit')
    for mode in ('weekdays','weekly','monthly','interval','daily'):
        page.locator(f'[data-a="ftype"][data-i="{mode}"]').click()
        expect(page.locator('.fo.on'), 'backgroundColor', 'rgb(252, 242, 243)')
        expect(page.locator('.fo.on'), 'borderLeftColor', edge)
        page.locator('[data-a="next"]').click()
        wizard_edges()
        if mode != 'daily':
            page.locator('[data-a="back"]').click()
    page.locator('[data-a="next"]').click()
    page.locator('.wp .wc .rv').first.wait_for()
    wizard_edges()
    browser.close()
if server:
    server.shutdown()
print('PASS: Habits colors and all three wizard steps match the approved palette')
