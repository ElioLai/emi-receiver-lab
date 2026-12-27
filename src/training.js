// Training controls deliberately live outside the simulated receiver.
let benchOpen=false,highlight=false,score={},examIndex=0
function nextHint(){
 const ref=()=>inFinal()?'maximize':'screen'
 const hint=(n,title,body,target,topic,route='')=>({n,title,body,target,topic,route})
 if(!s.barRun&&!inFinal()&&pane==='')return hint(1,T('电平条停在上次读数','Bargraph is held'),T('恢复连续读数后再改变频率，观察上方电平。','Resume continuous readings before retuning.'),menu==='config'?'barCont':'MEAS CONFIG','screen','MEAS CONFIG → Continuous Bargraph')
 if(edit){
  const u=numericFields[edit.key][1]
  return hint(null,numericFields[edit.key][0],edit.error||(u==='MHz'?T('按 MHz 完成兆赫输入。ENTER 按 Hz 提交，ESC 取消未提交的数字。','MHz commits megahertz. ENTER uses Hz. ESC cancels typed digits.'):u==='ms'?T('毫秒用面板的 MHz / ms 键确认，秒用 GHz / s。','Use MHz / ms for milliseconds or GHz / s for seconds.'):u==='kHz'?T('用 kHz 键提交，步进和带宽是两个不同的量。','Commit with kHz. Step and bandwidth are distinct.'):T('数字键输入，按 ENTER 确认，按 ESC 取消。','Type a value, then ENTER. ESC cancels.')),unitKeys[unitOptions(edit.key).indexOf(u)]||'ENTER','entry')
 }
 if(phase==='hold')return hint(1,T('从哪里继续扫描？','Where should the scan resume?'),T('Continue at Hold 从暂停点继续。若要重扫前一段，先调低接收频率，再按 Continue at Rec Freq。','Continue at Hold resumes here. Tune lower and use Continue at Rec Freq to repeat a section.'),'resume','scan')
 if(phase==='scan')return hint(1,T('观察扫描光标','Follow the sweep'),T('黄色为第一条迹线，蓝色为第二条。Hold Scan 保留当前进度，Stop Scan 丢弃这一轮。','Yellow is T1, blue is T2. Hold Scan retains progress. Stop Scan discards this run.'),'hold','timing')
 if(phase==='read'||phase==='auto')return hint(6,T('正在逐点精测','Measuring the list'),T('本轮使用 Trace / Final Meas 的时间和检波器。自动模式不会代你调整转台、极化或天线高度。','Detector and time come from Trace / Final Meas. Automatic mode does not adjust site geometry.'),'holdFinal','timing')
 if(phase==='pause')return hint(6,T('精测暂停','Final on hold'),T('可切换为逐点交互，按 Measure 继续。','Select interactive mode for point-by-point tuning or Measure to continue.'),'measure','report')
 if(inFinal()){
  const q=queue[0],v=live(),response=nearest(s.rx)
  const off=Math.abs(response[0]-s.rx)
  let title=T('第 '+(results.length+1)+' / '+list.length+' 点 · ','Point '+(results.length+1)+' / '+list.length+' · ')+mhz(q.x,4)
  if(menu!=='final')return hint(5,title,T('按 ESC 退出编辑，回到精测菜单。微调不会改写黄色预扫曲线。','Use ESC to return to final control. Fine tuning leaves the scan trace intact.'),'ESC','entry')
  const shift=off>.00001&&off<=.15
  if(shift&&practice==='guide')return hint(5,title,T('转旋钮或用 FREQ 输入频率，找电平最大的附近频点。下方的场地控件独立于实机。','Tune with the knob or FREQ. Find the nearby maximum. The site controls below are external.'),'Knob','maximize',T('手动步长 100 kHz 时，旋钮每格 1 kHz。','At 100 kHz manual step, the dial changes by 1 kHz.'))
  const gap=off<.15?response[1]-v.pk:0
  return hint(6,title,gap>.15?T('还有更强的布置。先在下方调节转台、高度和极化，观察读数，再按 Measure。','Try other angles, heights and polarizations before Measure.'):T('按 Measure 才会取得此点的精测值。Get Maxhold 只引用预扫，Skip Frequency 会跳过。','Measure reads this point. Get Maxhold reuses the prescan. Skip Frequency leaves a gap.'),'measure','maximize')
 }
 if(pane==='results'||reported&&results.length===list.length&&results.length&&!pane){
  const n=results.filter(r=>r.kind==='measure').length
  return hint(7,T('复核记录 · 实际精测 ','Review · measured ')+n+' / '+list.length,T('先确认每行的来源。Δ 为读数减练习线，正数表示高于练习线。打开复核可回看追峰前后。','Check source first. Positive Δ is above the training line. Review shows before and after.'),pane?'review':'report','report')
 }
 if(pane==='table')return hint(1,T('看清三项扫描参数','Read three scan settings'),T('Step Size 是频点间距，Res BW 是滤波带宽，Meas Time 是每点测量时间。核对后按 RUN SINGLE。','Step Size is point spacing. Res BW is filter width. Meas Time is per point. Press RUN SINGLE.'),'RUN SINGLE','bandwidth')
 if(pane==='traces')return hint(5,T('从预扫到精测','From prescan to final'),T('核对 Trace 1 的扫描和精测检波器。打开 Interactive Mode，按 Run Final Test 逐点操作。','Check Trace 1 scan and final detectors. Set Interactive Mode ON, then Run Final Test.'),!s.interactive?'interactive:1':list.length?'runFinal':'auto:search','timing')
 if(pane==='list'&&list.length){
  let n=missing().length
  return hint(4,T('检查候选点 · ','Inspect candidates · ')+list.length,n?T('按当前筛选规则还有 '+n+' 个点未列入。可手动补点或重新搜索。','Current search would include '+n+' more. Insert or search again.'):T('检查靠近练习线的峰。点 Trace / Final Meas，核对精测时间和检波器。','Check peaks near the line. Open Trace / Final Meas to verify detector and time.'),n?'auto:search':'auto:traces','selection')
 }
 if(tabs.includes(pane))return hint(4,T('把整条曲线缩减为候选点','Reduce the trace to candidates'),T('Peaks 在全频段筛选，Subranges 分段找峰。选 Peak Search 页签，核对 Margin，再按底部同名按钮。','Peaks searches globally. Subranges divides the band. Review Margin in Peak Search, then press the bottom button.'),pane==='search'?'search':'auto:search','selection')
 if(pane)return hint(null,T('返回接收机','Return to Receiver'),T('关闭当前对话框后可继续跟练。','Close the dialog to continue.'),'ESC',ref())
 if(!changes.includes('scanned')&&!changes.includes('found')&&!list.length){
  const target=menu==='sweep'?'auto:table':'SWEEP'
  return hint(1,T('先跑一轮预扫描','Run a prescan'),T('上方电平条只看调谐频率，下方曲线覆盖一段频带。先打开扫描表，再跑一轮。','The bargraph reads one tuned frequency. The scan covers a band. Inspect the table and run once.'),target,'screen','SWEEP → Edit Scan Table → RUN SINGLE')
 }
 if(!changes.includes('found')&&!list.length){
  return hint(2,T('用 M1 找到最高峰','Place M1 on the highest peak'),T('观察右上角 M1 的频率与上方 Frequency。它们可以不同。','Compare the M1 frequency with Frequency above the graph. They can differ.'),menu==='to'?'peak':'MKR→','marker','MKR →   /   Peak')
 }
 if(changes.includes('found')&&!changes.includes('tuned')&&!s.track&&!list.length)
  return hint(3,T('把接收机调到标记处','Tune the receiver to M1'),T('把青色标记对应的频率送到接收机。比较黄色 PK 和上方 QP，先核对检波方式。','Transfer M1 to the receiver. Compare yellow PK with the QP bar and check the detector.'),menu==='mkr'?'tune':'MKR','marker','MKR → Tune to Marker')
 return hint(4,T('建立精测候选表','Create the peak list'),T('打开测试自动化，选择 Peak Search。也可用 Add to Peak List 手动加入当前接收机频率。','Open Test Automation and select Peak Search. Add to Peak List uses the receiver frequency.'),menu==='meas'||menu==='config'?'auto:over':'MEAS','selection','MEAS → Test Automation → Peak Search')
}
function toolbar(){
 id('subtitle').textContent=T('EMC 测量接收机','EMI test receiver')
 id('practice').innerHTML=['guide','free','exam'].map((k,i)=>btn('practice:'+k,T(['跟练','自由操作','自测'],['Guided','Free','Check'])[i],practice===k?'active':'')).join('')
 id('tools').innerHTML=btn('learn',glyph.book+T('组件解说','Learn'),'blue')+btn('expand',expanded?glyph.close:glyph.zoom,'','aria-label="'+T('放大屏幕','Enlarge screen')+'" title="'+T('放大屏幕','Enlarge screen')+'"')+btn('lang',glyph.globe+(en?'中文':'EN'))
 document.documentElement.lang=en?'en':'zh-CN'
 id('foot').innerHTML=T('接收机离线仿真 · 练习数据不作合规判定','Offline receiver simulation · No compliance verdict')+'　'+btn('read:scope',T('依据与差异','Sources & limits'),'textlink')
}
function trainingView(){
 toolbar()
 const h=nextHint(),target=h.target
 qa('.indicated').forEach(b=>b.classList.remove('indicated'))
 const wanted=qa('#front [data-k]').filter(b=>b.dataset.k===target&&b.offsetWidth&&!b.closest('[inert]')).sort((a,b)=>b.classList.contains('hard')-a.classList.contains('hard'))[0]
 if(practice==='guide'&&highlight&&wanted)wanted.classList.add('indicated')
 let body=`<div class="instruction">
  <span class="idx">${h.n?('0'+h.n):'↳'}</span><div class="copy"><b>${h.title}</b>${h.route?'<strong>'+h.route+'</strong>':''}<p>${h.body}</p></div></div>`
 if(practice==='free')body=`<div class="instruction"><div class="copy"><b>${T('自由操作','Free practice')}</b><p>${T('按 HELP 查概念，或点「认键」后点面板按键查看用途。','HELP opens concepts. Identify a key to learn its role.')}</p></div></div>`
 if(localHelp)body=`<div class="instruction"><span class="idx">?</span><div class="copy"><b>${T('点一次要认识的键','Select any key to inspect')}</b><p>${T('这次点击只解释用途，保留当前参数。','Your next tap will explain the key without changing settings.')}</p></div></div>`
 const actions=(practice==='guide'?btn('highlight',T('定位按键','Locate'),highlight?'tinted':''):btn('identify',T('认键','Identify'),localHelp?'tinted':''))+
 (practice==='guide'?btn('identify',T('认键','Keys'),localHelp?'tinted':''):'')+btn('enableBench',T('实验条件','Lab controls'),benchOpen?'tinted':'')+
 btn('read:'+h.topic,glyph.bulb+T('看原理','Why?'),'blue')
 id('coach').innerHTML=practice==='exam'&&!localHelp?checkView():body+'<div class="actions row">'+actions+'</div>'
 id('coach').className=practice==='exam'&&!localHelp?'card quiz':'card coach'
 const visible=benchOpen||inFinal()||reported
 id('bench').innerHTML=visible?`<div class="benchTop"><b>${T('外部实验条件','External lab controls')}</b><span>${T('教学辅助 · 不属于接收机按键','Learning aids · outside receiver')}</span><i></i>
 <div class="segments">${['site','pulse','correction','results'].map((k,i)=>btn('lab:'+k,T(['场地追峰','脉冲与检波','场强修正','复核'],['Site','Pulse','Field','Results'])[i],lab===k?'active':'')).join('')}</div></div>
 <div id="experiment">${benchView()}</div>`:''
 id('bench').className=visible?'card':''
}
function range(key,name,v,min,max,inc,unit){
 return `<label class="slider">${name}<b id="v-${key}">${v}${unit}</b><input data-field="${key}" type="range" min="${min}" max="${max}" step="${inc}" value="${v}" aria-label="${name}"></label>`
}
function scene(){
 const {az,h,v}=s.site
 const y=131-h*25, r=az*deg
 return `<svg class="site" viewBox="0 0 340 175" role="img" aria-label="EUT · ${az}° · ${h} m · ${v?'V':'H'}">
 <defs><linearGradient id="plate"><stop stop-color="#b5c9dd"/><stop offset="1" stop-color="#f7fafc"/></linearGradient></defs>
 <path fill="#f1f6fd" d="M3 133L232 114L335 151L84 172Z"/>
 <ellipse cx="84" cy="133" rx="69" ry="24" fill="#9bacbe"/>
 <ellipse cx="84" cy="129" rx="69" ry="24" fill="url(#plate)" stroke="#8ea6c0"/>
 <g transform="translate(84 129) scale(1 .34) rotate(${az})"><circle r="58" fill="none" stroke="#597596" stroke-dasharray="2 6"/><path d="M0 0H64m-13-9 13 9-13 9" fill="none" stroke="#006cdd" stroke-width="5"/></g>
 <path d="M44 101h75l19-12H63z" fill="#bcd0e3"/>
 <path d="M50 103v22m60-22v22m18-33v23" stroke="#8199b1" stroke-width="5"/>
 <path d="M62 94V51h51v43Z" fill="#e8eff5" stroke="#8ba3bc"/><path d="M62 51l13-8h50l-12 8z" fill="#cddfed"/><path d="M113 51l12-8v43l-12 8Z" fill="#98acbf"/>
 <rect x="67" y="56" width="40" height="30" rx="2" fill="#26445d"/><path d="M69 73h9l3-7 3 13 5-18 3 12h12" stroke="#4ef6bd" fill="none" stroke-width="1.6"/>
 <path d="M122 70L245 ${y}" stroke="#0578e7" stroke-width="2" stroke-dasharray="6 6"><animate attributeName="stroke-dashoffset" from="24" to="0" dur="1s" repeatCount="indefinite"/></path>
 <path d="M277 11V144M256 145H299" stroke="#8596aa" stroke-width="6"/><path d="M282 12V139" stroke="#a5bbc8" stroke-width="2" stroke-dasharray="2 5"/>
 <g transform="translate(257 ${y})"><path d="M-32 0H22" stroke="#546a81" stroke-width="5"/>
 ${[-22,-11,0,11].map((x,i)=>'<path stroke="#086ac6" stroke-width="3" d="M'+x+' 0l'+(v?'0 '+(24-i*4):(-14+i*2)+' '+(7-i))+'M'+x+' 0l'+(v?'0 '+(-24+i*4):(14-i*2)+' '+(-7+i))+'"/>').join('')}</g>
 <g fill="#24517c" font-size="12"><text x="70" y="164">${az}°</text><text x="292" y="${y+5}">${h} m</text><text x="253" y="165">${v?'V':'H'}</text></g></svg>`
}
function siteStatus(){
 const l=live(),q=queue[0]||pointAt(s.rx)
 return `<div class="values"><strong>${mhz(s.rx,4)}</strong>${['pk','qp','av'].map(k=>'<span>'+tags[k]+' <b>'+str(display(l[k]))+'</b></span>').join('')} ${unit()}</div>
 <p>${T('电平条模型','Bargraph model')} · ${s.mtBar} ms　${q?T('预扫','Prescan')+' '+tags[scanCfg.scan[0]]+' '+str(display(q.v??q.y[0]))+' '+unit()+' @ '+mhz(q.x,4):''}</p>`
}
function siteView(){
 return `<div class="labrow"><div id="scene">${scene()}</div><div><div id="liveValues">${siteStatus()}</div><div class="siteSettings">
 ${range('az',T('转台方位','Azimuth'),s.site.az,0,355,5,'°')}${range('h',T('天线高度','Height'),s.site.h,1,4,.1,' m')}
 <div class="row"><small>${T('极化','Pol.')}</small>${btn('site:H','H',!s.site.v?'primary':'tinted')+btn('site:V','V',s.site.v?'primary':'tinted')}</div></div>
 <div class="row wrap">${btn('site:fine',T('核对频率峰','Check tuning'),'tinted')+btn('site:best',T('核对场地最大值','Check geometry'),'tinted')+btn('site:initial',T('还原布置','Reset site'))+btn('read:maximize',T('为什么分两步？','Why two steps?'),'blue')}</div></div></div>`
}
function pulseDiagram(site,mt,width=530,height=148){
 const r=pulseResponse(mt,site,true)
 const px=t=>15+(width-33)*t/mt,py=v=>height-26-v*(height-35)
 const curve=(col,k)=>'<path stroke="'+col+'" stroke-width="1.8" fill="none" d="'+r.samples.map((v,i)=>(i?'L':'M')+str(px(v[0]),2)+' '+str(py(v[k]),2)).join('')+'"/>'
 return `<svg class="pulses" viewBox="0 0 ${width} ${height}" role="img" aria-label="Envelope · Charge · Weighted response">
 <rect width="100%" height="100%" fill="#f5f8fd" rx="10"/><path d="M15 9V${height-26}H${width-18}" fill="none" stroke="#bdcad9"/>
 ${curve('#8eb6ea',1)}${curve('#0071d8',2)}${curve('#d62782',3)}
 <g fill="#55718e" font-size="12"><text x="15" y="${height-7}">0</text><text x="${width-18}" y="${height-7}" text-anchor="end">${mt} ms</text></g></svg>`
}
function pulseMeter(){
 const l=live()
 return `${pulseDiagram(s.site,s.mtBar)}<p class="legend">${T('浅蓝为输入包络，蓝色为充放电，粉色为平滑响应。','Input in pale blue, charge in blue, smooth response in pink.')}</p>
 <div class="values">${['pk','qp','av'].map(k=>'<span>'+tags[k]+' <b>'+str(display(l[k]))+'</b></span>').join('')} ${unit()}</div>
 <p>${l.gated?T('窗口内捕获 '+l.hits+' 个脉冲。','Captured '+l.hits+' pulses in the window.'):T('此调谐点没有明显脉冲，图中为独立示例，读数来自当前调谐。','No strong pulses here. The plot is illustrative. Numbers reflect the tuned input.')}</p>`
}
function pulseView(){
 return `<div class="labrow wave"><div id="livePulse">${pulseMeter()}</div>
 <div class="pulseControls"><div class="row wrap">${btn('site:pulse',T('脉冲源 72.065 MHz','Pulsed 72.065 MHz'),'tinted')+btn('site:steady',T('连续源 96.020 MHz','Steady 96.020 MHz'),'tinted')}</div>
 ${range('hz',T('脉冲重复率','Pulse rate'),s.site.hz,1,200,1,' Hz')}
 <div class="row wrap"><small>${T('电平条时间','Bargraph MT')}</small>${[10,200,1000].map(t=>btn('site:mt'+t,t+' ms',s.mtBar===t?'primary':'tinted')).join('')}</div>
 <div class="row wrap">${btn('site:delay',s.site.delay?T('半周期延迟','Half-cycle delay'):T('首脉冲对齐','Aligned'),s.site.delay?'primary':'tinted')+btn('read:detectors',T('QP 如何加权？','How QP works'),'blue')}</div>
 <p>${T('尝试 20 Hz、10 ms 和半周期延迟。窗口里没有脉冲时，PK 也会漏掉它。','Try 20 Hz, 10 ms and half-cycle delay. Even PK misses pulses outside its window.')}</p></div></div>`
}

