#!/usr/bin/env python3
"""First-use gate, local receipt, and offline gate using disposable WebKit storage."""
import functools
import os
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
    binary=os.getenv('PRAXIS_TEST_CHROMIUM')
    browser=play.chromium.launch(executable_path=binary,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process']) if binary else play.webkit.launch()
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
    if os.getenv('PRAXIS_LEGAL_PREVIEW'):page.screenshot(path=os.getenv('PRAXIS_LEGAL_PREVIEW')+'/Praxis-Legal-First-Use.png',animations='disabled')
    button=page.get_by_role('button',name='Accept and open Praxis')
    assert button.is_disabled()
    assert page.get_by_role('button',name='Download existing data recovery copy').count()==0
    def reader():
        before=page.url
        page.get_by_role('button',name='Open legal package (PDF)').click()
        dialog=page.locator('.praxis-pdf-reader[open]')
        dialog.wait_for()
        assert dialog.locator('.praxis-pdf-tools span').inner_text()=='1 / 17'
        assert dialog.get_by_role('button',name='‹ Previous').is_disabled()
        dialog.get_by_role('button',name='Next ›').click()
        assert dialog.locator('.praxis-pdf-tools span').inner_text()=='2 / 17'
        dialog.get_by_role('button',name='Zoom in').click()
        assert dialog.locator('img').get_attribute('class')=='praxis-pdf-zoomed'
        dialog.get_by_role('button',name='Fit page').click()
        assert page.url==before and len(context.pages)==1
        dialog.get_by_role('button',name='Close PDF').click()
        assert dialog.count()==0 and page.url==before
    reader()
    assert button.is_disabled() and page.get_by_role('heading',name='Review the Praxis terms').is_visible()
    page.locator('#praxis-accept-terms').check()
    button.click()
    wait('window.__praxisStarted')
    assert len(app_loads)==1
    live=json.loads(page.evaluate("localStorage.getItem('praxis_legal_acceptance_v1')"))
    assert len(live)==1 and live[0]['accepted']
    page.get_by_role('button',name='Settings',exact=True).first.click()
    page.get_by_role('button',name='Legal documents & acceptance history').click()
    reader()
    assert page.get_by_role('heading',name='Legal documents & acceptance history').is_visible()
    page.get_by_role('button',name='Open legal package (PDF)').click()
    page.locator('.praxis-pdf-reader').get_by_role('button',name='Save PDF').wait_for()
    page.wait_for_function("!document.querySelector('.praxis-pdf-reader .praxis-pdf-tools button:last-child').disabled")
    with page.expect_download() as pdf:
        page.get_by_role('button',name='Save PDF').click()
    assert pathlib.Path(pdf.value.path()).read_bytes()==(root/'assets/Praxis-Legal-Package.pdf').read_bytes()
    page.get_by_role('button',name='Close PDF').click()
    assert page.get_by_role('heading',name='Acceptance history',exact=True).is_visible()
    assert 'Version 1.1 · Current terms' in page.locator('.praxis-acceptance-history').inner_text()
    assert page.get_by_role('button',name='Download receipt').count()==0
    assert json.loads(page.evaluate("localStorage.getItem('praxis_legal_acceptance_v1')"))==live
    page.get_by_role('button',name='Close',exact=True).click()
    page.evaluate('navigator.serviceWorker.ready.then(() => true)')
    page.reload()
    wait('navigator.serviceWorker.controller && window.__praxisStarted')
    page.evaluate("localStorage.setItem('praxis_legal_acceptance_v1', JSON.stringify([{accepted:true,version:'0.9',fingerprint:'older',acceptedAt:'2026-12-01T00:00:00Z'}]))")
    page.evaluate("()=>{if(!localStorage.getItem('daywell_v4'))writeState(freshStore(),false)}")
    wait("localStorage.getItem('daywell_v4') !== null")
    context.set_offline(True)
    page.reload()
    page.get_by_role('heading',name='Review the Praxis terms').wait_for()
    assert page.get_by_role('button',name='Accept and open Praxis').is_disabled()
    assert page.get_by_role('button',name='Download existing data recovery copy').is_visible()
    reader()
    page.locator('#praxis-accept-terms').check()
    page.get_by_role('button',name='Accept and open Praxis').click()
    wait('window.__praxisStarted')
    page.get_by_role('button',name='Settings',exact=True).first.click()
    page.get_by_role('button',name='Legal documents & acceptance history').click()
    if os.getenv('PRAXIS_LEGAL_PREVIEW'):page.screenshot(path=os.getenv('PRAXIS_LEGAL_PREVIEW')+'/Praxis-Legal-Acceptance-History.png',animations='disabled')
    assert page.locator('.praxis-acceptance-entry').count()==2
    assert 'Version 0.9' in page.locator('.praxis-acceptance-history').inner_text()
    assert 'Version 1.1 · Current terms' in page.locator('.praxis-acceptance-history').inner_text()
    assert page.get_by_role('button',name='Download receipt').count()==0
    browser.close()
print('PASS: first-use block before app.js, read-only history, PDF download, and changed-license acceptance offline')
