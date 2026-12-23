"""Dedicated Becoming Home entry, preserved Home cards and privacy."""
import http.server,threading,functools
from pathlib import Path
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=Path(__file__).resolve().parents[1]));threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.webkit.launch()
 c=b.new_context(**p.devices['iPhone 15 Pro Max']);page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("localStorage.setItem('praxis_tour_seen_v1','1')")
 goto_accepted(page, f'http://127.0.0.1:{server.server_port}/?demo=1')
 for w,h in [(320,568),(375,667),(430,932),(820,1180)]:
  page.set_viewport_size({'width':w,'height':h})
  button=page.locator('.becoming-launch')
  assert button.is_visible() and button.is_enabled()
  assert page.evaluate('''()=>{const b=document.querySelector('.becoming-launch'),n=document.querySelector('.notes-card'),g=document.querySelector('.grid'),a=b.querySelector('.becoming-launch-arrow').getBoundingClientRect(),v=b.querySelector('.becoming-chevron').getBoundingClientRect();return b.getBoundingClientRect().top>=n.getBoundingClientRect().bottom&&document.documentElement.scrollWidth<=innerWidth&&g.children.length===4&&Math.abs(a.x+a.width/2-v.x-v.width/2)<0.5&&Math.abs(a.y+a.height/2-v.y-v.height/2)<0.5}''')
  button.evaluate('(e)=>e.click()');assert page.get_by_role('heading',name='My Growth').is_visible()
  page.get_by_role('button',name='Home',exact=True).evaluate('(e)=>e.click()')
  assert page.locator('.grid .card').count()==4
 page.set_viewport_size({'width':430,'height':932});page.screenshot(path='/tmp/praxis-becoming-home.png',animations='disabled')
 goto_accepted(page, f'http://127.0.0.1:{server.server_port}/?conceal=1')
 assert page.locator('.becoming-launch').is_disabled()
 page.locator('[data-privacy-eye]').evaluate('(e)=>e.click()');assert page.locator('.becoming-launch').is_enabled()
 page.locator('.becoming-launch').evaluate('(e)=>e.click()');assert page.get_by_role('heading',name='My Growth').is_visible()
 assert not errors,errors
 c.close();b.close()
print('PASS Becoming entry, normal/privacy/demo, card layout at four mobile/tablet sizes')
