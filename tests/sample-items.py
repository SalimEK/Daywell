"""Sample generation is available only in the isolated demo store."""
import functools,http.server,os,threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from praxis_test_acceptance import goto_accepted
host=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=Path(__file__).resolve().parents[1]))
threading.Thread(target=host.serve_forever,daemon=True).start()
url=os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{host.server_port}/'
with sync_playwright() as pw:
    browser=pw.webkit.launch()
    with browser.new_context(**pw.devices['iPhone 15 Pro Max']) as ctx:
        page=ctx.new_page()
        page.add_init_script("try {localStorage.setItem('praxis_tour_seen_v1','1')}catch(e){}")
        goto_accepted(page, url)
        page.get_by_role('heading',name='Praxis',exact=True).wait_for()
        page.evaluate("""()=>{HS.lists.Groceries.push({id:'test-keep',name:'Apples',quantity:'2 bags',done:false});if(!hsave())throw Error('fixture save failed');}""")
        raw=page.evaluate("localStorage.getItem('daywell_v4')")
        page.get_by_role('button',name='Settings',exact=True).click()
        expect(page.get_by_role('heading',name='Sample items')).to_have_count(0)
        expect(page.get_by_role('button',name='Add sample items')).to_have_count(0)
        page.evaluate('addSampleItems()')
        assert page.evaluate("localStorage.getItem('daywell_v4')")==raw
        page.locator('[data-a=privacy-demo]').click()
        page.get_by_role('button',name='Exit demo',exact=True).wait_for()
        assert page.evaluate("""()=>HS.habits.length===5&&HS.lists['To-do'].length===5&&HS.lists.Events.length===5&&HS.lists.Groceries.length===5&&HS.lists.Notes.length===3&&HS.lists.Medicine.length===1""")
        assert page.evaluate("localStorage.getItem('daywell_v4')")==raw
        page.get_by_role('button',name='Exit demo',exact=True).click()
        page.get_by_role('heading',name='Praxis',exact=True).wait_for()
        assert page.evaluate("localStorage.getItem('daywell_v4')")==raw
        page.reload()
        assert page.evaluate("localStorage.getItem('daywell_v4')")==raw
    browser.close()
host.shutdown()
print('PASS: no sample items button, isolated demo records and preserved personal records')
