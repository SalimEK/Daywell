"""Quick and batch quantities and width regression for the squeezed search field."""
import functools,http.server,threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from praxis_test_acceptance import goto_accepted
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    browser=p.webkit.launch()
    for width in (320,430):
        with browser.new_context(**{**p.devices['iPhone 15 Pro Max'],'viewport':{'width':width,'height':900}}) as ctx:
            page=ctx.new_page();page.add_init_script("try{localStorage.setItem('praxis_tour_seen_v1','1')}catch(e){}");goto_accepted(page, url)
            page.locator('.groceries-card .hd').click()
            search=page.locator('#purchase-search')
            dropdown=page.locator('#purchase-filter')
            expect(search).to_be_visible()
            expect(page.locator('label[for="purchase-filter"]')).to_contain_text('Purchase type')
            positions=[x.bounding_box()['y'] for x in (search,page.locator('#purchase-quick'),page.locator('summary').filter(has_text='Add several'),dropdown)]
            assert positions==sorted(positions) and len(set(positions))==4,positions
            assert search.bounding_box()['width']>width*0.7,search.bounding_box()
            assert dropdown.bounding_box()['width']>width*0.7,dropdown.bounding_box()
            assert page.locator('#purchase-quick').bounding_box()['width']>=100
            assert page.locator('#purchase-qty').bounding_box()['width']>=55
            def quick(name,qty=''):
                page.locator('#purchase-quick').fill(name)
                page.locator('#purchase-qty').fill(qty)
                page.locator('#purchase-quick-form button').click()
            quick('4 socks')
            quick('2 kg apples')
            quick('7 Up','3 bottles')
            quick('Chips','2 packs')
            quick('Eggs')
            page.locator('summary').filter(has_text='Add several').click()
            page.locator('#purchase-batch').fill('3 pairs gloves\n2 boxes of tissues\nShampoo x2\nMilk')
            page.locator('#purchase-batch-form button').click()
            expected={'socks':'4','apples':'2 kg','7 Up':'3 bottles','Chips':'2 packs','Eggs':'1','gloves':'3 pairs','tissues':'2 boxes','Shampoo':'2','Milk':'1'}
            saved=page.evaluate("JSON.parse(localStorage.getItem('daywell_v4')).lists.Groceries")
            assert {x['name']:x['quantity'] for x in saved}==expected,saved
            search.fill('socks')
            expect(page.locator('#purchase-groups .gr')).to_have_count(1)
            expect(page.locator('#purchase-groups .gr')).to_contain_text('4')
            search.fill('')
            quick('9 SOCKS')
            expect(page.locator('#purchase-message')).to_contain_text('already on')
            # History suggestion honours the newly typed quantity.
            page.get_by_role('button',name='Toggle socks',exact=True).click()
            page.locator('#purchase-quick').fill('6 socks')
            page.locator('#purchase-suggestions').get_by_role('button',name='socks',exact=True).click()
            matches=page.evaluate("HS.lists.Groceries.filter(x=>x.name==='socks')")
            assert len(matches)==2 and matches[0]['quantity']=='4' and matches[0]['done'] and matches[1]['quantity']=='6'
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.reload()
            page.locator('.groceries-card .hd').click()
            assert page.evaluate("HS.lists.Groceries.find(x=>x.name==='socks'&&!x.done).quantity")=='6'
    browser.close()
server.shutdown()
print('PASS: purchase search full width, explicit and parsed quantities, batch, duplicate prevention, history re-add, and reload')
