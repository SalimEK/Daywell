"""Check explicitly adding sample records through Settings in a disposable browser."""
import functools
import http.server
import os
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

host=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(
    http.server.SimpleHTTPRequestHandler, directory=Path(__file__).resolve().parents[1]))
threading.Thread(target=host.serve_forever,daemon=True).start()
url=os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{host.server_port}/'
with sync_playwright() as pw:
    browser=pw.webkit.launch()
    c=browser.new_context(**pw.devices['iPhone 15 Pro Max'])
    page=c.new_page()
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");page.goto(url,wait_until='load')
    page.get_by_role('heading',name='Praxis',exact=True).wait_for()
    # All test records are synthetic and live only in this isolated browser.
    assert page.evaluate("()=>HS.habits.length===0&&Object.values(HS.lists).every(l=>l.length===0)")
    page.evaluate("""()=>{
        HS.lists.Groceries.push({id:'test-keep',name:'Apples',quantity:'2 bags',done:false});
        if(!hsave())throw Error('fixture save failed');
    }""")
    page.get_by_role('button',name='Settings',exact=True).click()
    add=page.get_by_role('button',name='Add sample items',exact=True)
    add.click()
    page.get_by_text('23 sample items added. Go to Home to see them.',exact=True).wait_for()
    assert page.evaluate("""()=>{
        const d=JSON.parse(localStorage.getItem('daywell_v4'));
        const wanted={'To-do':5,Events:5,Medicine:1,Groceries:5,Notes:3};
        return d.habits.length===5
          &&Object.keys(wanted).every(k=>d.lists[k].length===wanted[k])
          &&d.lists.Groceries[0].id==='test-keep'&&d.lists.Groceries[0].quantity==='2 bags'
          &&d.lists.Events.every(x=>x.date===dk(today))
          &&d.log['praxis-sample-habit-0'][dk(today)][0]==='done';
    }""")
    raw=page.evaluate("()=>localStorage.getItem('daywell_v4')")
    add.click()
    page.get_by_text('The sample items or matching entries are already here.',exact=True).wait_for()
    assert page.evaluate("()=>localStorage.getItem('daywell_v4')")==raw
    page.get_by_role('button',name='Home',exact=False).click()
    assert page.locator('#l-Habits .row').count()==5
    assert page.locator('#l-To-do .row').count()==5
    assert page.locator('#l-Events .row').count()==5
    assert page.locator('#l-Groceries .chip').count()==5
    assert page.locator('#l-Notes .row').count()==3
    assert page.locator('#l-Medicine').count()==0
    page.get_by_role('button',name='Show',exact=True).click()
    page.locator('#l-Medicine').get_by_text('Demo reminder',exact=True).wait_for()
    page.reload(wait_until='domcontentloaded')
    page.get_by_role('heading',name='Praxis',exact=True).wait_for()
    assert page.evaluate("()=>localStorage.getItem('daywell_v4')")==raw
    assert page.locator('#l-Medicine').count()==0
    c.close()
    browser.close()
host.shutdown()
print('PASS: explicit sample add for all six boxes, preserved existing record, no duplicates, privacy and reload.')
