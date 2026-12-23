#!/usr/bin/env python3
"""First-use gate, local receipt, and offline gate using disposable WebKit storage."""
import functools
import http.server
import json
import pathlib
import threading
import time
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parents[1]
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as play:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'
    browser = play.webkit.launch()
    context = browser.new_context(**play.devices['iPhone 15 Pro Max'],accept_downloads=True)
    page = context.new_page()
    def wait(expr,seconds=20):
        deadline=time.monotonic()+seconds
        while time.monotonic()<deadline:
            if page.evaluate(expr):return
            page.wait_for_timeout(200)
        raise AssertionError(expr)
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (_) {}")
    app_loads=[]
    page.on('request',lambda request: app_loads.append(request.url) if 'app.js?' in request.url else None)
    page.goto(url,wait_until='domcontentloaded')
    page.get_by_role('heading',name='Review the Praxis terms').wait_for()
    assert not app_loads
    button=page.get_by_role('button',name='Accept and open Praxis')
    assert button.is_disabled()
    page.locator('#praxis-accept-terms').check()
    button.click()
    wait('window.__praxisStarted')
    assert len(app_loads)==1
    live=json.loads(page.evaluate("localStorage.getItem('praxis_legal_acceptance_v1')"))
    assert len(live)==1 and live[0]['accepted']
    page.get_by_role('button',name='Settings',exact=True).first.click()
    page.get_by_role('button',name='Legal documents & receipts').click()
    with page.expect_download() as info:
        page.get_by_role('button',name='Download receipt').click()
    assert json.loads(pathlib.Path(info.value.path()).read_text())==live[0]
    page.get_by_role('button',name='Close',exact=True).click()
    page.evaluate('navigator.serviceWorker.ready.then(() => true)')
    page.reload()
    wait('navigator.serviceWorker.controller && window.__praxisStarted')
    page.evaluate("localStorage.setItem('praxis_legal_acceptance_v1', JSON.stringify([{accepted:true,version:'0.9',fingerprint:'older',acceptedAt:'2026-12-01T00:00:00Z'}]))")
    context.set_offline(True)
    page.reload()
    page.get_by_role('heading',name='Review the Praxis terms').wait_for()
    assert page.get_by_role('button',name='Accept and open Praxis').is_disabled()
    page.locator('#praxis-accept-terms').check()
    page.get_by_role('button',name='Accept and open Praxis').click()
    wait('window.__praxisStarted')
    browser.close()
print('PASS: first-use block before app.js, downloaded receipt, and changed-license acceptance offline')
