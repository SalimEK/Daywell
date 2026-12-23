"""Exercise purchase grouping, legacy records, editing, completion and reload persistence."""
import functools, http.server, json, os, threading
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from praxis_test_acceptance import goto_accepted
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{server.server_port}/'
legacy={'id':'legacy','name':'Old purchase','quantity':'2','done':False}
fixture=dict(v=1,cats=[],habits=[],log={},lists={'To-do':[],'Events':[],'Medicine':[],'Notes':[],'Groceries':[legacy]})
title='Shopping'
types=['Supermarket','Pharmacy','Pet Stores','Household & Hardware','Personal Care & Beauty','Clothing & Accessories','Electronics','Books & Stationery','Other']
with sync_playwright() as p:
    browser=p.webkit.launch()
    for width in (320,430):
        ctx=browser.new_context(**dict(p.devices['iPhone 15 Pro Max'],viewport={'width':width,'height':932}))
        page=ctx.new_page()
        page.add_init_script("if(!localStorage.getItem('daywell_v4'))localStorage.setItem('daywell_v4',"+json.dumps(json.dumps(fixture))+")")
        page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url,wait_until='load')
        page.wait_for_function('window.__praxisStarted')
        page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
        page.reload(wait_until='load')
        page.wait_for_function('navigator.serviceWorker.controller && window.__praxisStarted')
        def go():
            expect(page.locator('.groceries-card h2')).to_have_text(title)
            page.locator('.groceries-card .hd').click()
            expect(page.get_by_role('heading',name=title,exact=True)).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        def group(name):return page.locator('.list-group[aria-label="'+name+'"]')
        def add(name,type):
            page.locator('[data-a=gnew]').click()
            expect(page.locator('#purchase-type')).to_have_value('Supermarket')
            assert page.locator('#purchase-type option').all_text_contents()==types
            field=page.locator('#purchase-type')
            field.focus()
            assert field.evaluate('el=>getComputedStyle(el).outlineColor===getComputedStyle(el).borderLeftColor')
            assert field.evaluate('el=>el.getBoundingClientRect().right<=el.closest(".wc").getBoundingClientRect().right')
            page.locator('#gn').fill(name)
            field.select_option(type)
            page.locator('#gq').fill('1 pack')
            page.locator('[data-a=ga]').click()
            expect(group(type)).to_contain_text(name)
        go()
        expect(group('Other')).to_contain_text('Old purchase')
        assert page.evaluate("JSON.parse(localStorage.getItem('daywell_v4')).lists.Groceries[0]")==legacy
        add('Bread','Supermarket')
        add('Cat food','Pet Stores')
        add('Soap','Pharmacy')
        group('Pharmacy').locator('[data-a=ge]').click()
        expect(page.locator('#purchase-type')).to_have_value('Pharmacy')
        page.locator('#purchase-type').select_option('Personal Care & Beauty')
        page.locator('[data-a=ga]').click()
        expect(group('Personal Care & Beauty')).to_contain_text('Soap')
        expect(group('Pharmacy')).to_have_count(0)
        group('Pet Stores').get_by_role('button',name='Toggle Cat food').click()
        expect(group('Completed')).to_contain_text('Cat food')
        expect(group('Completed')).to_contain_text('Pet Stores')
        group('Completed').get_by_role('button',name='Undo Cat food').click()
        expect(group('Pet Stores')).to_contain_text('Cat food')
        saved=page.evaluate("localStorage.getItem('daywell_v4')")
        page.get_by_role('button',name='Home',exact=True).click()
        assert page.locator('#l-Groceries .chip').count()==4
        if width==430 and not os.getenv('PRAXIS_VERIFY_URL'):
            server.shutdown()
            server.server_close()
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function('window.__praxisStarted')
        go()
        expect(group('Pet Stores')).to_contain_text('Cat food')
        assert page.evaluate("localStorage.getItem('daywell_v4')")==saved
        ctx.close()
    browser.close()
print('PASS: titles, typed groups, edit, completion/undo, legacy data, focus and offline reload at 320/430px')
