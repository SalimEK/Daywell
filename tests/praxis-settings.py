#!/usr/bin/env python3
"""Check backup action visibility, contrast, and file picking at phone widths."""
import argparse
import functools
import http.server
import pathlib
import re
import threading
from playwright.sync_api import sync_playwright
from praxis_test_acceptance import goto_accepted

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url')
args = parser.parse_args()
root = pathlib.Path(__file__).resolve().parents[1]
server = None
url = args.url
if not url:
    server = http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'

def luminance(rgb):
    c = [int(n)/255 for n in re.findall(r'\d+',rgb)[:3]]
    lin = [v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in c]
    return sum(x*y for x,y in zip(lin,(.2126,.7152,.0722)))

with sync_playwright() as play:
    browser = play.webkit.launch()
    for width in (320,375,430):
        context = browser.new_context(**{**play.devices['iPhone 15 Pro Max'],'viewport':{'width':width,'height':932}})
        context.add_init_script("""Object.defineProperty(navigator, "storage", {value:{persisted:async()=>false,persist:async()=>false}}); Object.defineProperty(navigator,"standalone",{value:false})""")
        context.add_init_script("""localStorage.setItem('daywell_v4_backup_copy-pending',new Date().toISOString())""")
        page = context.new_page()
        page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url,wait_until='domcontentloaded')
        page.get_by_role('button',name='Settings',exact=True).click()
        page.get_by_role('heading',name='Backup & restore').wait_for()
        title = page.get_by_role('heading', name='Settings', exact=True)
        assert title.evaluate('(e)=>[getComputedStyle(e).color,getComputedStyle(e).fontSize]') == ['rgb(22, 37, 74)', '22px']
        card = page.locator('.settings-page .wc').first
        assert card.evaluate('(e)=>getComputedStyle(e).borderTopColor') == 'rgb(185, 207, 232)'
        heading = title.bounding_box()
        home = page.locator('.settings-page [data-go="Home"]')
        home_box = home.bounding_box()
        assert home_box['x'] > heading['x'] + heading['width']
        assert abs(home_box['y'] + home_box['height']/2 - heading['y'] - heading['height']/2) <= 2
        assert home_box['width'] == home_box['height'] == 44
        symbol = home.locator('svg').bounding_box()
        assert symbol['width'] == symbol['height'] == 28
        export = page.get_by_role('button',name='Export JSON backup')
        verify = page.get_by_role('button',name='I verified my copy in Files')
        restore = page.locator('.settings-restore')
        page.get_by_text('Storage Protection Status: Off', exact=True).wait_for()
        assert page.locator('[data-a=persist]').count()==0
        assert page.get_by_role('button',name='Edit custom lists').is_visible()
        assert page.locator('.lookup-manager').count()==0
        for item in [export,verify,restore]:
            assert item.is_visible()
            box = item.bounding_box()
            assert box['height']>=44 and 0<box['x'] and box['x']+box['width']<width, (width,box)
            fg,bg=item.evaluate('(e)=>{const s=getComputedStyle(e);return [s.color,s.backgroundColor]}')
            bright,dark=sorted([luminance(fg),luminance(bg)],reverse=True)
            assert (bright+.05)/(dark+.05)>=4.5,(width,fg,bg)
        # Never choose a real file; just verify that a touch at the label opens the chooser.
        with page.expect_file_chooser() as pair:
            restore.tap()
        assert pair.value.element.get_attribute('id')=='restore'
        assert page.evaluate("localStorage.getItem('daywell_v4')") is None
        if width==430:
            page.screenshot(path='/tmp/praxis-settings-verified.png',full_page=True)
        home.click()
        page.get_by_role('heading', name='Praxis', exact=True).wait_for()
        context.close()
    browser.close()
if server: server.shutdown()
print('PASS: readable backup buttons, touch targets, and Restore picker at 320/375/430px')
