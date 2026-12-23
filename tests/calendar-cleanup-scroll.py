"""Clear several Calendar cleanup entries without a page redraw or scroll jump."""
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
            page=ctx.new_page()
            page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch(e){}")
            goto_accepted(page, url)
            page.wait_for_function('window.__praxisStarted')
            page.evaluate("""()=>{
                const day=dk(new Date());
                HS.calendarLinks=Array.from({length:9},(_,i)=>({section:'Events',id:'cleanup-'+i,name:'Calendar fixture '+i,copies:[calSpec('cleanup-'+i,'Calendar fixture '+i,day,'10:00','','','')],pending:[],target:[],removing:true,opened:true}));
                HS.lists.Events.push({id:'keep',name:'Keep this event',date:day,time:'13:00'});
                if(!hsave())throw new Error(storageIssue)
            }""")
            page.get_by_role('button',name='Settings',exact=True).click()
            panel=page.locator('#calendar-cleanup')
            panel.locator('summary').click()
            page.evaluate("window.savedPanel=document.querySelector('#calendar-cleanup')")
            expect(panel.locator('.calendar-transfer')).to_have_count(9)
            for idx in (3,4,5):
                button=panel.locator(f'button[data-cal-id="cleanup-{idx}"][data-cal-action="clear-cleanup"]')
                button.evaluate("(b)=>b.scrollIntoView({block:'center'})")
                page.wait_for_timeout(200)
                before=page.evaluate('scrollY')
                button.click()
                page.wait_for_timeout(150)
                assert page.evaluate('document.querySelector("#calendar-cleanup")===window.savedPanel')
                assert page.evaluate('document.querySelector("#calendar-cleanup").open')
                after=page.evaluate('scrollY')
                # Keep the visible scroll point except if the page has shrunk at its very end.
                max_scroll=page.evaluate('document.documentElement.scrollHeight-innerHeight')
                assert abs(after-min(before,max_scroll))<=15, (width,before,after,max_scroll)
            expect(panel.locator('.calendar-transfer')).to_have_count(6)
            assert page.evaluate("JSON.parse(localStorage.getItem('daywell_v4')).calendarLinks.length")==6
            for _ in range(6):panel.get_by_role('button',name='Already removed').first.click()
            expect(panel).to_have_count(0)
            assert page.evaluate("JSON.parse(localStorage.getItem('daywell_v4')).calendarLinks.length")==0
            assert page.evaluate("JSON.parse(localStorage.getItem('daywell_v4')).lists.Events[0].id")== 'keep'
    browser.close()
server.shutdown()
print('PASS: repeated Calendar cleanup stays expanded at stable scroll, last entry removes panel, other data preserved')
