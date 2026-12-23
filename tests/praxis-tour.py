"""Verify the actual first-run onboarding, dismiss, settings replay, privacy and screen fit."""
import functools,http.server,threading,json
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
        ctx=browser.new_context(**dict(p.devices['iPhone 15 Pro Max'],viewport={'width':width,'height':790}))
        q=ctx.new_page();errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
        if width==320:
            q.add_init_script("if(!localStorage.getItem('praxis_launch_view'))localStorage.setItem('praxis_launch_view','private')")
        goto_accepted(q, url);q.wait_for_function('window.__praxisStarted')
        dialog=q.get_by_role('dialog');expect(dialog).to_be_visible()
        assert q.locator('#app').evaluate('e=>e.inert && e.getAttribute("aria-hidden")==="true"')
        assert q.evaluate('!localStorage.getItem("praxis_tour_seen_v1")')
        old=q.evaluate("localStorage.getItem('daywell_v4')")
        for i,title in enumerate(['Welcome to Praxis','Habits','To-do','Events','Medicine','Shopping','Notes','Becoming','Privacy & backups']):
            expect(dialog.get_by_role('heading',name=title,exact=True)).to_be_visible()
            box=dialog.bounding_box();assert box['x']>=0 and box['x']+box['width']<=width+1 and box['y']>=0 and box['y']+box['height']<=790+1
            assert q.evaluate("document.documentElement.scrollWidth<=innerWidth")
            if title=='Medicine' and width==430:q.screenshot(path='/tmp/praxis-tour-medicine.png')
            if title=='Habits':
                dialog.get_by_role('button',name='‹ Back').click();expect(dialog.get_by_role('heading',name='Welcome to Praxis')).to_be_visible()
                dialog.get_by_role('button',name='Next',exact=True).click()
            dialog.get_by_role('button',name='Get started' if i==8 else 'Next',exact=True).click()
        expect(dialog).to_have_count(0)
        assert q.evaluate("localStorage.getItem('praxis_tour_seen_v1')")=='1'
        assert q.evaluate("localStorage.getItem('daywell_v4')")==old
        if width==320:expect(q.get_by_role('button',name='Reveal personal details')).to_be_visible()
        q.reload();q.wait_for_function('window.__praxisStarted');expect(dialog).to_have_count(0)
        q.get_by_role('button',name='Settings',exact=True).click();q.get_by_role('button',name='App tour',exact=True).click()
        expect(dialog.get_by_role('heading',name='Welcome to Praxis')).to_be_visible()
        dialog.get_by_role('button',name='Skip tour',exact=True).click();expect(dialog).to_have_count(0)
        expect(q.get_by_role('heading',name='Settings',exact=True)).to_be_visible()
        assert q.evaluate("localStorage.getItem('daywell_v4')")==old
        assert not errors,errors
        ctx.close()
    # Skip on the very first visit is remembered too.
    ctx=browser.new_context(**p.devices['iPhone 15 Pro Max']);q=ctx.new_page();goto_accepted(q, url)
    q.get_by_role('button',name='Skip tour',exact=True).click();q.reload();expect(q.get_by_role('dialog')).to_have_count(0)
    browser.close()
server.shutdown();server.server_close()
print('PASS: first-run tour, section cards, progress, back/skip, one-time preference, settings replay, private mode and two mobile widths.')
