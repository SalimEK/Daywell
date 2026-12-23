"""Check the restored Progress Dashboard in mobile WebKit."""
import functools,http.server,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted
root=Path(__file__).resolve().parents[1]
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.webkit.launch();ctx=b.new_context(**p.devices['iPhone 15 Pro Max']);page=ctx.new_page()
 page.add_init_script("localStorage.setItem('praxis_tour_seen_v1','1')")
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 goto_accepted(page, f'http://127.0.0.1:{srv.server_port}/')
 page.locator('.becoming-entry').evaluate('(e)=>e.click()')
 page.evaluate("()=>{let d=bCopy();d.records.meditation=[{id:'test-practice',date:bNow(),title:'Quiet meditation',practice:'quiet',kind:'Meditation',minutes:5,notes:'',loggedAt:new Date().toISOString()}];bWrite(d);render()}")
 page.locator('[data-baction="insights"]').evaluate('(e)=>e.click()')
 page.get_by_role('heading',name='Progress Dashboard').wait_for()
 for w in [320,430,820]:
  page.set_viewport_size({'width':w,'height':932})
  for n in [7,30,90,365]:
   page.locator('[data-baction="insight-period"][data-n="'+str(n)+'"]').evaluate('(e)=>e.click()')
   assert page.locator('[role="img"]').count()>0
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 page.locator('[data-baction="insight-open"][data-k="meditation"]').evaluate('(e)=>e.click()')
 page.locator('[data-baction="b-back"]').evaluate('(e)=>e.click()')
 page.get_by_role('heading',name='Progress Dashboard').wait_for()
 assert not errors,errors
 b.close()
print('PASS: Progress Dashboard charts, mobile layout, date range filters and drilldown navigation')
