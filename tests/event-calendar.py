"""Calendar handoff saves first and serves a private local ICS file, without a server."""
import functools,http.server,os,threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from praxis_test_acceptance import goto_accepted
root=Path(__file__).resolve().parents[1]
hits=[]
class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        hits.append(self.path)
        return super().do_GET()
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    b=p.webkit.launch()
    for width in (320,430):
        ctx=b.new_context(**dict(p.devices['iPhone 15 Pro Max'],viewport={'width':width,'height':920}),accept_downloads=True)
        page=ctx.new_page()
        page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url,wait_until='load')
        page.wait_for_function('window.__praxisStarted')
        page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function('navigator.serviceWorker.controller && window.__praxisStarted')
        page.locator('.hd[data-go=Events]').click()
        page.locator('[data-a=gnew]').click()
        expect(page.get_by_role('button',name='Save & Add to Calendar')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.locator('#gn').fill('Regular save only')
        page.locator('[data-a=ga]').click()
        assert page.evaluate("caches.open('praxis-calendar-local-v1').then(c=>c.keys()).then(k=>k.length)")==0
        page.locator('[data-a=gnew]').click()
        page.locator('#gn').fill('Calendar, test')
        page.locator('#gdte').fill('2027-01-05')
        page.locator('#event-all-day').uncheck()
        page.locator('#gt').fill('09:15')
        page.locator('#event-end').fill('10:30')
        page.locator('#event-location').fill('Beirut')
        page.locator('#gb').fill('Test details')
        page.locator('#event-repeat').select_option('weekly')
        page.locator('#event-until').fill('2027-02-10')
        other=ctx.new_page()
        other.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(other, url,wait_until='domcontentloaded')
        other.wait_for_function('navigator.serviceWorker.controller && window.__praxisStarted')
        page.get_by_role('button',name='Save & Add to Calendar').click(no_wait_after=True)
        other.wait_for_function("caches.open('praxis-calendar-local-v1').then(c=>c.keys()).then(k=>k.length===1)")
        data=other.evaluate("""async()=>{const c=await caches.open('praxis-calendar-local-v1');const [k]=await c.keys();
          const r=await fetch(k.url);return {url:k.url,mime:r.headers.get('Content-Type'),body:await r.text(),saved:JSON.parse(localStorage.getItem('daywell_v4')).lists.Events}}""")
        assert 'Calendar%2C' not in data['url'] and 'Beirut' not in data['url']
        assert data['mime'].startswith('text/calendar')
        assert 'SUMMARY:Calendar\\, test' in data['body']
        assert 'DTSTART:20270105T091500' in data['body'] and 'DTEND:20270105T103000' in data['body']
        assert 'RRULE:FREQ=WEEKLY;UNTIL=20270210T235959' in data['body']
        assert len(data['saved'])==2 and data['saved'][1]['name']=='Calendar, test'
        assert 'LOCATION:Beirut' in data['body'] and 'DESCRIPTION:Test details' in data['body']
        assert not any('praxis-calendar-' in h for h in hits)
        assert other.evaluate("""async()=>{const path=new URL('./praxis-calendar-00000000-0000-0000-0000-000000000000.ics',location.href);return (await fetch(path)).status}""")==404
        assert not any('praxis-calendar-' in h for h in hits)
        other.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(other, url+'?demo=1',wait_until='domcontentloaded')
        other.wait_for_function('window.__praxisStarted')
        other.locator('.hd[data-go=Events]').click()
        other.locator('[data-a=gnew]').click()
        expect(other.locator('[data-calendar-add]')).to_have_count(0)
        ctx.close()
    b.close()
server.shutdown()
print('PASS: mobile event save, local-only Calendar handoff, recurring details, no network, demo separation')
