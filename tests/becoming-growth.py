"""End-to-end Becoming checks in a disposable mobile WebKit context."""
import functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=Path(__file__).resolve().parents[1]))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
 browser=p.webkit.launch()
 context=browser.new_context(accept_downloads=True,**p.devices['iPhone 15 Pro Max'])
 page=context.new_page()
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
 page.add_init_script("localStorage.setItem('praxis_tour_seen_v1','1')")
 goto_accepted(page, url)
 def click(action, extra=''):
  print('click',action,extra,flush=True)
  page.locator(f'button[data-baction="{action}"]'+extra).first.evaluate("(el)=>el.click()")
 def fill(id,value):page.locator('#'+id).fill(str(value))
 def check():
  assert not errors,errors
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),page.evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth})')
 def record(k):return page.evaluate('HS.becoming.records.'+k)
 def back():click('b-back');page.get_by_role('heading',name='My Growth').wait_for()
 page.evaluate("""() => {const s=freshStore();s.habits=[{...newDraft(),id:'demo-meditate',name:'Meditate',type:'daily'}];writeState(s,false);render()}""")
 page.locator('.becoming-entry').evaluate("(el)=>el.click()")
 for width in [320,430,820]:
  page.set_viewport_size({'width':width,'height':932})
  for k in ['meditation','fitness','nutrition','wellbeing','development','relationships','cognition']:
   click('open-'+k);check();back()
 page.set_viewport_size({'width':430,'height':932})
 click('personalise');page.locator('#b-link-meditation').select_option('demo-meditate');back()
 click('open-meditation');click('med-tab-log');fill('bmed-title','Calm practice');fill('bmed-actual',5);click('med-save')
 assert record('meditation')[0]['minutes']==5
 assert page.evaluate("HS.log['demo-meditate'][bNow()]") == ['x']
 assert page.evaluate("Object.keys(HS.becoming.credits).length")==1
 click('med-tab-log');fill('bmed-title','Second practice');fill('bmed-actual',3);click('med-save')
 assert len(record('meditation'))==2 and page.evaluate("HS.log['demo-meditate'][bNow()]")==['x']
 click('med-delete');assert len(record('meditation'))==1 and page.evaluate("HS.log['demo-meditate'][bNow()]")==['x']
 back()
 click('open-fitness');click('fit-new-activity');fill('fit-title','Walk');fill('fit-minutes',25)
 click('fit-save-session');assert record('fitness')[0]['minutes']==25;back()
 click('open-nutrition');click('water-quick','[data-id="250"]');assert record('nutrition')[0]['ml']==250;back()
 click('open-wellbeing');fill('bw-sleep',7.5);click('wellbeing-save');assert record('wellbeing')[0]['sleep']==7.5;back()
 click('open-development');click('new-session');fill('bd-title','Reading');fill('bd-minutes',20);fill('bd-pages',10);click('save');assert record('development')[0]['minutes']==20;back()
 click('open-relationships');click('new-gratitude');fill('br-gratitude','Time with family');click('save');assert record('relationships')[0]['gratitude']=='Time with family';back()
 click('open-cognition');click('start')
 for i in range(5):
  # Use the actual exercise's dynamically-generated answer; test the UI rather than a made-up fixed answer.
  q=page.evaluate("bStates.cognition.train.questions[bStates.cognition.train.index]")
  if q.get('study'):click('recall')
  if q.get('mode')=='digits':fill('cog-answer',q['answer']);click('answer-digits')
  else:click('answer',f'[data-choice="{q["options"].index(q["answer"])}"]')
  click('next')
 click('save-training');assert record('cognition')[0]['accuracy']==100;back()
 click('journeys');click('journey-new');fill('b-j-title','Calmer week');click('duration','[data-n="7"]');click('journey-save')
 click('goal-objective',':not([data-o])');fill('b-o-title','Meditation minutes');page.locator('#b-o-source').select_option('meditation');page.locator('#b-o-metric').select_option('minutes');fill('b-o-target',10);click('goal-save')
 assert page.evaluate("bObjective(HS.becoming.journeys[0],HS.becoming.journeys[0].objectives[0]).value") in [3,5]
 click('goal-objective',':not([data-o])');fill('b-o-title','Habit days');page.locator('#b-o-source').select_option('habit');page.locator('#b-o-link').select_option('demo-meditate');fill('b-o-target',3);click('goal-save')
 assert page.evaluate("bObjective(HS.becoming.journeys[0],HS.becoming.journeys[0].objectives[1]).value")==1
 click('b-back');click('b-back');check()
 # manage and preserve old backups
 data=page.evaluate('HS');assert len(data['becoming']['records'])==7
 page.locator('[data-go="Home"]').evaluate("(el)=>el.click()");page.locator('[data-go="Settings"]').evaluate("(el)=>el.click()")
 with page.expect_download() as dl:page.get_by_role('button',name='Export JSON backup').evaluate("(el)=>el.click()")
 backup=json.loads(dl.value.path().read_text());assert backup['data']==data
 old=dict(data);del old['becoming']
 page.locator('#restore').set_input_files({'name':'older.json','mimeType':'application/json','buffer':json.dumps({'app':'Daywell','schemaVersion':4,'data':old}).encode()})
 page.locator('.becoming-entry').wait_for();assert page.evaluate('HS.becoming.journeys.length')==1
 # restore the full backup
 page.locator('[data-go="Settings"]').evaluate("(el)=>el.click()")
 page.locator('#restore').set_input_files({'name':'current.json','mimeType':'application/json','buffer':json.dumps(backup).encode()})
 page.locator('.becoming-entry').wait_for();assert page.evaluate('HS')==data
 page.evaluate("navigator.serviceWorker.ready");page.reload();page.wait_for_function("!!navigator.serviceWorker.controller")
 server.shutdown()
 page.reload(wait_until='load');page.locator('.becoming-entry').evaluate("(el)=>el.click()");click('open-nutrition');click('water-quick','[data-id="500"]')
 assert len(record('nutrition'))==2;check()
 page.reload(wait_until='load');assert len(record('nutrition'))==2
 context.close();browser.close()
print('PASS: seven pillars, integrated goals and automatic habit credit, backups, offline save/reopen, 320/430/820px')
