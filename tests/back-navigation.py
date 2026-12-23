"""Nested Settings and Medicine pages use the same Back label and retain their destinations."""
import functools,http.server,threading
from pathlib import Path
from playwright.sync_api import expect,sync_playwright
from praxis_test_acceptance import goto_accepted
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    browser=p.webkit.launch()
    with browser.new_context(**p.devices['iPhone 15 Pro Max']) as ctx:
        page=ctx.new_page()
        page.add_init_script("try{localStorage.setItem('praxis_tour_seen_v1','1')}catch(e){}")
        goto_accepted(page, url)
        page.get_by_role('button',name='Settings',exact=True).click()
        page.get_by_role('button',name='Edit custom lists').click()
        page.get_by_role('button',name='‹ Back',exact=True).click()
        expect(page.get_by_role('heading',name='Settings',exact=True)).to_be_visible()
        page.get_by_role('button',name='Home',exact=True).click()
        page.locator('.hd[data-go="Medicine"]').click()
        page.get_by_role('button',name='Medicines & History ›').click()
        page.get_by_role('button',name='‹ Back',exact=True).click()
        expect(page.get_by_role('heading',name='Medicine',exact=True)).to_be_visible()
        expect(page.get_by_role('button',name='Home',exact=True)).to_be_visible()
        assert page.evaluate("localStorage.getItem('daywell_v4')") is None
    browser.close()
server.shutdown()
print('PASS: Back from Medicines & History and Custom lists reaches the original parent pages.')
