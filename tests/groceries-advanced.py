"""Purchases: local metadata, duplicate warning, repeat history, type management, batch and search."""
import functools,http.server,json,os,threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    browser=p.webkit.launch()
    for width in (320,430):
        ctx=browser.new_context(**dict(p.devices['iPhone 15 Pro Max'],viewport={'width':width,'height':932}))
        page=ctx.new_page()
        page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");page.goto(url)
        page.wait_for_function('window.__praxisStarted')
        page.locator('.groceries-card .hd').click()
        page.locator('summary').filter(has_text='Manage types').click()
        page.locator('#purchase-type-name').fill('Garden')
        page.locator('#purchase-type-form button').click()
        expect(page.locator('#purchase-filter option[value=Garden]')).to_have_count(1)
        page.locator('[data-a=gnew]').click()
        page.locator('#gn').fill('Fertiliser')
        page.locator('#purchase-type').select_option('Garden')
        page.locator('#purchase-store').fill('Local nursery')
        page.locator('#gq').fill('2 bags')
        page.locator('#gb').fill('Organic')
        page.locator('[data-a=ga]').click()
        row=page.locator('.list-group[aria-label=Garden] .gr')
        expect(row).to_contain_text('Local nursery')
        expect(row).to_contain_text('Organic')
        row.get_by_role('button',name='Toggle Fertiliser').click()
        expect(page.locator('#purchase-suggestions')).to_contain_text('Fertiliser')
        page.locator('#purchase-suggestions button').filter(has_text='Fertiliser').click()
        expect(row).to_contain_text('Organic')
        state=page.evaluate("JSON.parse(localStorage.getItem('daywell_v4'))")
        matches=[x for x in state['lists']['Groceries'] if x['name']=='Fertiliser']
        assert len(matches)==2 and matches[0]['done'] and matches[0]['purchasedAt'] and not matches[1]['done']
        assert matches[0]['id']!=matches[1]['id']
        assert matches[1]['quantity']=='2 bags' and matches[1]['purchaseStore']=='Local nursery'
        page.locator('#purchase-quick').fill(' fertiliser ')
        page.locator('#purchase-quick-form button').click()
        expect(page.locator('#purchase-message')).to_contain_text('already on')
        page.locator('summary').filter(has_text='Add several').click()
        page.locator('#purchase-batch').fill('Milk\nBread\nMILK')
        page.locator('#purchase-batch-form button').click()
        expect(page.locator('#purchase-message')).to_contain_text('2 items added')
        expect(page.locator('#purchase-message')).to_contain_text('1 already')
        page.locator('#purchase-search').fill('organic')
        expect(page.locator('#purchase-groups')).to_contain_text('Fertiliser')
        expect(page.locator('#purchase-groups')).not_to_contain_text('Milk')
        page.locator('#purchase-search').fill('')
        page.locator('#purchase-filter').select_option('Garden')
        expect(page.locator('#purchase-groups')).not_to_contain_text('Milk')
        page.locator('#purchase-filter').select_option('')
        page.locator('summary').filter(has_text='Manage types').click()
        page.once('dialog',lambda dialog:dialog.accept('Gardening'))
        page.locator('[data-purchase-action=rename]').click()
        expect(page.locator('.list-group[aria-label=Gardening]')).to_contain_text('Fertiliser')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        saved=page.evaluate("localStorage.getItem('daywell_v4')")
        page.reload()
        page.wait_for_function('window.__praxisStarted')
        page.locator('.groceries-card .hd').click()
        expect(page.locator('.list-group[aria-label=Gardening]')).to_contain_text('Organic')
        assert page.evaluate("localStorage.getItem('daywell_v4')")==saved
        # Backup validator accepts new optional fields and rejects malformed custom config.
        assert page.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('daywell_v4'));validState(d);d.purchaseCustomTypes=['Supermarket'];try{validState(d);return false}catch(e){return true}})()")
        ctx.close()
    browser.close()
server.shutdown()
print('PASS advanced purchases: WebKit at 320/430px; history/rebuy, duplicate warning, custom types, notes/store, search/filter, batch and persistence')
