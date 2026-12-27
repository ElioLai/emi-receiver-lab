function notify(message,ms=3900){
 clearTimeout(noticeTimer);id('notice').textContent=message
 noticeTimer=setTimeout(()=>{id('notice').textContent=''},ms)
}
function ask(title,message,fn){
 id('askTitle').textContent=title;id('askText').textContent=message
 id('choices').innerHTML=btn('cancel',T('取消','Cancel'))+btn('accept',T('确认','Confirm'),'primary')
 confirmFn=fn;id('ask').showModal()
}
function redraw(){
 channels();menuView();stateLine();progressView();overlayView();editorView();draw()
}
function render(){
 const focused=document.activeElement?.dataset?.k
 redraw()
 id('menu').inert=!!pane
 $('.lcd-main').inert=!!pane
 id('overlay').inert=!!edit
 trainingView()
 if(focused&&document.activeElement===document.body){
  const el=qa('button[data-k]').find(x=>x.dataset.k===focused&&x.offsetWidth)
  if(el)el.focus({preventScroll:true})
 }
}
function noAccess(k){
 if(phase==='read'||phase==='auto')return !['holdFinal','abort','HELP','PRESET','menuTop','selectInt'].includes(k)
 if(inFinal()){
  if(['rx','mtBar','rxStep'].includes(k.slice(2))&&k.startsWith('e:'))return false
  return !['HELP','PRESET','FREQ','menuTop','selectInt','selectAuto','measure','getmax','skip','abort','Keyboard','m:step','m:freq','t:Fine','t:Coarse','HOME','MEAS','MEAS CONFIG','BW','m:det','bar:pk','bar:av','bar:qp','both','MKR','e:rx','TRACE'].includes(k)
 }
 if(isScanning())return !['hold','stop','rec','resume','e:rx','FREQ','HOME','menuTop','PRESET','HELP','RUN CONT','RUN SINGLE','Keyboard','~frame'].includes(k)
 return false
}
function act(k){
 if(localHelp&&qa('#front [data-k]').some(t=>t.dataset.k===k)){
  localHelp=false;showKey(k);render();return
 }
 if(trainingAction(k))return
 if(k==='ESC'||k==='BACKSPACE'||k==='ENTER'||unitKeys.includes(k)||/^[0-9.−]$/.test(k)||k==='Knob'){
  if(['auto','read'].includes(phase)&&k!=='ESC')return
  numericPress(k==='Knob'?'ENTER':k);render();return
 }
 if(['Up','Down','Left','Right'].includes(k)){
  const table=pane&&!edit
  spin(k==='Right'||k===(table?'Down':'Up')?1:-1,true);return
 }
 if(noAccess(k)){
  if(!k.startsWith('~'))setMenu(normalMenu())
  notify(inFinal()?T('正在精测，先使用当前精测菜单。','Final run active. Use the measurement menu.'):T('扫描中。先暂停或完成本轮。','Scan in progress. Hold or finish it first.'))
  render();return
 }
 if(k!=='Keyboard'&&!(k==='marker'&&edit?.key==='m')){edit=null;keyboard=false}
 if(pane&&!k.startsWith('auto:')&&qa('.case .hard').some(b=>b.dataset.k===k)&&!['PEAK SEARCH','Focus','HELP','PRESET'].includes(k))pane=''
 path.push(k)
 if(path.length>60)path.shift()
 command(k);render()
 if(k.startsWith('auto:')&&innerWidth<=990)id('lcd').scrollIntoView({block:'nearest'})
 if(k==='runFinal'&&inFinal()&&innerWidth<=990)id('coach').scrollIntoView({block:'nearest'})
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-k]');if(!t)return
 const k=t.dataset.k
 if(k==='Knob'&&rotated&&e.detail!==0){rotated=false;return}
 if(t.classList.contains('hard')){t.classList.add('pushed');setTimeout(()=>t.classList.remove('pushed'),115)}
 act(k)
})
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey)return
 const tag=e.target.tagName
 if(e.target.matches('tr[data-k]')&&e.key==='Enter'){e.preventDefault();act(e.target.dataset.k);return}
 if($('dialog[open]')||['INPUT','SELECT','TEXTAREA'].includes(tag))return
 if(e.key==='Escape'&&expanded&&!edit&&!pane){e.preventDefault();act('expand');return}
 if(e.key==='Enter'&&tag==='BUTTON'&&e.target.matches(':focus-visible')&&!edit)return
 const k=({Enter:'ENTER',Backspace:'BACKSPACE',Escape:'ESC',ArrowUp:'Up',ArrowDown:'Down',ArrowRight:'Right',ArrowLeft:'Left','-':'−',g:'GHz',m:'MHz',k:'kHz',h:'Hz',F1:'HELP'})[e.key]||(/^[0-9.]$/.test(e.key)?e.key:'')
 if(k){e.preventDefault();act(k)}
})
function pointClick(e){
 if(!canAnalyze()||!trace.length||pane||edit)return
 if(localHelp){localHelp=false;learn('marker');return}
 const box=id('chart').getBoundingClientRect()
 const r=clamp((e.clientX-box.left)/box.width,0,1)
 let px=unproject(r)
 // Pointer aid in the simulator: nearest pronounced peak inside a small tap radius.
 const hits=candidates(s.mtrace).filter(p=>Math.abs(project(p.x)-r)<(e.pointerType==='touch'?12:5)/box.width)
 remember();mark(hits.length?hits[0].x:px);setMenu('mkr');changes.push('found');chapter='marker';render()
}
function angleAt(e){
 const r=e.currentTarget.getBoundingClientRect()
 return Math.atan2(e.clientY-r.y-r.height/2,e.clientX-r.x-r.width/2)
}
let rotated=false,drag=null
function initialize(){
 face()
 const knob=$('.knob')
 knob.onpointerdown=e=>{
  rotated=false
  drag={angle:angleAt(e),x:e.clientX,y:e.clientY}
  knob.setPointerCapture(e.pointerId)
 }
 knob.onpointermove=e=>{
  if(!drag)return
  const a=angleAt(e),delta=Math.atan2(Math.sin(a-drag.angle),Math.cos(a-drag.angle))
  const n=Math.trunc(delta*30/Math.PI)
  if(n&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>2){
   drag={angle:a,x:e.clientX,y:e.clientY}
   rotated=true;spin(clamp(n,-8,8))
  }
 }
 knob.onlostpointercapture=()=>drag=null
 knob.addEventListener('wheel',e=>{e.preventDefault();spin(e.deltaY>0?-1:1)},{passive:false})
 id('chart').addEventListener('click',pointClick)

 document.addEventListener('input',e=>{if(e.target.dataset.field)sliderInput(e.target)})
 document.addEventListener('change',e=>{if(e.target.dataset.field)render()})
 id('reader').addEventListener('click',e=>{if(e.target===id('reader'))id('reader').close()})
 id('ask').addEventListener('cancel',()=>{confirmFn=null})
 new ResizeObserver(draw).observe(id('lcd'))
 freshDemo();render();requestAnimationFrame(animate)
}
initialize()
