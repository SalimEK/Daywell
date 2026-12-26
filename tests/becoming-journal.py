"""Real Build 100→101 and mobile journal test, including existing weekly reviews."""
import os,tempfile,shutil,functools,http.server,threading,json,time
from pathlib import Path
from playwright.sync_api import sync_playwright,Error
root=Path(__file__).resolve().parents[1];prior=Path(os.getenv('PRAXIS_PREVIOUS_BUILD',str(root.parent/'praxis-source100')))
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
with tempfile.TemporaryDirectory() as td,sync_playwright() as p:
 site=Path(td)
 def publish(src):
  for n in ('app.js','styles.css','index.html','sw.js','manifest.webmanifest','legal.js','legal-texts.js'):shutil.copyfile(src/n,site/n)
  shutil.copytree(src/'assets',site/'assets',dirs_exist_ok=True)
 publish(prior)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=site));threading.Thread(target=server.serve_forever,daemon=True).start()
 url=f'http://127.0.0.1:{server.server_port}/'
 chromium=os.getenv('PRAXIS_TEST_CHROMIUM')
 browser=p.chromium.launch(executable_path=chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process']) if chromium else p.webkit.launch()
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
  raise AssertionError((expr,page.locator('body').inner_text()[:700],errors))
 def click(sel):page.locator(sel).first.evaluate('(e)=>e.click()')
 def act(a,attrs=''):click('[data-baction="'+a+'"]'+attrs)
 def fill(id,value):page.locator('#'+id).fill(str(value))
 def day():return page.evaluate('bNow()')
 def journal():return page.evaluate('HS.becoming.journal')
 def width():assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 def screenshot(name):
  path=os.getenv('PRAXIS_JOURNAL_PREVIEW')
  if path:page.screenshot(path=str(Path(path)/(name+'.png')),animations='disabled')
 page.goto(url);page.locator('#praxis-accept-terms').check();page.get_by_role('button',name='Accept and open Praxis').click();wait('window.__praxisStarted')
 wait("navigator.serviceWorker.getRegistration().then(r=>!!r?.active)");page.reload();wait('!!navigator.serviceWorker.controller && window.__praxisStarted')
 # Seed records as they exist in the older release.
 page.evaluate("""()=>{const s=freshStore();s.becoming=bDemoData(bNow());s.reviews={[dk(mw(pd(bNow())))]:{worked:'Legacy weekly reflection',blocked:'Busy week',change:'One quiet moment',focus:'Mind',action:'Read at night'}};s.becoming.records.development.push({id:'bd-classic-marcus-1',kind:'classic-day',bookId:'marcus',day:1,title:'Meditations · Day 1',date:bNow(),notes:'Existing book note',next:'Practice'});if(!writeState(s,false))throw Error('fixture save failed');render()}""")
 raw=page.evaluate("localStorage.getItem('daywell_v4')");receipt=page.evaluate("localStorage.getItem('praxis_legal_acceptance_v1')")
 publish(root);click('[data-go="Settings"]');page.get_by_role('button',name='Check for updates').click();page.get_by_role('button',name='Update now',exact=True).wait_for(timeout=35000);page.get_by_role('button',name='Update now',exact=True).click()
 wait("document.querySelector('meta[name=praxis-build]')?.content==='101'&&window.__praxisStarted")
 assert page.evaluate("localStorage.getItem('daywell_v4')")==raw
 assert page.evaluate("localStorage.getItem('praxis_legal_acceptance_v1')")==receipt
 if page.locator('[data-go="Home"]').count():click('[data-go="Home"]')
 click('.becoming-entry');screenshot('01-becoming');act('journal')
 assert page.locator('h1').inner_text()=='Becoming Journal';width()
 # One click mood updates the exact existing wellbeing row, preserving sleep and energy.
 act('journal-mood','[data-n="5"]')
 assert page.evaluate("HS.becoming.records.wellbeing.length===1&&HS.becoming.records.wellbeing[0].mood===5&&HS.becoming.records.wellbeing[0].sleep===7.5")
 act('journal-rate','[data-v="wisdom"][data-n="4"]')
 assert journal()['daily'][day()]['wisdom']==4
 act('journal-rate','[data-v="courage"][data-n="3"]')
 assert journal()['daily'][day()]['courage']==3
 page.locator('[data-jpart="morning"] summary').click()
 fill('bj-morning','Respond patiently');fill('bj-intention','Take a quiet moment');act('journal-save')
 assert journal()['daily'][day()]['intention']=='Take a quiet moment'
 # Deep links go to original records (not copied entries).
 act('journal-record','[data-k="meditation"][data-id="bdemo-meditate"]');assert page.locator('#bmed-title').input_value()=='Quiet meditation';act('b-back')
 assert page.locator('h1').inner_text()=='Becoming Journal'
 act('journal-record','[data-k="nutrition"][data-id="bdemo-water"]');assert page.locator('#bn-water').input_value()=='500';act('b-back')
 act('journal-record','[data-k="development"][data-id="bd-classic-marcus-1"]');assert 'Day 1 of 77' in page.locator('body').inner_text();act('b-back')
 act('journal-reading','[data-target="insight"]');assert page.get_by_text('Put it into practice',exact=True).count()==1;act('b-back')
 screenshot('02-day');act('journal-period','[data-mode="week"]')
 assert page.locator('#rv-worked').input_value()=='Legacy weekly reflection'
 fill('rv-worked','Updated weekly review');act('journal-save')
 assert page.evaluate("HS.reviews[dk(mw(pd(bNow())))].worked")=='Updated weekly review'
 assert page.evaluate("Object.keys(HS.reviews).length")==1
 screenshot('03-week');act('journal-period','[data-mode="month"]');fill('bj-worked','Monthly progress');act('journal-save')
 assert list(journal()['monthly'].values())[0]['worked']=='Monthly progress'
 screenshot('04-month');act('journal-period','[data-mode="year"]');fill('bj-lesson','Yearly lesson');act('journal-save')
 assert list(journal()['yearly'].values())[0]=={'lesson':'Yearly lesson'}
 screenshot('05-year');act('journal-charts')
 assert 'Journal period:' in page.locator('body').inner_text()
 act('insight-detail','[data-k="reflection"]');assert 'Daily journal entries' in page.locator('body').inner_text()
 act('b-back');assert page.locator('[data-baction="journal-period"][data-mode="year"]').get_attribute('aria-pressed')=='true'
 act('journal-period','[data-mode="day"]')
 assert journal()['daily'][day()]['wisdom']==4
 # Past date opens separate journal; no automatic blank entry.
 act('journal-shift','[aria-label="Previous day"]');assert len(journal()['daily'])==1
 page.locator('[data-jpart="morning"] summary').click();fill('bj-intention','Yesterday intention');act('journal-save');assert len(journal()['daily'])==2
 act('journal-today')
 assert page.locator('#bj-intention').input_value()=='Take a quiet moment',(page.locator('#bj-intention').input_value(),journal(),page.evaluate('({bjDay,bjMode,now:bNow()})'))
 for w in [320,390,430,820]:
  page.set_viewport_size({'width':w,'height':932});width()
  for m in ['week','month','year','day']:act('journal-period','[data-mode="'+m+'"]');width()
 assert page.evaluate('validBecoming(HS.becoming)')
 # Backup includes journal and original records, existing reviews.
 data=page.evaluate('HS');click('[data-go="Home"]');click('[data-go="Settings"]')
 with page.expect_download() as dl:page.get_by_role('button',name='Export JSON backup').evaluate('(e)=>e.click()')
 backup=json.loads(dl.value.path().read_text());assert backup['data']==data
 # Explicit old Becoming data without the journal preserves the new journal, and the full backup restores intact.
 old=json.loads(json.dumps(backup));del old['data']['becoming']['journal']
 page.locator('#restore').set_input_files({'name':'older.json','mimeType':'application/json','buffer':json.dumps(old).encode()});page.locator('.becoming-entry').wait_for()
 assert journal()==data['becoming']['journal']
 click('[data-go="Settings"]');page.locator('#restore').set_input_files({'name':'current.json','mimeType':'application/json','buffer':json.dumps(backup).encode()});page.locator('.becoming-entry').wait_for();assert page.evaluate('HS')==data
 ctx.set_offline(True);page.reload();wait('!!navigator.serviceWorker.controller&&window.__praxisStarted')
 click('.becoming-entry');act('journal');act('journal-rate','[data-v="temperance"][data-n="5"]')
 assert journal()['daily'][day()]['temperance']==5
 assert not errors,errors
 ctx.close();browser.close();server.shutdown()
 print('PASS: Build 100→101, all periods, existing reviews, click ratings, single mood record, original-record links, backups, offline save, mobile widths and charts')
