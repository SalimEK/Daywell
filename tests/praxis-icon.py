#!/usr/bin/env python3
"""Check the Praxis logo and icon metadata in a disposable iPhone-sized WebKit context."""
import argparse
import functools
import http.server
import pathlib
import threading
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url')
args = parser.parse_args()
root = pathlib.Path(__file__).resolve().parents[1]
server = None
url = args.url
if not url:
    server = http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as play:
    browser = play.webkit.launch()
    for width in (320,375,430):
        context = browser.new_context(**{**play.devices['iPhone 15 Pro Max'],'viewport':{'width':width,'height':932}})
        page = context.new_page()
        page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url, wait_until='domcontentloaded')
        page.get_by_role('heading',name='Praxis',exact=True).wait_for()
        page.wait_for_function("document.querySelector('.home-brand-mark')?.naturalWidth > 0")
        page.add_style_tag(content=':root{padding-top:87px;padding-bottom:34px}')
        logo = page.locator('.home-brand').bounding_box()
        controls = page.locator('.hdr .rt').bounding_box()
        tagline = page.locator('.home-tagline').bounding_box()
        assert controls['x'] - logo['x'] - logo['width'] >= 5, (width,logo,controls)
        assert tagline['x'] + tagline['width'] <= controls['x'], (width,tagline)
        assert controls['x'] + controls['width'] <= width, (width,controls)
        if width == 430:
            notes = page.locator('.notes-card').bounding_box()
            assert notes['y'] + notes['height'] <= 898, notes
            assert page.locator('link[rel=apple-touch-icon]').get_attribute('href')=='./assets/praxis-circle-icon-180.png'
            manifest = page.evaluate("fetch('./manifest.webmanifest').then(r=>r.json())")
            assert manifest['scope'] == manifest['start_url'] == './'
            for p,n in [('./assets/praxis-circle-icon-180.png',180),*((i['src'],int(i['sizes'].split('x')[0])) for i in manifest['icons'])]:
                assert page.evaluate("""(src)=>new Promise((success,failure)=>{const im=new Image();im.onload=()=>success([im.naturalWidth,im.naturalHeight]);im.onerror=failure;im.src=src})""",p)==[n,n]
            page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
            page.reload(wait_until='domcontentloaded')
            page.wait_for_function('!!navigator.serviceWorker.controller')
            assert page.evaluate("""caches.keys().then(async keys=> {
                for(const key of keys) if(key.startsWith('daywell-shell:') && await (await caches.open(key)).match(new URL('./assets/praxis-circle-mark.svg',location.href))) return true;
                return false;
            })""")
        context.close()
    browser.close()
if server: server.shutdown()
print('PASS: Home mark at 320/375/430, full-size phone fit, all install icon dimensions, and offline cache')
