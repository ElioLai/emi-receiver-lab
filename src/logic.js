const numericFields={
 rx:['Receiver Frequency','MHz',30,130],m:['Marker 1','MHz',30,130],insert:['Insert Frequency','MHz',30,130],
 start:['Start Frequency','MHz',30,129.999],stop:['Stop Frequency','MHz',30.001,130],
 step:['Step Size','kHz',1,1000],rxStep:['Stepsize Manual','kHz',.01,10000],
 bw:['Res BW / Scan','kHz',9,120],rbw:['Res BW Manual','kHz',9,120],
 mt:['Meas Time / Scan','ms',.01,1000],mtBar:['Meas Time / Bargraph','ms',.01,5000],
 finalTime:['Final Measurement Time','ms',.01,5000],att:['RF Atten Manual','dB',0,40],
 min:['Grid Min Level','dB',-20,30],range:['Grid Range','dB',40,120],ref:['DEMO Line','dBµV/m',20,75],
 excursion:['Peak Excursion','dB',1,40],margin:['Margin','dB',0,30],numPeaks:['No. of Peaks','',1,32],
 bands:['No. of Subranges','',1,20],perBand:['Peaks per Subrange','',1,10],count:['Scan Count','',1,10]
}
function unitOptions(k){
 const unit=numericFields[k][1]
 return unit==='MHz'||unit==='kHz'?unitKeys:unit==='ms'?['s','ms','µs','ns']:[]
}
function editorView(){
 let el=id('editor')
 if(!edit){
  el.innerHTML=keyboard?`<div class="titlebar">Keys ${btn('Keyboard','×')}</div><p>${T('点一个数值字段启动数字输入。','Select a numeric field to start entry.')}</p>`:''
  return
 }
 const {key:k,buf,error}=edit
 const [name,u]=numericFields[k],units=unitOptions(k)
 const x=k==='insert'?s.rx:s[k]
 const base=u==='MHz'?mhz(x):x+' '+u
 const prompt=error||T('输入数字后按单位键。ESC 取消。','Type digits, then the unit. ESC cancels.')
 el.innerHTML=`<div class="titlebar">${name}${btn('ESC','×')}</div><div class="digits">${buf?'<strong>'+buf+'▏</strong>':'<b>'+base+'</b>'}<span>${u}</span></div>
 <p class="${error?'err':''}">${prompt}</p>
 ${keyboard?[['7','8','9','BACKSPACE'],['4','5','6','ESC'],['1','2','3','ENTER'],['0','.','−']].map(arr=>'<div class="r">'+arr.map(d=>btn(d,d==='BACKSPACE'?'←':d)).join('')+'</div>').join(''):''}
 <div class="r">${units.map((v,i)=>btn(unitKeys[i],v)).join('')}${btn('ENTER','ENTER')}</div>`
}
function begin(k){
 if(k==='insert'&&!canAnalyze())return notify(T('请先完成预扫。','Finish a scan first.'))
 if(inFinal()&&!['rx','mtBar','rxStep'].includes(k))return notify(T('精测时仅调整当前调谐和电平条。','Only tuning and bargraph entries are available in a final run.'))
 if(k==='step'&&s.stepMode!=='LIN')return explain('step')
 edit={key:k,buf:'',error:'',old:s[k]}
 if(k==='m'){s.marker=true;mark(s.m)}
}
function remember(){
 if(inFinal()||isScanning())return
 historyStack.push({config:structuredClone(s),items:list.slice(),data:results.slice(),selected})
 if(historyStack.length>45)historyStack.shift()
 redoStack.length=0
}
function undo(redo=false){
 if(inFinal()||isScanning())return notify(T('请先结束当前测量。','Finish this run first.'))
 const a=redo?redoStack:historyStack,b=redo?historyStack:redoStack
 if(!a.length)return notify(T('没有可恢复的设置。','No earlier setting.'))
 b.push({config:s,items:list.slice(),data:results.slice(),selected})
 const snap=a.pop()
 s=structuredClone(snap.config);list=snap.items.slice();results=snap.data.slice();selected=snap.selected
 edit=null;barLast=null
}
function acceptable(k,v){
 const [name,u,a,b]=numericFields[k]
 if(!Number.isFinite(v)||v<a||v>b)return T('练习范围 ','Training range ')+a+' … '+b+' '+u
 if(u===''&&!Number.isInteger(v))return T('请用整数。','Enter a whole number.')
 if(['m','insert'].includes(k)&&(v<scanCfg.start||v>scanCfg.stop))return T('超出已扫范围。','Outside the scanned range.')
 if((k==='start'&&v>=s.stop)||(k==='stop'&&v<=s.start))return 'Start < Stop'
 if(npts({...s,[k]:v})>maxPointCount)return T('超过 45000 点，请缩小范围或增大步进。','Over 45000 points. Narrow range or increase step.')
 if(inFinal()&&k==='rx'&&Math.abs(v-queue[0].x)>.500001)return T('本练习仅允许在当前候选点 ±500 kHz 内微调。','Training fine-tune range is ±500 kHz around this entry.')
 if(k==='rbw'&&v!==120&&s.rxCoupled&&s.bars.includes('qp'))return T('QP 频段耦合开启。先核对 CISPR RBW Uncoupled。','QP coupling enabled. Check CISPR RBW Uncoupled.')
 return ''
}
function setValue(k,val,fromDial=false){
 let v=round(val)
 const error=acceptable(k,v)
 if(error){if(edit)edit.error=error;else notify(error);return false}
 if(['rbw','bw'].includes(k)&&v!==120&&v!==9){
  v=120;notify(T('本课使用 9 和 120 kHz 两档，已上取至 120 kHz。','The exercise uses 9 and 120 kHz. Rounded up to 120 kHz.'))
 }
 if(k==='insert'){manualPeak(v);return true}
 if(fromDial&&edit)edit.buf=edit.error=''
 if(s[k]!==v){
  remember()
  prevEntry={k,v:s[k]}
 }
 if(k==='m'){mark(v);return true}
 s[k]=v
 if(k==='rxStep')s.tune='Manual'
 if(k==='rx')changes.push('rxSet')
 if(['mtBar','finalTime','mt'].includes(k))chapter='timing'
 if(['bw','step','start','stop'].includes(k))chapter='scan'
 if(k==='rbw')chapter='bandwidth'
 return true
}
function numericPress(k){
 if(!edit){
  if(k==='ESC'){closeLayer();return}
  if(k==='BACKSPACE'&&prevEntry){let {k:field,v}=prevEntry;setValue(field,v);return}
  if(k==='ENTER'){if(pane==='list'&&list[selected]){mark(list[selected].x);notify(T('已标记此行，接收机频率未自动改变。','Row marked. Tuning follows only with tracking.'))}return}
  if(pane||unitKeys.includes(k))return notify(T('先选择要编辑的字段。','Select an input field first.'))
  begin('rx')
 }
 if(!edit)return
 const key=edit.key
 edit.error=''
 if(k==='ESC'){edit=null;keyboard=false;return}
 if(k==='BACKSPACE'){edit.buf=edit.buf.slice(0,-1);return}
 if(k==='−'){edit.buf=edit.buf.startsWith('-')?edit.buf.slice(1):'-'+edit.buf;return}
 if(k==='.'||/^[0-9]$/.test(k)){
  if(k==='.'&&edit.buf.includes('.'))return
  if(edit.buf.length<13)edit.buf+=k
  return
 }
 if(!edit.buf){
  if(k==='ENTER'&&key==='insert')manualPeak(s.rx)
  edit=null;keyboard=false;return
 }
 const unit=numericFields[key][1],ix=unitKeys.indexOf(k)
 const fac=unit==='MHz'?[1000,1,.001,.000001]:unit==='kHz'?[1000000,1000,1,.001]:unit==='ms'?[1000,1,.001,.000001]:null
 const val=Number(edit.buf)*(fac?fac[ix<0?3:ix]:1)
 if(setValue(key,val)){
  if(key==='rx'&&ix===1)changes.push('MHz')
  edit=null;keyboard=false
 }else if(edit&&k==='ENTER'&&fac)edit.error+=T('　ENTER 按最小单位提交。',' ENTER uses the smallest unit.')
}
function spin(n,cursor=false){
 if(!n)return
 if(!cursor){rotation+=n*12;$('.knob').style.transform='rotate('+rotation+'deg)'}
 if(!edit&&pane){
  if(pane==='list'||pane==='results'){
   const arr=pane==='list'?list:results
   selected=clamp(selected+n,0,Math.max(0,arr.length-1))
  }else if(tabs.includes(pane))openTab(tabs[(tabs.indexOf(pane)+n+tabs.length*20)%tabs.length])
  render()
  return
 }
 const k=edit?.key??((menu==='mkr'||menu==='to')&&s.marker?'m':'rx')
 if(['auto','read'].includes(phase))return
 let inc=1
 if(k==='rx')inc=tuneStep(cursor)
 else if(k==='m')inc=spacing(scanCfg)/1000
 else if(k==='start'||k==='stop'||k==='insert')inc=cursor?1:.01
 else if(['bw','rbw'].includes(k))inc=111
 else if(k==='mt'||k==='mtBar'||k==='finalTime')inc=cursor?10:1
 else if(cursor&&['step','rxStep'].includes(k))inc=10
 let v=(k==='insert'?s.rx:s[k])+inc*n
 if(k==='insert'){
  const initial=edit.buf?+edit.buf:s.rx
  edit.buf=String(round(initial+n*inc));editorView();return
 }
 setValue(k,v,true)
 if(!edit&&k==='rx')menu=inFinal()?'final':'freq'
 if(k==='rx'||k==='m')changes.push('dial')
 render()
}
function mark(x){
 const p=pointAt(x)
 if(!p)return
 s.marker=true;s.m=p.x
 if(s.track)s.rx=s.m
}
function moveMarker(next=false){
 if(!canAnalyze())return notify(T('请先完成预扫。','Finish a scan first.'))
 const pts=candidates(s.mtrace)
 let target=pts[0]
 if(next){
  let active=pointAt(s.m)
  if(s.nextMode==='abs'){
   const ix=pts.findIndex(v=>samePoint(v.x,active.x))
   target=ix<0?pts.find(v=>v.v<active.y[s.mtrace]):pts[ix+1]
  }else target=pts.filter(v=>s.nextMode==='<'?v.x<s.m:v.x>s.m).sort((a,b)=>Math.abs(a.x-s.m)-Math.abs(b.x-s.m))[0]
 }
 if(!target)return notify(T('该方向未找到更多峰。','No more peaks in this direction.'))
 remember();mark(target.x);changes.push('found');chapter='marker'
}
function manualPeak(x){
 if(!canAnalyze())return notify(T('先完成一轮扫描。','Complete a scan first.'))
 if(x<scanCfg.start||x>scanCfg.stop)return notify(T('当前调谐超出扫描范围。','Receiver frequency is outside the scan range.'))
 const i=list.findIndex(r=>samePoint(r.x,x))
 if(i>=0){selected=i;notify(T('该频点已在列表中。','Already in the list.'));return}
 remember()
 list.push({x,v:pointAt(x).y[0],t:0,manual:true})
 results=[];selected=list.length-1;changes.push('manual')
 notify(T('已加入接收机频率 ','Added frequency ')+mhz(x,5)+T('，预扫值取最近采样点。','. Level uses the nearest scan sample.'))
}
function searchPeaks(show=true){
 if(!canAnalyze())return notify(T('先完成一轮预扫描。','Run a complete prescan first.'))
 remember()
 list=reduced();results=[];selected=0;changes.push('reduced');chapter='selection'
 if(show)openTab('list')
 if(!list.length)notify(T('没有入选点，请检查余量、扫描覆盖和峰值条件。','No peaks. Check margin, coverage and excursion.'))
}
function freshDemo(){
 trial=null;s=cfgDefault();scanCfg=structuredClone(s);trace=sample(scanCfg)
 list=[];results=[];selected=0;queue=[];pending=null
 phase='demo';menu='meas';pane='';edit=null;keyboard=false;traceNum=0
 fraction=.17;cycleMs=5400;startAt=performance.now()-fraction*cycleMs
 passes=0;barPeak={};barLast=null;rotation=0;prevEntry=null
 historyStack=[];redoStack=[];changes=[];path=[];chapter='scan';reported=false
 s.m=pointAt(s.m).x;lab='site';localHelp=false
 $('.knob').style.transform='rotate(0deg)'
}
function newSweep(){
 scanCfg=structuredClone(s)
 let points=sample(scanCfg)
 if(passes&&trace.length===points.length){
  for(let i=0;i<points.length;i++)for(let j=0;j<2;j++){
   if(scanCfg.mode[j]==='MaxH')points[i].y[j]=Math.max(trace[i].y[j],points[i].y[j])
  }
 }
 trace=points
 // Accelerate long lab runs while keeping the effect of point count and dwell visible.
 cycleMs=clamp(800+Math.sqrt(trace.length*s.mt)*42,1250,7700)
 fraction=0;startAt=performance.now();phase='scan'
}
function run(cont){
 if(inFinal())return notify(T('先完成或停止精测。','Finish or stop the final run first.'))
 if(npts(s)>maxPointCount||npts(s)<3)return notify(T('本练习每次扫描需 3–45000 点。','Use 3 to 45000 samples per scan.'))
 continuous=cont;passes=0;results=[];list=[];selected=0
 historyStack=[];redoStack=[];barPeak={};prevEntry=null
 changes=[];reported=false;chapter='scan'
 if(s.view==='bar')s.view='both'
 if(s.scan[s.mtrace]==='off')s.mtrace=0
 setMenu('scan');newSweep()
 mark(clamp(s.m,s.start,s.stop))
}
function finishSweep(){
 passes++
 if(continuous||passes<scanCfg.count){newSweep();render();return}
 phase='idle';fraction=1
 setMenu('meas');changes.push('scanned')
 if(scanCfg.includePeak)searchPeaks(!scanCfg.includeFinal)
 if(scanCfg.includeFinal&&list.length)startFinal()
 render()
}
function openTab(k){
 if(isScanning()||inFinal()){notify(T('先结束当前测量，再编辑测试序列。','Finish this run before editing Test Automation.'));return}
 if(k!==pane)selected=0
 pane=k;edit=null;keyboard=false
 if(k==='table')chapter='scan'
 if(k==='search'||k==='list')chapter='selection'
 if(k==='traces')chapter='timing'
 if(k==='results')chapter='report'
}
function closeLayer(){
 if(edit){edit=null;keyboard=false}
 else if(keyboard)keyboard=false
 else if(pane)pane=''
 else if(menu==='step')menu='freq'
 else if(menu==='traceMode')menu='trace'
 else menu=normalMenu()
}
function startFinal(){
 if(!list.length)return notify(T('Peak List 为空。先进行 Peak Search 或手动添加。','Peak List empty. Search or add a frequency first.'))
 if(!canAnalyze())return
 if(s.final[0]==='off')return notify(T('本课候选点来自 Trace 1，请先选择它的精测检波器。','Select a final detector for Trace 1, the candidate source.'))
 if(s.scan.some((v,i)=>scanCfg.scan[i]!==v))return notify(T('已调整扫描检波器，请重扫后再精测。','Rescan after changing scan detectors.'))
 results=[];queue=list.slice();auto=!s.interactive;changes.push('finalStarted')
 historyStack=[];redoStack=[];barLast=null;s.barRun=true
 s.view='both';s.mtrace=0;s.marker=true;s.maxhold=false
 s.rbw=scanCfg.bw
 if(s.final.includes('qp')&&s.rxCoupled)s.rbw=120
 s.bars=[...new Set(s.final.filter(d=>d!=='off'))]
 lab='site';chapter='maximize';nextFinal()
}
function nextFinal(){
 pending=null
 if(!queue.length){
  phase='idle';selected=0;menu='meas';openTab('results')
  changes.push('finished');chapter='report';lab='results';reported=true
  return
 }
 setMenu('final');s.rx=queue[0].x;s.m=pointAt(s.rx).x
 phase=auto?'auto':'final'
 barPeak={};barLast=null;measureStart=performance.now()
}
function measure(){
 if(!queue.length||phase==='read')return
 const q=queue[0]
 pending={kind:'measure',orig:q.x,pre:q.v,x:s.rx,reading:live(s.finalTime),detectors:s.final.slice(),time:s.finalTime,bw:s.rbw,site:{...s.site}}
 measureStart=performance.now();measureDuration=clamp(s.finalTime,260,2800);phase='read'
 setMenu('final')
}
function finishPoint(kind){
 const q=queue.shift()
 results.push(kind==='measure'?pending:{kind,x:q.x,v:q.v,orig:q.x,pre:q.v})
 changes.push(kind)
 nextFinal()
}
function animate(now){
 const visible=!document.hidden
 if(now-frameTime>48&&visible){
  frameTime=now
  if(phase==='scan'||phase==='demo'){
   fraction=clamp((now-startAt)/cycleMs,0,1)
   if(fraction>=1){
    if(phase==='demo'){fraction=0;startAt=now}
    else finishSweep()
   }
   if(!pane)draw()
   if(phase==='scan')stateLine()
   progressView()
  }else if(phase==='auto'&&now-measureStart>680){measure();render()}
  else if(phase==='read'){
   progressView()
   if(now-measureStart>=measureDuration){finishPoint('measure');render()}
  }
 }
 requestAnimationFrame(animate)
}

