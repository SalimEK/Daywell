"""Browser-level local recurring reminder create, edit, delete, and return."""
import functools,http.server,threading,time
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from praxis_test_acceptance import goto_accepted
root=Path(__file__).resolve().parents[1]
hits=[]
class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        hits.append(self.path);return super().do_GET()
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    b=p.webkit.launch()
    for width in (320,430):
        ctx=b.new_context(**dict(p.devices['iPhone 15 Pro Max'],viewport={'width':width,'height':900}),accept_downloads=True)
        q=ctx.new_page();errors=[]
        q.on('pageerror',lambda e:errors.append(str(e)))
        q.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(q, url);q.wait_for_function('window.__praxisStarted')
        q.evaluate('navigator.serviceWorker.ready.then(()=>true)')
        q.reload();q.wait_for_function('navigator.serviceWorker.controller && window.__praxisStarted')
        observer=ctx.new_page();observer.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(observer, url);observer.wait_for_function('window.__praxisStarted && navigator.serviceWorker.controller')
        def go(k):q.locator(f'.hd[data-go="{k}"]').click()
        def saved():return observer.evaluate("JSON.parse(localStorage.getItem('daywell_v4'))")
        def localfiles():
            return observer.evaluate("""async()=>{const c=await caches.open('praxis-calendar-local-v1');return await Promise.all((await c.keys()).map(async k=>({url:k.url,body:await (await fetch(k.url)).text()})))}""")
        def waitfiles(n):
            for attempt in range(140):
                files=localfiles()
                if len(files)==n and all(f['body'].startswith('BEGIN:VCALENDAR') for f in files):return files
                time.sleep(.15)
            raise AssertionError(f'Expected {n} local files, got {files}; state={saved()}')
        def return_to(k):
            q.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(q, url);q.wait_for_function('window.__praxisStarted && navigator.serviceWorker.controller');go(k)
        def no_overflow():assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
        # Habit: weekly Saturday, exact time, then edit the hour and remove old copy.
        go('Habits');q.locator('[data-a=new]').click();q.locator('#wn').fill('Weekly fixture')
        q.locator('[data-a=ftype][data-i=weekdays]').click();q.locator('[data-a=next]').click()
        q.locator('[data-a=day][data-i="6"]').click();q.locator('#wt').fill('08:00')
        q.locator('#wr').select_option('At the time');no_overflow()
        q.locator('[data-a=next]').click();expect(q.locator('.bd')).to_have_text('3 of 3')
        q.locator('[data-a=save]').click(no_wait_after=True)
        allfiles=waitfiles(1);assert 'RRULE:FREQ=WEEKLY;BYDAY=SA;WKST=MO' in allfiles[0]['body']
        assert 'TRIGGER:PT0S' in allfiles[0]['body'] and 'T080000' in allfiles[0]['body']
        observer.wait_for_function("JSON.parse(localStorage.getItem('daywell_v4')).calendarLinks[0].copies.length===1")
        original_uid=next(x for x in allfiles[0]['body'].splitlines() if x.startswith('UID:'))
        return_to('Habits');q.locator('[data-a=exp]').first.click();q.locator('[data-a=edit]').click()
        q.locator('[data-a=next]').click();q.locator('#wt').fill('09:30');q.locator('[data-a=next]').click()
        q.locator('[data-a=save]').click(no_wait_after=True);files=waitfiles(2)
        assert all(original_uid in f['body'] and 'T080000' in f['body'] for f in files)
        observer.wait_for_function("JSON.parse(localStorage.getItem('daywell_v4')).calendarLinks[0].opened")
        return_to('Habits');expect(q.get_by_role('button',name='Add updated reminder')).to_be_visible();no_overflow()
        q.get_by_role('button',name='Add updated reminder').click(no_wait_after=True)
        files=waitfiles(3)
        assert any(original_uid in f['body'] and 'T093000' in f['body'] for f in files)
        observer.wait_for_function("JSON.parse(localStorage.getItem('daywell_v4')).calendarLinks[0].copies[0]?.time==='09:30'")
        return_to('Habits');q.locator('[data-a=exp]').first.click();q.locator('[data-a=hdel]').click();q.locator('[data-a=hdel]').click(no_wait_after=True)
        waitfiles(4);observer.wait_for_function("JSON.parse(localStorage.getItem('daywell_v4')).calendarLinks[0].opened")
        return_to('Habits');assert q.locator('.calendar-reminder-panel').count()==0
        assert not saved()['habits'] and saved()['calendarLinks'][0]['opened']
        q.locator('[data-go=Home]').click();q.locator('[data-go=Settings]').click()
        q.get_by_text('Calendar cleanup',exact=True).click();q.get_by_role('button',name='Already removed').click()
        assert not saved()['calendarLinks']
        q.locator('[data-go=Home]').click()
        # Medicine: two doses, one labelled time and one exact time; no private name in ICS.
        go('Medicine');q.locator('[data-a=gnew]').click();q.locator('#gn').fill('PRIVATE fixture')
        q.locator('#gq').fill('PRIVATE dose');q.locator('#med-choice-daily').click();q.locator('[data-a=ga]').click()
        q.locator('#med-count').select_option('2');q.locator('#med-when-0').select_option('morning')
        q.locator('#med-when-1').select_option('exact');q.locator('#med-time-1').fill('20:15')
        q.locator('#med-cal-alert').select_option('10 minutes before');q.locator('#med-cal-time-0').fill('08:10')
        no_overflow();q.locator('[data-a=ga]').click();expect(q.locator('.bd')).to_have_text('3 of 3')
        expect(q.locator('.med-review')).to_contain_text('8:10 AM')
        q.locator('[data-a=ga]').click(no_wait_after=True);files=waitfiles(5)
        private=[f['body'] for f in files if 'UID:praxis-medicine-' in f['body']]
        assert len(private)==1 and 'T081000' in private[0] and 'TRIGGER:-PT10M' in private[0] and 'PRIVATE' not in private[0]
        observer.wait_for_function("JSON.parse(localStorage.getItem('daywell_v4')).calendarLinks[0].pending.length===1")
        return_to('Medicine');q.get_by_role('button',name='Add next reminder').click(no_wait_after=True);files=waitfiles(6)
        assert any('UID:praxis-medicine-' in f['body'] and 'T201500' in f['body'] and 'PRIVATE' not in f['body'] for f in files)
        observer.wait_for_function("JSON.parse(localStorage.getItem('daywell_v4')).calendarLinks[0].copies.length===2")
        return_to('Medicine');no_overflow();assert len(saved()['lists']['Medicine'])==1
        q.locator('[data-go=Home]').click()
        # Events: retain existing Save & Add button, add native notification.
        go('Events');q.locator('[data-a=gnew]').click();q.locator('#gn').fill('Event fixture')
        q.locator('#event-all-day').uncheck();q.locator('#gt').fill('11:15')
        q.locator('#event-repeat').select_option('weekly');q.locator('#event-reminder').select_option('1 hour before')
        q.get_by_role('button',name='Save & Add to Calendar').click(no_wait_after=True)
        files=waitfiles(7)
        assert any('SUMMARY:Event fixture' in f['body'] and 'TRIGGER:-PT1H' in f['body'] for f in files)
        observer.wait_for_function("JSON.parse(localStorage.getItem('daywell_v4')).calendarLinks.some(l=>l.section==='Events'&&l.copies.length===1)")
        return_to('Events');q.locator('[data-a=ge]').first.click()
        q.locator('#gt').fill('12:15');expect(q.get_by_role('button',name='Save & Update Calendar')).to_be_visible()
        q.get_by_role('button',name='Save & Update Calendar').click(no_wait_after=True);files=waitfiles(8)
        assert sum('SUMMARY:Event fixture' in f['body'] and 'T111500' in f['body'] for f in files)==2
        return_to('Events');expect(q.get_by_role('button',name='Add updated reminder')).to_be_visible()
        q.get_by_role('button',name='Add updated reminder').click(no_wait_after=True);files=waitfiles(9)
        assert any('SUMMARY:Event fixture' in f['body'] and 'T121500' in f['body'] for f in files)
        return_to('Events');q.locator('[data-a=gd]').first.click();q.locator('[data-a=gd]').first.click(no_wait_after=True)
        waitfiles(10)
        observer.wait_for_function("JSON.parse(localStorage.getItem('daywell_v4')).calendarLinks.some(l=>l.section==='Events'&&l.opened)")
        return_to('Events');assert not saved()['lists']['Events'] and q.locator('.calendar-reminder-panel').count()==0
        q.locator('[data-go=Home]').click()
        go('To-do');q.locator('[data-a=gnew]').click();assert q.locator('[data-calendar-add]').count()==0
        assert not any('praxis-calendar-' in path for path in hits),hits
        assert not errors,errors
        ctx.close()
    b.close()
server.shutdown()
print('PASS: Habit and Medicine recurring reminders, event alerts, edit and delete queues, reopening, local-only handoff, two phone widths, and unmodified To-do.')
