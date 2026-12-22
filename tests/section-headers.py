"""Check shared Home navigation and section summaries with isolated sample data."""
import functools,http.server,threading,os
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]
httpd=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=base))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
url=os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{httpd.server_port}/'
with sync_playwright() as p:
 b=p.webkit.launch()
 c=b.new_context(**{**p.devices['iPhone 15 Pro Max'],'viewport':{'width':430,'height':932},'device_scale_factor':2})
 page=c.new_page()
 page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");page.goto(url,wait_until='load')
 page.get_by_role('heading',name='Praxis',exact=True).wait_for()
 page.get_by_role('button',name='Settings',exact=True).click()
 page.get_by_role('button',name='Add sample items').click()
 page.get_by_text('24 sample items added. Go to Home to see them.',exact=True).wait_for()
 home=lambda:page.get_by_role('button',name='Home',exact=True)
 home().click()
 data=page.evaluate("()=>localStorage.getItem('daywell_v4')")
 for w in (430,320):
  page.set_viewport_size({'width':w,'height':932})
  for section,label in [('Habits','Today · 2/5'),('To-do','Done · 1/5'),('Events','Passed ·'),('Medicine','Taken · 0/1'),('Groceries','Bought · 0/5'),('Notes','3 notes')]:
   page.locator('.fit .hd[data-go="'+section+'"]').click()
   title=page.get_by_role('heading',name="Groceries/Other Purchases" if section=="Groceries" else section,exact=True)
   title.wait_for()
   assert title.evaluate('(e)=>[getComputedStyle(e).color,getComputedStyle(e).fontSize]')==['rgb(22, 37, 74)','22px']
   if section in ('Habits','To-do','Events','Medicine'):
    assert page.locator('.praxis-calendar .wk button').count()==7
    assert page.locator('.praxis-calendar .wk .on b').evaluate('(e)=>getComputedStyle(e).color')=='rgb(16, 54, 107)'
    choose=page.get_by_role('button',name='Choose date',exact=True)
    assert choose.evaluate('(e)=>getComputedStyle(e).color')=='rgb(57, 85, 116)'
    selected=page.locator('.wk .on').get_attribute('aria-label')
    page.get_by_role('button',name='Previous day').click()
    assert page.locator('.wk .on').get_attribute('aria-label')!=selected
    page.locator('#dpick').evaluate("(e)=>{e.value='2026-11-05';e.dispatchEvent(new Event('change',{bubbles:true}));}")
    assert page.locator('.wk .on b').inner_text()=='5'
    page.get_by_role('button',name='Today',exact=True).click()
    assert page.locator('.wk .on').get_attribute('aria-label')==selected
   else:
    assert page.locator('.praxis-calendar').count()==0
   box=home().bounding_box()
   progress=page.locator('.section-progress')
   assert box['width']==44 and box['height']==44
   icon=home().locator('svg').bounding_box()
   assert icon['width']==28 and icon['height']==28
   assert box['x']>title.bounding_box()['x'] and box['x']+box['width']<=w
   assert box['y']+box['height']<progress.bounding_box()['y']
   assert label in progress.inner_text()
   assert progress.locator('.bar').count()==(0 if section=='Notes' else 1)
   assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth')
   home().click()
   page.get_by_role('heading',name='Praxis',exact=True).wait_for()
  assert page.evaluate("()=>localStorage.getItem('daywell_v4')")==data
 page.locator('.fit .hd[data-go="To-do"]').click()
 page.get_by_role('button',name='Toggle Send invoice',exact=True).click()
 assert 'Done · 2/5' in page.locator('.section-progress').inner_text()
 home().click()
 page.locator('.fit .hd[data-go="Groceries"]').click()
 page.get_by_role('button',name='Toggle Apples',exact=True).click()
 assert 'Bought · 1/5' in page.locator('.section-progress').inner_text()
 home().click()
 page.locator('[data-go=Becoming]').click()
 icon=home().locator('svg').bounding_box()
 assert icon['width']==28 and icon['height']==28
 home().click()
 page.get_by_role('heading',name='Praxis',exact=True).wait_for()
 c.close()
 b.close()
httpd.shutdown()
print('PASS: all six section headers, Home navigation, meaningful summaries, and live count updates.')
