// Short original lessons. Every lesson is paired with a concrete control and a check.
const bookURL='https://scdn.rohde-schwarz.com/ur/pws/dl_downloads/dl_common_library/dl_manuals/dl_user_manual/ESR_UserManual_en_13.pdf'
const productURL='https://www.rohde-schwarz.com/us/products/test-and-measurement/emi-test-receivers/rs-esr-emi-test-receiver_63493-17877.html'
const officialURL='https://www.rohde-schwarz.com/sg/manual/rs-esr-user-manual_78701-28851.html'
function chapters(){
 return {
 screen:['§4.1 · §7.1 · §10.1.1',112,
 T('先读屏幕','Read the screen'),
 T('上面的条形图回答“现在调到哪儿，读到多大”。下面的曲线回答“上次扫过哪些频率，哪里有峰”。','The bars answer “what is here at the tuned frequency?” The trace answers “where were the peaks in the sweep?”'),
 T('从 MODE 确认 Receiver。按 MEAS，选择 Bargraph + Scan。看右上角 Frequency，再看曲线里的 M1。点另一根峰，先别转旋钮。','Check Receiver under MODE. Choose MEAS, Bargraph + Scan. Compare Frequency and M1. Tap a different peak before turning the knob.'),
 T('调谐接收机像把话筒移到一个位置。扫描像依次走过整排座位，记下每个位置的声音。','Tuning is like holding a microphone at one seat. Scanning records a reading at each seat in turn.'),
 T('TF 表示当前调谐频率。电平条按自己的带宽、检波器和测量时间计算。M1 从已采样迹线取值。两者即使同频，也可能使用不同的检波器和时间。','TF is the tuned frequency. Bars use their own bandwidth, detector and time. M1 reads the stored trace. Even at the same frequency these settings can differ.'),
 T('调到 96.020 MHz，改变下方外部布置。电平条应变，冻结的曲线不应变。要更新整条曲线，需要重新扫描。','Tune 96.020 MHz and vary the site. The bars change while the stored sweep stays fixed. Run another scan to refresh it.')],
 entry:['§7.2.4–6 · §7.3.1 · §10.3.1',61,
 T('数字键与调谐','Numeric entry'),
 T('数字和单位是一组指令。面板上同一列单位键在不同字段里有不同作用。','A number and its unit form one instruction. The same column of keys serves frequency and time fields.'),
 T('按 FREQ，输入 7 2 . 0 6 5，按 MHz。改电平条时间时，MEAS → Meas Time → 2 0 0 → MHz / ms。按 ESC 放弃未提交的输入。','Press FREQ, enter 7 2 . 0 6 5, then MHz. For a bar time use MEAS, Meas Time, 2 0 0, MHz / ms. ESC cancels typed digits.'),
 T('就像写下“72.065”还没有说是赫兹还是兆赫，接收机需要最后一个按键消除歧义。','A bare 72.065 could mean Hz or MHz. The last key supplies the scale.'),
 T('频率字段中 ENTER 的作用相当于 Hz。手动调谐步长设 100 kHz 时，方向键上下每次动 100 kHz，旋钮每格是其 1%，即 1 kHz。旋钮按下相当于 ENTER。','ENTER acts like Hz for frequency. At a manual step of 100 kHz the up/down keys move 100 kHz. One dial detent moves 1% of that, or 1 kHz. Press the knob for ENTER.'),
 T('试输入 72.065 后误按 ENTER。这里会报告超出训练频段，保留输入让你再按 MHz。这个保护范围不代表实机能替你发现单位错误。','Try ENTER after 72.065. This exercise warns about its training range and lets you press MHz. A real instrument may accept a wrong unit.')],
 scan:['§10.1.3 · §10.1.7.4 · §10.3.7.2',115,
 T('预扫与时间','Prescan'),
 T('预扫描先找值得仔细看的频率。快扫节省时间，也可能漏掉暂时没出现的信号。','A prescan locates candidates for closer inspection. A quick sweep can miss an intermittent source.'),
 T('SWEEP → Edit Scan Table。看起止频率、Step Size、Res BW 和 Meas Time。RUN SINGLE 执行设定次数，RUN CONT 重复。Hold Scan 保留进度，Stop Scan 丢弃这轮数据。','Open SWEEP, Edit Scan Table. Read bounds, step, Res BW and Meas Time. RUN SINGLE runs the count. RUN CONT repeats. Hold Scan preserves data. Stop Scan discards it.'),
 T('假设要查一排灯是否闪烁。走得太快，可能刚好经过一盏熄灭的灯。','Walking past a row of blinking lights too quickly, you may pass a lamp while it is dark.'),
 T('等间隔步进扫描的点数约为频宽除以步进再加一。30–130 MHz、50 kHz 步进有 2001 点，每点 1 ms 仅驻留就约 2 s，未计切换或稳定时间。可选时域扫描采用不同机制，这里只模拟步进扫描。','For linear steps, count is floor(span / step) + 1. At 30–130 MHz and 50 kHz there are 2001 points. At 1 ms each, dwell alone is about 2 s. Switching and settling add time. Optional time-domain scans work differently.'),
 T('选外部实验条件里的脉冲页，设半周期延迟、20 Hz。用 1 ms 和 30 ms 分别扫描。记录宽脉冲间隔对检出率的影响。本练习各点共用起始相位。','Choose half-cycle delay at 20 Hz in Pulse. Compare 1 and 30 ms scans. Notice the effect of pulse spacing. This demonstration resets pulse phase at every point.')],
 bandwidth:['§10.2.1 · §10.3.3 · §10.3.7.2',136,
 T('RBW 与步进','RBW vs step'),
 T('带宽决定每次能看多宽，步进决定每次往前移多少。另一个“调谐步长”只决定手调频率移动多少。','Bandwidth sets the width seen at each position. Scan step moves that window. The tuning step controls manual motion separately.'),
 T('在 Scan Table 设 LIN 和 120 kHz Res BW，Step Size 设 200 kHz，跑一轮，再改为 25 kHz 重扫。比较 72 MHz 附近的峰。','Use LIN and 120 kHz Res BW in Scan Table. Run a 200 kHz step scan, then 25 kHz. Compare the peak near 72 MHz.'),
 T('拿一束手电照墙，光斑宽度像带宽，相邻照射中心的间距像步进。间距过大就有暗区。','A flashlight beam has a width. Moving it too far between positions leaves dark gaps.'),
 T('本例用简化的 6 dB 带宽响应。偏离中心半个 RBW，单音示意衰减 6 dB。真实滤波器并非矩形。手册所述步进扫描 AUTO 约取带宽的三分之一，时域扫描规则不同。','This illustrative filter is down 6 dB at half the RBW offset. A real filter has a shape. For stepped scans the manual describes AUTO as about one third of RBW. Time-domain spacing differs.'),
 T('72.065 MHz 位于 72.000 和 72.200 MHz 之间。粗扫可能低估它，不能保证一定消失。试用 9 kHz 扫描带宽加深对比。该设置仅用于示意，不能照搬到实测。','72.065 MHz lies between 72.000 and 72.200 MHz. A coarse grid can underread it without losing it entirely. Compare an intentionally narrow 9 kHz scan for teaching only.')],
 marker:['§10.4.2.1–2 · §10.1.7.6',173,
 T('找峰与调谐','Marker and tune'),
 T('找峰移动 M1。Tune to Marker 改接收机调谐。Add to Peak List 取当前接收机频率。','Peak moves M1. Tune to Marker retunes the receiver. Add to Peak List uses the current receiver frequency.'),
 T('按 MKR ➞，再按 Peak。看曲线读数，按 MKR → Tune to Marker。此时 TF 与 M1 重合。按 MEAS → Add to Peak List 手动加入该点。','Press MKR ➞, then Peak. Read M1. Press MKR, Tune to Marker. TF now meets M1. MEAS, Add to Peak List adds the tuned frequency.'),
 T('标记像地图上的图钉，调谐像把人带到那里。点了一根峰，接收机不一定已调过去。','A marker is a pin on a map. Tuning takes you there. A pin alone need not move the receiver.'),
 T('Marker Track 开启时，移动标记也会更新调谐。Next Mode 可按电平顺序或向左、向右找下一个峰。在 Receiver 的自动化窗口里，Peak Search 面向候选表。','Marker Track couples marker motion to tuning. Next Mode searches by lower amplitude or to the left or right. In Test Automation, Peak Search populates a list.'),
 T('刻意关掉 Marker Track。用 Next Peak 换到另一峰后直接 Add to Peak List，检查加入的究竟是哪一个频率，再用 Tune to Marker 纠正。','Turn tracking off, move to Next Peak and use Add to Peak List directly. Check the frequency you added. Now tune explicitly and compare.')],
 selection:['§10.1.4 · §10.3.7.3–4',162,
 T('选点与数据缩减','Peak selection'),
 T('峰高、相邻谷深和距离练习线有多远，回答的是三个不同的问题。','Peak level, depth of nearby valleys and distance to a line answer different questions.'),
 T('MEAS → Test Automation → Peak Search。先选 Peaks，再试 Subranges。调 Margin 后按底部 Peak Search。Peak List 中可插入、删除和排序。','Open MEAS, Test Automation, Peak Search. Compare Peaks with Subranges. Set Margin and press the bottom Peak Search. Insert, delete or sort rows in Peak List.'),
 T('全班选前五名，和每组都选一名，结果往往不同。分段有助于保留频段分散的候选点。','Picking the five highest scores differs from selecting one from each group. Subranges can spread candidates across the band.'),
 T('Peak Excursion 看局部峰与两侧的相对起伏。Margin 在练习线下留出筛选空间。这里 48 减 10 得 38 dBµV/m。手动删点不改变原迹线，候选表只代表已采样的输入。','Excursion tests local prominence. Margin extends search below the line. Here 48 minus 10 gives 38 dBµV/m. Deleting a row leaves the stored trace alone. Only sampled signals are searchable.'),
 T('将 No. of Peaks 设为 2。观察漏掉哪些峰。恢复 6 再比较。没有入表可能是筛选，也可能是漏扫，要回看原曲线。','Set No. of Peaks to 2. Compare with 6. Missing entries can be a search issue or a sampling issue. Inspect the original trace.')],
 traces:['§10.2.3 · §10.4.1',141,
 T('PK 与 Max Hold','PK vs Max Hold'),
 T('PK 在一个测量窗口内找最大值。Max Hold 跨多轮保留每个频点的最高读数。','PK takes the maximum within one observation. Max Hold keeps the highest value per frequency across sweeps.'),
 T('TRACE → Trace 1 → Max Hold。按 RUN CONT，改变实验布置，比较连续两轮，再试 Clear Write。','Choose TRACE, Trace 1, Max Hold. Run continuously and change the setup between passes. Compare with Clear Write.'),
 T('每场挑最快一圈，是单场峰值。保留所有比赛最快的一圈，是跨场保持。','Selecting a fastest lap per race is one operation. Keeping the best result over many races is another.'),
 T('第一项是检波器，第二项是迹线更新方式。Max Hold 形成的不同峰可能来自不同布置，不能把整条包络当成同一瞬间的频谱。','One is a detector. The other updates trace memory. Max Hold peaks can come from different positions and need not coexist at one instant.'),
 T('某峰在改善后仍留在屏幕上，先核对迹线更新方式，重新开始一轮。本例只有同一次连续或多次扫描内部累积。','If a level stays high after a change, check the trace mode and restart. Here holds accumulate within one repeated run.')],

 detectors:['§10.2.2 · pp. 137–140',139,
 T('PK、QP 与 AV','PK, QP and AV'),
 T('PK 关注窗口里出现过的最高包络。QP 还体现脉冲重复和间隔的影响。普通 AV 关注这段时间的线性包络平均。','PK captures the highest envelope in the window. QP also responds to pulse spacing and repetition. Ordinary AV averages the linear envelope over the window.'),
 T('MEAS → Bargraph Detector，加入 Max Peak。打开实验条件 → 脉冲与检波。选 72.065 MHz，时间 1000 ms，先试 2 Hz 再试 100 Hz。最后用连续源对照。','Add Max Peak under MEAS, Bargraph Detector. In Pulse, select 72.065 MHz, 1000 ms. Compare 2 and 100 Hz, then try the steady input.'),
 T('把脉冲想成一勺勺水。一次最高水流决定 PK。水来得越勤，漏水桶越来不及排空，QP 越高。把总水量除以观察时间，对应普通 AV。','Each pulse is a splash. PK sees the strongest splash. A leaking bucket stays fuller when splashes arrive frequently. Ordinary AV resembles total volume divided by time.'),
 T('72 MHz 示意采用手册 C/D 段列出的 1 ms 充电、550 ms 放电、100 ms 指示时间参数。图中用一阶平滑近似指示器，初值为零，取窗口内最大平滑响应。AV 在线性域求均值后转 dB，不直接平均 dB。CISPR Average 有规定的加权，本练习未实现。','For 72 MHz the teaching model uses the manual’s C/D reference times of 1 ms, 550 ms and 100 ms. It takes the maximum of a first-order smoothed charge response starting at zero. AV averages linear envelope before converting to dB. The standardized CISPR Average detector is outside this simulation.'),
 T('若 PK 也变小，核实窗口是否错过脉冲、频率是否偏离、输入是否变了。稳定连续信号在本模型三种读数相等，间歇信号没有固定 dB 差。','If PK drops, check pulse capture, tuning and source stability. A steady tone gives equal readings here. There is no fixed dB offset between detectors.')],
 timing:['§10.1.7.6 · §10.2.2 · §10.3.7.5',166,
 T('三个测量时间','Three time settings'),
 T('一个时间用于扫过每个点，一个用于看当前频点，一个用于候选表精测。改错字段就看不到预期效果。','One time applies per scan point, another to the tuned bars and another to the final list. Changing the wrong one can leave your result unchanged.'),
 T('Scan Table → Meas Time 控制预扫。MEAS → Meas Time 控制电平条。Test Automation → Trace / Final Meas → Final Meas Time 控制精测。','Scan Table, Meas Time sets the prescan. MEAS, Meas Time sets the bars. In Test Automation, Trace / Final Meas, Final Meas Time sets the final dwell.'),
 T('站在路边只看 10 ms，可能一辆车也看不到。看 1 秒，可能已看到多辆车。','A 10 ms look at a road can miss every car. A full second may include several.'),
 T('20 Hz 的周期为 50 ms。若首个脉冲在 25 ms 后到达，10 ms 的测量窗口没有脉冲。QP 还需要足够的加权时间。手册对未知信号给出测量时间建议，实际按适用方法和源周期确定，不能照搬动画速度。','At 20 Hz the period is 50 ms. If the first pulse arrives at 25 ms, a 10 ms window misses it. QP also needs weighting time. Choose dwell from the relevant procedure and source cycle, never from the animation speed.'),
 T('把电平条设为 10 ms，精测仍为 1000 ms。观察同一脉冲源的电平条和最终行。对比前先确认检波器相同。','Set the bars to 10 ms and final time to 1000 ms. Compare the same pulse source in the bars and the final row. First match detectors.')],
 maximize:['§10.1.4–5 · §10.1.7.5',119,
 T('追峰与场地','Maximization'),
 T('先确认干扰实际在哪个频率，再找哪个方位、高度和极化读到最强。接收机只负责测量，场地动作在机外练习。','Find the actual frequency, then the strongest azimuth, height and polarization. Site controls live outside the receiver.'),
 T('交互精测停在每个候选点。先转旋钮看电平条，当峰两边都下降时再调外部布置。保留角度、高度和极化，按 Measure。','Interactive final stops at each candidate. Tune until moving either way lowers the bars. Then vary site geometry. Record angle, height and polarization with Measure.'),
 T('像先把收音机调准电台，再移动天线。转台改变受测物朝向，天线高度会改变直达与反射的叠加。','Tune the station first, then move the antenna. Rotation changes source orientation. Height can change direct and reflected interference.'),
 T('实测还受方向图、测试距离、场地、线缆、工作状态和频漂影响。本课用单峰函数示意位置，场地核对在固定频率上按 5°、0.1 m、H/V 遍历；这些是练习参数。','Pattern, distance, site, cabling, operating mode and drift matter. The example is a single-lobe approximation. Its fixed-frequency site check tries 5° steps, 0.1 m steps and H/V for teaching only.'),
 T('默认 72.050 MHz 是最接近的采样点，模拟源位于 72.065 MHz。试在 135°、3 m、H 复现 59 dBµV/m 的 PK，再改成 V 对照。换到 48 MHz 不要沿用同一布置。','The default 72.050 MHz sample is near the synthetic carrier at 72.065 MHz. Try 135°, 3 m, H for 59 dBµV/m PK, then V. The best setup near 48 MHz differs.')],
 levels:['§10.2.6–7 · §10.3.2 · §10.4.3',145,
 T('单位、修正与限值','Units and limits'),
 T('接收机输入电压用 dBµV。由天线测量换算的场强常用 dBµV/m。比较前先看量纲，再看检波器和限值条件。','Receiver input voltage uses dBµV. Antenna-derived field strength often uses dBµV/m. Match quantity, detector and conditions first.'),
 T('打开实验条件 → 场强修正，比较输入电压和场强。切回场强，用 LINES 检查练习线。AMPT 里的 Grid Range 只改变显示。','Open Lab controls, Field. Compare voltage and field. Return to field view. Check the line via LINES. Grid Range under AMPT changes display only.'),
 T('接收机读到的是走完一段路后的信号。补上沿途损耗，减掉额外放大的部分，再用天线系数换回场强。','The input has already traveled through a chain. Restore losses, subtract external gain and use the antenna factor to obtain field strength.'),
 T('示例固定修正为天线系数 16 dB/m 加线损 2 dB，减外部增益 10 dB。内置前放增益由仪器计入读数，不应再次扣除。真实修正依赖校准和频率。','The example adds 16 dB/m antenna factor and 2 dB cable loss, then subtracts 10 dB external gain. Built-in preamp gain is already accounted for. Real corrections depend on calibration and frequency.'),
 T('若差值恰好接近增益或线损，检查有没有重复修正。确认频段、距离、产品、工作状态和检波器后再选实际限值。48 只是一条训练线。','A discrepancy near the gain or loss suggests double correction. Verify band, distance, product, operating mode and detector. The 48 line is only for training.')],
 report:['§10.1.7.5 · §10.3.7.4–5',130,
 T('精测与复核','Final measurement'),
 T('Measure 新测，Skip Frequency 跳过，Get Maxhold 沿用预扫最大值。三种来源在复核表里要分开看。','Measure takes a new reading. Skip Frequency omits a point. Get Maxhold reuses the prescan maximum. Inspect their different sources.'),
 T('先在 Trace / Final Meas 确认 Interactive Mode 与 Final Detector，再按 Run Final Test。自动模式可暂停后切换交互。Stop Final Meas 会丢弃本轮数据。','Set Interactive Mode and Final Detector under Trace / Final Meas. Press Run Final Test. Automatic final can be held and changed to interactive. Stop discards this run.'),
 T('像复查作业。沿用上次的答案和重新计算，即使数字一样，记录的证据也不同。','Reusing an earlier answer and doing the calculation again are different evidence, even when the numbers match.'),
 T('结果应连同频率、单位、检波器、时间、布置、限值来源一起保存。本课把 Δ 定义为读数减练习线。若另一份报告使用余量等于限值减读数，符号正好相反。','Preserve frequency, units, detector, time, setup and limit source. Here Δ is reading minus training line. A report using margin as limit minus reading reverses the sign.'),
 T('做一轮混合记录，第一点按 Measure，第二点用 Get Maxhold，第三点 Skip。看实测计数是否只增加一次，再导出 CSV。','Measure the first candidate, use Get Maxhold for the next, then Skip. Check that only one new measurement is counted. Export the CSV.')],
 scope:['Fig. 4-1 · §4.1 · §7 · §10',26,
 T('实机差异与资料','Scope and sources'),
 T('这是独立教学模拟器，依据 ESR 正面照与第 13 版用户手册，固件 3.66。不是厂商软件。真实实验室请按机型、固件、选件和作业程序复核。','Independent training simulator based on the ESR front view and manual v13, firmware 3.66. Verify your instrument, firmware, options and procedure in the lab.'),
 T('英文键名保留。发亮提示、点谱峰吸附、跟练、外部布置和复核属于教学层。实机界面可能有不同分页、软键顺序和功能。灰色项目可点开看范围说明。','Labels stay in English. Highlights, peak snapping, coaching, geometry and review are training aids. Real softkey order, pages and available options can differ. Gray keys describe their scope.'),
 T('重点练读屏、单位输入、选择和验证。复位、保存、自动量程、外部输入及接线必须以现场流程为准。','Practice reading, entry, selection and verification. Follow the lab procedure for reset, saving, ranging, RF inputs and connections.'),
 T('仅模拟 30–130 MHz 单段步进、两条迹线和有限带宽。以 Trace 1 建表，Trace 2 同频对照。预设、峰值算法、场地、噪声和检波均为简化，不模拟过载、硬件保护、校准、网络控制或真实标准判定。','One 30–130 MHz stepped range, two traces and selected bandwidths. Trace 1 supplies candidates and Trace 2 is a comparison. Presets, search, geometry, noise and detection are approximate. No overload, protection, calibration, network control or compliance tests.'),
 T('第一次上机请由熟悉实验室流程的人员带教。先核对接收机模式、频段、输入限制、校准和测试计划，再对照屏幕。此处不提供实际接线和安全确认。','Have a lab instructor supervise your first session. Check mode, band, input ratings, calibration and test plan before comparing screens. This trainer does not verify connections or safety.')]
 }
}

