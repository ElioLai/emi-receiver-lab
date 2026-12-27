let s=cfgDefault(),scanCfg,trace=[],list=[],results=[],selected=0
let phase='demo',menu='meas',pane='',edit=null,traceNum=0
let fraction=0,startAt=0,cycleMs=4800,passes=0,continuous=false,frameTime=0
let queue=[],pending=null,auto=false,measureStart=0,measureDuration=0
let rotation=0,barPeak={},barLast=null,barKey='',lastConfig=null,prevEntry=null
let practice='guide',chapter='scan',levelPage=0,lab='site'
let expanded=false,localHelp=false,keyboard=false
let historyStack=[],redoStack=[],changes=[],path=[],reported=false
let noticeTimer,confirmFn=null
const isScanning=()=>phase==='scan'||phase==='hold'
const inFinal=()=>['final','auto','read','pause'].includes(phase)
const canAnalyze=()=>trace.length>0&&!isScanning()&&!inFinal()
const modeNames={meas:'Meas',config:'Meas Config',freq:'Freq',step:'Stepsize',span:'Span',bw:'Bandwidth',sweep:'Sweep',trace:'Trace',traceMode:'Trace',mkr:'Marker',to:'Marker To',amp:'Amplitude',det:'Detector',lines:'Lines',disp:'Display',scan:'Scan',hold:'Scan',final:'Final Meas',input:'Input',trig:'Trigger',home:'Receiver'}
function normalMenu(){
 return isScanning()?phase:inFinal()?'final':'meas'
}
function setMenu(k){menu=k;pane='';edit=null;keyboard=false}
function softkeys(){
 const avail=(k,on)=>on?k:'~'+k
 const pair=(key,txt,on)=>[key,txt,on]
 const go=(k,name)=>[k,name,true,'more']
 switch(menu){
 case 'meas':return [
  ['e:rx','Receiver<br>Frequency'],go('m:det','Bargraph<br>Detector'),['e:mtBar','Meas Time'],['~Demod','Demod ▸'],
  ['add','Add to<br>Peak List'],pair('both','Bargraph +<br>Scan',s.view==='both'),['~IF','Bargraph +<br>IF Analysis'],
  go('m:disp','More Display<br>Options'),['auto:over','Test<br>Automation']]
 case 'home':return [['FREQ','Frequency'],['AMPT','Amplitude'],['BW','Bandwidth'],['SWEEP','Sweep'],['TRACE','Trace'],['MKR','Marker'],['MEAS','Meas'],['MEAS CONFIG','Meas Config'],['LINES','Lines']]
 case 'freq':return [['e:rx','Receiver<br>Frequency'],go('m:step','Stepsize'),null,['e:start','Start'],['e:stop','Stop'],null,['~IF','Signal<br>Track ▸']]
 case 'step':return [pair('t:Coarse','Auto<br>Coarse',s.tune==='Coarse'),pair('t:Fine','Auto<br>Fine',s.tune==='Fine'),pair('e:rxStep','Stepsize<br>Manual',s.tune==='Manual'),null,null,null,null,null,['m:freq','↑ Up']]
 case 'span':return [['~IF','IF Span<br>Manual'],null,['~IF','Full Span'],['~IF','Last Span']]
 case 'bw':return [['e:rbw','Res BW<br>Manual'],pair('rb:120','120 kHz',s.rbw===120),pair('rb:9','9 kHz',s.rbw===9),null,pair('uncouple','CISPR RBW<br>Uncoupled',!s.rxCoupled),['~filter','Filter Type ▸'],null,['~IF','IF Analysis<br>RBW']]
 case 'sweep':return [['RUN CONT','Run<br>Continuous'],['RUN SINGLE','Run Single'],null,['auto:table','Edit Scan<br>Table'],pair('linear','Freq Axis<br>'+(s.linear?'Lin':'Log'),s.linear),['~fixed','Fixed<br>Frequency'],null,null,['auto:over','Test<br>Automation']]
 case 'amp':return [['e:att','RF Atten<br>Manual'],pair('preamp','Preamp<br>'+(s.preamp?'On':'Off'),s.preamp),null,['~unit','Unit ▸'],['e:range','Grid Range'],['e:min','Grid Min<br>Level'],null,null,['~input','Input<br>50Ω']]
 case 'lines':return [pair('assigned','Select<br>Limit Line',s.assigned),pair('limit','Limit Check<br>'+(s.check?'On':'Off'),s.check),null,['e:ref','DEMO Level'],null,null,null,null,['auto:search','Peak<br>Search']]
 case 'input':return [pair('rf:1','RF Input 1',s.rf===1),pair('rf:2','RF Input 2',s.rf===2),null,null,['~input','Transducer']]
 case 'trig':return [pair('~trig','Free Run',true),['~trig','External'],['~trig','Video']]
 case 'disp':return [pair('view:bar','Bargraph',s.view!=='scan'),pair('view:scan','Scan',s.view!=='bar'),['~IF','IF Analysis'],['~spectro','Spectrogram'],null,null,null,null,['m:meas','↑ Up']]
 case 'config':return [pair('barCont','Continuous<br>Bargraph',s.barRun),pair('barOnce','Single<br>Bargraph',!s.barRun),pair('barHold','Bargraph<br>Maxhold',s.maxhold),['maxReset','Maxhold<br>Reset'],null,null,null,null,['auto:over','Test<br>Automation']]
 case 'det':return [...['pk','qp','av'].map(k=>pair('bar:'+k,names[k],s.bars.includes(k))),['~ca','CISPR<br>Average'],['~rms','RMS'],null,['~couple','Couple to<br>Scan Trace'],null,['m:meas','↑ Up']]
 case 'trace':return [['trace:0','Trace 1 ▸'],['trace:1','Trace 2 ▸'],['~trace','Trace 3 ▸'],null,null,null,['traceExport','ASCII Trace<br>Export'],null,['auto:traces','Trace /<br>Final Meas']]
 case 'traceMode':return [pair('tm:ClrW','Clear Write',s.mode[traceNum]==='ClrW'),pair('tm:MaxH','Max Hold',s.mode[traceNum]==='MaxH'),null,['auto:traces','Scan<br>Detector'],['auto:traces','Final Meas<br>Detector'],null,null,null,['m:trace','↑ Up']]
 case 'mkr':return [pair('marker','Marker 1',s.marker),['mtrace','Marker to<br>Trace '+(s.mtrace+1)],null,['tune','Tune to<br>Marker'],pair('track','Marker<br>Track',s.track),['mkstep','Marker to<br>Stepsize'],null,null,['off','All Marker<br>Off']]
 case 'to':return [['marker','Select<br>Marker (1)'],['peak','Peak'],['next','Next Peak'],['modeNext','Next Mode<br>'+({'<':'&lt;','>':'&gt;',abs:'abs'}[s.nextMode])],null,['e:excursion','Peak<br>Excursion'],null,null,['MKR','Marker']]
 case 'scan':return [['hold','Hold Scan'],null,null,null,null,null,null,null,['stop','Stop Scan']]
 case 'hold':return [['resume','Continue<br>at Hold'],['rec','Continue at<br>Rec Freq'],['~frame','Continue<br>at Frame'],null,['e:rx','Receiver<br>Frequency'],null,null,null,['stop','Stop Scan']]
 case 'final':return [
  [avail('holdFinal',phase==='auto'||phase==='read'),'Hold Final<br>Meas'],
  pair('selectAuto','Automatic<br>Final',auto),pair('selectInt','Interactive<br>Final',!auto),null,
  [avail('skip',!auto&&phase!=='read'),'Skip<br>Frequency'],[avail('getmax',!auto&&phase!=='read'),'Get<br>Maxhold'],
  [avail('measure',phase==='final'||phase==='pause'),'Measure'],null,['abort','Stop Final<br>Meas']]
 default:return []
 }
}
function menuView(){
 const items=softkeys()
 const key=(v,n)=>{
  if(!v)return '<div class="blank"></div>'
  const [k,title,active,kind]=v
  const cl=k.startsWith('~')?'inactive':k==='e:'+edit?.key?'dialogOpen':active&&!kind?'selected':''
  return btn(k,title,cl+' '+(kind||''),'aria-label="'+title.replaceAll('<br>',' ').replace(' ▸','')+'"')
 }
 id('menu').innerHTML=btn('menuTop',modeNames[menu]+(menu==='traceMode'?' '+(traceNum+1):''),'menuTitle')+Array.from({length:9},(_,i)=>key(items[i],i)).join('')
}
function currentBars(){
 const k=JSON.stringify([s.rx,s.site,s.rbw,s.mtBar,s.att,s.preamp,s.barRun])
 if(!barLast||(s.barRun&&k!==barKey)){
  barLast=live();barKey=k
  for(let d of s.bars)barPeak[d]=Math.max(barLast[d],barPeak[d]??-Infinity)
 }
 return barLast
}
function channels(){
 const u=unit(),l=currentBars(),showScan=s.view!=='bar'
 $('.lcd-main').classList.toggle('bigBars',!showScan)
 id('bars').classList.toggle('hide',s.view==='scan')
 id('scan').classList.toggle('hide',!showScan)
 const rbwFine=s.rbw!==120&&!s.rxCoupled?'*':''
 id('info').innerHTML=`<div class="channel"><b>Receiver</b><span>${inFinal()?'Final · '+(results.length+1)+' / '+list.length:!s.barRun?'SGL · HELD':''}</span>
 ${btn('MODE','▾')}</div>
 <div class="spec"><strong>${s.correction?'RE SIM':'RF SIM'}</strong>${btn('BW','<strong>RBW</strong> '+s.rbw+' kHz'+rbwFine)}${btn('e:mtBar','<strong>MT</strong> '+s.mtBar+' ms')}<span>${s.correction?'AF + Cable − Gain':'Input level'}</span></div>
 <div class="spec">${btn('INPUT/OUTPUT','<strong>Input</strong> '+s.rf+' DC <em>●</em>')}${btn('AMPT','<strong>Att</strong> '+s.att+' dB')}<span><strong>Preamp</strong> ${s.preamp?'On':'Off'}</span>${btn('auto:table','<strong>Step</strong> '+str(spacing(scanCfg),1)+' kHz')}</div>`
 const meter=v=>clamp((display(v)-s.min)*100/s.range,0,100)
 id('bars').innerHTML=`<div class="level"><span>Level</span><span>${u}</span>${btn('e:rx','Frequency <strong>'+mhz(s.rx)+'</strong>')}</div>`+
 s.bars.map(k=>`<div class="bar" style="color:${colors[k]}"><span>${btn('m:det',names[k])}</span><b>${str(display(l[k]))}</b><div class="meter"><i style="width:${meter(l[k])}%"></i>
 ${s.maxhold?'<u style="left:'+meter(barPeak[k]??l[k])+'%"></u>':''}<b>${Array.from({length:5},(_,i)=>'<span>'+str(s.min+i*s.range/4,0)+'</span>').join('')}</b></div></div>`).join('')
 id('tracehead').innerHTML='Scan '+scanCfg.scan.map((d,i)=>d==='off'?'':`<span><b style="color:${trColors[i]}">●</b> ${i+1}${tags[d]} ${scanCfg.mode[i]}</span>`).join('')+
 `<small>${scanCfg.bw} kHz　${scanCfg.mt} ms　${npts(scanCfg)} pts</small>`
 id('axis').innerHTML=`<span>Start ${mhz(scanCfg.start,2)}</span><span>${s.linear?'Lin':'Log'}</span><span>Stop ${mhz(scanCfg.stop,2)}</span>`
}
function stateLine(){
 const txt={demo:'Measuring…',idle:trace.length?'Scan complete':'No data',scan:'Scanning…',hold:'Hold Scan',read:'Measuring…',auto:'Auto Final',pause:'Final on hold',final:'Ready · Measure'}[phase]
 const detail=isScanning()?mhz(unprojectLinear(fraction),3):inFinal()?mhz(s.rx,4):list.length?'Peak List · '+list.length:''
 id('status').innerHTML=`<b>SIM</b> ${detail}<span>${txt}</span><div><i></i></div><time>${phase==='scan'?passes+1+'/'+(continuous?'∞':s.count):'LOCAL'}</time>`
}
function unprojectLinear(v){return scanCfg.start+(scanCfg.stop-scanCfg.start)*v}
function progressView(){
 const v=phase==='read'?clamp((performance.now()-measureStart)/measureDuration,0,1):inFinal()?results.length/Math.max(1,list.length):fraction
 const el=$('#status i');if(el)el.style.width=(100*v)+'%'
}
function draw(){
 const cv=id('chart'),w=cv.clientWidth,h=cv.clientHeight
 if(w<50||h<28)return
 const d=Math.min(2.5,Math.max(1.6,window.devicePixelRatio)),ctx=cv.getContext('2d')
 if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0)
 ctx.fillStyle='#020203';ctx.fillRect(0,0,w,h)
 const font=Math.max(9,w*.0233),Y=v=>h-2-(h-6)*(display(v)-s.min)/s.range,X=x=>project(x)*(w-2)+1
 const txt=(msg,x,y,color,align='left',bold=false)=>{
  ctx.fillStyle=color;ctx.font=(bold?'600 ':'')+font+'px Arial';ctx.textAlign=align
  ctx.fillText(msg,x,y)
 }
 function line(x,y,a,b,c){
  ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
 }
 ctx.lineWidth=.68
 for(let i=1;i<8;i++){
  let v=s.min+s.range*i/8,y=h-2-(h-6)*i/8
  line(0,y,w,y,'#555860')
  if(y>font*3&&(!s.assigned||!s.correction||Math.abs(y-Y(s.ref))>font*1.25))txt(str(v,0),3,y-2,'#adadb3')
 }
 for(let i=1;i<20;i++){
  let x=(w-2)*i/20
  if(i%2)ctx.setLineDash([2,3])
  line(x,0,x,h,i%2?'#363a44':'#595e66')
  ctx.setLineDash([])
 }
 const yref=Y(s.ref)
 if(s.assigned&&s.correction){
  line(0,yref,w,yref,'#e53940')
  txt('DEMO '+s.ref,3,yref-3,'#ff5757')
 }
 const end=isScanning()?Math.floor(fraction*trace.length):trace.length
 function curve(t,n,c){
  if(n<1||scanCfg.scan[t]==='off')return
  ctx.strokeStyle=c;ctx.lineWidth=.92;ctx.beginPath()
  for(let i=0;i<n;i++)ctx.lineTo(X(trace[i].x),Y(trace[i].y[t]))
  ctx.stroke()
 }
 for(const t of [1,0]){
  if(phase==='demo')curve(t,trace.length,t?'#295491':'#ad9925')
  curve(t,phase==='demo'?Math.floor(fraction*end):end,trColors[t])
 }
 if(isScanning()||phase==='demo'){
  const px=X(unprojectLinear(fraction))
  line(px,0,px,h,'#bfffff9c')
 }
 if(!trace.length){txt('RUN SINGLE',w/2,h*.52,'#ddd','center',true);return}
 if(s.symbols&&list.length){
  ctx.lineWidth=1.5
  for(const v of list){
   let x=X(v.x),y=Y(v.v)
   line(x-3,y,x+3,y,'#ff2829');line(x,y-3,x,y+3,'#ff2829')
  }
 }
 if(s.kind==='Subranges'&&list.length)for(let i=1;i<s.bands;i++){
  let x=X(unprojectLinear(i/s.bands))
  line(x,0,x,h,'#00c9df77')
 }
 ctx.fillStyle='#0009';ctx.fillRect(0,0,w*.39,font*2.8)
 txt(s.correction?(s.assigned?'Line  DEMO   '+(s.check?'ON':'OFF'):'Limit line off'):'RF input · uncorrected',5,font*1.03,'#459edf','left',true)
 txt(unit()+'   '+(s.correction?'+8 dB*':''),5,font*2.23,'#459edf')
 const mk=pointAt(s.m)
 if(s.marker&&mk&&Number.isFinite(mk.y[s.mtrace])&&(!isScanning()||mk.x<=unprojectLinear(fraction))){
  const x=X(mk.x),y=Y(mk.y[s.mtrace]),cy='#4cffff'
  ctx.fillStyle='#000b';ctx.fillRect(w*.60,0,w*.4,font*2.7)
  txt('M1['+(s.mtrace+1)+']     '+str(display(mk.y[s.mtrace]))+' '+unit(),w-5,font*1.02,cy,'right',true)
  txt(mhz(mk.x),w-5,font*2.26,cy,'right',true)
  ctx.fillStyle=cy;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y-8);ctx.lineTo(x+4,y-8);ctx.fill()
  txt('M1',clamp(x,10,w-12),y-11,cy,'center',true)
 }
 if(project(s.rx)>=0&&project(s.rx)<=1){
  let x=X(s.rx)
  line(x,0,x,h,'#0bcac8a6')
  txt('TF',clamp(x,10,w-10),h-4,'#57c7c8','center')
 }
}

