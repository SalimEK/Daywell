"""Check the compact growth dashboard on installed iPhone-sized viewports."""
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
 goto_accepted(page, f'http://127.0.0.1:{s.server_port}/')
 page.locator('.becoming-launch').evaluate('(e)=>e.click()')
 page.evaluate("""()=>{const css=[...document.styleSheets].find(s=>s.href?.includes('styles.css'));for(const r of css.cssRules){if(r.media?.mediaText.includes('display-mode: standalone'))r.media.mediaText='all';}document.documentElement.style.setProperty('--praxis-safe-top','59px');document.documentElement.style.setProperty('--praxis-safe-bottom','34px');}""")
 def metrics():
  return page.evaluate("""()=>{const rect=s=>document.querySelector(s).getBoundingClientRect();return {header:rect('.section-header').top,tiles:[...document.querySelectorAll('.b-growth-grid .b-tile')].map(e=>({bottom:e.getBoundingClientRect().bottom,height:e.getBoundingClientRect().height})),tools:rect('.b-dashboard-tools').bottom,footer:rect('.b-footer').bottom,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,screen:innerHeight}}""")
 m=metrics();print(m)
 assert 85<=m['header']<=100,m
 assert len(m['tiles'])==8 and all(t['height']>=44 for t in m['tiles']),m
 assert m['tools']<=898 and m['footer']<=898,m
 assert m['scrollWidth']<=m['width'],m
 # Approved Forest Green (mockup 2), not the superseded burgundy palette.
 def palette():
  return page.evaluate('''()=>{const get=s=>getComputedStyle(document.querySelector(s));return {
    accent:get('.becoming').getPropertyValue('--bc').trim(),
    dark:get('.becoming').getPropertyValue('--bd').trim(),
    hero:get('.b-intro').backgroundImage,
    borders:[...document.querySelectorAll('.b-growth-grid .b-tile')].map(e=>getComputedStyle(e).borderTopColor)
  }}''')
 green=palette();assert green['accent']=='#719b83' and green['dark']=='#285a42',green
 assert 'rgb(36, 86, 69)' in green['hero'] and 'rgb(66, 120, 94)' in green['hero'],green
 assert len(green['borders'])==8 and all(c=='rgb(113, 155, 131)' for c in green['borders']),green
 page.screenshot(path='/tmp/becoming-fit.png',animations='disabled')
 page.locator('button[data-baction="reflection"]').evaluate('(e)=>e.click()');page.wait_for_selector('.rv-card')
 review=page.evaluate('''()=>{const get=s=>getComputedStyle(document.querySelector(s));return {
   accent:get('.becoming').getPropertyValue('--bc').trim(),
   card:get('.rv-card').borderTopColor, title:get('.rv-card h2').color,
   textarea:get('#rv-worked').borderLeftColor, save:get('[data-a="rv-save"]').backgroundImage,
   header:document.querySelector('.section-header').getBoundingClientRect().top,
   width:innerWidth,scrollWidth:document.documentElement.scrollWidth
 }}''')
 assert review['accent']=='#719b83' and review['card']=='rgb(113, 155, 131)' and review['title']=='rgb(40, 90, 66)' and review['textarea']=='rgb(113, 155, 131)',review
 assert 'rgb(113, 155, 131)' in review['save'] and 'rgb(40, 90, 66)' in review['save'],review
 assert 85<=review['header']<=100 and review['scrollWidth']<=review['width'],review
 page.screenshot(path='/tmp/becoming-reflection-fit.png',animations='disabled')
 page.locator('button[data-baction="b-back"]').evaluate('(e)=>e.click()');page.wait_for_selector('.b-dashboard')
 for w,h in [(390,844),(320,640),(820,1180)]:
  page.set_viewport_size({'width':w,'height':h});m=metrics(); print(m)
  assert len(m['tiles'])==8 and m['scrollWidth']<=m['width'],m
  page.locator('button[data-baction="personalise"]').scroll_into_view_if_needed()
  assert page.locator('button[data-baction="personalise"]').is_visible()
 b.close()
print('PASS: eight growth tiles and all dashboard tools fit tall iPhone, and remain accessible at smaller widths')