function diagram(){
 if(['detectors','timing'].includes(chapter))return pulseDiagram(s.site,s.mtBar)+'<small>'+T('浅蓝输入 · 蓝色充放电 · 粉色平滑响应','Input in pale blue · charge in blue · smoothed response in pink')+'　'+s.site.hz+' Hz</small>'
 if(chapter==='maximize')return scene()
 if(chapter==='bandwidth'||chapter==='scan'){
  let a=[200,25]
  return `<svg viewBox="0 0 480 138" class="plotLesson">${a.map((step,j)=>{
   const xs=Array.from({length:Math.floor(400/step)+1},(_,i)=>step*i-200)
   const x=f=>15+(f+200)*.51,y=f=>Math.min(109,28+((f-65)/60)**2*17)
   return `<g transform="translate(${j*239},0)"><rect width="235" height="137" fill="#f1f6fc" rx="9"/><text x="11" y="19" font-size="12" fill="#22456a">Step ${step} kHz</text>
   <path d="M${Array.from({length:81},(_,i)=>x(i*5-200)+' '+y(i*5-200)).join('L')}" fill="none" stroke="#1671cd" stroke-width="2"/>
   ${xs.map(f=>'<circle cx="'+x(f)+'" cy="'+y(f)+'" r="2.9" fill="#cc5d1b"/>').join('')}
   <text x="116" y="128" font-size="12" text-anchor="middle" fill="#48647f">72 MHz</text></g>`
  }).join('')}</svg><small>${T('同一模拟峰，橙色点为接收机采样位置。','Same synthetic peak. Orange dots are samples.')}</small>`
 }
 if(chapter==='marker'||chapter==='screen')return `<aside>M1　${s.marker?mhz(s.m):'OFF'}<br>TF　${mhz(s.rx)}<br>${T('标记跟踪','Marker Track')}　${s.track?'ON':'OFF'}</aside>`
 return ''
}
function external(url,name){return `<a target="_blank" rel="noopener noreferrer" href="${url}">${name} ↗</a>`}
function learn(k){
 const book=chapters()
 if(!book[k])k='screen'
 chapter=k
 const [ref,page,title,short,task,analogy,why,check]=book[k]
 const heads=T(['L1 识别','L2 操作','L3 原理','L4 排查'],['L1 Read','L2 Use','L3 Why','L4 Check'])
 const body=[
  '<p>'+short+'</p>'+diagram()+'<aside>'+task+'</aside>',
  '<p>'+task+'</p>'+diagram()+'<aside>'+short+'</aside>',
  '<h4>'+T('直观理解','Intuition')+'</h4><p>'+analogy+'</p>'+diagram()+'<h4>'+T('信号与读数','What changes the result')+'</h4><p>'+why+'</p><h4>'+T('手册依据','Manual basis')+'</h4>',
  '<p>'+check+'</p><aside>'+why+'</aside>'
 ][levelPage]
 id('reader').className=''
 id('reading').innerHTML=`<div class="readerHead"><strong>${T('组件解说','Receiver guide')}</strong>${btn('keyHelp',T('点键查用途','Identify a key'),'blue')+btn('close',glyph.close,'','aria-label="Close"')}</div>
 <div class="readLayout"><div class="chapters">${Object.entries(book).map(([item,vals])=>btn('lesson:'+item,vals[2],item===k?'active':'')).join('')}</div>
 <article class="readText"><h3>${title}</h3><div class="segments">${heads.map((txt,i)=>btn('depth:'+i,txt,i===levelPage?'active':'')).join('')}</div>
 ${body}${chapter==='scope'?'':btn('doExample',T('回到面板试一试','Try it on the panel'),'tinted tryLesson')}<small>${external(bookURL+'#page='+page,'ESR · 1175.7068.02 v13 · '+ref)}<br>${T('示意数据。外部参考资料需联网。','Simulated data. External references require a network connection.')}</small>
 ${k==='scope'?'<p class="inline">'+external(productURL,T('官方正面照','Official photos'))+external(officialURL,T('手册版本','Manual edition'))+'</p>':''}</article></div>`
 if(!id('reader').open)id('reader').showModal()
 id('reader').scrollTop=0
 const nav=$('.chapters'),active=$('.chapters .active');nav.scrollLeft=active.offsetLeft-nav.offsetLeft-12
}

