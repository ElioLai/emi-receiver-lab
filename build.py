"""Bundle offline reader and optional web app without fetching anything."""
from pathlib import Path
from hashlib import sha256
from json import dumps
from PIL import Image,ImageDraw
from math import sin,pi
root=Path(__file__).resolve().parent
out=root/'web'
src=root/'src'
out.mkdir(exist_ok=True)
def read(name):
    return (src/name).read_text(encoding='utf-8')
scripts=['face','model','screen','automation','logic','lessons','keyhelp','assessment','training','events']
styles=['app','face','screen','training']
script="\n".join(read(x+'.js') for x in scripts)
css="\n".join(read(x+'.css') for x in styles)
assert '</script>' not in script
html=read('shell.html').replace('/*SKIN*/',css).replace('/*SCRIPTS*/',"'use strict'\n"+script)
(root/'审阅').mkdir(exist_ok=True)
(root/'审阅/index.html').write_text(html,encoding='utf-8')

html=html.replace('<title>', '<link rel="manifest" href="./manifest.webmanifest"><link rel="icon" href="./192.png"><title>')
html=html.replace('</script>', "if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')\n</script>")
(out/'index.html').write_text(html,encoding='utf-8')
icons=[]
for size in [192,512]:
 im=Image.new('RGB',(size,size),'#112236')
 draw=ImageDraw.Draw(im)
 draw.line([(x,int(size*(.5-.21*sin((x/size-.15)*2*pi/.7)))) for x in range(int(.15*size),int(.85*size))],fill='#67dfff',width=size//20)
 im.save(out/f'{size}.png')
 icons.append(dict(src=f'./{size}.png',sizes=f'{size}x{size}',type='image/png'))
(out/'manifest.webmanifest').write_text(dumps(dict(name='EMI Receiver Lab',short_name='EMI Lab',display='standalone',start_url='./index.html',scope='./',theme_color='#112236',background_color='#f9fbfe',icons=icons)))
(out/'sw.js').write_text("""const prefix='emi-lab:'+self.registration.scope+':',key=prefix+'VERSION'
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./192.png','./512.png'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(k=>k.startsWith(prefix)&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(key).then(c=>c.match(e.request)).then(v=>v||fetch(e.request)))})
""".replace('VERSION',sha256(html.encode()).hexdigest()[:12]))