function benchView(){
 if(lab==='site')return siteView()
 if(lab==='pulse')return pulseView()
 if(lab==='correction'){
  const d=s.bars[0],v=live()[d]
  return `<div class="correction"><b>${names[d]} · ${mhz(s.rx,4)}</b><div class="values">
  <span>${T('输入','Input')} <b>${str(v-factor)} dBµV</b></span><span>＋ ${T('天线系数','Antenna factor')} <b>16 dB/m</b></span>
  <span>＋ ${T('线损','Cable loss')} <b>2 dB</b></span><span>− ${T('外部增益','External gain')} <b>10 dB</b></span>
  <span>＝ <b>${str(v)} dBµV/m</b></span></div><p>${T('这里只用一组固定修正量。关闭后显示输入电压，场强练习线自动隐藏。实际修正量随频率及校准数据变化。','Fixed correction example. In voltage view the field line is hidden. Real factors vary with frequency and calibration.')}</p>
  ${btn('site:factor',s.correction?T('查看未修正电压','Show input voltage'):T('应用场强修正','Apply field factors'),'tinted')+btn('read:levels',T('看单位与限值','Units & limits'),'blue')}</div>`
 }
 const measured=results.filter(r=>r.kind==='measure').length
 return `<div class="row wrap"><b>${T('精测记录','Measured')} ${measured} / ${list.length}</b>
 <small>${T('候选表未覆盖','Missing candidates')} ${missing().length}</small><i></i>
 ${btn('report',T('导出 CSV','Export CSV'),'tinted')+btn('read:report',T('读懂结果','Interpret'),'blue')}</div>
 <div class="report"><table><thead><tr>${T(['预扫 MHz','预扫值','精测 MHz','结果 · '+unit(),'Δ dB','方位 / 高度 / 极化','测量时间','来源'],['Scan MHz','Scan','Final MHz','Reading · '+unit(),'Δ dB','Az / height / pol.','Dwell','Source']).map(v=>'<th>'+v+'</th>').join('')}</tr></thead>
 <tbody>${list.map(q=>{
  const r=results.find(v=>samePoint(v.orig,q.x))
  let cols=['—','—','—','—','—',T('未测','Pending')]
  if(r?.kind==='measure'){
   const ds=r.detectors.filter(k=>k!=='off')
   cols=[str(r.x,5),ds.map(k=>tags[k]+' '+str(display(r.reading[k]))).join(' / '),useLimit()?ds.map(k=>str(r.reading[k]-s.ref)).join(' / '):'—',r.site.az+'° / '+r.site.h+' m / '+(r.site.v?'V':'H'),r.time+' ms','Measure']
  }else if(r)cols[5]=r.kind==='skip'?'Skip Frequency':'Get Maxhold'
  return '<tr>'+[str(q.x,5),str(display(q.v)),...cols].map(c=>'<td>'+c+'</td>').join('')+'</tr>'
 }).join('')}</tbody></table></div>
 <p>${T('只统计 Measure 取得的读数。练习线用于观察差值，不能据此判断产品是否合格。','Only Measure counts as final. The training line is a comparison, not a product limit.')}</p>`
}
function siteAction(a){
 if(trial&&trial.step===5&&['fine','best'].includes(a))trial.hint=true
 if(['read','auto'].includes(phase))return notify(T('本次测量已锁定输入。','Input locked during acquisition.'))
 if(a==='factor'){s.correction=!s.correction;return}
 if(!s.barRun){s.barRun=true;displayReset()}
 switch(a){
 case 'H':case 'V':s.site.v=+(a==='V');break
 case 'initial':Object.assign(s.site,{az:0,h:1,v:0});break
 case 'fine':setValue('rx',finePeak(s.rx));changes.push('fine');break
 case 'best':
  if(live().hits===0&&live().gated)return notify(T('窗口内没有捕获脉冲，先延长时间。','Increase dwell to capture a pulse.'))
  s.site=bestSetup(s.rx);changes.push('site');break
 case 'pulse':case 'steady':
  if(inFinal())return notify(T('精测时请依候选点调谐。','Use the current candidate during final measurement.'))
  setValue('rx',a==='pulse'?72.065:96.02);break
 case 'delay':s.site.delay=s.site.delay?0:1;break
 default:if(a.startsWith('mt'))s.mtBar=+a.slice(2)
 }
}
function sliderInput(input){
 if(['read','auto'].includes(phase)){input.value=s.site[input.dataset.field];return}
 const k=input.dataset.field
 s.site[k]=+input.value
 s.barRun=true
 id('v-'+k).textContent=input.value+({hz:' Hz',h:' m',az:'°'}[k])
 if(id('scene')){id('scene').innerHTML=scene();id('liveValues').innerHTML=siteStatus()}
 if(id('livePulse'))id('livePulse').innerHTML=pulseMeter()
 channels();draw()
}
function trainingAction(k){
 const [op,a]=k.split(':')
 if(k==='doExample'){tryLesson();return true}
 if(k==='accept'||k==='cancel'){
  id('ask').close()
  if(k==='accept')confirmFn?.()
  confirmFn=null;render();return true
 }
 if(k==='expand'){expanded=!expanded;id('front').classList.toggle('enlarge',expanded);toolbar();requestAnimationFrame(()=>id('front').scrollIntoView({block:'start'}));return true}
 if(k==='lang'){en=!en;render();return true}
 if(k==='learn'||k==='HELP'){learn(k==='HELP'?chapter:nextHint().topic);return true}
 if(k==='highlight'){
  highlight=!highlight;trainingView()
  $('.indicated')?.scrollIntoView({block:'nearest'});return true
 }
 if(k==='identify'){localHelp=!localHelp;trainingView();return true}
 if(k==='enableBench'){
  if(inFinal()||reported){id('bench').scrollIntoView({block:'nearest'});return true}
  benchOpen=!benchOpen;trainingView();if(benchOpen)id('bench').scrollIntoView({block:'nearest'});return true
 }
 if(k==='close'){id('reader').close();return true}
 if(op==='lesson'){learn(a);return true}
 if(op==='depth'){levelPage=+a;learn(chapter);return true}
 if(op==='read'){learn(a);return true}
 if(op==='test'){testType=a;trainingView();return true}
 if(k==='beginTrial'){trialStart();render();return true}
 if(k==='trialHint'){if(trial)trial.hint=true;trainingView();return true}
 if(op==='quiz'){score[examIndex]=+a;trainingView();return true}
 if(k==='nextQuiz'){examIndex=(examIndex+1)%questions.length;trainingView();return true}
 if(k==='resetQuiz'){score={};examIndex=0;trainingView();return true}
 if(op==='practice'||op==='lab'||op==='site'||k==='report'||k==='review'){
  if(k==='review')benchOpen=true
  command(k);render()
  if(k==='review')id('bench').scrollIntoView({block:'nearest'})
  return true
 }
 if(k==='keyHelp'){localHelp=true;id('reader').close();trainingView();return true}
 return false
}
