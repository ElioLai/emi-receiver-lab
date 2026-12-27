// The practical check observes the same UI actions as free practice.
// There is no separate hidden shortcut that drives the instrument.
let testType='theory',trial=null
function trialStart(){
 const start=()=>{
  freshDemo();benchOpen=false;practice='exam';testType='hands'
  trial={step:0,entries:[],hint:false,assisted:0}
 }
 if(list.length||results.length||inFinal()||isScanning())
  ask(T('用教学预设开始实操？','Start from the training preset?'),T('本轮会重新扫描并清空页面内的候选表和结果。需要保留时请先导出。','The exercise replaces current candidates and results. Export first if needed.'),start)
 else start()
}
function observeTrial(){
 if(!trial||trial.step>=6||practice!=='exam'||testType!=='hands')return
 const q=trial.step
 const pass=[
  ()=>s.rx===72.065&&changes.includes('MHz')&&!edit,
  ()=>phase==='idle'&&changes.includes('scanned')&&spacing(scanCfg)===25&&scanCfg.bw===120&&scanCfg.scan[0]==='pk',
  ()=>s.marker&&samePoint(s.m,72.075)&&s.m===s.rx&&changes.includes('found')&&(s.track||changes.includes('tuned')),
  ()=>list.length>0&&list.length<=3&&list.some(p=>samePoint(p.x,72.075))&&s.kind==='Peaks'&&s.numPeaks===3&&changes.includes('reduced')&&pane==='list',
  ()=>phase==='final'&&s.interactive&&s.final[0]==='qp'&&s.finalTime===1000&&samePoint(queue[0].x,72.075),
  ()=>results.some(r=>r.kind==='measure'&&samePoint(r.x,72.065)&&r.site.az===135&&r.site.h===3&&!r.site.v&&r.detectors[0]==='qp'&&r.time===1000)
 ][q]()
 if(pass){
  trial.entries.push({assisted:trial.hint})
  if(trial.hint)trial.assisted++
  trial.step++;trial.hint=false
 }
}
function practical(){
 if(!trial)return `<div class="quiztitle"><b>${T('在面板上独立完成一轮','Operate the panel unaided')}</b>${btn('beginTrial',T('开始实操','Start'),'primary')}</div>
 <p>${T('六个任务从单位输入到逐点精测。系统检查实际设置和记录，需要时再打开提示。使用合成信号，不评定实机操作资质。','Six tasks use the actual settings and result records. Hints are optional. Synthetic data only. This is not an operator qualification.')}</p>`
 const n=trial.step
 const prompts=T([
 '将接收机调至 72.065 MHz，用数字和兆赫单位键完成。',
 '按 25 kHz 线性步进、120 kHz 带宽完成一轮 PK 预扫。保留默认扫描范围。',
 '在第一条迹线上找出最高峰，让接收机调谐频率与 M1 相同。',
 '在全频段最多选 3 个峰，生成候选表。确认主峰仍在表里。',
 '让接收机在首个候选点停下，准备做 1 s 的交互式 QP 精测。',
 '在首个候选点微调频率，寻找最大场强，取得一次新的 QP 读数。'],
 ['Tune to 72.065 MHz with digits and the MHz unit key.',
 'Complete one PK prescan at a linear 25 kHz step and 120 kHz bandwidth. Keep the default span.',
 'Find the highest peak on trace 1 and tune the receiver to M1.',
 'Build a list of up to three peaks across the full range. Retain the main peak.',
 'Stop at the first candidate for an interactive 1 s QP final measurement.',
 'Fine-tune and maximize the first candidate, then acquire a new QP reading.'])
 const help=[
 'FREQ → 7 2 . 0 6 5 → MHz',
 'SWEEP → Edit Scan Table → Step Size → 2 5 → kHz → RUN SINGLE',
 'MKR ➞ / Peak　·　MKR / Tune to Marker',
 'MEAS → Test Automation → Peak Search → No. of Peaks → 3 → ENTER → Peak Search',
 'Trace / Final Meas → Interactive Mode ON · Trace 1 Quasipeak · 1000 ms → Run Final Test',
 T('调至 72.065 MHz，用下方场地控件找到 135°、3 m、H，再按 Measure。','Tune to 72.065 MHz. Set 135°, 3 m, H in Site, then Measure.')
 ]
 let wrong=n===5&&results.some(r=>samePoint(r.orig,72.075))
 const progress=Array.from({length:6},(_,i)=>'<i class="'+(i<n?(trial.entries[i].assisted?'used':'ok'):i===n?'now':'')+'"></i>').join('')
 return `<div class="taskTitle"><strong>${n===6?T('六项实操已完成','Six tasks completed'):(n+1)+'/6　'+prompts[n]}</strong><div>${progress}</div></div>
 <div class="row wrap"><p>${n===6?T('本轮未使用提示或自动核对的任务 '+(6-trial.assisted)+' 项。首个频点已记录，继续测其余候选点后复核来源。',(6-trial.assisted)+' tasks without hints or automatic checks. First point recorded. Finish the remaining points and review their sources.'):wrong?T('首点未满足目标。停止本轮精测，再从候选表重新测量。','First reading missed the target. Stop final, then run it again from the list.'):trial.hint?help[n]:T('直接操作上方面板，达到目标会自动进入下一步。','Operate the instrument. The next task appears when the target is met.')}</p>
 <i></i>${n<6?btn('trialHint',T('提示','Hint'),'blue'):btn('practice:free',T('继续测量','Continue'),'primary')}${btn('beginTrial',T('重练','Restart'),'tinted')}</div>`
}
function checkView(){
 observeTrial()
 return `<div class="segments testTabs">${btn('test:theory',T('原理快答','Concepts'),testType==='theory'?'active':'')+btn('test:hands',T('实操自测','Practical'),testType==='hands'?'active':'')}</div>
 ${testType==='hands'?practical():quizView()}`
}
