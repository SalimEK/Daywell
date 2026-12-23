#!/usr/bin/env python3
"""Exercise two real service-worker releases at one disposable localhost origin."""
import functools
import http.server
import pathlib
import re
import shutil
import tempfile
import threading
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted

root = pathlib.Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as temp, sync_playwright() as play:
    site = pathlib.Path(temp)
    for name in ('app.js', 'styles.css', 'manifest.webmanifest', 'legal.js', 'legal-texts.js'):
        shutil.copyfile(root / name, site / name)

    shutil.copytree(root / 'assets', site / 'assets')

    def release(label):
        template = (root / 'sw.js').read_text()
        updated, count = re.subn(r"const RELEASE = '[^']+';", f"const RELEASE = 'qa-{label}';", template)
        assert count == 1
        (site / 'sw.js').write_text(updated)
        (site / 'index.html').write_text(re.sub(r'name="praxis-build" content="[^"]+"',f'name="praxis-build" content="qa-{label}"',(root / 'index.html').read_text()).replace(
            '</head>', f'<meta name="qa-release" content="{label}"></head>'))

    release('a')
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=site)
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'
    browser = play.webkit.launch()
    context = browser.new_context(**play.devices['iPhone 15 Pro Max'])
    page = context.new_page()
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url, wait_until='domcontentloaded')
    page.evaluate('navigator.serviceWorker.ready.then(() => true)')
    page.reload(wait_until='domcontentloaded')
    page.wait_for_function('navigator.serviceWorker.controller && window.__praxisStarted')
    assert page.locator('meta[name=qa-release]').get_attribute('content') == 'a'
    page.evaluate("localStorage.setItem('praxis-qa-upgrade-sentinel','present')")
    release('b')
    page.evaluate('navigator.serviceWorker.getRegistration().then(r => r.update())')
    page.wait_for_function('navigator.serviceWorker.getRegistration().then(r => !!r.waiting)')
    page.reload(wait_until='domcontentloaded')
    assert page.locator('meta[name=qa-release]').get_attribute('content') == 'a'
    page.close()
    page = context.new_page()
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url, wait_until='domcontentloaded')
    page.wait_for_function('navigator.serviceWorker.controller && window.__praxisStarted')
    assert page.locator('meta[name=qa-release]').get_attribute('content') == 'b'
    assert page.evaluate("localStorage.getItem('praxis-qa-upgrade-sentinel')") == 'present'
    assert page.evaluate("fetch('./missing-test.css').then(r => r.status)") == 404
    server.shutdown()
    server.server_close()
    page.reload(wait_until='domcontentloaded')
    assert page.locator('meta[name=qa-release]').get_attribute('content') == 'b'
    assert page.evaluate("fetch('./missing-test.css').then(() => false, () => true)")
    browser.close()
print('PASS: coherent A→B promotion, fixture retention, offline reload and no subresource fallback')
