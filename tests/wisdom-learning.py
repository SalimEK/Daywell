"""Build 100 mobile user path: update, complete and review insights, read both books, paperback tracking, offline and backups."""
import os, tempfile, shutil, functools, http.server, threading, json, time
from pathlib import Path
from playwright.sync_api import sync_playwright, Error
root=Path(__file__).resolve().parents[1]
prior=Path(os.environ.get('PRAXIS_PREVIOUS_BUILD',str(root.parent/'praxis-source99')))
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
with tempfile.TemporaryDirectory() as td, sync_playwright() as p:
 site=Path(td)
 def publish(src):
  for name in ('app.js','styles.css','index.html','sw.js','manifest.webmanifest','legal.js','legal-texts.js'): shutil.copyfile(src/name,site/name)
  shutil.copytree(src/'assets',site/'assets',dirs_exist_ok=True)
 publish(prior)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=site));threading.Thread(target=server.serve_forever,daemon=True).start()
 url=f'http://127.0.0.1:{server.server_port}/'
 browser=p.chromium.launch(executable_path=os.environ['PRAXIS_TEST_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process'])
 ctx=browser.new_context(accept_downloads=True,**{**p.devices['iPhone 15 Pro Max'],'viewport':{'width':430,'height':932}})
 page=ctx.new_page();page.add_init_script("localStorage.setItem('praxis_tour_seen_v1','1')")
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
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
 def act(action,attrs=''):click('[data-baction="'+action+'"]'+attrs)
 def fill(id,value):page.locator('#'+id).fill(str(value))
 def rec():return page.evaluate('HS.becoming.records.development')
 page.goto(url);page.locator('#praxis-accept-terms').check();page.get_by_role('button',name='Accept and open Praxis').click();wait('window.__praxisStarted')
 wait("navigator.serviceWorker.getRegistration().then(r=>!!r?.active)")
 page.reload();wait('!!navigator.serviceWorker.controller && window.__praxisStarted')
 page.evaluate("()=>{const s=freshStore();s.becoming=bDemoData(bNow());s.becoming.records.development.push({id:'legacy-book',kind:'book',title:'Legacy bound book',date:bNow(),status:'Reading',author:'Author',totalPages:200,startPage:30,notes:'Keep me'});if(!writeState(s,false))throw Error('fixture save failed');render()}")
 raw=page.evaluate("localStorage.getItem('daywell_v4')");receipt=page.evaluate("localStorage.getItem('praxis_legal_acceptance_v1')")
 publish(root);click('[data-go="Settings"]');page.get_by_role('button',name='Check for updates').click();page.get_by_role('button',name='Update now',exact=True).wait_for(timeout=35000);page.get_by_role('button',name='Update now',exact=True).click()
 wait("document.querySelector('meta[name=praxis-build]')?.content==='100'&&window.__praxisStarted")
 assert page.evaluate("localStorage.getItem('daywell_v4')")==raw
 assert page.evaluate("localStorage.getItem('praxis_legal_acceptance_v1')")==receipt
 assert page.evaluate("PRAXIS_CLASSICS.marcus.days.length===77 && PRAXIS_CLASSICS.seneca.days.length===355")
 if page.locator('[data-go="Home"]').count():click('[data-go="Home"]')
 click('.becoming-entry');act('open-development');act('tab','[data-btab="books"]')
 assert 'Legacy bound book' in page.locator('body').inner_text()
 act('finish-book','[data-bid="legacy-book"]')
 assert next(r for r in rec() if r['id']=='legacy-book')['status']=='Finished'
 act('tab','[data-btab="classics"]')
 assert 'Day 1 of 77' in page.locator('body').inner_text()
 fill('bd-classic-notes','Reading reflection');act('classic-complete');assert any(r['kind']=='classic-day' and r['day']==1 and r['notes']=='Reading reflection' for r in rec())
 act('classic-next');assert 'Day 2 of 77' in page.locator('body').inner_text()
 fill('bd-classic-day',77);act('classic-jump');assert 'Day 77 of 77' in page.locator('body').inner_text()
 act('classic-book','[data-book="seneca"]');assert 'Day 1 of 355' in page.locator('body').inner_text()
 fill('bd-classic-day',355);act('classic-jump');assert 'Day 355 of 355' in page.locator('body').inner_text()
 act('classic-complete');assert any(r['kind']=='classic-day' and r['bookId']=='seneca' and r['day']==355 for r in rec())
 act('classic-undo');assert not any(r['kind']=='classic-day' and r['bookId']=='seneca' for r in rec())
 act('classic-resume');assert 'Day 1 of 355' in page.locator('body').inner_text()
 act('classic-complete');act('tab','[data-btab="wisdom"]')
 act('insight-open','[data-bid="control"]');fill('bd-insight-notes','Distinguish effort from result');act('insight-complete')
 assert any(r['kind']=='insight' and r['lessonId']=='control' for r in rec())
 act('insight-review','[data-bid="control"]');assert 'Recall' in page.locator('body').inner_text()
 act('insight-reveal');act('insight-known','[data-bid="control"]')
 assert any(r['kind']=='insight-review' and r['interval']==3 for r in rec())
 act('insight-open','[data-bid="control"]');act('insight-review','[data-bid="control"]');act('insight-reveal');act('insight-again','[data-bid="control"]')
 assert len([r for r in rec() if r['kind']=='insight-review'])==1
 assert next(r for r in rec() if r['kind']=='insight-review')['interval']==1
 assert page.evaluate('validBecoming(HS.becoming)')
 act('tab','[data-btab="history"]');assert 'Reading reflection' in page.locator('body').inner_text()
 act('b-back');act('insights');act('insight-detail','[data-k="development"]');assert 'Insights completed' in page.locator('body').inner_text()
 act('b-back');act('open-development');act('tab','[data-btab="books"]');act('tab','[data-btab="classics"]')
 for w in [320,390,430,820]:
  page.set_viewport_size({'width':w,'height':932});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
 old=rec();ctx.set_offline(True);page.reload();wait('!!navigator.serviceWorker.controller && window.__praxisStarted')
 assert rec()==old
 click('.becoming-entry');act('open-development');act('tab','[data-btab="books"]');act('tab','[data-btab="classics"]');act('classic-book','[data-book="marcus"]')
 assert 'Day 2 of 77' in page.locator('body').inner_text()
 act('classic-complete');assert any(r['kind']=='classic-day' and r['bookId']=='marcus' and r['day']==2 for r in rec())
 assert not errors,errors
 ctx.close();browser.close();server.shutdown()
 print('PASS: actual Build 99→100, old records/acceptance, paperback, both complete readers, jump and undo, insight recall, charts, widths, offline save')
