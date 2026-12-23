"""Check desktop composition and workflows, including compact and iPad fallbacks."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
from praxis_test_acceptance import goto_accepted

parser=argparse.ArgumentParser()
parser.add_argument('--url')
parser.add_argument('--engine',choices=('chromium','webkit'),default='webkit')
parser.add_argument("--executable-path")
args=parser.parse_args()
server=None
if not args.url:
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=Path(__file__).resolve().parents[1]))
    Thread(target=server.serve_forever,daemon=True).start()
url=args.url or f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    b=getattr(p,args.engine).launch(executable_path=args.executable_path)
    q=b.new_page(viewport={'width':1240,'height':850},service_workers='block')
    q.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(q, url,wait_until='domcontentloaded')
    q.get_by_role('heading',name='Daily overview').wait_for()
    def box(sel): return q.locator(sel).first.bounding_box()
    assert abs(box('.desktop-rail-card')['y']-box('.grid .card')['y'])<1
    assert box('.desktop-overview')['y']<box('.desktop-sidebar .dp')['y']
    assert q.locator('.desktop-dashboard .card').count()==6
    def same_tail_size():
        g,n=box('.groceries-card'),box('.notes-card')
        for k in ('y','width','height'):
            assert abs(g[k]-n[k])<.1,(g,n)
        assert abs(box('.groceries-card .wide-ft')['y']-box('.notes-card .wide-ft')['y'])<.1
    same_tail_size()  # empty state
    def home(): q.get_by_role('button',name='Home',exact=True).click()
    q.get_by_role('button',name='Settings',exact=True).click()
    assert q.locator('.desktop-split .wc').count()==6
    assert q.locator('.privacy-settings').is_visible()
    q.get_by_role('button',name='Add sample items').click()
    home()
    same_tail_size()
    for w in (1000,1600,1240):
        q.set_viewport_size({'width':w,'height':850})
        same_tail_size()
    q.evaluate('''() => {
        for(const list of ['Groceries','Notes']){
            HS.lists[list].push(...Array.from({length:20},(_,i)=>({id:list+'-overflow-'+i,name:'Example '+list+' item '+i})));
        }
        render();
    }''')
    same_tail_size()
    for k in ('Groceries','Notes'):
        q.get_by_role('button',name='Scroll '+k+' list').click()
        expect(q.locator('#l-'+k)).to_be_visible()
        assert q.locator('#l-'+k).evaluate('(e)=>e.scrollHeight>e.clientHeight')

    q.locator('.grid [data-med=show]').click()
    q.locator('.grid [data-med=hide]').click()
    for section in ('Habits','To-do','Events','Medicine','Groceries','Notes'):
        q.locator('.hd[data-go="'+section+'"]').click()
        assert q.locator('.desktop-list').count()==1
        assert q.locator('.section-home').is_visible()
        assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
        home()
    q.locator('.hd[data-go="To-do"]').click()
    q.locator('[data-a=gnew]').click()
    expect(q.locator('#list-editor-form')).to_be_visible()
    q.locator('#gn').fill('Desktop resize draft')
    q.locator('#gb').fill('Text remains while resizing')
    for width in (999,1000,700,1240):
        q.set_viewport_size({'width':width,'height':850})
        expect(q.locator('#app.wide-view')).to_have_count(int(width>=1000))
        expect(q.locator('#gn')).to_have_value('Desktop resize draft')
        expect(q.locator('#gb')).to_have_value('Text remains while resizing')
    q.locator('[data-a=ga]').click()
    q.get_by_text('Desktop resize draft',exact=True).wait_for()
    home()
    q.locator('.hd[data-go="Habits"]').click()
    q.locator('[data-a=new]').click()
    q.locator('#wn').fill('Desktop daily habit')
    q.locator('[data-a=ftype][data-i=daily]').click()
    q.locator('[data-a=next]').click()
    assert q.locator('.desktop-split .duration-fields').count()==1
    q.locator('#ws').fill('2020-01-01')
    q.set_viewport_size({'width':800,'height':820})
    expect(q.locator('#app.wide-view')).to_have_count(0)
    expect(q.locator('#ws')).to_have_value('2020-01-01')
    q.set_viewport_size({'width':1240,'height':850})
    expect(q.locator('#app.wide-view')).to_have_count(1)
    expect(q.locator('#ws')).to_have_value('2020-01-01')
    q.locator('[data-a=next]').click()
    assert q.locator('.desktop-split .wc').count()==2
    q.locator('[data-a=save]').click()
    q.get_by_text('Desktop daily habit',exact=True).wait_for()
    home()
    q.locator('[data-go=Becoming]').click()
    assert q.locator('.desktop-split .rv-card').count()==2
    home()
    q.close()

    # iPadOS can report a desktop Mac user agent. Keep the compact arrangement
    # even in full-width landscape, as well as portrait and a narrow split.
    tablet=b.new_page(viewport={'width':1112,'height':834},has_touch=True,service_workers='block')
    tablet.add_init_script("""Object.defineProperty(navigator,'platform',{get:()=> 'MacIntel'});
      Object.defineProperty(navigator,'maxTouchPoints',{get:()=> 5});""")
    tablet.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(tablet, url,wait_until='domcontentloaded')
    tablet.get_by_role('heading',name='Praxis').wait_for()
    for w,h in ((1112,834),(834,1112),(417,1112)):
        tablet.set_viewport_size({'width':w,'height':h})
        assert tablet.locator('#app.wide-view').count()==0
        assert tablet.locator('#app > .dp').count()==1
        dp=tablet.locator('#app > .dp').bounding_box()
        grid=tablet.locator('#app > .grid').bounding_box()
        assert dp['y']+dp['height']<=grid['y']
        assert tablet.evaluate('document.documentElement.scrollWidth<=innerWidth')
    b.close()
if server: server.shutdown()
print('PASS: desktop Home and every section, draft-preserving resize, wizard save and iPad compact layout')
