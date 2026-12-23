#!/usr/bin/env python3
"""Verify installed-path continuity across the Daywell → Praxis release."""
import functools
import http.server
import pathlib
import shutil
import sys
import tempfile
import threading
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted

root = pathlib.Path(__file__).resolve().parents[1]
previous = pathlib.Path(sys.argv[1]).resolve()
paths = ('app.js', 'styles.css', 'index.html', 'manifest.webmanifest', 'sw.js')
with tempfile.TemporaryDirectory() as temp, sync_playwright() as play:
    site = pathlib.Path(temp) / 'Daywell'
    site.mkdir()

    def publish(src):
        for name in paths:
            shutil.copyfile(src / name, site / name)
        if src == root:
            shutil.copytree(root / 'assets', site / 'assets', dirs_exist_ok=True)

    publish(previous)
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=temp)
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/Daywell/'
    browser = play.webkit.launch()
    context = browser.new_context(**play.devices['iPhone 15 Pro Max'])
    page = context.new_page()
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url)
    page.evaluate('navigator.serviceWorker.ready.then(() => true)')
    page.reload(wait_until='domcontentloaded')
    page.wait_for_function('navigator.serviceWorker.controller && window.__daywellStarted')
    page.get_by_role('heading', name='Daywell', exact=True).wait_for()
    before = page.evaluate("""() => {
        HS.habits = Array.from({length:5}, (_, i) => ({...newDraft(),id:'qa-h-'+i,name:'QA existing habit '+i,type:'daily'}));
        for (const name of ['To-do','Events','Medicine','Groceries','Notes']) {
            HS.lists[name] = Array.from({length:5}, (_, i) => ({id:'qa-'+i,name:name+' QA '+i,date:'',time:'',done:false}));
        }
        HS.log['qa-h-0'] = {[dk(today)]: ['done']};
        const stamp=new Date().toISOString();
        localStorage.setItem(BK,stamp);
        if (!hsave()) throw Error('fixture write did not succeed');
        localStorage.setItem(PK,JSON.stringify({raw:localStorage.getItem(SK),storageKey:SK,savedAt:stamp}));
        return [SK,PK,BK].map(k => [k,localStorage.getItem(k)]);
    }""")
    publish(root)
    page.evaluate('navigator.serviceWorker.getRegistration().then(r => r.update())')
    page.wait_for_function('navigator.serviceWorker.getRegistration().then(r => !!r.waiting)')
    page.get_by_role('heading', name='Daywell', exact=True).wait_for()
    page.close()

    page = context.new_page()
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url)
    page.wait_for_function('navigator.serviceWorker.controller && window.__praxisStarted')
    page.get_by_role('heading', name='Praxis', exact=True).wait_for()
    assert page.url == url
    assert page.evaluate('(rows) => rows.every(([k,v]) => localStorage.getItem(k) === v)',before)
    assert page.locator('.home-tagline').inner_text() == 'Your life, in every tense.'
    assert page.get_by_role('button', name='Toggle QA existing habit 0').is_visible()
    assert page.locator('#l-Medicine').count() == 0
    manifest = page.evaluate("fetch('./manifest.webmanifest').then(r=>r.json())")
    assert (manifest['name'],manifest['start_url'],manifest['scope']) == ('Praxis','./','./')
    # Emulate standalone safe areas in a 430 × 932 viewport.
    page.add_style_tag(content=':root{padding-top:87px;padding-bottom:34px}')
    assert page.locator('.notes-card').bounding_box()['y'] + page.locator('.notes-card').bounding_box()['height'] <= 898
    assert page.evaluate("""document.fonts.load('590 30px "Praxis Wordmark"', 'Praxis').then(f=>f.length===1&&f[0].status==='loaded')""")
    server.shutdown()
    server.server_close()
    page.reload(wait_until='domcontentloaded')
    page.get_by_role('heading', name='Praxis', exact=True).wait_for()
    assert page.evaluate("""document.fonts.load('590 30px "Praxis Wordmark"', 'Praxis').then(f=>f.length===1&&f[0].status==='loaded')""")
    assert page.evaluate('(rows) => rows.every(([k,v]) => localStorage.getItem(k) === v)',before)
    browser.close()
print('PASS: actual legacy release upgrades at its original URL, records remain byte-for-byte, full Home fits, and the Praxis wordmark works offline')
