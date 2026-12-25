"""Check the approved Becoming theme and the actual 98 to 99 safe update."""
import functools,http.server,threading,os,tempfile,shutil,time
from pathlib import Path
from playwright.sync_api import sync_playwright, Error
root=Path(__file__).resolve().parents[1]
prior=Path(os.environ['PRAXIS_PREVIOUS_BUILD'])
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
with tempfile.TemporaryDirectory() as td,sync_playwright() as p:
 site=Path(td)
 def publish(src):
  for name in ('app.js','styles.css','index.html','sw.js','manifest.webmanifest','legal.js','legal-texts.js'):
   shutil.copyfile(src/name,site/name)
  shutil.copytree(src/'assets',site/'assets',dirs_exist_ok=True)
 publish(prior)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=site));threading.Thread(target=server.serve_forever,daemon=True).start()
 url=f'http://127.0.0.1:{server.server_port}/'
 chromium=os.getenv('PRAXIS_TEST_CHROMIUM')
 browser=p.chromium.launch(executable_path=chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process']) if chromium else p.webkit.launch()
 ctx=browser.new_context(**{**p.devices['iPhone 15 Pro Max'],'viewport':{'width':430,'height':932}})
 page=ctx.new_page();page.add_init_script("localStorage.setItem('praxis_tour_seen_v1','1')")
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def wait(expr,seconds=35):
  until=time.monotonic()+seconds
  while time.monotonic()<until:
   try:
    if page.evaluate(expr):return
   except Error as e:
    if 'Execution context was destroyed' not in str(e):raise
   page.wait_for_timeout(150)
  raise AssertionError((expr,page.locator('body').inner_text()[:600],errors))
 def click(sel):page.locator(sel).first.evaluate('(e)=>e.click()')
 def settings():click('[data-go="Settings"]')
 def home():click('[data-go="Home"]');page.locator('.becoming-entry').wait_for()
 def theme():
  return page.evaluate("()=>{const s=getComputedStyle(document.documentElement);return [s.backgroundColor,s.backgroundImage,s.getPropertyValue('--ink').trim()]}")
 def standalone():
  page.evaluate("""()=>{const css=[...document.styleSheets].find(s=>s.href?.includes('styles.css'));for(const r of css.cssRules){if(r.media?.mediaText.includes('display-mode: standalone'))r.media.mediaText='all';}document.documentElement.style.setProperty('--praxis-safe-top','59px');document.documentElement.style.setProperty('--praxis-safe-bottom','34px');}""")
 page.goto(url);page.locator('#praxis-accept-terms').check();page.get_by_role('button',name='Accept and open Praxis').click();wait('window.__praxisStarted')
 wait("navigator.serviceWorker.getRegistration().then(r=>!!r?.active)")
 page.reload();wait('!!navigator.serviceWorker.controller && window.__praxisStarted')
 page.evaluate("()=>{const s=freshStore();s.becoming=bDemoData(bNow());s.habits=[{...newDraft(),id:'theme-fixture',name:'Theme fixture',type:'daily'}];if(!writeState(s,false))throw Error('fixture save failed');render()}")
 raw=page.evaluate("localStorage.getItem('daywell_v4')")
 receipt=page.evaluate("localStorage.getItem('praxis_legal_acceptance_v1')")
 standalone();blue=theme();print('Original Home canvas',blue,flush=True)
 publish(root);settings();page.get_by_role('button',name='Check for updates').click();page.get_by_role('button',name='Update now',exact=True).wait_for(timeout=35000)
 assert page.locator('meta[name=praxis-build]').get_attribute('content')=='98'
 page.get_by_role('button',name='Update now',exact=True).click()
 wait("document.querySelector('meta[name=praxis-build]')?.content==='99'&&window.__praxisStarted")
 assert page.evaluate("localStorage.getItem('daywell_v4')")==raw
 assert page.evaluate("localStorage.getItem('praxis_legal_acceptance_v1')")==receipt
 home() if page.locator('[data-go="Home"]').count() else None
 standalone();assert theme()==blue,(theme(),blue)
 print('PASS actual upgrade from 98 to 99; records, legal receipt and Home colours unchanged',flush=True)
 click('.becoming-entry');page.locator('.b-dashboard').wait_for()
 assert 'rgb(248, 243, 233)'==theme()[0],theme()
 assert page.locator('meta[name=theme-color]').get_attribute('content')=='#f8f3e9'
 print('Becoming metrics',page.evaluate("()=>({top:document.querySelector('.section-header').getBoundingClientRect().top,footer:document.querySelector('.b-footer').getBoundingClientRect().bottom,tools:document.querySelector('.b-dashboard-tools').getBoundingClientRect().bottom,scroll:document.documentElement.scrollWidth,width:innerWidth})"),flush=True)
 assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
 for w in [320,390,430,820]:
  page.set_viewport_size({'width':w,'height':932})
  for k in ['meditation','fitness','nutrition','wellbeing','development','relationships','cognition']:
   click('[data-baction="open-'+k+'"]')
   assert page.locator('.becoming').evaluate("(e)=>getComputedStyle(e).getPropertyValue('--bc').trim()")=='#912040',k
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),k
   click('[data-baction="b-back"]')
  click('[data-baction="journeys"]');click('[data-baction="b-back"]')
  click('[data-baction="reflection"]');assert page.locator('.rv-card').count()>0;click('[data-baction="b-back"]')
  click('[data-baction="insights"]')
  assert page.locator('.bi-ring').count()>=11
  assert any('Burgundy rings' in t for t in page.locator('.bi-note').all_text_contents())
  assert page.locator('.bi-ring:not(.bi-ring-gold) .bi-fill').first.evaluate("(e)=>getComputedStyle(e).stroke")=='rgb(131, 27, 59)'
  assert page.locator('.bi-ring-gold .bi-fill').first.evaluate("(e)=>getComputedStyle(e).stroke")=='rgb(181, 138, 69)'
  for n in [7,30,90,365]:
   click('[data-baction="insight-period"][data-n="'+str(n)+'"]')
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
  click('[data-baction="b-back"]')
 page.set_viewport_size({'width':430,'height':932});home()
 assert theme()==blue,(theme(),blue)
 assert page.locator('meta[name=theme-color]').get_attribute('content')=='#dceaff'
 assert page.evaluate("localStorage.getItem('daywell_v4')")==raw
 ctx.set_offline(True);page.reload();wait('window.__praxisStarted')
 assert page.locator('meta[name=praxis-build]').get_attribute('content')=='99'
 click('.becoming-entry');assert page.locator('.b-dashboard').count()==1
 assert theme()[0]=='rgb(248, 243, 233)'
 click('[data-baction="insights"]');assert page.locator('.bi-ring').count()>=11
 assert page.evaluate("localStorage.getItem('daywell_v4')")==raw
 assert not errors,errors
 print('PASS all seven sections, goals, Reflection, 11+ charts, four date windows, mobile widths, return-to-Home and offline reopening',flush=True)
 browser.close()