function explain(k){
 const pairs={
  IF:T('IF Analysis 属于选件功能。本练习只模拟 Bargraph + Scan。SPAN 不用于修改这里的扫描表。','IF Analysis requires an option. This exercise uses Bargraph + Scan. Use Scan Table rather than SPAN to set scan bounds.'),
  ca:T('CISPR Average 使用规定的加权，普通 Average 不能直接替代。此模型只计算普通 AV。','CISPR Average has defined weighting. The simulated ordinary average cannot replace it.'),
  rms:T('RMS 对样本平方求均值再开方，和普通线性平均不同。本课只计算 PK、QP、AV。','RMS is the square root of mean squared samples. This lesson models only PK, QP and ordinary AV.'),
  fixed:T('此处固定频率随时间扫描未模拟。单频读数可以用 MEAS → Receiver Frequency。','Fixed-frequency time analysis is outside scope. Use MEAS and Receiver Frequency for live readings.'),
  tds:T('时域扫描需要对应选件。这里练逐点步进扫描，不能用动画速度估算实机时间。','Time-domain scanning requires the applicable option. We practice stepped scanning. Animation speed is not an instrument timing specification.'),
  step:T('AUTO 步进随带宽变化。如需手动输入，先选 LIN。','AUTO derives the step from RBW. Select LIN for manual entry.'),
  unit:T('AMPT 负责显示与输入设置。场强换算还需要修正数据，单改单位不能得到有效场强。请用外部实验条件中的场强修正练习。','A unit selection alone cannot supply calibration data. Use Lab controls, Field to practice corrections.'),
  input:T('端口和频响仅作识别。未模拟阻抗变换、保护、校准表或实际连接。','No impedance conversion, protection, calibration files or physical connections are simulated.'),
  Power:T('面板电源仅供识别。请按本机开关机流程操作。','Power key for orientation only. Use the lab startup and shutdown procedure.'),
  Desktop:T('此位置用于访问操作系统。本页面不执行系统操作。','The instrument offers OS access here. No system action is taken.'),
  USER:T('实机可定义用户配置软键，本课未加载现场配置。','Custom configuration softkeys are not loaded in this exercise.'),
  'AUTO SET':T('自动设置可能改变测量条件。这里不模拟自动量程，不以自动设置代替测试计划。','Automatic setup can change conditions. Auto ranging is not simulated and cannot replace a test plan.'),
  'MKR FUNC':T('实机可按模式提供附加标记分析。本课使用 MKR 和 MKR ➞ 进行常用的标记和找峰。','Additional marker tools depend on mode. Practice MKR and MKR ➞ here.'),
  print:T('实机用于打印和硬拷贝。这里可在复核页导出 CSV。','Hardcopy and printer setup are not modeled. Export a training CSV in Results.'),
  trace:T('实机可以有更多迹线。本课只保留两条，以便比较不同检波器。','Only two traces are implemented for detector comparisons.'),
  frame:T('此功能依赖频谱图及适用的保持方式，当前练习未启用。','This option depends on spectrogram and hold mode. It is not enabled here.'),
  RF1:T('RF INPUT 1 仅用于识别。输入上限、耦合及保护要求请查具体实机和实验室规程。','RF input 1 for recognition only. Use the specific ratings and laboratory procedure.'),
  RF2:T('RF INPUT 2 是另一个输入。仿真没有接线，两路使用同一个教学信号。','RF input 2 is a separate input. Both virtual ports use the same teaching signal.'),
  couple:T('实机可耦合电平条和扫描迹线检波器。本课分开设置，便于比较同频的不同检波结果。','The hardware can couple detectors. Here bar and scan selections are independent for comparison.'),
  trig:T('本课使用自由运行。脉冲相位由外部练习设定，不模拟真实触发链。','Free run only. Pulse phase is educational, not a hardware trigger.'),
  filter:T('本课用简化 6 dB 带宽响应，保留 9 kHz 与 120 kHz 用于对照。','A simplified 6 dB profile uses only 9 and 120 kHz for comparison.')
 }
 const categories={
  'FREQ':'entry','Knob':'entry','ESC':'entry','BACKSPACE':'entry','ENTER':'entry','MKR':'marker','MKR→':'marker','PEAK SEARCH':'selection','SWEEP':'scan','TRACE':'traces','MEAS':'screen','MEAS CONFIG':'screen','BW':'bandwidth','AMPT':'levels','LINES':'levels','RUN SINGLE':'scan','RUN CONT':'scan','MODE':'screen','SPAN':'IF',
  'INPUT/OUTPUT':'input','TRIG':'trig','tune':'marker','next':'marker','peak':'marker','track':'marker','add':'marker','auto:over':'selection','e:rx':'entry','e:mtBar':'timing','m:det':'detectors','measure':'report','skip':'report','getmax':'report','auto:table':'scan','Keyboard':'entry',
  'PRESET':'scope','SAVE/RCL':'report','MaxHold':'traces','HOME':'screen','both':'screen','DISPLAY':'screen'
 }
 if(k==='SPAN')k='IF'
 const name=categories[k]||(unitKeys.includes(k)||/^[0-9.−]$/.test(k)||['Up','Down','Right','Left','UNDO','REDO'].includes(k)?'entry':null)
 if(name&&chapters()[name]){levelPage=1;learn(name);return}
 const help=pairs[k]??T('这个功能依赖实机的模式、选件或系统设置。本课没有完整实现，练习请使用 Receiver 模式。','This function depends on instrument mode, options or system settings. It is outside the Receiver exercise.')
 id('reader').className='compact'
 id('reading').innerHTML=`<div class="readerHead"><strong>${k}</strong>${btn('close',glyph.close,'blue','aria-label="Close"')}</div><div class="note"><p>${help}</p>${btn('lesson:scope',T('实机差异与资料','Sources & limits'),'tinted')}</div>`
 if(!id('reader').open)id('reader').showModal()
}

