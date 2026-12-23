"""Exercise the real service-worker waiting/activation flow on a disposable local origin."""
import functools,http.server,os,pathlib,re,shutil,tempfile,threading,time
from playwright.sync_api import sync_playwright, Error
root=pathlib.Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as temp, sync_playwright() as p:
 site=pathlib.Path(temp)
 for name in ('app.js','styles.css','manifest.webmanifest','legal.js','legal-texts.js'):
  shutil.copyfile(root/name,site/name)
 shutil.copytree(root/'assets',site/'assets')
 def release(v):
  (site/'sw.js').write_text(re.sub(r"const RELEASE = '[^']+';",f"const RELEASE = '{v}';",(root/'sw.js').read_text()))
  (site/'index.html').write_text(re.sub(r'name="praxis-build" content="[^"]+"',f'name="praxis-build" content="{v}"',(root/'index.html').read_text()))
 release(95)
 handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=site)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
 threading.Thread(target=server.serve_forever,daemon=True).start()
 url=f'http://127.0.0.1:{server.server_port}/'
 chromium=os.getenv('PRAXIS_TEST_CHROMIUM')
 browser=p.chromium.launch(executable_path=chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process']) if chromium else p.webkit.launch()
 ctx=browser.new_context(**{**p.devices['iPhone 15 Pro Max'],'viewport':{'width':430,'height':932}},accept_downloads=True)
 page=ctx.new_page()
 page.add_init_script("localStorage.setItem('praxis_tour_seen_v1','1')")
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def wait(expr,seconds=20):
  deadline=time.monotonic()+seconds
  while time.monotonic()<deadline:
   try:
    if page.evaluate(expr):return
   except Error as e:
    if "Execution context was destroyed" not in str(e):raise
   page.wait_for_timeout(200)
  raise AssertionError((expr,page.locator('body').inner_text()[:1000],errors))
 def settings():
  page.get_by_role('button',name='Settings',exact=True).click()
  page.locator('[data-praxis-update-settings]').wait_for()
 def stage_check():
  page.get_by_role('button',name='Check for updates').click()
  page.get_by_role('button',name='Update now',exact=True).wait_for(timeout=30000)
 page.goto(url)
 page.locator('#praxis-accept-terms').check()
 page.get_by_role('button',name='Accept and open Praxis').click()
 wait('window.__praxisStarted')
 wait("navigator.serviceWorker.getRegistration().then(r=>!!r?.active)")
 page.reload();wait('!!navigator.serviceWorker.controller && window.__praxisStarted')
 assert page.locator('.praxis-update-notice').count()==0
 # Seed a valid synthetic habit, no personal records.
 page.evaluate("()=>{const s=freshStore();s.habits=[{...newDraft(),id:'update-fixture',name:'Update fixture',type:'daily'}];writeState(s,false);render()}")
 raw=page.evaluate("localStorage.getItem('daywell_v4')")
 receipt=page.evaluate("localStorage.getItem('praxis_legal_acceptance_v1')")
 settings()
 assert 'Build 95' in page.locator('[data-praxis-update-settings]').inner_text()
 page.get_by_role('button',name='Check for updates').click();wait("document.querySelector('[data-praxis-update-settings]').innerText.includes('latest available version')")
 print('PASS manual check on current build',flush=True)
 release(96)
 stage_check()
 assert page.locator('meta[name=praxis-build]').get_attribute('content')=='95'
 page.get_by_role('button',name='Home',exact=True).click()
 page.locator('.praxis-update-notice').wait_for()
 assert page.locator('.praxis-update-notice button').inner_text()=='Update now'
 settings()
 page.evaluate("bStates.meditation={timer:{running:false}}")
 page.get_by_role('button',name='Update now',exact=True).click()
 wait("document.querySelector('[data-praxis-update-settings]').innerText.includes('meditation session')")
 assert page.locator('meta[name=praxis-build]').get_attribute('content')=='95'
 page.evaluate("delete bStates.meditation")
 # A second active Praxis window must block the update.
 other=ctx.new_page();other.add_init_script("localStorage.setItem('praxis_tour_seen_v1','1')")
 other.goto(url)
 other.get_by_role('heading',name='Praxis',exact=True).wait_for()
 page.get_by_role('button',name='Update now',exact=True).click()
 wait("document.querySelector('[data-praxis-update-settings]').innerText.includes('Close other Praxis')")
 other.close()
 page.get_by_role('button',name='Update now',exact=True).click()
 wait("document.querySelector('meta[name=praxis-build]')?.content==='96'&&window.__praxisStarted",30)
 assert page.evaluate("localStorage.getItem('daywell_v4')")==raw
 assert page.evaluate("localStorage.getItem('praxis_legal_acceptance_v1')")==receipt
 assert page.locator('.praxis-update-notice').count()==0
 assert 'Update fixture' in page.locator('body').inner_text()
 settings()
 assert 'Build 96' in page.locator('[data-praxis-update-settings]').inner_text()
 print('PASS updated only after explicit click; data and acceptance preserved',flush=True)
 ctx.set_offline(True)
 page.reload();wait('window.__praxisStarted')
 assert page.locator('meta[name=praxis-build]').get_attribute('content')=='96'
 assert page.evaluate("localStorage.getItem('daywell_v4')")==raw
 settings();page.get_by_role('button',name='Check for updates').click()
 assert 'offline' in page.locator('[data-praxis-update-settings]').inner_text().lower()
 assert not errors,errors
 print('PASS complete updated shell reopens offline; offline status shown',flush=True)
 # A new online app window checks automatically. Old window stays open,
 # so build 97 must wait and show the notice instead of taking over.
 ctx.set_offline(False);release(97)
 newcomer=ctx.new_page();newcomer.add_init_script("localStorage.setItem('praxis_tour_seen_v1','1')")
 newcomer.goto(url);newcomer.locator('.praxis-update-notice').wait_for(timeout=30000)
 assert newcomer.locator('meta[name=praxis-build]').get_attribute('content')=='96'
 assert newcomer.get_by_role('button',name='Update now',exact=True).is_visible()
 newcomer.close();print('PASS automatic online launch detection; Home banner shown only for waiting release',flush=True)
 browser.close();server.shutdown()
