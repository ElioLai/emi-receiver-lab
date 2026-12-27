from verify import *
import verify
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',args=['--disable-background-networking'])
    with open_page(b) as page:
        p=verify.p
        for w,h in [(320,680),(360,750),(390,844),(430,932),(575,810),(576,810),(667,375),(768,1024),(844,390),(990,720),(991,650),(1024,768),(1280,720),(1366,768),(1536,864),(1920,1080)]:
            p.set_viewport_size(dict(width=w,height=h))
            for locale in (False,True):
                m=p.evaluate("""english=>{
                en=english
                let excess=[],inside=[],maxw=0
                function inspect(){
                  render()
                  maxw=Math.max(maxw,document.documentElement.scrollWidth-innerWidth)
                  let nodes=qa('.case button,.spec,.level,.bar,#status,.tape,.row,.actions,.channel,.copy,.taskTitle,.tabs,.panel .r,.panel .range,.coach,.case .system')
                  for(let node of nodes){
                   if(node.offsetWidth<=0||node.closest('[inert]'))continue
                   if(node.scrollWidth>node.clientWidth+2||node.scrollHeight>node.clientHeight+2){
                    excess.push([pane,menu,node.dataset.k||node.classList[0],node.scrollWidth-node.clientWidth,node.scrollHeight-node.clientHeight])
                   }
                  }
                  if(pane)inside.push([pane,$('.inside').scrollHeight-$('.inside').clientHeight])
                }
                freshDemo()
                for(let m of Object.keys(modeNames)){
                  menu=m;inspect()
                }
                setMenu('meas')
                searchPeaks(false)
                for(let t of tabs){openTab(t);inspect()}
                pane='';startFinal();inspect()
                freshDemo()
                return {maxw,excess:[...new Set(excess.map(r=>r.slice(2).join(':')))],inside:inside.filter(v=>v[1]>2)}
                }""",locale)
                if m['maxw']>1 or m['excess'] or m['inside']:
                    print(w,'en' if locale else 'zh',m)
                assert m['maxw']<=1
            passed('PASS',w,h,'no horizontal scroll')
    b.close()
(out/'layout.txt').write_text('\n'.join(log),encoding='utf8')
