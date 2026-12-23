"""Home privacy and isolated demo, using separate fake personal data."""
import functools, http.server, json, os, threading
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from praxis_test_acceptance import goto_accepted

root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{server.server_port}/'
data=dict(v=1,cats=['Private category'],habits=[],log={},lists={
    'To-do':[{'id':'task','name':'Private task','done':False}],
    'Events':[],'Medicine':[{'id':'medicine','name':'Private medicine','done':False}],
    'Groceries':[{'id':'grocery','name':'Private grocery','done':False}],
    'Notes':[{'id':'note','name':'Private note','done':False}]
})
with sync_playwright() as p:
    b=p.webkit.launch()
    for width in [320,430]:
        c=b.new_context(**dict(p.devices['iPhone 15 Pro Max'],viewport={'width':width,'height':882},timezone_id='Asia/Beirut'))
        q=c.new_page();q.clock.install(time='2026-12-20T08:30:00Z')
        q.add_init_script("if(!localStorage.getItem('daywell_v4'))localStorage.setItem('daywell_v4',"+json.dumps(json.dumps(data))+")")
        q.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(q, url)
        def role(n):return q.get_by_role('button',name=n,exact=True)
        def eye(hidden):return role('Reveal personal details' if hidden else 'Hide personal details')
        def ident(k):return q.locator('[data-go="'+k+'"]')
        def store():return q.evaluate("JSON.stringify(localStorage)")
        before=q.evaluate("localStorage.getItem('daywell_v4')")
        expect(q.get_by_text('Private task',exact=True)).to_be_visible()
        expect(q.get_by_text('Private medicine',exact=True)).to_have_count(0)
        # The eye stays in the header, and nothing gets wider than the phone.
        assert q.locator('.hdr .rt').evaluate('e=>[...e.children].map(x=>x.getAttribute("aria-label")||x.getAttribute("data-go"))[1]==="Hide personal details"')
        assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
        y=q.locator('.dp').bounding_box()['y']
        role('Show').click()
        expect(q.get_by_text('Private medicine',exact=True)).to_be_visible()
        eye(False).click()
        expect(q.get_by_text('Private task',exact=True)).to_have_count(0)
        expect(q.get_by_text('Private grocery',exact=True)).to_have_count(0)
        expect(q.get_by_text('Private medicine',exact=True)).to_have_count(0)
        expect(q.locator('.hdr .cap')).to_have_text('···')
        expect(q.locator('.fit .hd b')).to_have_count(0)
        expect(q.locator('.fit .hd:disabled')).to_have_count(6)
        assert q.locator('.dp').bounding_box()['y']==y, 'No extra header row in Private'
        eye(True).click()
        expect(q.get_by_text('Private task',exact=True)).to_be_visible()
        expect(q.get_by_text('Private medicine',exact=True)).to_have_count(0)
        expect(role('Show')).to_be_visible()
        role('Settings').click()
        expect(q.locator('.settings-page .wc').first.locator('h3')).to_have_text('Privacy')
        role('Private').click()
        role('Home').click()
        expect(eye(True)).to_be_visible()
        q.reload();expect(eye(True)).to_be_visible()
        expect(q.get_by_text('Private note',exact=True)).to_have_count(0)
        role('Settings').click()
        expect(q.get_by_text('Private category',exact=True)).to_have_count(0)
        expect(q.locator('#restore')).to_have_count(0)
        all_storage=store()
        role('Start demo').click()
        expect(role('Exit demo')).to_be_visible()
        expect(q.get_by_text('Stretch',exact=True)).to_be_visible()
        expect(q.get_by_text('Private task',exact=True)).to_have_count(0)
        assert store()==all_storage
        expect(role('Show')).to_be_visible()
        role('Show').click()
        expect(q.get_by_text('Demo reminder',exact=True)).to_be_visible()
        expect(q.get_by_text('Private medicine',exact=True)).to_have_count(0)
        role('Toggle Stretch').click()
        expect(role('Toggle Stretch')).to_have_attribute('aria-pressed','true')
        assert store()==all_storage
        ident('Notes').click()
        expect(q.get_by_text('Weekend ideas',exact=True)).to_be_visible()
        expect(q.get_by_text('Private note',exact=True)).to_have_count(0)
        role('Home').click()
        role('Settings').click()
        expect(role('Start demo')).to_have_count(0)
        expect(q.locator('#restore')).to_have_count(0)
        q.reload()
        expect(role('Exit demo')).to_be_visible()
        expect(role('Toggle Stretch')).to_have_attribute('aria-pressed','false')
        assert store()==all_storage
        role('Exit demo').click()
        expect(eye(True)).to_be_visible()
        eye(True).click()
        expect(q.get_by_text('Private task',exact=True)).to_be_visible()
        expect(q.get_by_text('Stretch',exact=True)).to_have_count(0)
        expect(role('Show')).to_be_visible()
        assert q.evaluate("localStorage.getItem('daywell_v4')")==before
        c.close()
    b.close()
print('PASS Home privacy and demo: 320/430px, no added header height, no personal data in demo, no app data writes')