function exportData(type){
 let rows=[],header=['EMI Lab educational data only','SIM','No compliance verdict']
 const u=unit()
 if(type==='trace'){
  rows=[['Frequency MHz',...scanCfg.scan.map((d,i)=>'T'+(i+1)+' '+names[d]+' '+u)],...trace.map(p=>[str(p.x,7),...p.y.map(v=>Number.isFinite(v)?str(display(v)):'')])]
 }else if(type==='list'){
  rows=[['MHz','Level '+u,'Source','Delta dB'],...list.map(p=>[str(p.x,7),str(display(p.v)),p.manual?'Manual / nearest sample':names[scanCfg.scan[0]],useLimit()?str(p.v-s.ref):''])]
 }else{
  rows=[['Prescan MHz','Prescan '+u,'Tuned MHz','Source','Detector','Level '+u,'DEMO dBuV/m','Level minus DEMO dB','Final time ms','RBW kHz','Azimuth deg','Height m','Pol','Pulse rate Hz','Phase','Scan time ms','Scan step kHz','Scan RBW kHz','Antenna + cable - gain dB']]
  for(const r of results){
   if(r.kind!=='measure'){rows.push([r.orig,str(display(r.pre)),r.x,r.kind==='skip'?'Skipped':'Prescan only']);continue}
   for(const d of r.detectors)if(d!=='off')rows.push([str(r.orig,7),str(display(r.pre)),str(r.x,7),'Simulated final',names[d],str(display(r.reading[d])),useLimit()?s.ref:'',useLimit()?str(r.reading[d]-s.ref):'',r.time,r.bw,r.site.az,r.site.h,r.site.v?'V':'H',r.site.hz,r.site.delay?'Half cycle':'Aligned',scanCfg.mt,spacing(scanCfg),scanCfg.bw,factor])
  }
 }
 if(rows.length===1)return notify(T('暂无可导出的记录。','Nothing to export yet.'))
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+[header,...rows].map(row=>row.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 a.download='EMI-Lab-'+type+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function displayReset(){
 barLast=null;barPeak={}
}
function command(k){
 const [op,a,b]=k.split(':')
 if(op==='e'){begin(a);return}
 if(op==='m'){setMenu(a);return}
 if(op==='auto'){openTab(a);return}
 if(op==='read'){learn(a);return}
 if(op.startsWith('~'))return explain(op.slice(1))
 if(op==='site'){siteAction(a);return}
 
 if(op==='lab'){lab=a;return}
 if(op==='practice'){practice=a;return}
 if(op==='review'){pane='';lab='results';return}
 if(op==='row'){
  selected=+a
  if(pane==='list')mark(list[selected].x)
  return
 }
 switch(k){
 case 'PRESET':
  ask(T('重新载入教学预设？','Restore training preset?'),T('将清空本轮选点、记录与撤销历史。实际实验室操作前先按流程保存配置，不要直接复位。','Clears candidates, results and undo history. In a lab, preserve the configuration before resetting.'),freshDemo)
  return
 case 'SAVE/RCL':pane='save';return
 case 'SETUP':pane='setup';return
 case 'PRINT':explain('print');return
 case 'HELP':learn(chapter);return
 case 'MODE':pane='mode';return
 case 'Power':case 'Desktop':case 'USER':case 'AUTO SET':case 'MKR FUNC':case 'RF1':case 'RF2':explain(k);return
 case 'Keyboard':keyboard=!keyboard;return
 case 'DISPLAY':pane='disp';return
 case 'Split':s.view=s.view==='both'?'scan':'both';return
 case 'Focus':if(pane==='list'||pane==='results')closeLayer();else if(!inFinal()&&!isScanning())openTab('list');return
 case 'HOME':setMenu('home');return
 case 'menuTop':case 'measMode':setMenu(normalMenu());return
 case 'FREQ':setMenu('freq');begin('rx');chapter='entry';return
 case 'SPAN':setMenu('span');return
 case 'AMPT':setMenu('amp');chapter='levels';return
 case 'BW':setMenu('bw');chapter='bandwidth';return
 case 'SWEEP':setMenu('sweep');chapter='scan';return
 case 'TRACE':setMenu('trace');chapter='traces';return
 case 'TRIG':setMenu('trig');return
 case 'MEAS':setMenu('meas');chapter='screen';return
 case 'MEAS CONFIG':setMenu('config');return
 case 'LINES':setMenu('lines');chapter='levels';return
 case 'INPUT/OUTPUT':setMenu('input');return
 case 'MKR':setMenu('mkr');chapter='marker';return
 case 'MKR→':setMenu('to');chapter='marker';if(!s.marker)moveMarker();return
 case 'PEAK SEARCH':
  if(tabs.includes(pane)){searchPeaks();return}
  setMenu('to');moveMarker();return
 case 'RUN SINGLE':case 'RUN CONT':run(k==='RUN CONT');return
 case 'hold':if(phase==='scan'){phase='hold';setMenu('hold')}return
 case 'resume':case 'rec':
  if(k==='rec')fraction=clamp((s.rx-scanCfg.start)/(scanCfg.stop-scanCfg.start),0,fraction)
  startAt=performance.now()-fraction*cycleMs;phase='scan';setMenu('scan');return
 case 'stop':
  phase='idle';trace=[];list=[];results=[];fraction=0;setMenu('meas')
  notify(T('本次扫描已丢弃。按 RUN SINGLE 重新扫描。','Scan data discarded. Use RUN SINGLE to restart.'));return
 case 'peak':moveMarker();return
 case 'next':moveMarker(true);return
 case 'off':remember();s.marker=false;return
 case 'marker':if(s.marker&&menu==='mkr'&&edit?.key==='m'){s.marker=false;edit=null}else begin('m');return
 case 'tune':
  if(!s.marker||!trace.length)return notify(T('先打开标记。','Activate a marker first.'))
  setValue('rx',s.m);changes.push('tuned');chapter='marker';return
 case 'track':remember();s.track=!s.track;if(s.track)mark(s.m);return
 case 'mkstep':remember();s.rxStep=s.m*1000;s.tune='Harmonic';return
 case 'modeNext':s.nextMode=rotate(['abs','>','<'],s.nextMode);return
 case 'mtrace':if(scanCfg.scan[1]!=='off')s.mtrace=1-s.mtrace;return
 case 'add':manualPeak(s.rx);return
 case 'uncouple':
  remember();s.rxCoupled=!s.rxCoupled;if(s.rxCoupled&&s.bars.includes('qp'))s.rbw=120;return
 case 'barHold':s.maxhold=!s.maxhold;barPeak={};barLast=null;return
 case 'maxReset':displayReset();return
 case 'barOnce':s.barRun=false;displayReset();return
 case 'barCont':s.barRun=true;displayReset();return
 case 'assigned':pane='lines';return
 case 'assign':case 'unassign':remember();s.assigned=k==='assign';return
 case 'limit':remember();s.check=!s.check;return
 case 'preamp':remember();s.preamp=!s.preamp;return
 case 'inputCycle':s.rf=3-s.rf;return
 case 'linear':s.linear=!s.linear;return
 case 'both':case 'onlyScan':case 'onlyBar':
  s.view=k==='both'?'both':k==='onlyBar'?'bar':'scan';pane='';return
 case 'UNDO':undo();return
 case 'REDO':undo(true);return
 case 'save':lastConfig=structuredClone(s);pane='';notify(T('已在本页保存设置。','Settings saved in this page.'));return
 case 'recall':if(lastConfig){
  s=structuredClone(lastConfig);scanCfg=structuredClone(s);trace=[];historyStack=[];redoStack=[];prevEntry=null
  results=[];list=[];phase='idle';fraction=0;changes=[];displayReset();setMenu('meas')
  notify(T('已载入设置。按 RUN SINGLE 获取新数据。','Recalled. Run a new scan.'))
 }return
 case 'search':searchPeaks();return
 case 'delete':if(list[selected]){remember();list.splice(selected,1);selected=Math.max(0,Math.min(selected,list.length-1));results=[];changes.push('deleted')}return
 case 'sort':
  if(!useLimit())return notify(T('先启用兼容的练习线。','Enable a compatible line first.'))
  remember();list.sort((p,q)=>q.v-p.v);selected=0;return
 case 'runFinal':startFinal();return
 case 'selectAuto':auto=true;phase='auto';measureStart=performance.now();pending=null;return
 case 'selectInt':auto=false;phase='final';pending=null;return
 case 'holdFinal':phase='pause';pending=null;return
 case 'measure':measure();return
 case 'skip':finishPoint('skip');return
 case 'getmax':finishPoint('max');return
 case 'abort':
  ask(T('结束本轮精测？','Stop final measurement?'),T('已收集的本轮精测结果将丢失，预扫候选表保留。','Final readings will be lost. Prescan candidates are kept.'),()=>{
   results=[];queue=[];pending=null;phase='idle';setMenu('meas');openTab('list')
  });return
 case 'export':exportData(pane==='results'?'final':'list');return
 case 'report':exportData('final');return
 case 'traceExport':if(canAnalyze())exportData('trace');else notify(T('需要完整扫描记录。','Finish a scan.'));return
 }
 switch(op){
 case 't':remember();s.tune=a;break
 case 'rb':setValue('rbw',+a);break
 case 'rf':s.rf=+a;notify(T('两端口共用同一合成信号。','Both inputs use the same synthetic signal.'));break
 case 'trace':traceNum=+a;setMenu('traceMode');break
 case 'tm':remember();s.mode[traceNum]=a;break
 case 'mode':case 'scan':case 'final':
  remember();s[op][+a]=b;break
 case 'stepMode':
  if(npts({...s,stepMode:a})>maxPointCount)return notify('Max. 45000 points')
  remember();s.stepMode=a;break
 case 'view':s.view=s.view==='both'?(a==='scan'?'bar':'scan'):s.view===a?a:'both';break
 case 'bar':
  if(s.bars.length===1&&s.bars[0]===a)return notify(T('至少保留一个检波器。','Keep one detector active.'))
  remember();s.bars=s.bars.includes(a)?s.bars.filter(k=>k!==a):[...s.bars,a]
  if(s.bars.includes('qp')&&s.rxCoupled)s.rbw=120
  displayReset();chapter='detectors';break
 case 'gate':
  remember();s['include'+a]=!s['include'+a]
  if(a==='Peak'&&!s.includePeak)s.includeFinal=false
  if(a==='Final'&&s.includeFinal)s.includePeak=true
  break
 case 'kind':remember();s.kind=a;break
 case 'assigned':case 'check':case 'preamp':case 'symbols':case 'interactive':remember();s[op]=a==='1';break
 }
}
function rotate(arr,v){return arr[(arr.indexOf(v)+1)%arr.length]}

