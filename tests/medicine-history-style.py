"""Medicines & History uses the daily Medicine row palette at phone widths."""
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
            page=ctx.new_page();page.add_init_script("try {localStorage.setItem('praxis_tour_seen_v1','1')}catch(e){}");goto_accepted(page, url)
            page.evaluate("""()=>{
                HS.lists.Medicine.push({id:'fixture',name:'Example medicine',dose:'1',done:false,medPlans:[{kind:'daily',start:dk(new Date()),effective:dk(new Date()),end:'',days:[],dose:'1',slots:[{when:'morning',time:''}]}]});if(!hsave())throw Error(storageIssue)
            }""")
            page.locator('.hd[data-go="Medicine"]').click()
            main=page.locator('.gr').filter(has_text='Example medicine').first
            colors=main.evaluate('(e)=>{const s=getComputedStyle(e);return [s.backgroundColor,s.borderLeftColor,s.boxShadow]}')
            page.get_by_role('button',name='Medicines & History ›').click()
            record=page.locator('.med-record')
            expect(record.get_by_role('heading',name='Example medicine')).to_be_visible()
            assert record.evaluate('(e)=>{const s=getComputedStyle(e);return [s.backgroundColor,s.borderLeftColor,s.boxShadow]}')==colors
            assert record.bounding_box()['height']<155
            for name in ('Edit','History','Pause','Discontinue'):
                expect(record.get_by_role('button',name=name,exact=True)).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.get_by_role('button',name='History & reports').click()
            expect(page.locator('.med-report-summary')).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    browser.close()
server.shutdown()
print('PASS: compact medication records match daily row colors and shadow; all actions and reports fit on mobile')
