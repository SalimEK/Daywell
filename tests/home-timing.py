"""Regress the compact Home timing display and checks in mobile WebKit."""
import functools, http.server, json, os, threading
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from praxis_test_acceptance import goto_accepted

root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{server.server_port}/'
day='2026-12-20'
habit=dict(cat='',type='daily',days=[],target=3,restrict=False,mMode='',mDate=0,mWeek=0,mWd=None,
           every=2,unit='weeks',iDays=[],iDate='',start='',end='',reminder='',status='active')
multi='Long multi-slot habit name'
medicine='Long medicine name for layout'
data=dict(v=1,cats=[],habits=[
    dict(habit,id='h1',name=multi,slots=['morning','afternoon','evening'],time=''),
    dict(habit,id='h2',name='Exact habit',slots=[],time='08:30'),
    dict(habit,id='h3',name='Untimed habit',slots=[],time='')],
    log={},lists={'To-do':[],'Events':[],'Notes':[],'Groceries':[],'Medicine':[
        dict(id='m1',name=medicine,medPlans=[dict(effective=day,start=day,end='',kind='daily',days=[],
             dose='Private amount',slots=[dict(when='morning',time=''),dict(when='exact',time='12:30'),dict(when='evening',time='')])]) ]})

with sync_playwright() as p:
    b=p.webkit.launch()
    for width in [320,430]:
        screen=dict(p.devices['iPhone 15 Pro Max'],timezone_id='Asia/Beirut',viewport={'width':width,'height':882})
        c=b.new_context(**screen); q=c.new_page()
        q.clock.install(time='2026-12-20T08:00:00Z')
        q.add_init_script("if(!localStorage.getItem('daywell_v4'))localStorage.setItem('daywell_v4',"+json.dumps(json.dumps(data))+")")
        q.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(q, url,wait_until='load')
        habit_row=q.get_by_role('button',name='Toggle '+multi,exact=True)
        expect(habit_row.locator('em')).to_have_text('Morning +2')
        expect(q.get_by_role('button',name='Toggle Exact habit',exact=True).locator('em')).to_have_text('8:30 AM')
        expect(q.get_by_role('button',name='Toggle Untimed habit',exact=True).locator('em')).to_have_count(0)
        expect(q.get_by_text(medicine,exact=True)).to_have_count(0)
        q.get_by_role('button',name='Show',exact=True).click()
        r=q.locator('#l-Medicine .row').filter(has_text=medicine)
        expect(r).to_have_count(1)
        expect(r.locator('em')).to_have_text('Morning +2')
        assert q.evaluate('document.documentElement.scrollWidth <= innerWidth')
        for t in [habit_row.locator('em'),r.locator('em')]:
            assert t.evaluate('e=>e.scrollWidth<=e.clientWidth && e.getBoundingClientRect().right <= e.parentElement.getBoundingClientRect().right + 1')
        habit_row.click(); expect(habit_row.locator('em')).to_have_text('Afternoon +1')
        habit_row.click(); expect(habit_row.locator('em')).to_have_text('Evening')
        habit_row.click(); expect(habit_row).to_have_attribute('aria-pressed','true')
        expect(habit_row.locator('em')).to_have_count(0)
        habit_row.click(); expect(habit_row.locator('em')).to_have_text('Morning +2')
        r.get_by_role('button',name='Log '+medicine+' Dose 1 · Morning',exact=True).click();q.get_by_role('button',name='Save log').click()
        expect(r.locator('em')).to_have_text('12:30 PM +1')
        r.get_by_role('button',name='Log '+medicine+' Dose 2 · 12:30 PM',exact=True).click();q.get_by_role('button',name='Save log').click()
        expect(r.locator('em')).to_have_text('Evening')
        r.get_by_role('button').click();q.get_by_role('button',name='Save log').click()
        expect(r.get_by_role('button')).to_have_attribute('aria-pressed','true')
        expect(r.locator('em')).to_have_count(0)
        r.get_by_role('button').click();q.locator('#med-log-status').select_option('');q.get_by_role('button',name='Save log').click()
        expect(r.locator('em')).to_have_text('Evening')
        expect(q.locator('[data-go=Medicine] b')).to_have_text('2/3')
        assert q.evaluate("JSON.parse(localStorage.getItem('daywell_v4')).lists.Medicine[0].medTaken")=={day:[0,1]}
        expect(q.locator('#l-Medicine')).not_to_contain_text('Private amount')
        q.locator('[data-go=Medicine]').click()
        expect(q.get_by_role('button',name='Log '+medicine+' Dose 1 · Morning',exact=True)).to_be_visible()
        expect(q.get_by_role('button',name='Log '+medicine+' Dose 3 · Evening',exact=True)).to_be_visible()
        c.close()
    b.close()
print('PASS Home timing: 320px and 430px, multi-time countdown, checks/undo, Medicine privacy and individual dose logs')
