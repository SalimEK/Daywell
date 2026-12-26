"""Verify isolated demonstration, contextual settings theme, and the iPhone safe areas."""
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
 ctx=b.new_context(**{**p.devices['iPhone 15 Pro Max'],'viewport':{'width':430,'height':932}});page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.add_init_script("localStorage.setItem('praxis_tour_seen_v1','1')")
 page.goto(url);page.locator('#praxis-accept-terms').check();page.get_by_role('button',name='Accept and open Praxis').click();page.locator('.becoming-entry').wait_for()
 def click(s):page.locator(s).first.evaluate('(e)=>e.click()')
 saved=page.evaluate("localStorage.getItem('daywell_v4')")
 click('.becoming-entry')
 assert page.evaluate("bdToday().active===0")
 def safe_areas():
  page.evaluate("document.documentElement.style.setProperty('--praxis-top-clearance','84px');document.documentElement.style.paddingTop='84px';document.documentElement.style.paddingBottom='34px'")
  tag=page.add_style_tag(content='.b-dashboard{min-height:calc(100dvh - 84px - 34px - 64px)}')
  result=page.evaluate("({last:document.querySelector('.bd-daily-tile:last-child').getBoundingClientRect().bottom,bottom:document.querySelector('.b-footer').getBoundingClientRect().bottom,limit:innerHeight-34,personalise:document.querySelector('.bd-bottom').getBoundingClientRect().bottom})")
  assert result['personalise']<=result['limit'],result
  assert page.evaluate("[...document.querySelectorAll('.bd-well-lines .bd-line small')].every(x=>x.scrollWidth<=x.clientWidth+1&&x.offsetHeight<20)")
  print('Safe area',result)
  return tag
 tag=safe_areas();page.screenshot(path='/tmp/praxis105-empty.png',full_page=True,animations='disabled');tag.evaluate("(e)=>e.remove()");page.evaluate("document.documentElement.removeAttribute('style')")
 click('.becoming-settings');assert page.evaluate("document.querySelector('#app').classList.contains('becoming-settings-context')");assert page.evaluate("getComputedStyle(document.querySelector('.settings-action')).color")!='rgb(25, 59, 100)'
 page.screenshot(path='/tmp/praxis105-settings.png',full_page=False,animations='disabled')
 click('[data-go="Custom lists"]');assert page.evaluate("document.querySelector('#app').classList.contains('becoming-settings-context')");click('[data-go="Settings"]');click('[data-return-becoming]');assert page.evaluate("view==='Becoming'")
 click('[data-go="Home"]');click('[data-go="Settings"]');assert page.evaluate("!document.querySelector('#app').classList.contains('becoming-settings-context')")
 # Use the actual existing demo entry. The sample store is in-memory and never writes real data.
 page.goto(url+'?demo=1');page.locator('.becoming-entry').wait_for()
 click('.becoming-entry')
 data=page.evaluate("""()=>{const s=bdToday();return {active:s.active,work:s.work.length,completed:s.completedPlans.length,kcal:s.nutrients.kcal.value,protein:s.nutrients.protein.value,learning:s.learning.length,moments:s.rel.filter(r=>r.kind==='session').length,journal:!!bjData().daily[s.day],goal:s.goal.ratio,med:s.med.length,cog:s.cog.length,valid:validBecoming(HS.becoming)}}""")
 print('Demo',data);assert data['active']==7 and data['valid'] and data['journal'] and data['completed']==1 and data['kcal']==1240 and data['protein']==74 and data['learning']>=5 and data['moments']==1 and data['goal']>0
 tag=safe_areas();page.screenshot(path='/tmp/praxis105-demo.png',full_page=True,animations='disabled');tag.evaluate("(e)=>e.remove()");page.evaluate("document.documentElement.removeAttribute('style')")
 for k in ['meditation','fitness','nutrition','wellbeing','development','relationships','cognition']:
  click('[data-baction="open-'+k+'"]');click('[data-baction="b-back"]')
 click('.becoming-settings');assert page.evaluate("document.querySelector('#app').classList.contains('becoming-settings-context')");click('[data-return-becoming]')
 assert page.evaluate("localStorage.getItem('daywell_v4')")==saved
 page.goto(url);click('.becoming-entry');assert page.evaluate("!demoMode&&bdToday().active===0");assert not errors,errors
 print('PASS safe areas, all demo pillars populated, no sample leakage, contextual Settings theme and navigation')
 ctx.close();b.close();srv.shutdown()
