"""Medicine scheduling, date-based doses, old data, and Home typography."""
import functools, http.server, json, os, tempfile, threading
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{server.server_port}/'
data=dict(v=1,cats=[],habits=[],log={},lists={
    'To-do':[dict(id='task',name='Comparison task',done=False)],
    'Events':[dict(id='event',name='Comparison event',date='2026-12-19',time='10:00')],
    'Groceries':[], 'Notes':[],
    'Medicine':[dict(id='legacy',name='Existing item',time='07:00',frequency='Old schedule text',dose='Old amount',done=True)],
})

with sync_playwright() as p:
    b=p.webkit.launch()
    device=dict(p.devices['iPhone 15 Pro Max'],timezone_id='Asia/Beirut')
    c=b.new_context(**device)
    q=c.new_page()
    errors=[]
    q.on('pageerror',lambda e:errors.append(e))
    q.clock.install(time='2026-12-19T12:00:00Z')
    q.add_init_script(script="if(!localStorage.getItem('daywell_v4'))localStorage.setItem('daywell_v4', JSON.stringify("+json.dumps(data)+"))")
    q.goto(url,wait_until='load')

    def role(name,page=q):return page.get_by_role('button',name=name,exact=True)
    def go(k,page=q):page.locator(f'[data-go="{k}"]').first.click()
    def show():role('Show').click()
    def select(day):q.locator('#dpick').evaluate('''(e,v)=>{e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}''',day)
    def save():q.locator('[data-a=ga]').click()
    def add(name):
        role('+ Add medicine').click()
        q.locator('#gn').fill(name)
    def read():return q.evaluate("JSON.parse(localStorage.getItem('daywell_v4')).lists.Medicine")

    expect(q.get_by_text('Existing item',exact=True)).to_have_count(0)
    show()
    name_css="e=>{let s=getComputedStyle(e);return [s.fontFamily,s.fontSize,s.fontWeight,s.webkitTextStrokeWidth,s.color,s.fontStyle]}"
    assert q.locator('#l-Medicine .row > span').first.evaluate(name_css)==q.locator('[id="l-To-do"] .row > span').first.evaluate(name_css)
    assert q.locator('#l-Medicine .med-dose').first.evaluate(name_css)==q.locator('#l-Events .row > em').first.evaluate(name_css)
    role('Hide').click()
    go('Medicine')

    # Legacy edit leaves saved dose text, time, and checked state intact.
    q.locator('.gr').filter(has_text='Existing item').get_by_role('button',name='Edit').click()
    expect(q.locator('#med-kind')).to_have_value('legacy')
    save()
    assert read()[0]==data['lists']['Medicine'][0]

    # A Saturday-only medication, one exact time, ends that Saturday.
    q.set_viewport_size({'width':320,'height':840})
    add('Weekly fixture')
    q.locator('#gq').fill('Recorded amount')
    q.locator('#med-kind').select_option('weekdays')
    save()
    expect(q.get_by_role('alert').filter(has_text='Choose at least one weekday')).to_be_visible()
    role('Saturday').click()
    save()
    expect(q.locator('.med-summary')).to_contain_text('Saturday · 1 dose per scheduled day · 1 per week')
    q.locator('#med-when-0').select_option('exact')
    q.locator('#med-time-0').fill('09:30')
    q.locator('#med-end').fill('2026-12-19')
    assert q.evaluate('document.documentElement.scrollWidth <= innerWidth')
    save()
    expect(role('Toggle Weekly fixture 9:30 AM')).to_be_enabled()
    role('Toggle Weekly fixture 9:30 AM').click()
    expect(role('Undo Weekly fixture 9:30 AM')).to_be_visible()
    assert read()[1]['medTaken']=={'2026-12-19':[0]}
    select('2026-12-20')
    expect(q.locator('[data-group="another-day"]')).to_contain_text('Weekly fixture')
    expect(role('Toggle Weekly fixture 9:30 AM')).to_have_count(0)
    role('Today').click()

    add('Daily fixture')
    q.locator('#med-count').select_option('2')
    save()
    q.locator('#med-when-0').select_option('morning')
    q.locator('#med-when-1').select_option('exact')
    q.locator('#med-time-1').fill('20:15')
    role('‹ Back').click()
    expect(q.locator('#med-count')).to_have_value('2')
    save()
    expect(q.locator('#med-time-1')).to_have_value('20:15')
    save()
    role('Toggle Daily fixture Dose 1 · Morning').click()
    expect(role('Undo Daily fixture Dose 1 · Morning')).to_be_visible()
    expect(role('Toggle Daily fixture Dose 2 · 8:15 PM')).to_have_attribute('aria-pressed','false')
    role('Undo Daily fixture Dose 1 · Morning').click()
    expect(role('Toggle Daily fixture Dose 1 · Morning')).to_have_attribute('aria-pressed','false')
    role('Toggle Daily fixture Dose 2 · 8:15 PM').click()
    q.locator('.gr').filter(has_text='Daily fixture').get_by_role('button',name='Edit').click()
    q.locator('#med-count').select_option('1')
    save()
    expect(q.locator('.wc')).to_contain_text('keep logged doses intact')
    save()
    expect(role('Undo Daily fixture Dose 2 · 8:15 PM')).to_be_visible()
    select('2026-12-20')
    expect(role('Toggle Daily fixture Morning')).to_be_disabled()
    expect(role('Undo Daily fixture Dose 2 · 8:15 PM')).to_have_count(0)
    role('Today').click()

    go('Home');show()
    expect(role('Toggle Daily fixture Dose 2 · 8:15 PM')).to_have_attribute('aria-pressed','true')
    expect(q.locator('.hd[data-go="Medicine"] b')).to_have_text('3/4')
    go('Settings')
    with tempfile.TemporaryDirectory() as temp:
        path=Path(temp)/'medicine-test.json'
        with q.expect_download() as download:q.locator('[data-a=export]').click()
        download.value.save_as(path)
        exported=json.loads(path.read_text())
        assert exported['data']['lists']['Medicine']==read()
        restored=b.new_context(**device).new_page()
        restored.clock.install(time='2026-12-19T12:00:00Z')
        restored.goto(url,wait_until='load')
        restored.on('dialog', lambda dialog: dialog.accept())
        go('Settings',restored)
        restored.locator('#restore').set_input_files(path)
        restored.wait_for_function("JSON.parse(localStorage.getItem('daywell_v4')||'null')?.lists.Medicine.length===3")
        restored.reload()
        go('Medicine',restored)
        expect(role('Undo Daily fixture Dose 2 · 8:15 PM',restored)).to_be_visible()

    # The live Today view follows midnight; an explicit older date stays selected.
    go('Home')
    if role('Show').count():show()
    q.clock.set_system_time('2026-12-19T21:59:45Z')
    q.clock.run_for(62_000)
    expect(q.locator('#dpick')).to_have_value('2026-12-20')
    expect(role('Toggle Daily fixture Morning')).to_have_attribute('aria-pressed','false')
    select('2026-12-19')
    q.clock.set_system_time('2026-12-20T22:00:01Z')
    q.clock.run_for(62_000)
    expect(q.locator('#dpick')).to_have_value('2026-12-19')
    assert not errors,errors
    b.close()
print('PASS Medicine: typography, Saturday, two doses, dates, per-dose Undo, legacy, preserved history, backup/restore, midnight',flush=True)
