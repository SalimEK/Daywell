"""Verify that the shared blue backdrop and section accent styling stay in scope."""
import argparse
import re
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted

parser=argparse.ArgumentParser()
parser.add_argument('--url')
args=parser.parse_args()
server=None
if not args.url:
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=Path(__file__).resolve().parents[1]))
    Thread(target=server.serve_forever,daemon=True).start()
url=args.url or f'http://127.0.0.1:{server.server_port}/'

def luminance(rgb):
    vals=[int(x)/255 for x in re.findall(r'\d+',rgb)[:3]]
    assert len(vals)==3, rgb
    vals=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in vals]
    return sum(x*w for x,w in zip(vals,[.2126,.7152,.0722]))
with sync_playwright() as p:
    b=p.webkit.launch()
    q=b.new_page(viewport={'width':430,'height':932},service_workers='block')
    q.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(q, url,wait_until='domcontentloaded')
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
    tints=dict(zip(['Habits',*accents], ['99, 150, 243','163, 131, 243','234, 170, 142','239, 113, 158','71, 194, 149','245, 220, 130']))
    for w in (430,320,1240):
        q.set_viewport_size({'width':w,'height':932})
        for name in ['Habits',*accents]:
            entry=q.locator('.hd[data-go="'+name+'"]')
            border=entry.evaluate("e=>getComputedStyle(e.closest('.card')).borderTopColor")
            width=entry.evaluate("e=>getComputedStyle(e.closest('.card')).borderTopWidth")
            assert width=="2px"
            entry.click()
            button=q.locator('[data-a=new]' if name=='Habits' else '[data-a=gnew]')
            fg,fill=button.evaluate('e=>[getComputedStyle(e).color,getComputedStyle(e).backgroundColor]')
            assert fill==f"rgb({tints[name]})", (name,fill,border)
            assert button.evaluate("e=>e.getBoundingClientRect().height")>=44
            if name=='Habits':
                assert q.locator('#hl .hc').count()>0
                for row in q.locator('#hl .hc').all():
                    expected = row.evaluate("e=>e.classList.contains('g')?'rgb(131, 169, 147)':e.classList.contains('o')?'rgb(212, 154, 123)':'rgb(120, 157, 206)'")
                    assert row.evaluate('e=>getComputedStyle(e).borderLeftWidth')==width
                    assert row.evaluate('e=>getComputedStyle(e).borderLeftColor')==expected
            else:
                scope=q.locator('.sv[data-section="'+name+'"]')
                assert scope.locator('.gr').count()>0
                for row in scope.locator('.gr').all():
                    state = row.get_attribute('data-state')
                    assert row.evaluate('e=>getComputedStyle(e).borderLeftWidth')==width
                    assert row.evaluate('e=>getComputedStyle(e).borderLeftColor')==('rgb(131, 169, 147)' if state=='completed' else 'rgb(212, 154, 123)' if state=='upcoming' else border)


            bright,dark=sorted((luminance(fill),luminance(fg)),reverse=True)
            assert (bright+.05)/(dark+.05)>=4.5,(name,fg,fill)
            assert q.evaluate('getComputedStyle(document.body).backgroundImage')==bg
            if name in ('Habits','To-do','Events','Medicine'):
                assert q.locator('.praxis-calendar .wk .on b').evaluate('e=>getComputedStyle(e).color')=='rgb(16, 54, 107)'
            if name in accents:
                sel=q.locator('.sv[data-section="'+name+'"]')
                assert sel.evaluate('e=>getComputedStyle(e).getPropertyValue("--section-accent").trim()')==accents[name]
            if name=='Notes':
                ring=q.locator('.gr .gk:not(.on)').first
                assert ring.evaluate('e=>[getComputedStyle(e).borderColor,getComputedStyle(e).boxShadow]')==['rgb(165, 130, 54)','none']
            assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if name != 'Habits':
                assert scope.locator('#list-editor-form').count()==0
                button.click()
                assert scope.locator('#list-editor-form').count()==1
                assert scope.locator('.gr').count()==0
                if name=='Notes':
                    assert scope.locator('[data-a=ga]').evaluate('e=>getComputedStyle(e).backgroundColor')=='rgb(222, 191, 123)'
                assert scope.locator('.wc').evaluate('e=>getComputedStyle(e).borderTopColor')==border
                assert scope.locator('.wc').evaluate('e=>getComputedStyle(e).borderTopWidth')==width
                for field in scope.locator('.wc :is(input,textarea)').all():
                    assert field.evaluate('e=>getComputedStyle(e).borderLeftColor')==border
                    assert field.evaluate('e=>getComputedStyle(e).borderLeftWidth')==width
                assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
                scope.locator('[data-a=gx]').click()
            home()
    assert q.evaluate("localStorage.getItem('daywell_v4')")==initial
    q.locator('.hd[data-go=Notes]').click()
    q.locator('[data-a=gnew]').click()
    q.locator('#gn').fill('Gold preview test note')
    q.locator('[data-a=ga]').click()
    q.get_by_text('Gold preview test note',exact=True).wait_for()
    q.reload(wait_until='domcontentloaded')
    q.locator('.hd[data-go=Notes]').click()
    q.get_by_text('Gold preview test note',exact=True).wait_for()
    b.close()
if server:server.shutdown()
print('PASS: all six blue sections, section accents, gold Home/Notes, calendar and note save at phone and desktop sizes')
