"""Check the restored Progress Dashboard in mobile WebKit."""
import functools,http.server,threading,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted
root=Path(__file__).resolve().parents[1]
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
 chromium=os.getenv('PRAXIS_TEST_CHROMIUM')
 b=p.chromium.launch(executable_path=chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process']) if chromium else p.webkit.launch();ctx=b.new_context(**p.devices['iPhone 15 Pro Max']);page=ctx.new_page()
 page.add_init_script("localStorage.setItem('praxis_tour_seen_v1','1')")
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 goto_accepted(page, f'http://127.0.0.1:{srv.server_port}/')
 page.locator('.becoming-entry').evaluate('(e)=>e.click()')
 page.locator('[data-baction="insights"]').evaluate('(e)=>e.click()')
 page.get_by_role('heading',name='Progress Dashboard').wait_for()
 assert page.locator('.bi-overall-grid .bi-ring-text').all_text_contents()==['0%','—']
 assert page.locator('.bi-ring-tile').count()==9
 page.evaluate("()=>{let d=bDemoData(bNow());if(!Object.keys(d.records).length)throw Error('Invalid fixture');if(!bWrite(d))throw Error('Could not seed demo data');render()}")
 assert page.locator('.bi-overall-grid .bi-ring-text').all_text_contents()==['28.6%','33.3%']
 assert page.locator('[data-k="meditation"].bi-ring-tile .bi-ring-text').text_content()=='33.3%'
 assert page.locator('[data-k="fitness"].bi-ring-tile .bi-ring-text').text_content()=='14.3%'
 raw=page.evaluate("localStorage.getItem('daywell_v4')")
 for w in [320,430,820]:
  page.set_viewport_size({'width':w,'height':932})
  for n in [7,30,90,365]:
   page.locator('[data-baction="insight-period"][data-n="'+str(n)+'"]').evaluate('(e)=>e.click()')
   assert page.locator('.bi-ring-tile').count()==9
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 page.set_viewport_size({'width':430,'height':932})
 page.locator('[data-baction="insight-period"][data-n="7"]').click()
 assert page.evaluate("localStorage.getItem('daywell_v4')")==raw
 if os.getenv('PRAXIS_DASHBOARD_PREVIEW'):
  page.evaluate("()=>{window.scrollTo(0,0)}")
  page.screenshot(path=os.getenv('PRAXIS_DASHBOARD_PREVIEW')+'/Praxis-Becoming-Overview.png',animations='disabled')
  page.locator('.bi-ring-grid').screenshot(path=os.getenv('PRAXIS_DASHBOARD_PREVIEW')+'/Praxis-Becoming-Pillars.png',animations='disabled')
 page.locator('[data-baction="insight-detail"][data-k="meditation"]').click()
 assert page.locator('#bi-detail-meditation').get_attribute('open') is not None
 page.locator('[data-baction="insight-open"][data-k="meditation"]').click()
 page.locator('[data-baction="b-back"]').evaluate('(e)=>e.click()')
 page.get_by_role('heading',name='Progress Dashboard').wait_for()
 assert not errors,errors
 b.close()
print('PASS: Progress Dashboard charts, mobile layout, date range filters and drilldown navigation')
