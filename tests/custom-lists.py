"""Test every customizable lookup through Settings, section views and mobile dropdowns."""
import functools,http.server,threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from praxis_test_acceptance import goto_accepted
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    browser=p.webkit.launch()
    for width in (320,430):
        with browser.new_context(**{**p.devices['iPhone 15 Pro Max'],'viewport':{'width':width,'height':870}},timezone_id='Asia/Beirut') as ctx:
            page=ctx.new_page()
            page.add_init_script("try {localStorage.setItem('praxis_tour_seen_v1','1')}catch(e){}")
            goto_accepted(page, url)
            page.get_by_role('button',name='Settings',exact=True).click()
            expect(page.locator('.lookup-manager')).to_have_count(0)
            page.get_by_role('button',name='Edit custom lists').click()
            expect(page.get_by_role('heading',name='Custom lists')).to_be_visible()
            for title,entry in [('Habits','Habit type'),('To-do','Task type'),('Events','Event type'),('Shopping','Shop type')]:
                manager=page.locator('.lookup-manager').filter(has=page.locator('summary').filter(has_text=title))
                manager.locator('summary').click()
                manager.locator('input').fill(entry)
                manager.get_by_role('button',name='Add',exact=True).click()
                expect(manager.get_by_role('button',name='Rename '+entry)).to_be_visible()
                expect(manager.locator('.lookup-row')).to_have_count(1)
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                # UI is read-only for every built-in: one custom choice, one rename/delete pair.
                manager.locator('summary').click()
            page.evaluate("""(()=>{
              const day=dk(new Date());
              HS.habits.push(Object.assign(newDraft(),{id:'habit-fixture',name:'Habit record',cat:'Habit type',type:'daily',start:day}));
              HS.log['habit-fixture']={[day]:['done']};
              HS.lists['To-do'].push({id:'task-fixture',name:'Task record',date:day,taskCategory:'Task type',done:true,completedOn:day});
              HS.lists.Events.push({id:'event-fixture',name:'Event record',date:day,time:'',eventOptions:{location:'',category:'Event type',repeat:'',until:'',end:''}});
              HS.lists.Groceries.push({id:'shop-fixture',name:'Shop record',purchaseType:'Shop type',done:true,purchasedAt:new Date().toISOString()});
              if(!hsave())throw new Error(storageIssue);
            })()""")
            for title,entry,renamed in [('Habits','Habit type','Habit fixed'),('To-do','Task type','Task fixed'),('Events','Event type','Event fixed'),('Shopping','Shop type','Shop fixed')]:
                manager=page.locator('.lookup-manager').filter(has=page.locator('summary').filter(has_text=title))
                if manager.get_attribute('open') is None:manager.locator('summary').click()
                page.once('dialog',lambda dialog:dialog.accept(renamed))
                manager.get_by_role('button',name='Rename '+entry).click()
                expect(manager.get_by_role('button',name='Delete '+renamed)).to_be_visible()
                manager.locator('.lookup-add input').fill(renamed+' target')
                manager.get_by_role('button',name='Add',exact=True).click()
                manager.get_by_role('button',name='Merge '+renamed,exact=True).click()
                expect(manager.get_by_role('combobox',name='Merge '+renamed+' into')).to_be_visible()
                manager.get_by_role('combobox',name='Merge '+renamed+' into').select_option(renamed+' target')
                page.once('dialog',lambda dialog:dialog.accept())
                manager.get_by_role('button',name='Confirm merge '+renamed,exact=True).click()
                expect(manager.get_by_role('button',name='Delete '+renamed,exact=True)).to_have_count(0)
                renamed=renamed+' target'
                page.once('dialog',lambda dialog:dialog.dismiss())
                manager.get_by_role('button',name='Delete '+renamed).click()
                expect(manager.get_by_role('button',name='Delete '+renamed)).to_be_visible()
                page.once('dialog',lambda dialog:dialog.accept())
                manager.get_by_role('button',name='Delete '+renamed).click()
                expect(manager.get_by_text('No custom choices yet.')).to_be_visible()
                manager.locator('summary').click()
            page.get_by_role('button',name='‹ Back').click()
            expect(page.get_by_role('button',name='Edit custom lists')).to_be_visible()
            expect(page.locator('.lookup-manager')).to_have_count(0)
            page.reload()
            saved=page.evaluate("JSON.parse(localStorage.getItem('daywell_v4'))")
            assert len(saved['habits'])==1 and saved['habits'][0]['cat']=='' and saved['log']['habit-fixture']
            assert saved['lists']['To-do'][0]['taskCategory']=='' and saved['lists']['To-do'][0]['done']
            assert 'category' not in saved['lists']['Events'][0]['eventOptions']
            assert saved['lists']['Groceries'][0]['purchaseType']=='' and saved['lists']['Groceries'][0]['purchasedAt']
            for kind in ('Habits','To-do','Events','Groceries'):
                if kind=='Groceries':page.locator('.groceries-card .hd').click()
                else:page.locator('.hd[data-go="'+kind+'"]').click()
                expect(page.get_by_text('Manage types' if kind=='Groceries' else 'Manage categories',exact=True)).to_have_count(0)
                expect(page.locator('.lookup-manager')).to_have_count(0)
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                page.get_by_role('button',name='Home',exact=True).click()
    browser.close()
server.shutdown()
print('PASS: mobile custom lists, add/rename/delete/cancel, read-only presets and linked record preservation')
