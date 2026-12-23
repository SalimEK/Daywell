"""Real mobile WebKit: medicine schedule, notes, logging, history, archive, PDF and offline."""
import functools,http.server,threading,tempfile,subprocess,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from praxis_test_acceptance import goto_accepted
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.webkit.launch()
    for width in (320,430):
        server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/'
        ctx=b.new_context(**dict(p.devices['iPhone 15 Pro Max'],viewport={'width':width,'height':900},timezone_id='Asia/Beirut'),accept_downloads=True)
        q=ctx.new_page(); errors=[]
        q.on('pageerror',lambda e:errors.append(str(e)))
        q.on('dialog',lambda d:d.accept())
        q.clock.install(time='2026-12-22T12:00:00Z')
        q.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(q, url);q.wait_for_function('window.__praxisStarted')
        q.evaluate('navigator.serviceWorker.ready.then(()=>true)')
        q.reload();q.wait_for_function('navigator.serviceWorker.controller && window.__praxisStarted')
        def click(name):q.get_by_role('button',name=name,exact=True).click()
        def go_med():q.locator('.hd[data-go="Medicine"]').click()
        def state():return q.evaluate("JSON.parse(localStorage.getItem('daywell_v4'))")
        def fit():assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
        def add(name,kind,dose='1 tablet',notes=''):
            q.locator('[data-a=gnew]').click()
            q.locator('#gn').fill(name);q.locator('#gq').fill(dose);q.locator('#med-notes').fill(notes)
            q.locator('#med-choice-'+kind).click();q.locator('[data-a=ga]').click();fit()
        def save():
            q.locator('[data-a=ga]').click();expect(q.locator('.bd')).to_have_text('3 of 3');fit()
            q.locator('[data-a=ga]').click()
        go_med();add('Daily fixture','daily',notes='With food, as prescribed')
        q.locator('#med-count').select_option('2')
        q.locator('#med-when-0').select_option('exact');q.locator('#med-time-0').fill('08:00')
        q.locator('#med-when-1').select_option('exact');q.locator('#med-time-1').fill('20:00')
        q.locator('#med-amount-1').fill('2 tablets');save()
        expect(q.locator('.gr').filter(has_text='Daily fixture').nth(1)).to_contain_text('2 tablets')
        q.locator('.gr').filter(has_text='Daily fixture').first.get_by_role('button',name='Log Daily fixture Dose 1 · 8:00 AM').click()
        q.locator('#med-log-time').fill('08:10');q.locator('#med-log-note').fill('Actual time')
        click('Save log')
        x=state()['lists']['Medicine'][0];assert x['medLogs']['2026-12-22']['0']['time']=='08:10'
        q.locator('.gr').filter(has_text='Daily fixture').filter(has_text='Dose 2').get_by_role('button',name='Log Daily fixture Dose 2 · 8:00 PM').click()
        q.locator('#med-log-status').select_option('skipped');click('Save log')
        expect(q.get_by_role('heading',name='Skipped / Missed')).to_be_visible()
        click('Medicines & History ›');expect(q.get_by_role('heading',name='My medicines')).to_have_count(0)
        card=q.locator('.med-record').filter(has_text='Daily fixture');expect(card).to_contain_text('With food')
        card.get_by_role('button',name='History',exact=True).click()
        expect(q.locator('.med-report-summary')).to_contain_text('1 taken of 2 scheduled')
        if width==430:q.screenshot(path='/tmp/praxis-medicine-history-screen.png',full_page=True)
        q.locator('.med-history-row').filter(has_text='Skipped').get_by_role('button',name='Edit log').click()
        q.locator('#med-log-status').select_option('missed');click('Save log')
        expect(q.locator('.med-history-row').filter(has_text='Missed')).to_have_count(1)
        # Native-share availability is separate; verify actual downloadable PDF bytes.
        q.evaluate("Object.defineProperty(navigator,'canShare',{value:()=>false})")
        with q.expect_download() as d:click('History report (PDF)')
        with tempfile.TemporaryDirectory() as tmp:
            out=Path(tmp)/'report.pdf';d.value.save_as(out);assert out.read_bytes().startswith(b'%PDF-1.4')
            if shutil.which('pdfinfo'):assert 'Pages:' in subprocess.check_output(['pdfinfo',str(out)],text=True)
        click('My medicines');q.locator('.med-record').filter(has_text='Daily fixture').get_by_role('button',name='Pause').click()
        assert state()['lists']['Medicine'][0]['status']=='inactive'
        click('Medicines & History ›');q.locator('.med-record').filter(has_text='Daily fixture').get_by_role('button',name='Resume').click()
        assert state()['lists']['Medicine'][0]['status']=='active'
        click('Medicines & History ›');q.locator('.med-record').filter(has_text='Daily fixture').get_by_role('button',name='Discontinue').click()
        assert state()['lists']['Medicine'][0]['status']=='archived' and state()['lists']['Medicine'][0]['medTaken']['2026-12-22']==[0]
        click('Medicines & History ›');expect(q.get_by_role('heading',name='Discontinued')).to_be_visible()
        click('‹ Back');add('PRN fixture','prn','1 dose','PRN notes');expect(q.locator('#med-cal-alert')).to_have_count(0);save()
        q.locator('.med-prn').filter(has_text='PRN fixture').get_by_role('button',name='Log dose').click();q.locator('#med-log-time').fill('11:00');click('Save log')
        assert state()['lists']['Medicine'][1]['medPRN'][0]['time']=='11:00'
        add('Interval fixture','interval')
        q.locator('#med-unit').select_option('hours');q.locator('#med-every').fill('5');q.locator('#med-start').fill('2026-12-21');q.locator('#med-anchor').fill('22:00');save()
        assert state()['lists']['Medicine'][2]['medPlans'][0]['anchor']=='22:00'
        expect(q.locator('[data-state=open].gr').filter(has_text='Interval fixture')).to_have_count(5)
        expect(q.locator('[data-state=open].gr').filter(has_text='Interval fixture').first).to_contain_text('3:00 AM')
        add('Six-hour fixture','interval','2 tablets')
        q.locator('#med-unit').select_option('hours');q.locator('#med-every').fill('6');q.locator('#med-start').fill('2026-12-22');q.locator('#med-end').fill('2026-12-24');q.locator('#med-anchor').fill('20:00');save()
        expect(q.locator('[data-state=open].gr').filter(has_text='Six-hour fixture')).to_have_count(1)
        upcoming=q.locator('[data-group=another-day] .gr').filter(has_text='Six-hour fixture')
        expect(upcoming).to_contain_text('Next: Wed 23 Dec')
        expect(upcoming).to_contain_text('2:00 AM +3')
        before=state();click('Log Six-hour fixture 8:00 PM')
        assert state()==before,'Opening a circle must not change the stored log'
        expect(q.locator('#med-log-time')).to_have_css('text-align','left')
        buttons=q.locator('.list-editor-actions')
        expect(buttons).to_have_css('display','grid')
        back=buttons.get_by_role('button',name='‹ Back').bounding_box();save_box=buttons.get_by_role('button',name='Save log').bounding_box()
        assert abs(back['y']-save_box['y'])<2
        if width==430:q.screenshot(path='/tmp/praxis-log-fix.png',full_page=True)
        click('‹ Back');assert state()==before
        upcoming.get_by_role('button',name='View next scheduled day for Six-hour fixture').click()
        expect(q.locator('#dpick')).to_have_value('2026-12-23')
        doses=q.locator('[data-state=open].gr').filter(has_text='Six-hour fixture')
        expect(doses).to_have_count(4)
        assert all(row.is_disabled() for row in doses.locator('.gk').all())
        expect(q.locator('[data-group=another-day] .gr').filter(has_text='Six-hour fixture')).to_contain_text('Next: Thu 24 Dec')
        q.locator('[data-go=Home]').click()
        if q.get_by_role('button',name='Show',exact=True).count():click('Show')
        home_row=q.locator('#l-Medicine .row').filter(has_text='Six-hour fixture')
        expect(home_row).to_contain_text('2:00 AM +3')
        expect(home_row.locator('button')).to_be_disabled()
        go_med()
        q.locator('[data-group=another-day] .gr').filter(has_text='Six-hour fixture').get_by_role('button',name='View next scheduled day for Six-hour fixture').click()
        expect(q.locator('#dpick')).to_have_value('2026-12-24');expect(doses).to_have_count(4)
        expect(q.locator('[data-group=another-day] .gr').filter(has_text='Six-hour fixture')).to_have_count(0)
        q.locator('#dpick').evaluate("(e)=>{e.value='2026-12-25';e.dispatchEvent(new Event('change',{bubbles:true}))}")
        expect(doses).to_have_count(0)
        click('Today')
        fit()
        # Open same app offline, preserving records including notes and history.
        server.shutdown();server.server_close();q.reload(wait_until='domcontentloaded');q.wait_for_function('window.__praxisStarted');go_med();click('Medicines & History ›')
        expect(q.locator('.med-record').filter(has_text='Daily fixture')).to_contain_text('With food')
        assert not errors,errors
        ctx.close()
    b.close()
print('PASS: advanced medication wizard, per-dose amounts, actual and skipped/missed logs, history/PDF, pause/resume/archive, PRN, hourly schedule, offline and two mobile widths.')
