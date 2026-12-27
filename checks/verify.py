"""Offline Chrome verification for the local Receiver Lab. No requests to the vendor."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from contextlib import contextmanager
import sys, json, hashlib, time
from math import isclose
root=Path(__file__).resolve().parents[1]
out=root/'checks/v2'
out.mkdir(exist_ok=True)
errors=[]
log=[]
def passed(*info):
    print(*info,flush=True)
    log.append(' '.join(map(str,info)))

@contextmanager
def open_page(browser,w=1366,h=768,touch=False):
    global p,view,do_tap
    view=str(w)
    do_tap=touch
    p=browser.new_page(viewport=dict(width=w,height=h),offline=True,has_touch=touch,device_scale_factor=1)
    p.set_default_timeout(3600)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:errors.append('Remote page request') if r.url.startswith('http') else None)
    try:
        p.goto((root/'审阅/index.html').as_uri())
        p.wait_for_selector('#menu button')
        yield
        assert not errors,errors
    except Exception:
        print('errors:',errors,flush=True)
        print('state:',p.evaluate('({menu,phase,pane,edit,changes,s,queue,results})'),flush=True)
        p.screenshot(path=out/'failure.png',full_page=True)
        raise
    finally:
        p.close()

def key(*keys):
    for k in keys:
        selector=f'[data-k="{k}"]:visible'
        el=p.locator(selector).first
        for region in ['dialog[open] ','.hard','#editor ', '#overlay ']:
            candidate=p.locator(region+selector)
            if candidate.count():
                el=candidate.first
                break
        if do_tap:el.tap()
        else:el.click()
def enter(v,u):
    key(*str(v),u)
def check(code):
    assert p.evaluate(code),code
    assert not errors,errors
def wait(code,ms=7800):
    p.wait_for_function(code,timeout=ms)
def shot(name):
    p.wait_for_timeout(120)
    check('document.documentElement.scrollWidth <= innerWidth+1')
    p.screenshot(path=out/f'{view}-{name}.png',full_page=True)
def save(k):
    with p.expect_download() as d:key(k)
    return d.value.path().read_text(encoding='utf-8-sig')
def route(browser,w,h):
    with open_page(browser,w,h,w<800):
        passed('Start',w,h)
        check("s.view==='both'&&s.m!==s.rx&&trace.length===2001")
        shot('front')
        key('SWEEP','auto:table')
        shot('table')
        key('RUN SINGLE')
        check("phase==='scan'")
        wait("phase==='idle'")
        key('MKR→','peak')
        check('s.m===72.05 && s.rx===118.99')
        key('MKR','tune')
        check('s.m===s.rx')
        key('MEAS','auto:over')
        shot('overview')
        key('auto:search')
        shot('search')
        key('search')
        check("list.length===5 && list[0].x===72.05 && pane==='list'")
        shot('peaks')
        key('delete')
        check('missing().length===1')
        key('e:insert')
        enter('72.05','MHz')
        check('missing().length===0 && list.length===5')
        key('sort','auto:traces')
        shot('traces')
        key('runFinal')
        check("phase==='final' && s.rx===72.05")
        key('site:fine','site:best')
        check('s.rx===72.065 && live().pk===59 && s.site.az===135 && s.site.h===3 && !s.site.v')
        shot('site')
        key('measure')
        wait("phase==='final' && results.length===1")
        key('getmax','skip')
        check("results.length===3 && results[0].kind==='measure'&&results[1].kind==='max'&&results[2].kind==='skip'")
        key('site:fine','site:best','measure')
        wait("phase==='final' && results.length===4")
        key('site:fine','site:best','measure')
        wait("pane==='results'")
        check("results.length===5 && results[0].x===72.065 && results.filter(r=>r.kind==='measure').length===3")
        shot('results')
        csv=save('export')
        assert 'Prescan only' in csv and 'Skipped' in csv and '72.0650000' in csv and 'Quasipeak' in csv
        key('review','lang')
        shot('english')
        key('learn','lesson:detectors','depth:2')
        shot('guide')
        key('close')
        passed('PASS',w,h,'touch' if do_tap else 'mouse','scan / markers / tune / selection / manual restore / mixed final / CSV / English / lessons')
def controls(browser):
    with open_page(browser):
        key('MODE','measMode','FREQ')
        enter('72.065','ENTER')
        check("s.rx===118.99 && !!edit.error")
        key('MHz')
        check("s.rx===72.065")
        key('FREQ','8','8','ESC')
        check('s.rx===72.065')
        key('FREQ','7','5','BACKSPACE','2','MHz')
        check("s.rx===72")
        key('UNDO');check('s.rx===72.065')
        key('REDO');check('s.rx===72')
        key('FREQ','Up')
        check('s.rx===72.1')
        p.locator('.knob').hover()
        p.mouse.wheel(0,-120)
        wait('s.rx===72.101')
        key('Knob')
        check('!edit')
        key('MEAS','e:mtBar')
        enter('200','MHz')
        check("s.mtBar===200 && s.finalTime===1000 && s.mt===1")
        key('MEAS','m:det','bar:pk')
        check("s.bars.length===3")
        key('SWEEP','auto:table','e:step')
        enter('200','kHz')
        key('e:bw')
        enter('9','kHz')
        key('RUN SINGLE')
        wait("phase==='idle'")
        check("!candidates().some(a=>Math.abs(a.x-72)<1)")
        key('SWEEP','auto:table','e:step')
        enter('5','kHz')
        key('RUN SINGLE')
        wait("phase==='idle'",10000)
        check("candidates().some(a=>a.x===72.065)")
        key('RUN CONT','hold')
        check("phase==='hold'")
        key('resume','hold','stop')
        check("phase==='idle'&&!trace.length")
        key('PRESET','accept')
        check('s.bw===120 && trace.length===2001')
        key('MEAS','auto:over','gate:Final')
        check('s.includePeak&&s.includeFinal')
        key('RUN SINGLE')
        wait("phase==='final'")
        key('selectAuto','holdFinal')
        check("phase==='pause'")
        key('selectInt','measure')
        wait("results.length===1")
        key('abort','accept')
        check("results.length===0 && pane==='list'")
        key('auto:traces','interactive:0','e:finalTime')
        enter('20','MHz')
        key('runFinal')
        wait("pane==='results'",10000)
        check("results.length===5 && results.every(r=>r.kind==='measure' && r.time===20)")
        passed('PASS keypad / knob / ESC / undo / RBW / step / missed peak / hold / stop / automation / pause / abort / automatic final')
def physics(browser):
    with open_page(browser):
        key('enableBench','lab:pulse','site:pulse','site:mt1000')
        p.locator('[data-field=hz]').press('Home')
        p.locator('[data-field=hz]').press('ArrowRight')
        check('s.site.hz===2')
        lo=p.evaluate('live()')
        p.locator('[data-field=hz]').press('End')
        hi=p.evaluate('live()')
        assert hi['pk']==lo['pk'] and hi['qp']>lo['qp'] and hi['av']>lo['av']
        shot('pulse')
        key('site:steady')
        check('live().pk===live().qp&&live().qp===live().av')
        key('PRESET','accept','lab:pulse','site:pulse','site:mt10','site:delay')
        check('s.site.hz===20 && live().hits===0 && live().pk<30')
        key('site:mt200')
        check('live().hits===4 && live().pk>45')
        key('lab:correction','site:factor')
        check('!useLimit() && display(42)===34')
        key('site:factor')
        check('useLimit()&&display(42)===42')
        key('practice:exam')
        for i in range(8):
            ans=p.evaluate('questions[examIndex][1]')
            key('quiz:'+str(ans))
            if i<7:key('nextQuiz')
        check("Object.keys(score).length===8")
        passed('PASS 2Hz / 200Hz [PK QP AV]',[round(lo[k],3) for k in ['pk','qp','av']],[round(hi[k],3) for k in ['pk','qp','av']],'steady input / phase / correction / 8 checks')

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*_):pass

def pwa(browser):
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root/'web')))
    Thread(target=server.serve_forever,daemon=True).start()
    page=browser.new_page()
    try:
        page.goto('http://127.0.0.1:%d/'%server.server_port)
        page.wait_for_function("!!navigator.serviceWorker.controller",timeout=10000)
        page.context.set_offline(True)
        page.reload()
        assert page.evaluate("trace.length===2001")
        page.locator('[data-k="SWEEP"]').first.click()
        assert page.evaluate("menu==='sweep'")
        passed('PASS local PWA offline reload and SWEEP')
    finally:
        server.shutdown()
        server.server_close()
        page.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome',args=['--disable-background-networking'])
        passed('Chrome',b.version)
        passed('SHA256',hashlib.sha256((root/'审阅/index.html').read_bytes()).hexdigest())
        if len(sys.argv)>1:
            for name in sys.argv[1:]:
                if name in ('controls','physics','pwa'):globals()[name](b)
                else:route(b,*map(int,name.split('x')))
        else:
            for w,h in [(1366,768),(390,844),(768,1024),(320,680)]:
                route(b,w,h)
            controls(b)
            physics(b)
            pwa(b)
            (out/'results.txt').write_text('\n'.join(log),encoding='utf-8')
        b.close()
