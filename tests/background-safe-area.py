"""Pixel-check the canvas beneath the simulated iOS standalone safe area."""
import base64, functools, http.server, os, threading
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from praxis_test_acceptance import goto_accepted

root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=os.getenv('PRAXIS_VERIFY_URL') or f'http://127.0.0.1:{server.server_port}/'

with sync_playwright() as p:
    browser=p.webkit.launch()
    context=browser.new_context(**dict(p.devices['iPhone 15 Pro Max'],viewport={'width':430,'height':932}))
    page=context.new_page()
    inspect=browser.new_page()
    page.add_init_script("try { localStorage.setItem('praxis_tour_seen_v1','1') } catch (e) {}");goto_accepted(page, url,wait_until='load')
    expect(page.locator('.home-wordmark')).to_be_visible()
    assert page.evaluate("""() => {
      const css = [...document.styleSheets].find(s => s.href?.includes('styles.css'));
      const standalone = [...css.cssRules].find(r => r.media?.mediaText.includes('display-mode: standalone'));
      if (!standalone) return false;
      standalone.media.mediaText = 'all';
      document.documentElement.style.paddingBottom = '34px';
      return true;
    }"""), 'Standalone media rule must be exercised'

    def check(label):
        assert page.evaluate("""async () => {
          // Wizard navigation queues its own next-frame scroll to the top.
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          window.scrollTo({top:document.scrollingElement.scrollHeight,behavior:'instant'});
          await new Promise(requestAnimationFrame);
          return Math.abs(document.scrollingElement.scrollHeight-innerHeight-scrollY)<=2;
        }"""), label
        encoded=base64.b64encode(page.screenshot(scale='css',animations='disabled')).decode()
        pixels=inspect.evaluate("""async png => {
          const image=new Image(); image.src='data:image/png;base64,'+png; await image.decode();
          const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
          const g=canvas.getContext('2d');g.drawImage(image,0,0);
          return [2,17,33,36,40,49].map(off=>[...g.getImageData(1,image.height-off,1,1).data].slice(0,3))
        }""",encoded)
        assert max(abs(x-y) for pixel in pixels for x,y in zip(pixel,([246,238,224] if label=='Becoming' else [238,243,249]))) <= 8, (label,pixels)
        assert max(abs(x-y) for a,b in zip(pixels,pixels[1:]) for x,y in zip(a,b)) <= 5,(label,pixels)

    def go(name):
        page.locator('[data-go="'+name+'"]').first.click()

    check('Home')
    go('Settings');check('Settings');go('Home')
    go('Becoming');check('Becoming');go('Home')
    for section in ('Habits','To-do','Events','Medicine','Groceries','Notes'):
        go(section);check(section)
        page.locator('[data-a="'+('new' if section=='Habits' else 'gnew')+'"]').first.click()
        check(section+' add')
        if section=='Habits':
            page.locator('#wn').fill('Wallpaper check')
            page.locator('[data-a=ftype][data-i=daily]').click()
            page.get_by_role('button',name='Continue',exact=False).click()
            check('Habit schedule')
            page.get_by_role('button',name='Continue',exact=False).click()
            check('Habit review')
            page.get_by_role('button',name='Back',exact=False).click()
            page.get_by_role('button',name='Back',exact=False).click()
            page.get_by_role('button',name='Back',exact=False).click()
        elif section=='Medicine':
            page.locator('#gn').fill('Sample schedule')
            page.get_by_role('button',name='Every day',exact=True).click()
            page.locator('[data-a=ga]').click();check('Medicine schedule')
            page.locator('[data-a=ga]').click();check('Medicine review')
            for _ in range(3):
                back=page.locator('[data-a=mback],[data-a=gx]').first
                if back.count():back.click()
        else:
            page.locator('[data-a=gx]').click()
        go('Home')
    browser.close()
print('PASS: continuous bottom colors on Home, Settings, Becoming, six sections, and edit/wizard screens')
