"""Daily dashboard Build 101→102 with real fixture logs, schedule editing and offline."""
import os,tempfile,shutil,functools,http.server,threading,time,json
from pathlib import Path
from playwright.sync_api import sync_playwright,Error
root=Path(__file__).resolve().parents[1];prior=Path(os.getenv('PRAXIS_PREVIOUS_BUILD',str(root.parent/'praxis-source103')))
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
with tempfile.TemporaryDirectory() as td,sync_playwright() as p:
 site=Path(td)
 def publish(src):
  for n in ('app.js','styles.css','index.html','sw.js','manifest.webmanifest','legal.js','legal-texts.js'):shutil.copyfile(src/n,site/n)
  shutil.copytree(src/'assets',site/'assets',dirs_exist_ok=True)
 publish(prior)
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=site));threading.Thread(target=srv.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{srv.server_port}/'
 chromium=os.getenv('PRAXIS_TEST_CHROMIUM')
 browser=p.chromium.launch(executable_path=chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process']) if chromium else p.webkit.launch()
 ctx=browser.new_context(**{**p.devices['iPhone 15 Pro Max'],'viewport':{'width':430,'height':932}});page=ctx.new_page();page.add_init_script("localStorage.setItem('praxis_tour_seen_v1','1')")
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
 def wait(expr,seconds=35):
  until=time.monotonic()+seconds
  while time.monotonic()<until:
   try:
    if page.evaluate(expr):return
   except Error as e:
    if 'Execution context was destroyed' not in str(e):raise
   page.wait_for_timeout(150)
  raise AssertionError((expr,page.locator('body').inner_text()[:500],errors))
 def click(s):page.locator(s).first.evaluate('(e)=>e.click()')
 def act(a,extra=''):click('[data-baction="'+a+'"]'+extra)
 def text(k):return page.locator('[data-baction="open-'+k+'"]').inner_text()
 page.goto(url);page.locator('#praxis-accept-terms').check();page.get_by_role('button',name='Accept and open Praxis').click();wait('window.__praxisStarted')
 wait("navigator.serviceWorker.getRegistration().then(r=>!!r?.active)");page.reload();wait('!!navigator.serviceWorker.controller&&window.__praxisStarted')
 page.evaluate("""()=>{const s=freshStore(),d=bNow();s.becoming=bDemoData(d);s.becoming.records.development[0].date=d;s.becoming.records.fitness[0].date=d;
  s.becoming.records.fitness.push({id:'today-plan',kind:'plan',title:'Push day',date:d,notes:'',defaultMinutes:45,rows:[{exercise:'Bench press',sets:3,reps:10,weight:30,repsMax:12,restSeconds:90}]});
  s.becoming.records.nutrition.push({id:'food1',kind:'intake',title:'Oats and milk',date:d,quantity:1,unit:'servings',meal:'Breakfast',nutrients:{kcal:350,protein:20,carbs:45,fat:10}},{id:'food2',kind:'intake',title:'Fruit',date:d,quantity:1,unit:'servings',meal:'Snack',nutrients:{kcal:80,carbs:20}},{id:'nutri-target',kind:'target',title:'Daily targets',date:d,nutrients:{kcal:2000,protein:120,carbs:200,fat:65},water:2000});
  s.becoming.records.development.push({id:'bd-classic-marcus-1',kind:'classic-day',bookId:'marcus',day:1,title:'Meditations · Day 1',date:d,notes:'',next:''});
  s.becoming.journal={daily:{[d]:{wisdom:4,intention:'Be patient'}},monthly:{},yearly:{}};if(!writeState(s,false))throw Error('fixture save failed');render()}""")
 raw=page.evaluate("localStorage.getItem('daywell_v4')");receipt=page.evaluate("localStorage.getItem('praxis_legal_acceptance_v1')")
 publish(root);click('[data-go="Settings"]');page.get_by_role('button',name='Check for updates').click();page.get_by_role('button',name='Update now',exact=True).wait_for(timeout=35000);page.get_by_role('button',name='Update now',exact=True).click()
 wait("document.querySelector('meta[name=praxis-build]')?.content==='104'&&window.__praxisStarted")
 assert page.evaluate("localStorage.getItem('daywell_v4')")==raw;assert page.evaluate("localStorage.getItem('praxis_legal_acceptance_v1')")==receipt
 if page.locator('[data-go="Home"]').count():click('[data-go="Home"]')
 click('.becoming-entry');assert page.locator('.bd-daily-tile').count()==8;assert 'Today in Becoming' in page.locator('body').inner_text()
 assert '5' in text('meditation') and 'Quiet meditation' in text('meditation')
 assert '25' in text('fitness') and 'Evening walk' in text('fitness')
 assert '430' in text('nutrition') and '20*' in text('nutrition') and '65g' in text('nutrition') and '10*' in text('nutrition') and '*partial' in text('nutrition')
 assert all(x in text('wellbeing') for x in ['7.5 h','Good','High','Low'])
 assert '20' in text('development') and '12' in text('development')
 assert '80%' in text('cognition');assert 'gratitude' in text('relationships')
 assert page.evaluate("bdToday().plans.length===0&&bdToday().active===7")
 act('open-fitness');act('fit-plans');act('fit-edit-plan','[data-fid="today-plan"]')
 n=page.evaluate('pd(bNow()).getDay()');page.locator('[data-fit-weekday="'+str(n)+'"]').check();act('fit-save-plan')
 assert page.evaluate('HS.becoming.records.fitness.find(x=>x.id==="today-plan").weekdays[0]===pd(bNow()).getDay()')
 act('b-back');assert 'Plan: Push day' in text('fitness')
 act('open-fitness');act('fit-plans');act('fit-start-plan','[data-fid="today-plan"]');act('fit-log-set','[data-fid="0"]');page.locator('#fit-minutes').fill('12');act('fit-save-session');act('b-back')
 assert 'Done:' in text('fitness') and 'Push day' in text('fitness') and page.evaluate('bdToday().completedPlans.length===1')
 for w in [320,390,430,820]:
  page.set_viewport_size({'width':w,'height':932});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
  assert page.evaluate("[...document.querySelectorAll('.bd-metrics')].every(g=>{const a=[...g.children].map(e=>e.getBoundingClientRect());return a.every((x,i)=>a.slice(i+1).every(y=>x.right<=y.left+1||y.right<=x.left+1||x.bottom<=y.top+1||y.bottom<=x.top+1))})"),w
 page.set_viewport_size({'width':390,'height':700})
 assert page.evaluate("document.querySelector('.bd-bottom').getBoundingClientRect().bottom<=innerHeight"),page.evaluate("({height:innerHeight,bottom:document.querySelector('.bd-bottom').getBoundingClientRect().bottom})")
 assert page.locator('.bd-chart').count()==6
 page.screenshot(path='/tmp/praxis104-compact.png',full_page=True,animations='disabled')
 # Larger iPhone view uses the extra height without excess blank space.
 page.set_viewport_size({'width':430,'height':932})
 assert page.evaluate("document.querySelector('.bd-bottom').getBoundingClientRect().bottom<=innerHeight && document.querySelector('.bd-bottom').getBoundingClientRect().bottom>=innerHeight-80")
 page.screenshot(path='/tmp/praxis104-large.png',full_page=True,animations='disabled')
 click('.becoming-settings');assert page.locator('h1').inner_text()=='Settings'
 click('[data-return-becoming]');assert page.locator('.bd-daily-tile').count()==8
 act('open-nutrition');click('.becoming-settings');assert page.locator('h1').inner_text()=='Settings'
 click('[data-go="Custom lists"]');click('[data-go="Settings"]');click('[data-return-becoming]')
 assert page.evaluate("bPage==='nutrition'&&view==='Becoming'")
 act('b-back')
 click('.becoming-settings');click('[data-a="privacy-private"]')
 assert page.locator('[data-return-becoming]').count()==0
 click('[data-a="privacy-standard"]');click('[data-go="Home"]');click('.becoming-entry')
 # All existing cards lead to original sections; Journal and reports remain one tap away.
 for k in ['meditation','fitness','nutrition','wellbeing','development','relationships','cognition']:
  act('open-'+k);act('b-back')
 act('journal');assert page.locator('h1').inner_text()=='Becoming Journal';act('b-back')
 act('insights');assert page.locator('.bi-ring').count()>=11;act('b-back')
 # Hidden pillars respect configuration and do not expose their values.
 act('personalise');act('pillar-toggle','[data-k="nutrition"]');act('b-back');assert page.locator('[data-baction="open-nutrition"]').count()==0
 act('personalise');act('pillar-toggle','[data-k="nutrition"]');act('b-back')
 assert page.evaluate('validBecoming(HS.becoming)')
 # Offline data and plans retained after reopen.
 before=page.evaluate('JSON.stringify(HS.becoming)');ctx.set_offline(True);page.reload();wait('!!navigator.serviceWorker.controller&&window.__praxisStarted');click('.becoming-entry')
 assert page.evaluate('JSON.stringify(HS.becoming)')==before and 'Push day' in text('fitness')
 assert not errors,errors
 print('PASS: Build 103→104, all daily metrics, partial nutrient totals, optional workout schedule and actual completion, responsive cards, journal/charts, privacy configuration, offline')
 ctx.close();browser.close();srv.shutdown()
