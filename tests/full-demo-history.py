"""Review-ready Becoming presentation: all features, date ranges, isolated storage."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,http.server,functools,threading
root=Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=root));threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('PRAXIS_TEST_CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process'])
 ctx=b.new_context(**{**p.devices['iPhone 15 Pro Max'],'viewport':{'width':430,'height':932}});page=ctx.new_page();page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.add_init_script("localStorage.setItem('praxis_tour_seen_v1','1')")
 page.goto(url);page.locator('#praxis-accept-terms').check();page.get_by_role('button',name='Accept and open Praxis').click();page.locator('.becoming-entry').wait_for()
 raw=page.evaluate("localStorage.getItem('daywell_v4')")
 page.goto(url+'?demo=1');page.locator('.becoming-entry').wait_for()
 def click(s):page.locator(s).first.evaluate('(e)=>e.click()')
 def act(a,extra=''):click('[data-baction="'+a+'"]'+extra)
 click('.becoming-entry')
 coverage=page.evaluate("""()=>{const d=bData(),keys=B_KEYS;
 return {valid:validBecoming(d),total:Object.values(d.records).flat().length,periods:[7,30,90,365].map(n=>Object.fromEntries(keys.map(k=>[k,bRecords(k).filter(r=>biSelect(k,r)&&r.date>=bRange(n)&&r.date<=bNow()).length]))),
 fitness:[...new Set(bRecords('fitness').map(r=>r.kind+':'+(r.activity||'')))],
 nutrition:[...new Set(bRecords('nutrition').map(r=>r.kind))],dev:[...new Set(bRecords('development').map(r=>r.kind))],
 cognition:[...new Set(bRecords('cognition').map(r=>r.kind))],domains:[...new Set(bRecords('cognition').filter(r=>r.kind==='session').map(r=>r.domain))],
 rel:[...new Set(bRecords('relationships').map(r=>r.kind))],journal:Object.fromEntries(Object.entries(d.journal).map(([k,v])=>[k,Object.keys(v).length])),weekly:Object.keys(HS.reviews).length,goals:d.journeys.length,allPillars:bdToday().active}}""")
 print(coverage)
 assert coverage['valid'] and coverage['total']>=600 and coverage['allPillars']==7 and coverage['goals']>=5
 assert all(all(v>0 for v in x.values()) for x in coverage['periods'])
 assert all(all(coverage['periods'][i+1][k]>v for k,v in x.items()) for i,x in enumerate(coverage['periods'][:-1]))
 assert set(coverage['nutrition'])=={'food','intake','water','target','favourite','recipe'}
 assert set(coverage['dev'])=={'book','skill','session','milestone','wisdom','reflection','insight','insight-review','classic-day'}
 assert set(coverage['domains'])=={'reasoning','memory','attention','speed','endurance'} and set(coverage['cognition'])=={'session','plan','checkin','flashcard'}
 assert set(coverage['rel'])=={'session','gratitude','purpose','reflection'}
 assert set(coverage['fitness'])=={'session:cardio','plan:','session:strength','exercise:','session:mobility','recovery:recovery','session:sport'}
 assert coverage['weekly']>=13 and coverage['journal']['monthly']>=12 and coverage['journal']['yearly']==2
 act('open-meditation')
 for a in ['course','explore','theory','moments','history','practice']:act('med-tab-'+a);assert page.locator('.b-content').inner_text().strip()
 act('b-back');act('open-fitness')
 for a in ['fit-plans','fit-library','fit-history','fit-home']:act(a);assert page.locator('.b-content').inner_text().strip()
 act('b-back');act('open-nutrition')
 for a in ['foods','recipes','insights','diary']:act('tab','[data-id="'+a+'"]');assert page.locator('.b-content').inner_text().strip()
 act('b-back');act('open-wellbeing')
 for a in ['history','trends','checkin']:act('wellbeing-nav','[data-tab="'+a+'"]');assert page.locator('.b-content').inner_text().strip()
 act('b-back');act('open-development')
 for a in ['books','skills','wisdom','history','dashboard']:act('tab','[data-btab="'+a+'"]');assert page.locator('.b-content').inner_text().strip()
 act('tab','[data-btab="books"]');act('tab','[data-btab="classics"]');assert 'Reflections in Words' in page.locator('.b-content').inner_text()
 act('classic-book','[data-book="seneca"]');assert 'Moral Letters' in page.locator('.b-content').inner_text()
 act('b-back');act('open-relationships')
 for a in ['purpose','history','today']:act('tab','[data-btab="'+a+'"]');assert page.locator('.b-content').inner_text().strip()
 act('b-back');act('open-cognition')
 for a in ['flash','focus','plan','history','training']:act('tab','[data-tab="'+a+'"]');assert page.locator('.b-content').inner_text().strip()
 act('b-back');act('journeys');assert 'Build a balanced routine' in page.locator('.b-content').inner_text();act('b-back')
 act('insights')
 for n in [7,30,90,365]:act('insight-period','[data-n="'+str(n)+'"]');assert page.locator('.bi-ring').count()>=11
 act('b-back');act('journal')
 for mode in ['day','week','month','year']:
  # Navigate using the ordinary period control.
  page.evaluate("(m)=>bjNavigate(m,bNow())",mode)
  assert page.locator('.b-content').inner_text().strip()
 assert not errors,errors
 assert page.evaluate("localStorage.getItem('daywell_v4')")==raw
 page.goto(url);page.locator('.becoming-entry').wait_for();click('.becoming-entry');assert page.evaluate('!demoMode&&bdToday().active===0')
 print('PASS: all seven pillars, 4 dashboard periods, all major module pages, sample records, reviews and isolation')
 ctx.close();b.close();srv.shutdown()