const questions=[
 ['marker',1,'M1 已移到峰上，Frequency 没变。要让电平条跟过去，用什么？','M1 moved but Frequency stayed put. How do you retune the bars?',['Next Peak','Tune to Marker','Max Hold'],'关闭 Marker Track 时，移动标记只读取存储的迹线。','With tracking off the marker reads the stored trace only.'],
 ['entry',2,'已输入 72.065，要调到 72.065 MHz，按哪一键？','After entering 72.065, how do you commit megahertz?',['ENTER','kHz','MHz'],'ENTER 等效于 Hz，必须确认数值和单位。','ENTER acts as Hz. Confirm number and unit.'],
 ['selection',0,'练习线 48，Margin 10，已开启限值筛选。哪个峰会先通过电平门槛？','Line 48, margin 10, limit filtering enabled. Which level clears the first cutoff?',['39 dBµV/m','37 dBµV/m','32 dBµV/m'],'门槛为 38，峰的突出度和数量还会进一步筛选。','The cutoff is 38. Excursion and count still apply.'],
 ['detectors',1,'固定脉冲幅度和宽度，提高重复率，每次都捕获脉冲。通常会看到什么？','With equal pulse height and width, what tends to happen at higher repetition rates when both windows catch pulses?',['PK ↑, QP ↓','PK ≈, QP ↑','PK ↓, QP ≈'],'PK 已抓到相同最高幅度，准峰值的放电间隔变短。','PK sees the same crest. QP has less time to discharge.'],
 ['timing',2,'想改变精测时长，在哪一处改？','Where do you change the final dwell?',['MEAS / Meas Time','Scan Table / Meas Time','Trace / Final Meas'],'三处时间分别用于电平条、扫描和精测。','Bar, scan and final use different times.'],
 ['traces',0,'改变布置后，要跨多轮留下每个频率的最高值，选哪项？','Which setting preserves per-frequency highs across a series of scans?',['Max Hold','Max Peak','Clear Write'],'Max Peak 是检波方式，Max Hold 是迹线更新方式。','Max Peak is a detector. Max Hold updates memory.'],
 ['report',1,'哪项会取得新的精测读数？','Which takes a new final reading?',['Get Maxhold','Measure','Skip Frequency'],'Get Maxhold 引用预扫结果，Skip Frequency 跳过。','Get Maxhold reuses the scan. Skip Frequency omits it.'],
 ['levels',2,'接收机电压 34 dBµV，天线系数 16 dB/m，线损 2 dB，外部增益 10 dB。场强是多少？','Input 34 dBµV, factor 16 dB/m, loss 2 dB and external gain 10 dB. What is the field?',['62 dBµV/m','42 dBµV','42 dBµV/m'],'34 + 16 + 2 − 10 = 42。要核对场强单位。','34 + 16 + 2 − 10 = 42. Check the field unit.']
]
function quizView(){
 const [topic,answer,cn,eng,opts,why,whyEn]=questions[examIndex],v=score[examIndex],answered=v!==undefined
 const hits=questions.filter((q,i)=>score[i]===q[1]).length,done=Object.keys(score).length===questions.length
 return `<div class="quiztitle"><b>${examIndex+1}/${questions.length}　${T(cn,eng)}</b><span>${T('答对','Correct')} ${hits} / ${questions.length}</span></div>
 <div class="quizopts">${opts.map((v0,i)=>btn('quiz:'+i,v0,answered?(i===answer?'right':i===v?'wrong':''):'',answered?'disabled':'')).join('')}</div>
 <div class="row wrap">${answered?'<p>'+(v===answer?T('正确。','Correct. '):T('再想一步。','Check again. '))+T(why,whyEn)+'</p>':''}<i></i>${btn('read:'+topic,T('看原理','Why?'),'blue')+btn('resetQuiz',T('重试','Retry'),'tinted')+(answered?btn('nextQuiz',done?T('回看','Review'):T('下一题','Next'),'primary'):'')}</div>`
}

function tryLesson(){
 id('reader').close()
 if(trial&&trial.step<6)trial.hint=true
 if(['detectors','timing','maximize','levels','report'].includes(chapter)){
  benchOpen=true;lab=({detectors:'pulse',timing:'pulse',maximize:'site',levels:'correction',report:'results'})[chapter]
  render()
  id('bench').scrollIntoView({block:'nearest'})
  return
 }
 if(pane||edit){notify(T('请先结束当前输入或退出窗口。','Finish input or close the dialog first.'));return}
 const target=({screen:'MEAS',entry:'FREQ',scan:'SWEEP',bandwidth:'SWEEP',marker:'MKR→',selection:'MEAS',traces:'TRACE'})[chapter]
 const key=qa('.hard').find(el=>el.dataset.k===target)
 if(expanded&&key&&!key.offsetWidth){expanded=false;id('front').classList.remove('enlarge');toolbar()}
 if(key){
  key.classList.add('indicated')
  key.focus({preventScroll:true})
  key.scrollIntoView({block:'nearest'})
  notify(T('先按 ','Start with ')+target)
 }
}

