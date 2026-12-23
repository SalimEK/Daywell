"""Simulate the iPhone 15 Pro Max installed safe areas and verify Home fits."""
import functools,http.server,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted
root=Path(__file__).resolve().parents[1]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.webkit.launch()
 ctx=b.new_context(**{**p.devices['iPhone 15 Pro Max'],'viewport':{'width':430,'height':932}})
 page=ctx.new_page();page.add_init_script("localStorage.setItem('praxis_tour_seen_v1','1')")
 goto_accepted(page, f'http://127.0.0.1:{s.server_port}/?demo=1')
 page.evaluate("""()=> {
   const css=[...document.styleSheets].find(s=>s.href?.includes('styles.css'));
   for(const r of css.cssRules){if(r.media?.mediaText.includes('display-mode: standalone'))r.media.mediaText='all';}
   document.documentElement.style.setProperty('--praxis-safe-top','59px');
   document.documentElement.style.setProperty('--praxis-safe-bottom','34px');
   // Stress the shopping card using fictional data, not any live record.
   for(let i=0;i<12;i++)HS.lists.Groceries.push({id:'fixture-shopping-'+i,name:['Toothpaste','Apples','Oats','Yogurt','Coffee','Berries','Chocolate','Bread','Rice','Socks','Fig','Pears'][i],done:false});
   document.querySelector('[data-demo-exit]').remove();
   render();
 }""")
 def metrics():
  return page.evaluate("""()=>{const rect=s=>document.querySelector(s).getBoundingClientRect();let l=rect('#l-Habits');let rows=[...document.querySelectorAll('#l-Habits .row')].slice(0,4).map(r=>r.getBoundingClientRect());return {screen:innerHeight,header:rect('.hdr').top,footer:rect('.becoming-launch').bottom,app:rect('#app').bottom,grid:rect('.grid').height,list:l.height,rows:rows.map(r=>r.bottom<=l.bottom+.5),shop:rect('.groceries-card').height,shopList:rect('#l-Groceries').height,notes:rect('.notes-card').height,scrollWidth:document.documentElement.scrollWidth,width:innerWidth}}""")
 m=metrics();print(m)
 assert 86<=m['header']<=91,m
 assert m['footer']<=932-34-4,m
 assert m['app']<=932-34+.5,m
 assert all(m['rows']) and len(m['rows'])==4,m
 assert m['shopList']>=54,m
 assert m['scrollWidth']<=m['width'],m
 page.screenshot(path='/tmp/praxis-fitted-home.png',animations='disabled')
 # On narrower/shorter phones the app may legitimately scroll; never crop footer or overflow sideways.
 page.set_viewport_size({'width':390,'height':844})
 page.locator('.becoming-launch').scroll_into_view_if_needed()
 m=metrics();print(m)
 assert m['footer']<=844,m
 assert m['scrollWidth']<=m['width'],m
 page.locator('.becoming-launch').evaluate('(e)=>e.click()')
 assert page.get_by_role('heading',name='My Growth').is_visible()
 b.close()
print('PASS: Home fits the simulated tall iPhone safe areas; all four rows and footer intact')
