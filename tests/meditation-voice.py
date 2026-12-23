"""Verify real WebKit audio scheduling and offline playback in an isolated test."""
import functools,http.server,threading,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted
root=Path(__file__).resolve().parents[1]
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as p:
 browser=p.webkit.launch()
 ctx=browser.new_context(**p.devices['iPhone 15 Pro Max'])
 page=ctx.new_page()
 page.add_init_script("""localStorage.setItem('praxis_tour_seen_v1','1');window.voiceStarts=[];const orig=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){window.voiceStarts.push({duration:this.buffer?.duration||0,time:Date.now()});return orig.apply(this,args)}""")
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
 goto_accepted(page, url)
 def wait(expr,seconds=15):
  deadline=time.monotonic()+seconds
  while time.monotonic()<deadline:
   if page.evaluate(expr):return
   page.wait_for_timeout(200)
  raise AssertionError((expr,page.locator('body').inner_text()[:800],errors))
 def go(action):page.locator('button[data-baction="'+action+'"]').first.click()
 page.locator('.becoming-entry').click()
 go('open-meditation')
 page.locator('#bmed-practice').select_option('foundation-1')
 page.locator('#bmed-minutes').fill('5')
 page.locator('#bmed-bell').select_option('off')
 go('med-start')
 wait('voiceStarts.length>0')
 assert page.evaluate('voiceStarts[0].duration>1')
 assert 'comfortable position' in page.locator('[data-bmed-guide]').inner_text().lower()
 assert page.evaluate('bStates.meditation.timer.plan[1].at<30')
 assert not page.locator('button[data-baction="med-tab-course"]').count()
 go('med-pause');go('med-resume');wait('voiceStarts.length>1')
 go('med-cancel')
 # Cache the complete offline release, then stop the local server.
 page.evaluate('navigator.serviceWorker.ready');page.reload();wait('!!navigator.serviceWorker.controller')
 srv.shutdown();page.reload(wait_until='load');page.locator('.becoming-entry').click();go('open-meditation')
 page.locator('#bmed-bell').select_option('off');go('med-start');wait('voiceStarts.length>0')
 go('med-cancel');page.locator('#bmed-voice').select_option('off');page.locator('#bmed-bell').select_option('off');go('med-start')
 old=page.evaluate('voiceStarts.length');page.wait_for_timeout(1500);assert page.evaluate('voiceStarts.length')==old
 assert not errors,errors
 browser.close()
print('PASS: spoken intro, early second cue, pause/resume, silent mode, offline audio')
