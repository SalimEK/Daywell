#!/usr/bin/env python3
"""Check the approved dashboard row limits and overflow controls in WebKit."""
import functools
import http.server
import pathlib
import threading
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted

root = pathlib.Path(__file__).resolve().parents[1]
httpd = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=root))
threading.Thread(target=httpd.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{httpd.server_port}/'
with sync_playwright() as p:
    browser = p.webkit.launch()
    for width in (320, 375, 430):
        context = browser.new_context(**{**p.devices['iPhone 15 Pro Max'], 'viewport': {'width':width,'height':932}})
        page = context.new_page()
        page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url)
        page.evaluate("""() => {
            ['To-do','Events','Medicine','Groceries','Notes'].forEach((k, j) => {
                HS.lists[k] = Array.from({length:5}, (_, i) => ({id:'fixture-'+j+'-'+i, name:k+' example '+i, date:'',time:k==='Events'&&i>0?'10:00':'',dose:'QA dose'}))
            });
            HS.habits=Array.from({length:5},(_,i)=>({...newDraft(),name:'QA habit '+i,id:'fixture-h-'+i,type:'daily'}));
            hsave();
            render();
        }""")
        assert page.locator('#l-Medicine').count() == 0
        assert page.locator('[data-sc="Medicine"]').count() == 0
        page.get_by_role('button', name='Show', exact=True).click()
        for name in ('Habits','To-do','Events','Medicine','Notes'):
            rows=page.locator(f'[id="l-{name}"] .row')
            layout=page.locator(f'[id="l-{name}"]').bounding_box()
            cutoff=layout['y']+layout['height']
            shown=2 if name=='Notes' else 4
            assert rows.count()==5
            for row in range(shown):
                box=rows.nth(row).bounding_box()
                assert box['y']+box['height']<=cutoff+0.5, (width,name,row,box,layout)
            assert rows.nth(shown).bounding_box()['y']>=cutoff-0.5, (width,name)
            arrow=page.locator(f'[data-sc="{name}"]')
            assert arrow.is_visible()
            arrow.click()
            page.wait_for_function('(id) => document.getElementById(id).scrollTop > 0',arg='l-'+name)
        assert page.locator('#l-Events .event-clock').count()==5
        assert page.locator('#l-Events .row').filter(has_text='Events example 0').locator('em').count()==0
        assert page.locator('#l-Medicine .med-dose').count()==5
        grid=page.locator('.grid .card')
        sizes={(round(grid.nth(i).bounding_box()['height'],1),round(grid.nth(i).bounding_box()['width'],1)) for i in range(4)}
        assert len(sizes)==1, (width,sizes)
        page.evaluate("""() => {
            for (const k of ['To-do','Events','Medicine','Groceries','Notes']) HS.lists[k] = HS.lists[k].slice(0,1);
            HS.habits = HS.habits.slice(0,1);
            render();
        }""")
        for name in ('Habits','To-do','Events','Medicine','Groceries','Notes'):
            assert not page.locator(f'[data-sc="{name}"]').is_visible(), (width,name)
        context.close()
    browser.close()
httpd.shutdown()
print('PASS: four full dashboard rows, two Notes rows, overflow-only controls and Medicine privacy at 320/375/430px')
