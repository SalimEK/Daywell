"""Verify that the shared blue backdrop and section accent styling stay in scope."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('--url')
args=parser.parse_args()
server=None
if not args.url:
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=Path(__file__).resolve().parents[1]))
    Thread(target=server.serve_forever,daemon=True).start()
url=args.url or f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    b=p.webkit.launch()
    q=b.new_page(viewport={'width':430,'height':932},service_workers='block')
    q.goto(url,wait_until='domcontentloaded')
    q.get_by_role('heading',name='Praxis',exact=True).wait_for()
    bg=q.evaluate('getComputedStyle(document.body).backgroundImage')
    assert '201, 223, 255' in bg
    tile=q.locator('.notes-card')
    assert '252, 240, 200' in tile.evaluate('e=>getComputedStyle(e).backgroundImage')
    q.get_by_role('button',name='Settings',exact=True).click()
    q.get_by_role('button',name='Add sample items').click()
    def home(): q.get_by_role('button',name='Home',exact=True).click()
    home()
    initial=q.evaluate("localStorage.getItem('daywell_v4')")
    accents={'To-do':'#795aa6','Events':'#a85e3e','Medicine':'#ad4f70','Groceries':'#3c8261','Notes':'#a58236'}
    for w in (430,320,1240):
        q.set_viewport_size({'width':w,'height':932})
        for name in ['Habits',*accents]:
            q.locator('.hd[data-go="'+name+'"]').click()
            assert q.evaluate('getComputedStyle(document.body).backgroundImage')==bg
            if name in ('Habits','To-do','Events'):
                assert q.locator('.praxis-calendar .wk .on b').evaluate('e=>getComputedStyle(e).color')=='rgb(16, 54, 107)'
            if name in accents:
                sel=q.locator('.sv[data-section="'+name+'"]')
                assert sel.evaluate('e=>getComputedStyle(e).getPropertyValue("--section-accent").trim()')==accents[name]
            if name=='Notes':
                ring=q.locator('.gr .gk:not(.on)').first
                assert ring.evaluate('e=>[getComputedStyle(e).borderColor,getComputedStyle(e).boxShadow]')==['rgb(165, 130, 54)','none']
                add=q.locator('[data-a=ga]')
                assert add.evaluate('e=>getComputedStyle(e).color')=='rgb(38, 54, 81)'
                assert '241, 212, 117' in add.evaluate('e=>getComputedStyle(e).backgroundImage')
            assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
            home()
    assert q.evaluate("localStorage.getItem('daywell_v4')")==initial
    q.locator('.hd[data-go=Notes]').click()
    q.locator('#gn').fill('Gold preview test note')
    q.locator('[data-a=ga]').click()
    q.get_by_text('Gold preview test note',exact=True).wait_for()
    q.reload(wait_until='domcontentloaded')
    q.locator('.hd[data-go=Notes]').click()
    q.get_by_text('Gold preview test note',exact=True).wait_for()
    b.close()
if server:server.shutdown()
print('PASS: all six blue sections, section accents, gold Home/Notes, calendar and note save at phone and desktop sizes')
