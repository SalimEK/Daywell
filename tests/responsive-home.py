"""Check the same Home dynamically fits different phone viewports in WebKit."""
import functools
import http.server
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
    browser = p.webkit.launch()
    context = browser.new_context(**{**p.devices['iPhone 15 Pro Max'],
        'viewport': {'width': 430, 'height': 932}})
    page = context.new_page()
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url, wait_until='load')
    page.get_by_role('heading', name='Praxis', exact=True).wait_for()
    page.evaluate("""() => {
      HS.habits=['One','Two','Three','Four'].map((name,i)=>({...newDraft(),name,id:'layout-only-'+i,type:'daily'}));
      for(const kind of ['To-do','Events','Medicine','Groceries','Notes']){
        HS.lists[kind]=['One','Two','Three','Four'].map((name,i)=>({id:kind+'-layout-'+i,name,done:false,date:dk(today),time:'12:00'}));
      }
      render();
    }""")
    assert page.evaluate("""()=>{
       const style=s=>getComputedStyle(document.querySelector(s));
       return ['#l-Habits .row','#l-Events .row','#l-Notes .row','#l-Groceries .chip']
         .every(s=>style(s).backgroundImage==='none'&&style(s).borderTopColor==='rgba(0, 0, 0, 0)')
         && style('#l-Events .row em').color===style('#l-Groceries .chip').color
         && style('.fit .dp .lk button').color==='rgb(57, 85, 116)'
         && style('#l-Groceries .chip').paddingInlineStart==='5px';
    }""")
    assert page.evaluate("""() => {
      return ['#l-Habits .row span:not(.ck)','#l-To-do .row span','#l-Events .row span',
        '#l-Events .row em','#l-Groceries .chip','#l-Notes .row span'].every(s=>
          getComputedStyle(document.querySelector(s)).fontWeight==='500');
    }""")
    events = []
    page.on('pageerror', lambda error: events.append(str(error)))
    listbox = page.locator('#l-Habits')
    arrow = page.locator('.fit .grid .card').first.locator('.ar')
    row = listbox.locator('.row').first
    standard_font = row.evaluate('(e)=>getComputedStyle(e).fontSize')
    standard_height = row.bounding_box()['height']
    # Simulate an installed view with safe areas. The fixture exists only in memory.
    safe = page.add_style_tag(content=':root{padding-top:87px;padding-bottom:34px}')
    def layout(width, height, columns, rows, viewport_height, fit_notes=False):
        page.set_viewport_size({'width':width,'height':height})
        page.wait_for_function("""([columns, height]) => {
          const g=document.querySelector('.fit .grid'), l=document.querySelector('#l-Habits');
          return getComputedStyle(g).gridTemplateColumns.split(' ').length===columns && l.clientHeight===height && l.scrollTop===0;
        }""",arg=[columns,viewport_height])
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        above, below = page.evaluate('''()=>{
          const box=s=>document.querySelector(s).getBoundingClientRect();
          const groceries=box('.fit .groceries-card');
          return [groceries.top-box('.fit .grid').bottom,box('.fit .notes-card').top-groceries.bottom];
        }''')
        assert abs(above-below)<.2 and abs(above-(14 if height>900 else 9))<.2,(above,below)
        assert row.evaluate('(e)=>getComputedStyle(e).fontSize') == standard_font
        assert row.bounding_box()['height'] == standard_height
        assert listbox.locator('.row').count()==4
        before = listbox.bounding_box()
        assert listbox.locator('.row').nth(rows-1).bounding_box()['y'] + standard_height <= before['y']+before['height']+.2
        if rows<4:
            assert listbox.locator('.row').nth(rows).bounding_box()['y'] >= before['y']+before['height']-.2, (listbox.evaluate('(e)=>[e.scrollTop,e.clientHeight,e.scrollHeight]'), before, [r.bounding_box() for r in listbox.locator('.row').all()])
        if fit_notes:
            n=page.locator('.fit .notes-card').bounding_box()
            assert n['y']+n['height']<=height-34, n

    layout(430,932,2,4,111,True)
    assert not arrow.is_visible()
    layout(390,844,2,3,80,True)
    assert page.locator('#l-Medicine').count()==0
    page.get_by_role('button',name='Show',exact=True).click()
    for name in ['Habits','To-do','Events','Medicine']:
        assert page.locator('[id="l-'+name+'"]').evaluate('(el)=>el.clientHeight')==80, name
    page.get_by_role('button',name='Hide',exact=True).click()
    assert page.locator('#l-Groceries .chip').count()==4
    notes=page.locator('#l-Notes')
    assert notes.locator('.row').nth(1).bounding_box()['y']+22<=notes.bounding_box()['y']+notes.bounding_box()['height']+.2
    assert notes.locator('.row').nth(2).bounding_box()['y']>=notes.bounding_box()['y']+notes.bounding_box()['height']-.2
    arrow.wait_for(state='visible')
    arrow.click()
    page.wait_for_function("()=>{const l=document.querySelector('#l-Habits');return l.scrollHeight-l.clientHeight-l.scrollTop<=2}")
    arrow.click()
    page.wait_for_function("()=>document.querySelector('#l-Habits').scrollTop===0")
    layout(375,667,2,3,80)
    page.locator('.fit .notes-card').scroll_into_view_if_needed()
    assert page.evaluate('window.scrollY>0')
    page.evaluate('window.scrollTo(0,0)')
    layout(290,700,1,3,80)
    layout(430,932,2,4,111,True)
    arrow.wait_for(state='hidden')
    old=page.locator('#l-Groceries .chip').count()
    page.locator('#l-Groceries .chip').first.click()
    assert page.locator('#l-Groceries .chip').count()==old-1
    assert not events, events
    context.close()
    browser.close()
server.shutdown()
print('PASS: automatic short and narrow Home layouts, intact text and row sizes, responsive overflow, and scroll access.')
