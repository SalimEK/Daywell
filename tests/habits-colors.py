#!/usr/bin/env python3
"""Verify Habits and wizard styling in an isolated mobile browser."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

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
    page.goto(url, wait_until='load')
    page.get_by_role('heading', name='Praxis').wait_for()
    page.evaluate("""() => {
        const date = dk(today), next = addD(today,1);
        HS.habits = [
          {...newDraft(), id:'test-today', type:'daily', name:'Today example', start:date},
          {...newDraft(), id:'test-upcoming', type:'weekdays', name:'Upcoming example', days:[next.getDay()], start:date}
        ];
        render();
    }""")
    page.locator('[data-go="Habits"]').first.click()
    expect(page.locator('#hl .hc.b'), 'borderLeftColor', 'rgb(120, 157, 206)')
    expect(page.locator('#hl .hc.o'), 'backgroundColor', 'rgb(255, 242, 235)')
    expect(page.locator('#hl .hc.o'), 'borderLeftColor', 'rgb(212, 154, 123)')
    page.get_by_role('button', name='Complete Today example').click()
    expect(page.locator('#hl .hc.g'), 'borderLeftColor', 'rgb(131, 169, 147)')
    page.locator('[data-a="new"]').click()
    expect(page.locator('.wp .pr'), 'backgroundColor', 'rgb(138, 173, 220)')
    page.locator('#wn').fill('Test habit')
    page.locator('[data-a="ftype"][data-i="daily"]').click()
    expect(page.locator('.fo.on'), 'backgroundColor', 'rgb(252, 242, 243)')
    expect(page.locator('.fo.on'), 'borderLeftColor', 'rgb(214, 170, 176)')
    page.locator('[data-a="next"]').click()
    expect(page.locator('#wn'), 'borderLeftColor', 'rgb(170, 195, 224)')
    page.locator('[data-a="next"]').click()
    expect(page.locator('.wp .wc .rv').first, 'borderLeftColor', 'rgb(170, 195, 224)')
    browser.close()
if server:
    server.shutdown()
print('PASS: Habits colors and all three wizard steps match the approved palette')
