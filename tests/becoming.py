"""Verify Becoming in a clean local browser session with synthetic records."""
import functools
import http.server
import json
import os
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted

server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(
    http.server.SimpleHTTPRequestHandler, directory=Path(__file__).resolve().parents[1]))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{server.server_port}/'

with sync_playwright() as p:
    browser = (p.chromium.launch(executable_path=os.environ['PRAXIS_CHROMIUM'])
               if os.getenv('PRAXIS_CHROMIUM') else p.webkit.launch())
    context = browser.new_context(accept_downloads=True, **p.devices['iPhone 15 Pro Max'])
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('dialog', lambda d: d.accept())
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url, wait_until='load');page.clock.set_fixed_time(__import__('datetime').datetime(2026,12,19,12,0))
    old = page.evaluate("""() => {
      today=sel=new Date(2026,11,19);
      const s=freshStore();
      s.habits=[{...newDraft(),id:'fixture',name:'Walk',type:'daily'}];
      s.log.fixture={'2026-12-14':['x'],'2026-12-15':['morning','night'],
        '2026-12-18':['skip'],'2026-12-20':['x'],'2026-12-13':['done']};
      s.lists['To-do']=[
        {id:'early',name:'Late due task',date:'2026-12-13',done:true},
        {id:'some',name:'This week task',date:'2026-12-15',done:true},
        {id:'pending',name:'Other task',date:'2026-12-17',done:false},
        {id:'undated',name:'Undated task',date:'',done:true}];
      writeState(s,false);render();
      return s;
    }""")
    entry = page.get_by_role('button', name='Open Becoming', exact=False)
    for width, height in [(320, 568), (375, 667), (430, 932)]:
        page.set_viewport_size({'width': width, 'height': height})
        assert entry.is_visible()
        assert page.evaluate('''() => {
          const current = document.querySelector('.becoming-entry');
          const original = document.createElement('div');
          original.className='cap'; original.innerHTML=current.innerHTML.replace('<span class="bar">','<div class="bar">').replace('</span>','</div>');
          const metrics=()=>['.cap','.hdr','.dp','.grid','.groceries-card','.notes-card'].map(s=>{
            const {x,y,width,height}=document.querySelector(s).getBoundingClientRect();
            return [x,y,width,height];
          });
          const after=metrics(); current.replaceWith(original);
          const before=metrics(); original.replaceWith(current);
          return after.every((box,i)=>box.every((n,j)=>Math.abs(n-before[i][j])<=0.5));
        }'''), f'Home geometry changed at {width} × {height}'
        entry.evaluate("(el)=>el.click()")
        page.locator('[data-baction=reflection]').evaluate("(el)=>el.click()")
        assert page.get_by_role('heading', name='Becoming').is_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert page.locator('.rv-stats strong').all_text_contents() == ['2', '1/2']
        page.get_by_role('button', name='Home', exact=True).evaluate("(el)=>el.click()")
        assert entry.is_visible()
    entry.evaluate("(el)=>el.click()")
    page.locator('[data-baction=reflection]').evaluate("(el)=>el.click()")
    page.get_by_role('button', name='Previous week').evaluate("(el)=>el.click()")
    assert page.get_by_role('heading', name='Last week').is_visible()
    assert page.locator('.rv-stats strong').all_text_contents() == ['1', '1/1']
    page.get_by_role('button', name='Next week').evaluate("(el)=>el.click()")
    page.get_by_label('What worked?').fill('Walked')
    page.get_by_label('What got in the way?').fill('<tag>')
    page.get_by_label("What's one change", exact=False).fill('Try shorter sessions')
    page.get_by_label('Focus', exact=False).select_option('Body')
    page.get_by_label('One action', exact=False).fill('Walk for 10 minutes')
    page.get_by_role('button', name='Add to To-do').evaluate("(el)=>el.click()")
    assert page.get_by_role('status').last.text_content().startswith('Review saved and action added')
    assert page.get_by_role('button', name='Added to To-do').is_disabled()
    data = page.evaluate('HS')
    assert data['reviews']['2026-12-14']['worked'] == 'Walked'
    assert data['reviews']['2026-12-14']['blocked'] == '<tag>'
    assert data['lists']['To-do'][-1]['date'] == '2026-12-21'
    assert data['lists']['To-do'][:-1] == old['lists']['To-do']
    assert data['habits'] == old['habits'] and data['log'] == old['log']
    page.get_by_role('button', name='Set up a habit').evaluate("(el)=>el.click()")
    assert page.get_by_role('heading', name='New habit').is_visible()
    assert page.locator('#wn').input_value() == 'Walk for 10 minutes'
    assert page.evaluate('dr.start') == '2026-12-21'
    assert page.evaluate('HS.habits.length') == len(old['habits'])
    page.locator('[data-a="cancel"]').evaluate("(el)=>el.click()")
    page.get_by_role('button', name='Home', exact=True).evaluate("(el)=>el.click()")
    page.get_by_role('button', name='Settings').evaluate("(el)=>el.click()")
    with page.expect_download() as download:
        page.get_by_role('button', name='Export JSON backup').evaluate("(el)=>el.click()")
    backup = json.loads(download.value.path().read_text())
    assert backup['data'] == data
    page.locator('input#restore').set_input_files({
        'name': 'older.json', 'mimeType': 'application/json',
        'buffer': json.dumps({'app': 'Daywell', 'schemaVersion': 4, 'data': old}).encode()
    })
    entry.wait_for()
    restored = page.evaluate('HS')
    assert restored['reviews'] == data['reviews']
    assert restored['lists']['To-do'] == old['lists']['To-do']
    page.locator('[data-go="Settings"]').evaluate("(el)=>el.click()")
    page.locator('input#restore').set_input_files({
        'name': 'current.json', 'mimeType': 'application/json', 'buffer': json.dumps(backup).encode()
    })
    entry.wait_for()
    page.reload(wait_until='load')
    assert page.evaluate('HS') == data, (page.evaluate('HS'), data)
    assert not errors, errors
    context.close()
    browser.close()

print('PASS: Becoming phone layout, weekly stats, persisted reflection, action, wizard and backups')
